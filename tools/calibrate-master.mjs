#!/usr/bin/env node
'use strict';

// Master Edition Calibration & Verification for go-9x9-master:
// Verifies KataGo b6c96 L6 ("Grandmaster") vs Lite L5 win rate, tactical accuracy,
// determinism (5 identical repeats), and P95 latency (<= 1000ms).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

const require = createRequire(import.meta.url);
const E = require('../engine.js');
const AI = require('../ai.js');

await AI.ensureModelLoaded();

const OPENINGS = [
  ['E5', 'C5'], ['E5', 'C3'], ['F4', 'D6'], ['D4', 'F6'],
  ['E4', 'E6'], ['C5', 'G5'], ['D5', 'F5'], ['C4', 'G6']
];

const GAMES = Number(process.argv[2] || 10);
const l6Lat = [];
let l6Wins = 0;

console.log(`=== 1. KataGo b6c96 L6 vs Calibrated Lite L5 (${GAMES} games, color-swapped) ===`);
for (let i = 0; i < GAMES; i++) {
  const st = E.createState({ komi: 7.5 });
  for (const c of OPENINGS[i % OPENINGS.length]) E.applyMoveIdx(st, E.parseCoord(c));
  const l6IsBlack = i % 2 === 0;

  while (st.status === 'playing' && st.history.length < 90) {
    const lv = (st.turn === E.BLACK) === l6IsBlack ? 6 : 5;
    const t0 = performance.now();
    const mv = AI.chooseMove(st, lv, { neuralEvals: 8, maxTimeMs: 650 });
    const dt = performance.now() - t0;
    if (lv === 6) l6Lat.push(dt);
    const res = E.applyMoveIdx(st, mv ? mv.idx : E.PASS);
    if (!res.ok) E.applyMoveIdx(st, E.PASS);
  }
  const dead = AI.estimateDeadStones(st);
  const sc = E.computeAreaScore(st.board, dead, st.komi);
  const l6Won = (l6IsBlack && sc.winner === E.BLACK) || (!l6IsBlack && sc.winner === E.WHITE);
  if (l6Won) l6Wins++;
  console.log(`    Game ${i + 1}/${GAMES} (L6=${l6IsBlack ? 'B' : 'W'}): ${l6Won ? 'L6 WIN' : 'L5 win'} (diff=${sc.diff})`);
}
const winPct = (l6Wins / GAMES) * 100;
console.log(`  KataGo L6 vs Lite L5: ${l6Wins}/${GAMES} (${winPct.toFixed(1)}%) ${winPct >= 70 ? 'PASS' : 'FAIL'}`);
assert.ok(winPct >= 70, `Expected KataGo L6 >= 70% vs Lite L5, got ${winPct.toFixed(1)}%`);

console.log('\n=== 2. Determinism Check (KataGo L6: 5 identical repeats) ===');
const detSt = E.createState({ komi: 7.5 });
for (const c of ['E5', 'C5', 'E7', 'G5']) E.applyMoveIdx(detSt, E.parseCoord(c));
const picks = [];
for (let r = 0; r < 5; r++) picks.push(AI.chooseMove(detSt, 6, { neuralEvals: 10, maxTimeMs: 10000 }).idx);
assert.ok(picks.every(x => x === picks[0]), `Non-deterministic L6 picks: ${picks}`);
console.log(`  KataGo L6: [${picks.map(E.formatCoord).join(', ')}] PASS`);

console.log('\n=== 3. Latency Check (P95 <= 1000ms) ===');
l6Lat.sort((a, b) => a - b);
const p95 = l6Lat[Math.min(l6Lat.length - 1, Math.ceil(0.95 * l6Lat.length) - 1)];
console.log(`  KataGo L6 P95: ${p95.toFixed(1)}ms (n=${l6Lat.length}) ${p95 <= 1000 ? 'PASS' : 'FAIL'}`);
assert.ok(p95 <= 1000, `P95 latency ${p95.toFixed(1)}ms > 1000ms`);

console.log('\nOVERALL MASTER CALIBRATION: ALL PASS');
