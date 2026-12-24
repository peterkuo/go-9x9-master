# 9×9 Go Master (`go-9x9-master`) — Project Guide

- Grandmaster neural-network edition of `../go-9x9`, powered by official **KataGo v8 `b6c96-s175395328-d26788732`** weights (`vendor/katago/kata1-b6c96.fp16.bin`, 1.96 MB FP16) running in a zero-dependency pure-JS ResNet runtime (`vendor/katago/katago-net.js`).
- **One-way UI & L1–L5 sync**: Run `node tools/sync-ui.mjs` to sync shared UI and calibrated L1–L5 (`lite-ai.js`) from `../go-9x9`. Never edit synced UI files directly in `go-9x9-master`.
- L6 ("Grandmaster") & "Evaluate" run KataGo `b6c96` PUCT Neural MCTS with exact winrate, scoreLead, and 9×9 ownership dead-stone prediction.
- Commands:
  - Sync from `go-9x9`: `node tools/sync-ui.mjs`
  - Build offline HTML (~2.90 MB with embedded KataGo weights): `node tools/offline.mjs`
  - Verify kit & 18 locales: `node --test tools/verify.mjs`
  - Calibrate KataGo L6 vs Lite L5: `node tools/calibrate-master.mjs 10`
  - LAN preview: `node tools/preview.mjs 4195 --lan 192.168.1.25`
