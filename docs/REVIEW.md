# 產品評審團審查意見：`go-9x9-master`

> 修繕進度：已於 v003 完成 Top 3 與關鍵 Bug 修繕
> 審閱日期：2026-12-26｜審閱模式：多觀點產品評審團（唯讀審閱，未修改任何程式碼）
> 綜合評分：**80 / 100**（🟡 75-89 堪用待打磨）｜美學 84 · 介面合理性 76 · 極簡 74 · 傳播 78 · 護城河 89
> 一句總評：內核是純 JS 官方 KataGo b6c96 單檔離線奇蹟，但主畫面塞滿 12 個控件、彈窗功能對撞，還藏了載入吞錯與 FPU 視角反轉等實質漏洞。

---

## 1. 一句總評與五維短評

- **一句總評**：內核是誠意爆表的純 JS 官方 KataGo `b6c96` 單檔離線奇蹟，但外殼硬塞了 12 個常駐主頁控件、重複對切的雙彈窗，還藏著三處靜默壞掉的邊界邏輯。

| 評審維度 | 分數 | 一句短評 |
| --- | :---: | --- |
| 🎨 美學質感 | **84 / 100** | 宣紙底配木紋棋盤與立體黑白子極具無印和風，但手機版頂欄雙排折行、底部三排按鈕與 Unicode 媒體符號（`⏭`/`▶`）拉低精緻度。 |
| 🖐️ 互動／介面合理性 | **76 / 100** | 雙排點擊容錯 ≥44px 且殘局／打譜／對戰分工完整，但存在 KataGo 載入吞錯卡死、MCTS FPU 視角反轉、P2P 宣稱斷線重連實為空殼與鍵盤無法落子等實質破洞。 |
| ✂️ 80/20 極簡克制 | **74 / 100** | 主頁常駐語系選單與「評估強度」下拉選單（只差 5 vs 16 次神經評分），且「模式」與「分享／存取棋譜」功能重疊對撞。 |
| 🚀 病毒傳播與分享 | **78 / 100** | R053 乾淨網址分享、棋盤 PNG 與 QR SVG 皆到位，但終局勝利條旁的 `#shareResultBtn` 只會呆呆分享空首頁文案，浪費炫耀戰果的黃金瞬間。 |
| 🛡️ 差異化護城河 | **89 / 100** | 免 WASM/COOP/COEP、1.96 MB FP16 KataGo `b6c96`＋2.90 MB `file://` 單檔離線＋校準 L1–L5＋4 碼 P2P 與 8 人觀戰，在同類網頁圍棋中極具殺傷力。 |

---

## 2. 七問直擊

### 一、賣點是什麼？
- **核心賣點**：**零伺服器、零外掛、`file://` 離線單檔可跑的官方 KataGo `b6c96` 9×9 圍棋全功能道場**（對奕 L1–L6、勝率目差分析、12 題定石詰棋打譜與猜下一手、自由擺盤、SGF 存讀、免帳號 4 碼 P2P 連線與 8 人觀戰）。
- **誰最受益**：想在捷運高鐵或無網環境下用手機隨時殺一盤高水準 9 路、順便開 KataGo 驗算哪手敗招的業餘棋友；或圍棋老師在課堂直接投屏擺詰棋、讓學生掃 QR Code 接手對戰。
- **定位模糊點**：產品標題 `#appTitle` 只寫 `9×9 Go`，而 `#modesDialog` 內 `#soloAiBtn` 的 HTML 後備說明甚至還留著舊版 `"Play against the 6-level MCTS + RAVE 9×9 Go engine"`，沒有在第一眼把「內建真 KataGo `b6c96` 神經網路」這個最大殺手鐧講透。

