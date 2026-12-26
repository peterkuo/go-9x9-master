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
