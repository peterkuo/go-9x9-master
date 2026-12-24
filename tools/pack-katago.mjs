#!/usr/bin/env node
'use strict';

// Parses official KataGo v8 .txt.gz (kata1-b6c96-s175395328-d26788732) into a compact
// FP16 binary file (vendor/katago/kata1-b6c96.fp16.bin) with pre-folded BatchNorm scale/bias.
// Zero runtime text parsing, < 2.2 MB binary, 100% deterministic.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const inPath = resolve(root, 'vendor/katago/kata1-b6c96.txt.gz');
const outPath = resolve(root, 'vendor/katago/kata1-b6c96.fp16.bin');

// IEEE 754 float32 -> float16 encoder
const f32Buf = new Float32Array(1);
const u32Buf = new Uint32Array(f32Buf.buffer);
function floatToHalf(val) {
  f32Buf[0] = val;
  const x = u32Buf[0];
  const sign = (x >>> 16) & 0x8000;
  let exp = ((x >>> 23) & 0xff) - 112;
  let mant = x & 0x007fffff;
  if (exp <= 0) {
    if (exp < -10) return sign;
    mant = (mant | 0x00800000) >>> (1 - exp);
    return sign | ((mant + 0x00001000) >>> 13);
  }
  if (exp >= 31) return sign | 0x7bff; // clamp to max finite fp16
  return sign | (exp << 10) | ((mant + 0x00001000) >>> 13);
}

// Tokenize KataGo v8 text format
const rawText = gunzipSync(readFileSync(inPath)).toString('utf8');
const tokens = rawText.trim().split(/\s+/);
let pos = 0;
const nextStr = () => tokens[pos++];
const nextInt = () => parseInt(tokens[pos++], 10);
const nextFloat = () => parseFloat(tokens[pos++]);

function readFloats(n) {
  const arr = new Float32Array(n);
  for (let i = 0; i < n; i++) arr[i] = nextFloat();
  return arr;
}

function readConv() {
  const name = nextStr();
  const ky = nextInt(), kx = nextInt(), inC = nextInt(), outC = nextInt();
  const dy = nextInt(), dx = nextInt();
  // KataGo txt stores weights as [ky, kx, inC, outC]; transpose to [outC, inC, ky, kx] for fast conv!
  const count = ky * kx * inC * outC;
  const w = new Float32Array(count);
  for (let y = 0; y < ky; y++) {
    for (let x = 0; x < kx; x++) {
      for (let ic = 0; ic < inC; ic++) {
        for (let oc = 0; oc < outC; oc++) {
          w[((oc * inC + ic) * ky + y) * kx + x] = nextFloat();
        }
      }
    }
  }
  return { name, ky, kx, inC, outC, dy, dx, w };
}

function readMatMul() {
  const name = nextStr();
  const inC = nextInt(), outC = nextInt();
  // KataGo stores [inC, outC]; transpose to [outC, inC] for fast dot product!
  const w = new Float32Array(inC * outC);
  for (let ic = 0; ic < inC; ic++) {
    for (let oc = 0; oc < outC; oc++) {
      w[oc * inC + ic] = nextFloat();
    }
  }
  return { name, inC, outC, w };
}

function readMatBias() {
  const name = nextStr();
  const c = nextInt();
  return { name, c, b: readFloats(c) };
}

function readBatchNorm() {
  const name = nextStr();
  const c = nextInt();
  const eps = nextFloat();
  const hasScale = nextInt();
  const hasBias = nextInt();
  const mean = readFloats(c);
  const variance = readFloats(c);
  const scale = hasScale ? readFloats(c) : new Float32Array(c).fill(1);
  const bias = hasBias ? readFloats(c) : new Float32Array(c).fill(0);
  // Pre-fold into y = x * mul + add
  const mul = new Float32Array(c);
  const add = new Float32Array(c);
  for (let i = 0; i < c; i++) {
    const invStd = 1 / Math.sqrt(variance[i] + eps);
    mul[i] = scale[i] * invStd;
    add[i] = bias[i] - mean[i] * mul[i];
  }
  return { name, c, mul, add };
}

function readActv() {
  return nextStr(); // ReLU in v8
}