### 二、功能有達到宣稱嗎？（功能核實）
逐行比對 `README.md`、`docs/HANDOFF.md`、`index.html` 與 JS 實作後，多數核心功能（SGF 雙向解析、Chinese Area Scoring＋Positional Superko、D4 對稱特徵編碼、1.96 MB FP16 純 JS 推論、`offline.html` 內嵌權重、QR `<svg>` 本地渲染）皆為**真材實料**，但核出 **5 處具體漏接／演算法／假宣稱問題**：

1. **【演算法漏洞】`ai.js` `runNeuralMCTS` 的 FPU 視角反轉**：
   - `ai.js` 第 147–158 行反向傳播正確地每層翻轉勝率（`w = 1 - w`），因此第 1 層子節點 `ch1.valueSum` 存的是「輪到根節點玩家」的勝率；第 2 層 `ch2.valueSum` 存的是「根節點對手」的勝率。
   - 但第 97 行選擇階段計算未探索子節點的 FPU 時卻寫 `fpu = Math.max(0.05, (node.valueSum / node.visits) - 0.18)`。當搜索走到深度 1（對手回合）時，`node.valueSum / node.visits` 存的是**我方勝率**而非**對手勝率**，導致對手局勢大好時 FPU 反而悲觀壓到 `0.05`、對手快輸時 FPU 卻極度樂觀！且 `root.valueSum` 初始化時存入己方 `rootOut.winRate`，反傳時又疊加進對手視角的 `1 - leafWinForMover`，使根節點 FPU 基準混雜。
2. **【錯誤吞併卡死】`ai.js` `ensureModelLoaded()` 與 `app.js` 靜默 `.catch(() => {})`**：
   - `ai.js` 第 20 行快取了 `loadPromise`，若網路瞬斷導致 `./vendor/katago/kata1-b6c96.fp16.bin`（1.96 MB）首次 `fetch` 失敗，**`loadPromise` 永遠不會清回 `null`**。
   - 同時 `app.js` 第 497 行（`refreshEval`）與第 530 行（`triggerAI`）皆以 `.catch(() => {})` 直接吞掉錯誤，只重置 `aiThinking = false`。結果畫面無任何 Toast 提示，棋局停在 AI 回合、只冒出 `#resumeAiBtn`（`▶ Let AI move`），且往後每次點擊都會打到同一顆已 Rejected 的 `loadPromise`，非重新整理無法恢復。
3. **【規格未實作（假宣稱）】`pvp.js` 的「房客自動斷線重連（guest auto-reconnect）」**：
   - `pvp.js` 檔頭註解明確宣稱 `"Includes heartbeat liveness, guest auto-reconnect, up to 8 read-only live spectators"`，第 118–119 行也宣告了 `guestReconnectTimer` 與 `guestReconnectAttempts`，第 156 行還做了歸零、`close()` 做了 `clearTimeout`。
   - 但全檔**完全沒有任何觸發 `guestReconnectTimer` 重連的實作**：`dc.onclose` 與 `pc.onconnectionstatechange` 只通知 `disconnected`，`ws.onclose` 在 `!everConnected` 後就停止重試，房客一旦切換 App 或短暫斷網即永久掉線。
4. **【邏輯不一致】雙 Pass 數子時未確保載入 KataGo Ownership**：
   - `README.md` 與 `HANDOFF.md` 均主打「KataGo `b6c96` 9×9 Ownership dead-stone estimation」，但 `app.js` 第 525 行與第 734 行是**同步呼叫** `AI.estimateDeadStones(state)`。若玩家在預設 L3（L1–L5 走 `lite-ai.js`）下完一盤且從未按過「◎ 評估」，此時 `Net.isLoaded()` 為 `false`，系統會默默降級回舊版 MC 隨機模擬標記死子，而無法享受到 KataGo Ownership 精準判斷。
