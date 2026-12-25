# 專案交接 — `go-9x9-master`

## 目標與使用情境
- 9×9 圍棋特級大師版，內建官方 **KataGo v8 `b6c96-s175395328-d26788732`** 神經網路（`1.96 MB` FP16 二進位權重＋零依賴純 JS 推論引擎），L1–L5 單向承繼 `go-9x9` 已校準輕量引擎（`lite-ai.js`），L6「特級大師」與「◎ 評估」全火力跑 KataGo 神經網路 PUCT MCTS＋精確勝率／目差／9×9 歸屬死活預測。

## 單向同步與離線打包
- 同步 UI 與校準後 L1–L5：`node tools/sync-ui.mjs`（單向從 `../go-9x9` 同步，不回寫）
- 單檔離線版：`node tools/offline.mjs`（產出 `offline.html` 僅 **2.90 MB**，內嵌 FP16 KataGo 權重，免 `SharedArrayBuffer` / COOP/COEP，`file://` 實測零錯誤）
- 區網預覽：`node tools/preview.mjs 4195 --lan 192.168.1.25`（已啟動：`http://192.168.1.25:4195`）

## 已測項目與結果
- `node --test tools/verify.mjs`：**11/11 PASS**（18 語系、`offline.html`、SW 快取、無 `fetch()`/外連）。
- `node tools/calibrate-master.mjs 6`：KataGo `b6c96` L6 vs 校準輕量 L5 **6/6 (100.0%) PASS**；L6 5 次重複 100% 確定性（`D4`）；P95 延遲 **735.5ms**（≤ 1000ms）。
- 實機雙視窗 E2E（桌機 `1280×800`＋手機 `390×844`＋`file://` `offline.html`）：**0 錯誤、0px 溢出、QR `<svg>` 188×188 實機渲染、KataGo 評估與所有模式全部 PASS**。

## 下一步
- 等待使用者於 `http://192.168.1.25:4195` 試玩確認並指示「發布」後，再進行 `git init`、提交、`gh` 推送與 `webApps` 目錄登記。

## 補推與公開上架紀錄（2026-12-26）
- **GitHub 儲存庫**：[peterkuo/go-9x9-master](https://github.com/peterkuo/go-9x9-master)（public，`main`）
- **正式網址 / Pages**：[https://peterkuo.github.io/go-9x9-master/](https://peterkuo.github.io/go-9x9-master/)（`main` / `/` 已啟用）
- **交付版本**：`v002`（程式提交 `cdf3535e4c57d3c4fe5cb5cb857906f3eb93a7c9`，純交接紀錄不升版）
- **公開目錄佇列**：已投遞進 `webapp-kit` `directory-queue`，待全批補推完成後合批同步至 `webApps`。
