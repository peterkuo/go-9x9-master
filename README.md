# 9×9 Go Master (`go-9x9-master`)

Live app: **https://peterkuo.github.io/go-9x9-master/** · Catalog: https://peterkuo.github.io/webApps/

Grandmaster edition of 9×9 Go powered by official **KataGo v8 `b6c96`** neural network weights (`1.96 MB` FP16, zero-dependency in-browser neural inference) for Lv.6 Grandmaster play, Move Evaluation (winrate + scoreLead), and 9×9 Ownership dead-stone estimation, while inheriting the calibrated L1–L5 lightweight engine from `go-9x9` for instant beginner-to-expert play (defaulting to beginner-friendly Lv.2 on first launch).

Works 100% offline in GitHub Pages, local LAN, and standalone `offline.html` (~2.90 MB) with zero server, zero WASM/COOP/COEP headers required.

## Engine & Playing Strength
- **Lv.1–Lv.5 (`lite-ai.js`)**: Calibrated MCTS + RAVE engine (`P95 ≤ 400ms`, monotonic 65%–92% step win rates across adjacent levels).
- **Lv.6 & Evaluate (`ai.js` + `katago-net.js`)**: Official KataGo v8 `b6c96` (`kata1-b6c96-s175395328-d26788732`, 6-block 96-channel ResNet, 1.96 MB FP16) running PUCT Neural MCTS with winrate, scoreLead, and 9×9 ownership estimation.
- **Honest strength factors**: Browser-side inference runs within a responsive interactive budget (~8–18 neural network evaluations per move, `P95 ≤ 1000ms`), so practical playing strength depends on device CPU speed, the chosen Evaluate budget (`Fast` / `Deep` / `Maximum`), and board complexity. No uncalibrated ELO ratings or official human dan ranks are claimed.

## License
MIT License © 2026 TaiOne. Includes KataGo `b6c96` weights (MIT License, KataGo Distributed Training / David J. Wu).