5. **【名實落差小提醒】`evaluateMoves` 節點數與 `evalStrengthSelect` 的實際差異**：
   - `ai.js` 第 188 行將 `fast / deep / ultra`（200ms / 450ms / 950ms）直接硬映射成 `5 / 10 / 16` 次神經網路評估（其中含 1 次根節點）。在 `fast` 模式下只展開 4 次子節點評估，畫面上同時顯示前 5 個候選點圓圈時，第 5 名永遠是 `visits = 0` 的未探索節點；且 L6 也僅跑 12 次評估（同步阻塞主執行緒最高約 850ms）。雖然 `b6c96` 單靠策略/價值頭在 9 路已有壓制 L5 的棋力，但主畫面為這 5 vs 16 次評估放一顆常駐下拉選單，體感差別極小。

### 三、操作方式、任務流程與介面配置合理且最佳化了嗎？
- **端到端主流程診斷**：
  - **打開 → 落子**：首屏 1 秒即可在 `E5` 落子，無遮罩、無登入牆，AI（L1–L5 瞬出、L6 約 0.4–0.8 秒）回饋明確。
  - **評估 → 數子 → 分享**：點擊 `#evalBtn` 即在棋盤畫出勝率圈並在 `#statusMeta` 顯示最佳手與目差；雙 Pass 後顯示 `#scoringBanner`（點棋子串直接標記死活並即時重算點目）非常順手；但終局後 `#statusBar` 出現的 `#shareResultBtn`（文案只寫 `Share`）直接呼叫 `shareCleanApp()`，**無法分享剛才那盤對局的棋盤截圖或成績**，玩家若想發棋譜圖給朋友還得另外去按右上角 `#quickShareBtn` 再找 `Share board image + link`，流程斷鏈。
  - **雙彈窗迷路（Modes vs I/O vs Share）**：點擊右下角 `☰ Modes` 會打開 7 項大選單（`#modesDialog`），其中第 5 項是 `Save / load SGF & notation`（開 `#ioDialog`），第 6 項是 `Share & notation`（其實只是轉按右上角的 `#quickShareBtn` 開 `#shareDialog`）。`Copy SGF` 在這兩個彈窗各自重複出現一次，名字都叫 `notation`，新手必困惑該點哪一個。
- **手機單手拇指熱區與防誤觸**：
  - 高頻動作（悔棋、前進、換邊、Pass、評估、新局、模式）都在下半部 `#playBar`，按鈕高度齊一 `44px`，做得很好。
  - 但 `#playBar` 在 390px 手機上佔了 **3 整排**，加上頂部 `.topbar` 在 `<=440px` 時 `.top-controls` 自動折成第 2 排（約 92px 高），螢幕較短的手機（如 iPhone SE 667px）底部很容易貼邊甚至需要微捲。
  - **危險鍵缺保護**：在殘局擺盤模式 `#setupBar` 中，`#setupClearBtn`（「清空棋盤」）就擺在 `Cancel` 和 `Start playing` 旁邊，按下後**沒有任何確認也沒有 Undo**（連 `setupBackupState` 都只綁在 `Cancel` 上），拇指誤觸整盤心血歸零。
  - **打譜模式手機擠壓**：`#studyBar` 的 `.study-controls` 硬切 `repeat(5, minmax(0, 1fr))` 把「首手／上一手／自動播放／下一手／評估」5 顆帶圖示＋文字的按鈕塞在 342px 寬度內（每顆僅 ~63px），中文勉勉強強、英文 `Evaluate` 或德法文必然被 `text-overflow: ellipsis` 截字。
- **桌面鍵盤與無障礙**：
  - 已支援 `?` 開說明、`Esc` 關錯誤橫幅、背景點擊關 dialog 與 `:focus-visible`。
  - **嚴重缺漏**：`#boardSvg` 雖標註 `role="application"`，卻沒有 `tabindex="0"` 與方向鍵／Enter 落子邏輯，純鍵盤使用者能一路 Tab 逛遍所有按鈕，卻唯獨下不了棋。

