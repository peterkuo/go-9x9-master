# Audit Report — `go-9x9-master` (v001)

- **Date**: 2026-12-25
- **Neural Engine**: Official KataGo v8 `b6c96-s175395328-d26788732` (1,028,743 params, pre-folded BatchNorm, `1.96 MB` FP16 binary, pure-JS runtime, 4ms load).
- **L1–L5**: One-way synced calibrated `lite-ai.js` from `../go-9x9`.
- **KataGo L6 vs Lite L5 (`tools/calibrate-master.mjs 6`)**: **6/6 (100.0%) PASS**, L6 Determinism **5/5 (100%)**, P95 latency **735.5ms** (≤ 1000ms).
- **`tools/verify.mjs`**: **11/11 PASS** (18 locales, `offline.html` 2.90 MB with embedded KataGo weights, SW cache).
- **Real-Browser E2E**:
  - Desktop `1280×800`: **0 errors, 0px overflow, QR `<svg>` 188×188 visible, KataGo Eval / Study / Setup / SGF PASS**.
  - Mobile `390×844`: **0 errors, 0px overflow, QR `<svg>` 188×188 visible, KataGo Eval / Study / Setup / SGF PASS**.
  - Standalone `file:///.../offline.html`: **0 errors, embedded KataGo Eval PASS**.
