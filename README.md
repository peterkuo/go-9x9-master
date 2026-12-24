# 9×9 Go Master (`go-9x9-master`)

Live app: **https://peterkuo.github.io/go-9x9-master/** · Catalog: https://peterkuo.github.io/webApps/

Grandmaster edition of 9×9 Go powered by official **KataGo v8 `b6c96`** neural network weights (`1.96 MB` FP16, zero-dependency pure-JS inference) for Lv.6 Grandmaster play, Move Evaluation (winrate + scoreLead), and 9×9 Ownership dead-stone estimation, while inheriting the calibrated L1–L5 lightweight engine from `go-9x9` for instant beginner-to-expert play.

Works 100% offline in GitHub Pages, local LAN, and standalone `offline.html` (~2.90 MB) with zero server, zero WASM/COOP/COEP headers required.

## License
MIT License © 2026 TaiOne. Includes KataGo `b6c96` weights (MIT License, KataGo Distributed Training / David J. Wu).