### 四、KISS 了嗎？最簡了嗎？
**距離真正的 80/20 還有明顯減法空間**，首屏常駐了 **12 個可互動控件**（頂欄 4 個＋底部 8 個），其中三個明顯不該長期佔據主畫面：
1. **頂欄 `#language`（18 語系選單）**：用戶一生只選一次語言（多數時候自動偵測已搞定），卻常駐在每局最珍貴的右上角，還害 `<=440px` 手機頂欄被迫折成兩行。**應收進「？」說明彈窗頂部或底部**。
2. **底部 `#evalStrengthSelect`（Fast / Deep / Maximum）**：在玩家根本沒開啟「◎ 評估」的 80% 時間裡，它仍佔據了將近半排寬度，且在研究模式 `#studyBar` 反而消失（無法在研究模式調整強度）。應該收進「？」設定區，或僅在 `evalOn === true` 時於狀態列旁展開切換膠囊。
3. **「？」說明文字與彈窗去重**：`#modesDialog` 的 `Share & notation` 與右上 `#quickShareBtn` 功能完全重複，直接刪去該項並將 `#ioDialog`（存取）與 `#shareDialog`（分享）邊界講白即可。

### 五、有更好的做法嗎？
1. **Web Worker 釋放主執行緒＋預熱權重**：將 `katago-net.js` 與 `ai.js` 的推論移至 Blob/Inline Worker（若 `file://` 環境不支援則安全退回主執行緒），L6 與評估思考時棋盤完全不卡頓；同時在遊戲進入第 10 手或背景空閒時靜默預載 `1.96 MB` 權重，徹底消除雙 Pass 數子或首次點評估的延遲。
2. **主畫面「2 排極簡佈局」**：頂欄收掉 `#language` 後，手機單行就能放下「標題＋版號＋AI 段位＋分享＋？」；底部收掉 `#evalStrengthSelect` 後，可濃縮為「核心棋步 4 鍵（悔棋／前進／換邊／Pass）」＋「功能 3 鍵（◎ 評估／↺ 新局／☰ 模式）」，整塊棋盤往上提、單手視野更舒爽。
3. **研究模式猜一手防劇透連動**：當 `#studyGuessBtn`（「猜下一手」）開啟時，自動暫時隱藏或鎖定 `#studyEvalBtn`，避免神經網路圓圈直接把正解畫在棋盤上破梗。

---

## 3. 六大評審犀利點評

- 🎨 **美學與視覺總監**：和紙暖白配木紋棋盤與立體碁石的質感是同級頂尖，但 `#playBar` 與 `#studyBar` 直接裸寫 `⏭`、`▶`、`◀` 等 Unicode 符號而不像 `#quickShareBtn` 用內聯 SVG，在 iOS/Android 上極容易變成突兀的藍色系統 Emoji 方塊，破壞整套無印氣質。
- 🖐️ **互動／流程與介面合理性審查員**：`pvp.js` 寫了斷線重連變數卻沒寫重連邏輯、`ai.js` 把失敗的 `loadPromise` 鎖死又吞掉例外、`#setupClearBtn` 旁邊沒保護一按就清空整盤——這幾個都是真實用戶會踩到的悶虧，必須修在視覺打磨前面。
- ✂️ **80/20 減法極簡師**：一打開首屏要面對「AI 段位＋語系＋分享＋？」加底下「悔棋／前進／換邊／Pass／評估／評估強度／新局／模式」，整整 12 個按鈕！把 `#language` 和 `#evalStrengthSelect` 掃出主畫面，再砍掉 `#modesDialog` 裡重複的 `Share & notation`，整個介面立刻呼吸感倍增。
- 🚀 **病毒傳播與分享顧問**：R053 乾淨網址規則守得漂亮，但終局勝利時跳出來的 `#shareResultBtn` 按下去居然只分享冷冰冰的 App 介紹文字！贏了 L6 大師卻不能一鍵跳出「棋盤戰果 PNG 截圖＋乾淨推薦連結」，傳播率至少少了一半。
- 😈 **魔鬼代言人**：你拿「KataGo `b6c96` 神經網路 PUCT MCTS」當最大招牌，結果 L6 每步其實只跑 12 次神經評估、`fast` 評估甚至只跑 5 次（第 5 個建議點 0 訪問），且 FPU 還算反了；在 9 路靠網路先驗硬撐還行，但懂行的棋友打開 Console 一看會覺得有點言過其實。
- 🎯 **領域／目標族群專家**：9×9 圍棋的精華就在「一盤 5 分鐘、隨開隨殺、隨時開 KataGo 抓大龍死活與覆盤」。目前 12 題名局與詰棋庫非常對味、P2P 與 8 人觀戰也切中教學痛點，只要把猜題防劇透與擺盤防誤清空補齊，就是極佳的隨身 9 路教練。