// Parse full model
const modelName = nextStr();
const version = nextInt();
const numFeatures = nextInt();
const numGlobalFeatures = nextInt();
if (version !== 8) throw new Error(`Expected KataGo v8, got v${version}`);

const trunkTag = nextStr();
const numBlocks = nextInt();
const trunkChannels = nextInt();
const midChannels = nextInt();
const regChannels = nextInt();
const gpoolChannels = nextInt();
const valueChannels = nextInt(); // actually policy/value header

const tensors = [];
const pushTensor = (arr) => tensors.push(arr);

// Trunk initial conv + global input
const conv1 = readConv();
const ginputw = readMatMul();
pushTensor(conv1.w);
pushTensor(ginputw.w);

const blockTypes = [];
for (let b = 0; b < numBlocks; b++) {
  const bType = nextStr();
  const bName = nextStr();
  blockTypes.push(bType);
  if (bType === 'ordinary_block') {
    const n1 = readBatchNorm(); readActv();
    const w1 = readConv();
    const n2 = readBatchNorm(); readActv();
    const w2 = readConv();
    pushTensor(n1.mul); pushTensor(n1.add); pushTensor(w1.w);
    pushTensor(n2.mul); pushTensor(n2.add); pushTensor(w2.w);
  } else if (bType === 'gpool_block') {
    const n1 = readBatchNorm(); readActv();
    const w1a = readConv();
    const w1b = readConv();
    const n1b = readBatchNorm(); readActv();
    const w1r = readMatMul();
    const n2 = readBatchNorm(); readActv();
    const w2 = readConv();
    pushTensor(n1.mul); pushTensor(n1.add);
    pushTensor(w1a.w); pushTensor(w1b.w);
    pushTensor(n1b.mul); pushTensor(n1b.add);
    pushTensor(w1r.w);
    pushTensor(n2.mul); pushTensor(n2.add);
    pushTensor(w2.w);
  } else {
    throw new Error(`Unsupported block type: ${bType}`);
  }
}

const trunkNorm = readBatchNorm(); readActv();
pushTensor(trunkNorm.mul); pushTensor(trunkNorm.add);

// Policy head
const pTag = nextStr();
const p1Conv = readConv();
const g1Conv = readConv();
const g1Norm = readBatchNorm(); readActv();
const matmulg2w = readMatMul();
const p1Norm = readBatchNorm(); readActv();
const p2Conv = readConv();
const matmulpass = readMatMul();
pushTensor(p1Conv.w); pushTensor(g1Conv.w);
pushTensor(g1Norm.mul); pushTensor(g1Norm.add);
pushTensor(matmulg2w.w);
pushTensor(p1Norm.mul); pushTensor(p1Norm.add);
pushTensor(p2Conv.w); pushTensor(matmulpass.w);

// Value head
const vTag = nextStr();
const v1Conv = readConv();
const v1Norm = readBatchNorm(); readActv();
const v2W = readMatMul();
const v2B = readMatBias(); readActv();
const v3W = readMatMul();
const v3B = readMatBias();
const sv3W = readMatMul();
const sv3B = readMatBias();
const vOwnW = readConv();
pushTensor(v1Conv.w);
pushTensor(v1Norm.mul); pushTensor(v1Norm.add);
pushTensor(v2W.w); pushTensor(v2B.b);
pushTensor(v3W.w); pushTensor(v3B.b);
pushTensor(sv3W.w); pushTensor(sv3B.b);
pushTensor(vOwnW.w);

console.log(`Parsed ${modelName} (v${version}, ${numBlocks} blocks [${blockTypes.join(', ')}])`);
console.log(`Tokens consumed: ${pos}/${tokens.length}`);
if (pos !== tokens.length) {
  throw new Error(`Token mismatch! Consumed ${pos} of ${tokens.length}`);
}

let totalFloats = 0;
for (const arr of tensors) totalFloats += arr.length;
const outU16 = new Uint16Array(totalFloats);
let off = 0;
for (const arr of tensors) {
  for (let i = 0; i < arr.length; i++) outU16[off++] = floatToHalf(arr[i]);
}

writeFileSync(outPath, Buffer.from(outU16.buffer));
console.log(`Wrote ${outPath}: ${totalFloats} floats -> ${outU16.byteLength} bytes (${(outU16.byteLength / 1048576).toFixed(2)} MB)`);
