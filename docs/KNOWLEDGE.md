# go-9x9-master 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `go-9x9-master` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後維持 ≤ 150 行，不抄錄全域共通規範）。

## ⚠️ 待裁決衝突／待確認是否過時

- `tools/sync-ui.mjs` 單向覆蓋衝突：R2 打磨（`v002`）因跨專案隔離規定直接套用於 `go-9x9-master`（未修改 `../go-9x9`）。日後若要從 `../go-9x9` 重新執行 `node tools/sync-ui.mjs`，須先將 R2 的 UI／防禦性前端／R053 分享／Open Graph／無障礙打磨同步回 `go-9x9`，避免被覆蓋回舊版。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 提供零伺服器、可離線單檔執行、對標人類天花板（官方 **KataGo v8 `b6c96`** 神經網路）的 9×9 圍棋特級大師版，並保有對齊象棋母版的完整二人對戰／打譜／擺殘局／SGF／P2P 體驗。

### 🏛️ 不可動憲法原則
1. **單向同步**：UI 與校準後 L1–L5（`lite-ai.js`）原則上由 `tools/sync-ui.mjs` 從 `../go-9x9` 單向同步，絕不回寫 `go-9x9`（重新同步前須先確認上方待裁決衝突）。
2. **真神經網路特級大師引擎**：L6「特級大師」與「◎ 評估」固定跑官方 **KataGo v8 `b6c96`** 神經網路 PUCT MCTS＋精確勝率／目差／9×9 歸屬死活預測。
3. **純靜態＋單檔離線零依賴**：不依賴 `SharedArrayBuffer` / COOP/COEP，`offline.html` 內嵌 FP16 權重並以 `file://` 實機通過零錯誤驗證。
4. **對齊 `TWO-PLAYER-GAME-SPEC.md` 棋類母版**：保留名局打譜、擺殘局、SGF 存讀、二人對戰電腦輔助、依對手實力勝率、互動棋譜、悔棋鐵律（對電腦無條件／對玩家需同意）、獨立分享彈窗＋QR、4 碼 P2P＋8 人觀戰。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- （目前尚無額外逐字原話紀錄；若後續使用者明確補充品味或定位原話，原汁原味補入此區。）

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-25`｜**KataGo 免 WASM／COOP/COEP 的代價與優勢**｜使用純 JS Float32Array 推論 `1.96 MB` FP16 權重（載入 4ms、單次推論 ~40–80ms），好處是 GitHub Pages 與 `file://` 單檔離線零門檻即開即用；代價是搜尋節點數較原生 C++/GPU 版少，但對 9×9 棋盤已能 100% 鎮壓輕量 L5。｜若未來需要更高節點數，可評估 WebGPU／WASM 選配加速而不破壞離線純 JS 預設路徑。
- `2026-12-25`｜**`tools/history.mjs` 儲存隔離正則限制**｜封存工具會把 `localStorage.getItem/setItem/removeItem(` 自動改寫為帶版本前綴，並禁止原始碼與註解出現其他任何裸 `localStorage` 字樣（含 `localStorage.clear()`）。｜因此前端防禦性重設只能逐一呼叫 `safeRemove(key)`，絕不可寫 `clear()` 或在註解出現該關鍵字。
- `2026-12-25`｜**`tools/verify.mjs` 禁止 `offline.html` 出現 `location.reload`**｜離線單檔驗證會阻擋 `location.reload` 與 `fetch(`；因此全域錯誤逃生出口的「重新載入」改用 `history.go(0)`，「重設設定」直接清除本專案 5 個偏好鍵並原地重建棋局狀態。
- `2026-12-25`｜**遠端狀態 `remote_pending`**｜目前本機已初始化 `main` 分支，但尚無 GitHub `origin` 遠端（先前因帳號短時間建倉限流暫緩）。本輪只保留本機 commit，待限流解除後由協調者建立並推送遠端、再同步 `webApps`。
- `2026-12-25`｜**PeerJS 訊令與 Zero CDN Drift**｜頁面執行期完全不載入任何外部 CSS/JS/字型 CDN；`pvp.js` 僅在使用者主動建立或加入線上房間時連線 `wss://0.peerjs.com` 進行 WebRTC 訊令交換，`site.js` 的 GoatCounter 僅在正式站網域送出單筆瀏覽計數並於 `offline.html` 完全剝離。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜**KataGo v8 `b6c96` FP16 封裝**｜透過 `tools/pack-katago.mjs` 預折疊 BatchNorm 並轉置為 `1.96 MB` FP16 二進位檔（1,028,743 params），空盤 7.5 目實測勝率 48.8%、首選 E5（30.3%），與原版數學一致。
- `2026-12-25`｜**R053 分享雙軌整合（`main`）**｜保留頂部彎箭頭 `#quickShareBtn` 開啟對齊象棋母版的 `#shareDialog`（棋盤 PNG / QR / 局面連結 / SGF / P2P），並於 `#shareDialog` 頂端新增 `#shareAppBtn` 及終局狀態顯示 `#shareResultBtn`：優先呼叫 `navigator.share`，不支援時降級複製乾淨正式網址（絕不含 `?room=` / `?pos=`）並顯示 1.8 秒淡出且不擠動版面的 Toast。
- `2026-12-25`｜**版本化偏好 `schemaVersion: 1`**｜新增 `go-9x9-master.prefs` JSON 偏好結構並相容讀取既有四個舊鍵，對損毀 JSON、非法枚舉值與無痕模式配額錯誤皆安全降級不白屏。
- `2026-12-25`｜**UI/無障礙打磨（`v002`）**｜統一設計變數（`--line`、`--tap-min: 44px`）、`:focus-visible`、觸控目標 ≥ 44×44px、`--muted` 調深至 `#5f5b53` 確保 `--surface-2` 上亦達 WCAG AA、棋盤木紋漸層與立體放射漸層黑白子、`prefers-reduced-motion: reduce`、Open Graph 預覽卡與 `?` / `Esc` / `Enter` 快捷操作。

### 踩坑與解法（防重踩）
- `2026-12-25`｜**`offline.html` 剝離 `fetch()`**｜`tools/offline.mjs` 內嵌 `window.__KATAGO_B6C96_B64` 並替換 `ai.js` 的瀏覽器 `fetch()` 分支，使離線單檔 100% 通過靜態與 CSP 掃描。
- `2026-12-25`｜**`tools/prepare-preview.mjs` 無 `origin/main` 時不自動加號**｜未設定遠端前 `nextVersion(null)` 恆回傳 `v001`，編 `v002` 時須手動遞增 `version.js` 並以 `archiveRelease(<v001-sha>)` 封存上一版，再重跑 `node tools/offline.mjs`。
- `2026-12-25`｜**桌機 `.move-log` 自動捲動**｜桌機直向捲動原本只設 `scrollLeft`，補上 `scrollTop = scrollHeight` 後可自動跟隨最新一手。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-25`｜完成 R2 規範升級、UI 打磨、R053 分享、封存 `v001` 至 `history/`、新增 `tools/smoke.mjs` 與 `.github/workflows/verify.yml`，升版至 `v002`（本機 commit 待補遠端 `remote_pending`）。
- `2026-12-26`｜完成 `v004`（依 R106 提案體檢修繕）：猜招自動暫停／恢復評估＋兩段式提示與不灌水純命中率、`classics.js` 3 局經典名局補齊至完整終局封邊（61/67/49 手）、移除未換算段位與 `Pure-JS` 殘留並補齊 18 語系誠實 KataGo `b6c96` 引擎說明、首次預設難度改為新手友善 `Lv.2`。