> **評審團觀點衝突點**：**減法極簡師**要求把 `#evalStrengthSelect` 徹底藏進「？」或乾脆砍掉只留一檔最佳預算；但**領域專家**認為高段棋友覆盤時偶爾需要 `Maximum (950ms)` 深算複雜對殺，建議折衷為**平時隱藏、僅在開啟 `◎ 評估` 時於狀態欄出現一顆可點擊切換的輕量膠囊（Fast / Deep / Max）**，兼顧 80/20 潔癖與進階深算需求。

---

## 4. 🏆 Top 3 最該改的高槓桿升級建議

1. **【修 Bug＋止損】清除主頁多餘雙下拉，並修補 KataGo 載入吞錯與 FPU 視角錯位**
   - **具體位置**：`index.html`（`#language`、`#evalStrengthSelect`、`#soloAiBtn` 後備文案）、`ai.js`（`ensureModelLoaded`、`runNeuralMCTS`）、`app.js`（`triggerAI`、`refreshEval`）。
   - **為何扣分與改了多爽**：
     1. 將 `#language` 移入 `#helpDialog`、將 `#evalStrengthSelect` 收進狀態列或 `#helpDialog`（僅 `evalOn` 時顯示），手機 `.topbar` 立刻回歸單行、`.action-bar` 縮減為乾淨兩排，首屏清爽度與棋盤視野同步大漲。
     2. `ai.js` `ensureModelLoaded()` 失敗時重設 `loadPromise = null` 並於 `app.js` `triggerAI`/`refreshEval` 顯示具體 Toast（必要時降級回 `Lite` 應急，不再卡死）；修正 `runNeuralMCTS` 深度 1 以上的 FPU 視角（改用 `1 - (node.valueSum / node.visits)` 或儲存節點行動方勝率），並將預設 `fast/deep/ultra` 最低評估數調高或整併。
2. **【補齊實作＋防誤觸】實作 `pvp.js` 斷線重連、修正 `#shareResultBtn` 與擺盤「清空」保護**
   - **具體位置**：`pvp.js`（`guestReconnectTimer`）、`app.js`（`#shareResultBtn`、`#setupClearBtn`）、`index.html`（`#modesDialog` 移除重複的 `#notationModeBtn`）。
   - **為何扣分與改了多爽**：
     1. 讓 `#shareResultBtn` 改為開啟 `#shareDialog`（或直接觸發 `#shareBoardBtn` 並高亮「分享本 App」雙軌），終局炫耀不再只有乾巴巴的 URL。
     2. 補完 `pvp.js` 已宣告卻未接線的房客自動重連，並將雙 Pass 數子改為先 `await AI.ensureModelLoaded()` 再做 Ownership 死活判斷，讓 L1–L5 玩家也享有精準的 KataGo 數子。
     3. `#setupClearBtn` 加入「點兩下確認」或把清盤前盤面存入暫存供一鍵復原，徹底消除殘局擺到一半手滑全毀的焦慮；同時刪去 `#modesDialog` 內多餘的 `Share & notation`（#notationModeBtn）。
