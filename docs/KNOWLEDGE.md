# 專案知識庫 — `go-9x9-master`

> 最後壓縮日期：2026-12-25

## ⚠️ 待裁決衝突／待確認是否過時
（目前無）

## 🏛️ 第一層：憲法原則（不可動底線）
1. **單向同步**：UI 與校準後 L1–L5（`lite-ai.js`）一律由 `tools/sync-ui.mjs` 從 `../go-9x9` 單向同步，絕不回寫 `go-9x9`。
2. **真神經網路特級大師引擎**：L6「特級大師」與「◎ 評估」固定跑官方 **KataGo v8 `b6c96`** 神經網路 PUCT MCTS＋精確勝率／目差／9×9 歸屬死活預測。
3. **純靜態＋單檔離線零依賴**：不依賴 `SharedArrayBuffer` / COOP/COEP，`offline.html` 內嵌 FP16 權重（2.90 MB）並以 `file://` 實機通過零錯誤驗證。

## ⭐ 第二層：核心重點與現行決策
- **KataGo v8 `b6c96` FP16 封裝**：透過 `tools/pack-katago.mjs` 將官方 `kata1-b6c96-s175395328-d26788732.txt.gz`（1,030,903 tokens）預折疊 BatchNorm 並轉置為 `1.96 MB` FP16 二進位檔，4ms 載入、純 JS Float32Array 單次推論 ~40–80ms，空盤 7.5 目實測勝率 48.8%、首選 E5（30.3%）與 KataGo 原版數學完全一致。
- **離線打包剝離 `fetch()`**：`tools/offline.mjs` 內嵌 `window.__KATAGO_B6C96_B64` 並替換 `ai.js` 內的瀏覽器 `fetch()` 分支，使 `offline.html` 100% 通過 `verify.mjs` 與 CSP 靜態安全掃描。

## 📥 第三層：近期討論收件區（待壓縮）
（目前清空）
