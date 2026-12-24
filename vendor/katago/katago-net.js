'use strict';

// Exact pure-JS KataGo v8 (b6c96) Neural Network Runtime for 9x9 Go.
// Loads pre-packed FP16 weights (vendor/katago/kata1-b6c96.fp16.bin, 1.96 MB) with pre-folded BatchNorm.
// Zero external dependencies, zero WASM/COOP/COEP requirements — works identically on GitHub Pages,
// local LAN, file:// single-file offline.html, and Node.js headless tests.
const KataGoNet = (() => {
  const SIZE = 9;
  const CELLS = 81;
  const B_RADIUS = (9.0 - 14.0) / 10.0; // -0.5 for 9x9
  const B_RADIUS_SQ = B_RADIUS * B_RADIUS - 0.1; // 0.15

  // IEEE 754 float16 -> float32 lookup table (65536 entries, instant decode)
  const F16_LUT = new Float32Array(65536);
  for (let h = 0; h < 65536; h++) {
    const s = (h & 0x8000) ? -1 : 1;
    const e = (h >>> 10) & 0x1f;
    const m = h & 0x03ff;
    if (e === 0) F16_LUT[h] = s * Math.pow(2, -14) * (m / 1024);
    else if (e === 31) F16_LUT[h] = 0;
    else F16_LUT[h] = s * Math.pow(2, e - 15) * (1 + m / 1024);
  }

  let weights = null;

  // Pre-allocated scratch buffers (zero GC during inference)
  const bufSpatial = new Float32Array(22 * CELLS);
  const bufGlobal = new Float32Array(19);
  const bufTrunk = new Float32Array(96 * CELLS);
  const bufA = new Float32Array(96 * CELLS);
  const bufB = new Float32Array(96 * CELLS);
  const bufC = new Float32Array(64 * CELLS);
  const bufG = new Float32Array(32 * CELLS);
  const bufPool = new Float32Array(96);
  const bufPoolOut = new Float32Array(64);
  const bufP1 = new Float32Array(32 * CELLS);
  const bufG1 = new Float32Array(32 * CELLS);
  const bufV1 = new Float32Array(32 * CELLS);
  const bufV2 = new Float32Array(64);
  const bufV3 = new Float32Array(3);
  const bufSV3 = new Float32Array(4);

  function loadFromArrayBuffer(arrayBuffer) {
    const u16 = new Uint16Array(arrayBuffer);
    const total = u16.length;
    const all = new Float32Array(total);
    for (let i = 0; i < total; i++) all[i] = F16_LUT[u16[i]];

    let off = 0;
    const take = n => {
      const view = all.subarray(off, off + n);
      off += n;
      return view;
    };

    const conv1 = take(96 * 22 * 25);
    const ginputw = take(96 * 19);

    const blockSpecs = ['ordinary', 'ordinary', 'gpool', 'ordinary', 'gpool', 'ordinary'];
    const blocks = [];
    for (const type of blockSpecs) {
      if (type === 'ordinary') {
        blocks.push({
          type,
          n1Mul: take(96), n1Add: take(96), w1: take(96 * 96 * 9),
          n2Mul: take(96), n2Add: take(96), w2: take(96 * 96 * 9)
        });
      } else {
        blocks.push({
          type,
          n1Mul: take(96), n1Add: take(96),
          w1a: take(64 * 96 * 9), w1b: take(32 * 96 * 9),
          n1bMul: take(32), n1bAdd: take(32),
          w1r: take(64 * 96),
          n2Mul: take(64), n2Add: take(64),
          w2: take(96 * 64 * 9)
        });
      }
    }

    const trunkNormMul = take(96);
    const trunkNormAdd = take(96);

    const p1Conv = take(32 * 96);
    const g1Conv = take(32 * 96);
    const g1NormMul = take(32);
    const g1NormAdd = take(32);
    const matmulg2w = take(32 * 96);
    const p1NormMul = take(32);
    const p1NormAdd = take(32);
    const p2Conv = take(32);
    const matmulpass = take(96);

    const v1Conv = take(32 * 96);
    const v1NormMul = take(32);
    const v1NormAdd = take(32);
    const v2W = take(64 * 96);
    const v2B = take(64);
    const v3W = take(3 * 64);
    const v3B = take(3);
    const sv3W = take(4 * 64);
    const sv3B = take(4);
    const vOwnW = take(32);

    if (off !== total) {
      throw new Error(`KataGo weight size mismatch: read ${off}, total ${total}`);
    }

    weights = {
      conv1, ginputw, blocks, trunkNormMul, trunkNormAdd,
      p1Conv, g1Conv, g1NormMul, g1NormAdd, matmulg2w, p1NormMul, p1NormAdd, p2Conv, matmulpass,
      v1Conv, v1NormMul, v1NormAdd, v2W, v2B, v3W, v3B, sv3W, sv3B, vOwnW
    };
    return true;
  }

  function isLoaded() {
    return weights !== null;
  }

  // BatchNorm + ReLU: out[c, i] = max(0, inp[c, i] * mul[c] + add[c])
  function bnRelu(inp, out, C, mul, add) {
    for (let c = 0; c < C; c++) {
      const m = mul[c], a = add[c];
      const base = c * CELLS;
      for (let i = 0; i < CELLS; i++) {
        const v = inp[base + i] * m + a;
        out[base + i] = v > 0 ? v : 0;
      }
    }
  }

  // Fast 1x1 conv: out[oc, i] = sum_ic w[oc, ic] * inp[ic, i]
  function conv1x1(inp, out, inC, outC, w) {
    out.fill(0, 0, outC * CELLS);
    for (let oc = 0; oc < outC; oc++) {
      const oBase = oc * CELLS;
      const wOc = oc * inC;
      for (let ic = 0; ic < inC; ic++) {
        const coeff = w[wOc + ic];
        if (coeff === 0) continue;
        const iBase = ic * CELLS;
        for (let i = 0; i < CELLS; i++) {
          out[oBase + i] += coeff * inp[iBase + i];
        }
      }
    }
  }

  // Fast 3x3 conv (padding=1) on 9x9 board
  function conv3x3(inp, out, inC, outC, w, addToOut = false) {
    if (!addToOut) out.fill(0, 0, outC * CELLS);
    for (let oc = 0; oc < outC; oc++) {
      const oBase = oc * CELLS;
      const wOc = oc * inC * 9;
      for (let ic = 0; ic < inC; ic++) {
        const iBase = ic * CELLS;
        const wk = wOc + ic * 9;
        const w0 = w[wk], w1 = w[wk + 1], w2 = w[wk + 2];
        const w3 = w[wk + 3], w4 = w[wk + 4], w5 = w[wk + 5];
        const w6 = w[wk + 6], w7 = w[wk + 7], w8 = w[wk + 8];
        for (let r = 0; r < 9; r++) {
          const rOff = r * 9;
          const up = r > 0;
          const dn = r < 8;
          for (let c = 0; c < 9; c++) {
            const idx = rOff + c;
            const lt = c > 0;
            const rt = c < 8;
            let sum = w4 * inp[iBase + idx];
            if (lt) sum += w3 * inp[iBase + idx - 1];
            if (rt) sum += w5 * inp[iBase + idx + 1];
            if (up) {
              const u = iBase + idx - 9;
              sum += w1 * inp[u];
              if (lt) sum += w0 * inp[u - 1];
              if (rt) sum += w2 * inp[u + 1];
            }
            if (dn) {
              const d = iBase + idx + 9;
              sum += w7 * inp[d];
              if (lt) sum += w6 * inp[d - 1];
              if (rt) sum += w8 * inp[d + 1];
            }
            out[oBase + idx] += sum;
          }
        }
      }
    }
  }

  // Initial 5x5 conv (padding=2) on 9x9 board
  function conv5x5(inp, out, inC, outC, w) {
    out.fill(0, 0, outC * CELLS);
    for (let oc = 0; oc < outC; oc++) {
      const oBase = oc * CELLS;
      const wOc = oc * inC * 25;
      for (let ic = 0; ic < inC; ic++) {
        // Skip empty input planes for big speedup!
        const iBase = ic * CELLS;
        let any = false;
        for (let k = 0; k < CELLS; k++) { if (inp[iBase + k] !== 0) { any = true; break; } }
        if (!any) continue;
        const wk = wOc + ic * 25;
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            let sum = 0;
            for (let ky = 0; ky < 5; ky++) {
              const ir = r + ky - 2;
              if (ir < 0 || ir >= 9) continue;
              const irOff = iBase + ir * 9;
              const kyOff = wk + ky * 5;
              for (let kx = 0; kx < 5; kx++) {
                const ic2 = c + kx - 2;
                if (ic2 < 0 || ic2 >= 9) continue;
                sum += w[kyOff + kx] * inp[irOff + ic2];
              }
            }
            out[oBase + r * 9 + c] += sum;
          }
        }
      }
    }
  }

  function matmul(inp, out, inC, outC, w, bias) {
    for (let oc = 0; oc < outC; oc++) {
      let sum = bias ? bias[oc] : 0;
      const wOff = oc * inC;
      for (let ic = 0; ic < inC; ic++) sum += w[wOff + ic] * inp[ic];
      out[oc] = sum;
    }
  }

  function globalPoolSpatial(inp, out, C) {
    for (let c = 0; c < C; c++) {
      const base = c * CELLS;
      let sum = 0;
      let mx = -1e9;
      for (let i = 0; i < CELLS; i++) {
        const v = inp[base + i];
        sum += v;
        if (v > mx) mx = v;
      }
      const mean = sum / CELLS;
      out[c] = mean;
      out[C + c] = mean * B_RADIUS;
      out[2 * C + c] = mx;
    }
  }

  function globalPoolValue(inp, out, C) {
    for (let c = 0; c < C; c++) {
      const base = c * CELLS;
      let sum = 0;
      for (let i = 0; i < CELLS; i++) sum += inp[base + i];
      const mean = sum / CELLS;
      out[c] = mean;
      out[C + c] = mean * B_RADIUS;
      out[2 * C + c] = mean * B_RADIUS_SQ;
    }
  }

  // Encode GoEngine state into KataGo v8 (22 spatial planes + 19 global floats)
  function encodeFeatures(E, state) {
    bufSpatial.fill(0);
    bufGlobal.fill(0);
    const board = state.board;
    const me = state.turn;
    const opp = me === E.BLACK ? E.WHITE : E.BLACK;

    // Plane 0: on-board mask
    for (let i = 0; i < CELLS; i++) bufSpatial[i] = 1.0;

    // Planes 1..5: stones & liberties (1, 2, 3)
    const seen = new Uint8Array(CELLS);
    for (let i = 0; i < CELLS; i++) {
      const v = board[i];
      if (v === E.EMPTY) continue;
      if (v === me) bufSpatial[CELLS + i] = 1.0;
      else bufSpatial[2 * CELLS + i] = 1.0;

      if (!seen[i]) {
        const g = E.getGroup(board, i);
        const libs = g.liberties.length;
        for (let k = 0; k < g.stones.length; k++) {
          const s = g.stones[k];
          seen[s] = 1;
          if (libs === 1) bufSpatial[3 * CELLS + s] = 1.0;
          else if (libs === 2) bufSpatial[4 * CELLS + s] = 1.0;
          else if (libs === 3) bufSpatial[5 * CELLS + s] = 1.0;
        }
      }
    }

    // Plane 6: simple ko point
    if (state.koPoint >= 0 && state.koPoint < CELLS) {
      bufSpatial[6 * CELLS + state.koPoint] = 1.0;
    }

    // Planes 9..13 & Global 0..4: last 5 moves
    const hLen = state.history.length;
    for (let k = 0; k < 5; k++) {
      const idxInHist = hLen - 1 - k;
      if (idxInHist < 0) break;
      const rec = state.history[idxInHist];
      if (rec.pass) {
        bufGlobal[k] = 1.0;
      } else if (rec.idx >= 0 && rec.idx < CELLS) {
        bufSpatial[(9 + k) * CELLS + rec.idx] = 1.0;
      }
    }

    // Global 5: selfKomi / 20.0 (clipped [-1.5, 1.5])
    const selfKomi = me === E.WHITE ? state.komi : -state.komi;
    bufGlobal[5] = Math.max(-1.5, Math.min(1.5, selfKomi / 20.0));
    // Global 6: positional superko = 0.5
    bufGlobal[6] = 0.5;
    // Global 7: suicide disallowed = 0.0, Global 8: Chinese area scoring = 0.0
  }

  // Forward pass! Returns { policyProbs: Float32Array(82), winRate, scoreLead, ownership: Float32Array(81) }
  function evaluate(E, state) {
    if (!weights) throw new Error('KataGo weights not loaded');
    encodeFeatures(E, state);

    // 1. Initial conv5x5 + global input broadcast
    conv5x5(bufSpatial, bufTrunk, 22, 96, weights.conv1);
    matmul(bufGlobal, bufPool, 19, 96, weights.ginputw, null);
    for (let c = 0; c < 96; c++) {
      const gVal = bufPool[c];
      const base = c * CELLS;
      for (let i = 0; i < CELLS; i++) bufTrunk[base + i] += gVal;
    }

    // 2. 6 Residual blocks
    for (let b = 0; b < weights.blocks.length; b++) {
      const blk = weights.blocks[b];
      if (blk.type === 'ordinary') {
        bnRelu(bufTrunk, bufA, 96, blk.n1Mul, blk.n1Add);
        conv3x3(bufA, bufB, 96, 96, blk.w1, false);
        bnRelu(bufB, bufA, 96, blk.n2Mul, blk.n2Add);
        conv3x3(bufA, bufTrunk, 96, 96, blk.w2, true);
      } else {
        bnRelu(bufTrunk, bufA, 96, blk.n1Mul, blk.n1Add);
        conv3x3(bufA, bufC, 96, 64, blk.w1a, false);
        conv3x3(bufA, bufG, 96, 32, blk.w1b, false);
        bnRelu(bufG, bufG, 32, blk.n1bMul, blk.n1bAdd);
        globalPoolSpatial(bufG, bufPool, 32);
        matmul(bufPool, bufPoolOut, 96, 64, blk.w1r, null);
        for (let c = 0; c < 64; c++) {
          const pv = bufPoolOut[c];
          const base = c * CELLS;
          for (let i = 0; i < CELLS; i++) bufC[base + i] += pv;
        }
        bnRelu(bufC, bufC, 64, blk.n2Mul, blk.n2Add);
        conv3x3(bufC, bufTrunk, 64, 96, blk.w2, true);
      }
    }

    // 3. Final trunk norm + ReLU
    bnRelu(bufTrunk, bufA, 96, weights.trunkNormMul, weights.trunkNormAdd);

    // 4. Policy head
    conv1x1(bufA, bufP1, 96, 32, weights.p1Conv);
    conv1x1(bufA, bufG1, 96, 32, weights.g1Conv);
    bnRelu(bufG1, bufG1, 32, weights.g1NormMul, weights.g1NormAdd);
    globalPoolSpatial(bufG1, bufPool, 32);
    matmul(bufPool, bufPoolOut, 96, 32, weights.matmulg2w, null);
    for (let c = 0; c < 32; c++) {
      const pv = bufPoolOut[c];
      const base = c * CELLS;
      for (let i = 0; i < CELLS; i++) bufP1[base + i] += pv;
    }
    bnRelu(bufP1, bufP1, 32, weights.p1NormMul, weights.p1NormAdd);

    const policyLogits = new Float32Array(82);
    for (let i = 0; i < CELLS; i++) {
      let sum = 0;
      for (let c = 0; c < 32; c++) sum += weights.p2Conv[c] * bufP1[c * CELLS + i];
      policyLogits[i] = sum;
    }
    let passLogit = 0;
    for (let c = 0; c < 96; c++) passLogit += weights.matmulpass[c] * bufPool[c];
    policyLogits[81] = passLogit;

    // Mask illegal moves & softmax
    let maxLogit = -1e9;
    for (let i = 0; i < CELLS; i++) {
      if (E.getIllegalReason(state, i) !== null) policyLogits[i] = -1e9;
      else if (policyLogits[i] > maxLogit) maxLogit = policyLogits[i];
    }
    if (policyLogits[81] > maxLogit) maxLogit = policyLogits[81];

    const policyProbs = new Float32Array(82);
    let sumExp = 0;
    for (let i = 0; i < 82; i++) {
      if (policyLogits[i] <= -1e8) continue;
      const e = Math.exp(policyLogits[i] - maxLogit);
      policyProbs[i] = e;
      sumExp += e;
    }
    for (let i = 0; i < 82; i++) policyProbs[i] /= (sumExp || 1);

    // 5. Value head
    conv1x1(bufA, bufV1, 96, 32, weights.v1Conv);
    bnRelu(bufV1, bufV1, 32, weights.v1NormMul, weights.v1NormAdd);
    globalPoolValue(bufV1, bufPool, 32);
    matmul(bufPool, bufV2, 96, 64, weights.v2W, weights.v2B);
    for (let i = 0; i < 64; i++) if (bufV2[i] < 0) bufV2[i] = 0;
    matmul(bufV2, bufV3, 64, 3, weights.v3W, weights.v3B);
    matmul(bufV2, bufSV3, 64, 4, weights.sv3W, weights.sv3B);

    // Softmax v3 -> [win, loss, noResult]
    const mv = Math.max(bufV3[0], bufV3[1], bufV3[2]);
    const ew = Math.exp(bufV3[0] - mv);
    const el = Math.exp(bufV3[1] - mv);
    const en = Math.exp(bufV3[2] - mv);
    const evSum = ew + el + en;
    const winRate = (ew + 0.5 * en) / evSum;
    const scoreLead = Math.round(bufSV3[0] * 20.0 * 10) / 10;

    // Ownership map (-1..+1 from current player's perspective)
    const ownership = new Float32Array(CELLS);
    for (let i = 0; i < CELLS; i++) {
      let sum = 0;
      for (let c = 0; c < 32; c++) sum += weights.vOwnW[c] * bufV1[c * CELLS + i];
      ownership[i] = Math.tanh(sum);
    }

    return { policyProbs, winRate, scoreLead, ownership };
  }

  return { loadFromArrayBuffer, isLoaded, evaluate };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = KataGoNet;
}