3. **【細節打磨】替換全站 Unicode 媒體圖示為一致 SVG、加寬手機打譜鍵並補上棋盤鍵盤操作**
   - **具體位置**：`index.html`（`#playBar`、`#studyBar` 按鈕圖示）、`style.css`（`.study-controls` 在 `<440px` 改為合適欄數或只留圖示/短標籤）、`app.js`（`#boardSvg` 加入 `tabindex="0"` 與方向鍵/Enter 游標）。
   - **為何扣分與改了多爽**：消除 iOS/Android Safari 把 `⏭`/`▶` 變成藍色方塊 emoji 的風險，確保全站無印視覺一致性，同時讓打譜按鈕在 390px 手機不再被截字、純鍵盤也能完整下完一盤棋。

---

## 5. 💎 最值得保留、千萬別改壞的原亮點

- **純 JS KataGo `b6c96` 單檔離線架構（`katago-net.js`＋`offline.html`）**：預折疊 BatchNorm 的 `1.96 MB` FP16 權重＋零 WASM/COOP/COEP 依賴，讓 `file://` 直接雙擊打開就能跑真正神經網路與 9×9 Ownership 死活分析，這是整個專案最稀缺的護城河。
- **桌面雙欄／手機單欄的棋盤主體與無印視覺系統**：`#f4f1e8` 暖紙底、`#38574a` 深森綠強調色、SVG 木紋棋盤與立體黑白子、`tabular-nums` 等寬不抖動數字，以及頂欄純文字 `v002 by TaiOne`。
- **完整且嚴謹的圍棋規則引擎與雙人公平機制**：`engine.js` 的 Chinese Area Scoring + Positional Superko + D4 對稱 + 雙 Pass 點目確認、`pvp.js` 嚴格封包校驗＋電腦輔助同意橫幅（`#pvpConsentBanner`），以及 `schemaVersion: 1` 偏好降級＋`#errorEscape` 全局自救逃生門。

---

## 6. 📋 給開發窗口的討論起手式（精準改版指令）

> 建議請 `go-9x9-master` 開發窗口依序評估以下三階段微調（同時注意 `docs/KNOWLEDGE.md` 提及與上游 `go-9x9` 的單向同步界線，避免下次同步被覆蓋）：
> 1. **【P0 修復】** 修正 `ai.js` `ensureModelLoaded()` 失敗時重設 `loadPromise = null` 並於 `app.js` `triggerAI`/`refreshEval` 顯示錯誤 Toast（可選退回 `Lite`）；修正 `ai.js` `runNeuralMCTS()` 深度 ≥1 的 FPU 勝率視角錯位；將 `handlePass`/`triggerAI` 進 `scoring` 時的死子估算改為先確保模型載入再執行 KataGo Ownership；補完 `pvp.js` 既有的 `guestReconnectTimer` 斷線重連或移除該宣稱。
> 2. **【P1 減法與流程整合】** 將頂欄 `#language` 收進 `#helpDialog`（讓 `<=440px` 頂欄維持單行），將 `#evalStrengthSelect` 改為僅在 `evalOn` 時呈現或收進 `#helpDialog`；刪除 `#modesDialog` 內與 `#quickShareBtn` 重複的 `#notationModeBtn`；更新 `#soloAiBtn` 後備文案提及 KataGo `b6c96`；讓終局 `#shareResultBtn` 開啟 `#shareDialog` 方便一鍵匯出棋盤圖＋分享本 App；為 `#setupClearBtn` 加上二次確認或復原機制。
> 3. **【P2 質感一致性】** 將 `#playBar` 與 `#studyBar` 的 Unicode 符號（`↶ ↷ ⇅ ⏭ ◎ ↺ ☰ ⏮ ◀ ▶`）統一改為輕量內聯 SVG 防呆系統 Emoji 化；調整 `<440px` 下 `.study-controls` 佈局避免 5 欄擠壓截字；為 `#boardSvg` 補上 `tabindex="0"` 與方向鍵游標落子支援。
