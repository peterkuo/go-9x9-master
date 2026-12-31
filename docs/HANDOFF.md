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

## v003 評審修繕紀錄（2026-12-26，依 `docs/REVIEW.md`）
- **P0 核心修復**：
  - `ai.js`：`ensureModelLoaded()` 失敗時清除 `loadPromise = null` 支援重試；修正 `runNeuralMCTS()` 節點不變量與深度 ≥1 的 FPU 視角反轉；調高 `evaluateMoves()` 評估次數（8/12/18）；新增 `estimateDeadStonesAsync()` 確保雙 Pass 數子亦能背景載入 KataGo Ownership 精準判斷死活。
  - `app.js`：`refreshEval()` 與 `triggerAI()` 不再靜默吞錯，改顯示具體 Toast，且 AI 載入失敗時安全降級回 Lite L5 代走不卡死。
  - `pvp.js`：補完房客自動斷線重連（`scheduleGuestReconnect()` 與 `reconnecting` 狀態回報）及信令重連機制。
- **P1 減法與流程整合**：
  - 主頁移除常駐 `#language`（移入 `#helpDialog` 頂部），`<=440px` 手機頂欄回歸單行。
  - `#evalStrengthSelect` 改為平時隱藏、僅在開啟 `◎ 評估` 時於狀態列顯示，底部 `#playBar` 收斂為乾淨 2 排（4 棋步鍵＋3 功能鍵）。
  - 刪除 `#modesDialog` 內重複的 `#notationModeBtn`；更新 `#appTitle` 與 `#soloAiBtn` 後備文案提及 KataGo `b6c96`；終局 `#shareResultBtn` 改為開啟 `#shareDialog` 支援一鍵匯出棋盤 PNG＋連結；擺盤 `#setupClearBtn` 加上二次點擊確認保護（3 秒自動取消）；研究模式開啟「猜下一手」時自動關閉並鎖定評估防劇透。
- **P2 質感與無障礙**：
  - `#playBar` 與 `#studyBar` 全面替換 Unicode 符號為一致的內聯 SVG 圖示；`<440px` `.study-controls` 改為 4 欄播放鍵＋全寬評估鍵避免截字；`#boardSvg` 加上 `tabindex="0"` 與方向鍵／Enter 鍵盤游標落子支援。
- **驗收結果**：已重建 `offline.html`（`v003`），`node --test tools/verify.mjs` **11/11 PASS**、`stability-lint` **0 error / 0 warn**、`stability-smoke` **5/5 gates PASS**。

## v004 R106 全面體檢與修繕紀錄（2026-12-26）
- **(1) 猜招防洩題＋兩段式提示（`index.html`、`app.js`、`style.css`、`locales.js`）**：
  - 進入「猜著練習」自動暫停並隱藏 AI 評估建議點與勝率、鎖定 `#studyEvalBtn` 並遮罩後續棋譜座標（`.?`），於退出猜招／從此接手／切換題目或新局時自動恢復先前的評估開啟狀態。
  - 猜招區新增「💡 提示」（`#studyHintBtn`）：第 1 下標出 3×3 區域框與方位提示、第 2 下標出正解交叉點圓環；使用提示與誤試分開計次，純命中率（`pureHits / totalPlies`）絕不被提示灌水。
- **(2) 內建名局庫完整性核對（`classics.js`）**：
  - 9 題定石／詰棋／手筋維持原樣；3 局 `classic` 名局原本於第 28～36 手中局截斷，現已補齊並以 `GoEngine` + KataGo `b6c96` 驗證至完整終局封邊點（`tengen-battle` 61 手黑勝 1.5 目、`crosscut-9x9` 67 手白勝 0.5 目、`komoku-territory` 49 手黑勝 3.5 目），著手 100% 合法。
- **(3) 棋譜紀錄編號一致性＋無 Pure-JS 殘留（`app.js`、`engine.js`、`index.html`、`locales.js`、`README.md`）**：
  - 核對 `#moveLog`、`#studyMoves` 與 `.txt` 匯出皆依「手」採 `1, 2, 3...` 連續編號；清除 `index.html`、`README.md` 與 18 語系中的 `Pure-JS` 殘留。
- **(4) 引擎棋力誠實專業表述（`locales.js`、`index.html`、`README.md`）**：
  - 移除 `zh-TW`/`zh-CN`/`ja`/`ko` 的未換算段位（`高段`/`業餘強手`/`有段`/`유단자`）改為「高階／專家」，並補齊全 18 語系 `soloAiDesc`、`evalExplain`、提示與九宮區域文案，誠實說明 Lv.1–Lv.5 為校準 MCTS+RAVE、Lv.6 與評估為官方 KataGo `b6c96` 神經網路（隨搜尋預算與裝置效能而異，不虛標 ELO 或段位）。
- **(5) 首次預設難度改為 Lv.2（`app.js`）**：
  - 初次載入與設定重置預設為 `aiLevel = 2`（保留 `localStorage` 記住使用者自選難度）。
- **版本與離線檔**：已升版至 `v004` 並重建 `offline.html`。

## v005 Wave 2 對齊紀錄（2026-12-27）
- 補齊全域 `[hidden] { display: none !important; }`（R105）、`#helpDialog` 內精確 `https://peterkuo.github.io/webApps/` 回主頁連結（置於 `<!-- web:install -->` 外，R110；同步於 `tools/verify.mjs` 與 `tools/history.mjs` 精確白名單排除）、`t(key)` 安全 fallback（R095）。
- 手機直向（`≤859px`）改採 5 層 Flex 直列：頂列單行 `≤52px`、狀態列緊貼棋盤、`.board-stage { flex: 0 0 auto; }`、`#moveLog` 移至棋盤下方（`flex: 1 1 auto`）、`#playBar` 貼底鎖 `44px–56px`；修復 `mobile-vertical-overlap`（原 `.topbar=70px` / gap=`70px`）。
- 新增 **R163 護眼背景與功能區配色**（6 組校準預設色票＋自訂 `<input type="color">`，WCAG 亮度推導並持久化於 `go-9x9-master.prefs`），深色模式同步轉暗並微降棋盤亮度（`brightness(0.93)`）；補齊 18 語系翻譯。
- 新增 `#evalBar` 細長勝率條（不擠移棋盤 `0px`）與 `?` 勝率依據說明；未改動 `ai.js` / `lite-ai.js` / `vendor/` / `engine.js` / `pvp.js`（KataGo `b6c96` 推論與校準完全保留）。
- 驗收：`offline.html`（`v005`）已重建、`verify.mjs` **12/12 PASS**、`stability-lint` **0 error / 0 warn**、`stability-smoke` **8/8 gates PASS**。
- **驗收結果（`v004`）**：`node --test tools/verify.mjs` **12/12 PASS**、Headless CDP E2E（預設 Lv.2＋持久化、猜招防洩題與退出／接手／換局自動恢復、兩段提示與不灌水純命中率、`file://` 離線啟動）**PASS**、`stability-lint` **0 error / 0 warn**、`stability-smoke` **5/5 gates PASS**。

## 2026-12-29 · wave3 GO-9X9-MASTER-P2-001

按原題修正操作區與顯示，保留原規則，逐項核對網頁與離線版。 Chrome 本機網頁與離線檔、專案測試 12 項通過，靜態檢查無新增錯誤或警告。v006 僅本機預覽，未提交、未發布。

## T5 靜態回測 · v006

已處理 moreapps-id-nonstandard。Chrome 網頁與離線版、專案測試 12 項及 strict 通過。沿用本機候選，未提交、未發布。
