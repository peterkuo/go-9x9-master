#!/usr/bin/env node
'use strict';

// One-way UI & calibrated L1-L5 engine sync: copies shared files from sibling ../go-9x9 into go-9x9-master.
// Never writes back to ../go-9x9 and never overwrites ai.js, LICENSE, vendor/, or sw.js.
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcApp = resolve(root, '../go-9x9');

const SHARED_FILES = ['engine.js', 'classics.js', 'style.css', 'qr.js', 'pvp.js', 'download.js'];
for (const f of SHARED_FILES) {
  copyFileSync(resolve(srcApp, f), resolve(root, f));
}

// Sync calibrated L1-L5 lightweight AI as lite-ai.js (renaming global GoAI -> GoLiteAI)
const liteSrc = readFileSync(resolve(srcApp, 'ai.js'), 'utf8')
  .replaceAll('\r\n', '\n')
  .replace('const GoAI = (() => {', 'const GoLiteAI = (() => {')
  .replace('module.exports = GoAI;', 'module.exports = GoLiteAI;');
writeFileSync(resolve(root, 'lite-ai.js'), liteSrc);

// Sync & patch locales.js with Grandmaster titles & descriptions
const MASTER_LOCALE_OVERRIDES = {
  en: {
    appTitle: '9×9 Go Master',
    level6: 'Lv.6 Grandmaster',
    soloAiDesc: 'Challenge the KataGo b6c96 neural network 9×9 Grandmaster engine'
  },
  'zh-TW': {
    appTitle: '9×9 圍棋大師',
    level6: 'Lv.6 特級大師',
    soloAiDesc: '挑戰內建 KataGo b6c96 神經網路的 9×9 圍棋特級大師引擎'
  },
  'zh-CN': {
    appTitle: '9×9 围棋大师',
    level6: 'Lv.6 特级大师',
    soloAiDesc: '挑战内置 KataGo b6c96 神经网络的 9×9 围棋特级大师引擎'
  },
  ja: { appTitle: '9路囲碁マスター', level6: 'Lv.6 グランドマスター' },
  ko: { appTitle: '9×9 바둑 마스터', level6: 'Lv.6 그랜드마스터' },
  es: { appTitle: 'Maestro de Go 9×9', level6: 'Nv.6 Gran Maestro' },
  pt: { appTitle: 'Mestre de Go 9×9', level6: 'Nv.6 Grande Mestre' },
  fr: { appTitle: 'Maître de Go 9×9', level6: 'Niv.6 Grand Maître' },
  de: { appTitle: '9×9 Go-Meister', level6: 'St.6 Großmeister' },
  it: { appTitle: 'Maestro di Go 9×9', level6: 'Lv.6 Grande Maestro' },
  ru: { appTitle: 'Мастер Го 9×9', level6: 'Ур.6 Гроссмейстер' },
  tr: { appTitle: '9×9 Go Ustası', level6: 'Sv.6 Büyükusta' },
  ar: { appTitle: 'أستاذ غو 9×9', level6: 'مستوى 6 أستاذ كبير' },
  hi: { appTitle: '9×9 गो मास्टर', level6: 'स्तर 6 ग्रैंडमास्टर' },
  bn: { appTitle: '৯×৯ গো মাস্টার', level6: 'স্তর ৬ গ্র্যান্ডমাস্টার' },
  id: { appTitle: 'Master Go 9×9', level6: 'Lv.6 Grandmaster' },
  vi: { appTitle: 'Đại kiện tướng Cờ Vây 9×9', level6: 'Cấp 6 Đại kiện tướng' },
  th: { appTitle: 'เซียนโกะ 9×9', level6: 'ระดับ 6 แกรนด์มาสเตอร์' }
};

let localesCode = readFileSync(resolve(srcApp, 'locales.js'), 'utf8').replaceAll('\r\n', '\n');
const patchSnippet = `\nconst masterOverrides = ${JSON.stringify(MASTER_LOCALE_OVERRIDES, null, 2)};\nfor (const [c, ov] of Object.entries(masterOverrides)) {\n  if (messages[c]) Object.assign(messages[c], ov);\n}\n`;
localesCode = localesCode.replace('const languageNames = {', patchSnippet + '\nconst languageNames = {');
writeFileSync(resolve(root, 'locales.js'), localesCode);

// Sync & patch index.html to load lite-ai.js + vendor/katago/katago-net.js + ai.js
let html = readFileSync(resolve(srcApp, 'index.html'), 'utf8').replaceAll('\r\n', '\n');
html = html
  .replace('<title>9×9 Go</title>', '<title>9×9 Go Master</title>')
  .replace('download="go-9x9.html"', 'download="go-9x9-master.html"')
  .replace(
    '  <script defer src="./ai.js"></script>',
    '  <script defer src="./lite-ai.js"></script>\n  <script defer src="./vendor/katago/katago-net.js"></script>\n  <script defer src="./ai.js"></script>'
  );
writeFileSync(resolve(root, 'index.html'), html);

// Sync & patch app.js for go-9x9-master storage keys + async KataGo inference
let appJs = readFileSync(resolve(srcApp, 'app.js'), 'utf8').replaceAll('\r\n', '\n');
appJs = appJs
  .replace("const LANG_KEY = 'go-9x9.language';", "const LANG_KEY = 'go-9x9-master.language';")
  .replace("const LEVEL_KEY = 'go-9x9.level';", "const LEVEL_KEY = 'go-9x9-master.level';")
  .replace("const KOMI_KEY = 'go-9x9.komi';", "const KOMI_KEY = 'go-9x9-master.komi';")
  .replace("const EVAL_STRENGTH_KEY = 'go-9x9.evalStrength';", "const EVAL_STRENGTH_KEY = 'go-9x9-master.evalStrength';")
  .replaceAll("'TaiOne Go 9x9'", "'TaiOne Go 9x9 Master'")
  .replaceAll("'go-9x9-board.png'", "'go-9x9-master-board.png'")
  .replaceAll("'go-9x9-game.sgf'", "'go-9x9-master-game.sgf'")
  .replaceAll("'go-9x9-notation.txt'", "'go-9x9-master-notation.txt'")
  .replace("https://peterkuo.github.io/go-9x9/", "https://peterkuo.github.io/go-9x9-master/")
  .replace("P2P.createSession(role, 'go-9x9',", "P2P.createSession(role, 'go-9x9-master',")
  .replace("window.__go9x9CanUpdate =", "window.__go9x9MasterCanUpdate =");

const syncBlock = `  function refreshEval() {
    evalResults = [];
    if (evalOn && state.status === 'playing' && !aiThinking && canUseEval()) {
      evalResults = AI.evaluateMoves(state, 5, {
        timeMs: evalBudgetMs(),
        opponentLevel: mode === 'ai' ? aiLevel : 6
      });
    }
  }

  function renderAll() {
    refreshEval();
    updateStatus();
    if (mode === 'study') renderStudyBar();
    else if (mode === 'setup') updateSetupUI();
    else renderMoveLog();
    renderBoard();
  }

  function cancelAI() {
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    aiThinking = false;
  }

  function triggerAI() {
    if (mode !== 'ai' || state.status !== 'playing') return;
    if (state.turn === humanColor) return;
    cancelAI();
    aiThinking = true;
    updateStatus();
    aiTimer = setTimeout(() => {
      aiTimer = null;
      const move = AI.chooseMove(state, aiLevel);
      aiThinking = false;
      if (move) {
        const res = E.applyMoveIdx(state, move.idx);
        if (res.ok && res.scoring) {
          const dead = AI.estimateDeadStones(state);
          E.setDeadStonesMask(state, dead);
        }
      }
      renderAll();
    }, 50);
  }`;

const asyncBlock = `  let evalSeq = 0;
  let aiSeq = 0;

  function refreshEval() {
    evalSeq++;
    const seq = evalSeq;
    evalResults = [];
    if (!(evalOn && state.status === 'playing' && !aiThinking && canUseEval())) return;
    const snap = E.cloneState(state);
    const oppLevel = mode === 'ai' ? aiLevel : 6;
    const budget = evalBudgetMs();
    AI.evaluateMovesAsync(snap, 5, { timeMs: budget, opponentLevel: oppLevel })
      .then(res => {
        if (seq !== evalSeq || !evalOn || state.status !== 'playing') return;
        evalResults = res || [];
        updateStatus();
        renderBoard();
      })
      .catch(() => {});
  }

  function renderAll() {
    refreshEval();
    updateStatus();
    if (mode === 'study') renderStudyBar();
    else if (mode === 'setup') updateSetupUI();
    else renderMoveLog();
    renderBoard();
  }

  function cancelAI() {
    aiSeq++;
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    aiThinking = false;
  }

  function triggerAI() {
    if (mode !== 'ai' || state.status !== 'playing') return;
    if (state.turn === humanColor) return;
    cancelAI();
    const seq = aiSeq;
    aiThinking = true;
    updateStatus();
    aiTimer = setTimeout(() => {
      aiTimer = null;
      const snap = E.cloneState(state);
      AI.chooseMoveAsync(snap, aiLevel).then(move => {
        if (seq !== aiSeq) return;
        aiThinking = false;
        if (move) {
          const res = E.applyMoveIdx(state, move.idx);
          if (res.ok && res.scoring) {
            const dead = AI.estimateDeadStones(state);
            E.setDeadStonesMask(state, dead);
          }
        }
        renderAll();
      }).catch(() => {
        if (seq !== aiSeq) return;
        aiThinking = false;
        renderAll();
      });
    }, 40);
  }`;

if (!appJs.includes(syncBlock)) throw new Error('sync-ui.mjs: failed to locate syncBlock in app.js');
appJs = appJs.replace(syncBlock, asyncBlock);
writeFileSync(resolve(root, 'app.js'), appJs);

// Sync site.js and versions.js with go-9x9-master slug
let siteJs = readFileSync(resolve(srcApp, 'site.js'), 'utf8').replaceAll('\r\n', '\n')
  .replaceAll('__go9x9CanUpdate', '__go9x9MasterCanUpdate')
  .replaceAll('/go-9x9/', '/go-9x9-master/')
  .replaceAll('&t=go-9x9&', '&t=go-9x9-master&');
writeFileSync(resolve(root, 'site.js'), siteJs);

let versionsJs = readFileSync(resolve(srcApp, 'versions.js'), 'utf8').replaceAll('\r\n', '\n')
  .replaceAll('go-9x9-', 'go-9x9-master-');
writeFileSync(resolve(root, 'versions.js'), versionsJs);

// Sync icons
mkdirSync(resolve(root, 'icons'), { recursive: true });
for (const n of [180, 192, 512]) {
  copyFileSync(resolve(srcApp, `icons/app-${n}.png`), resolve(root, `icons/app-${n}.png`));
}

console.log('Synced UI & calibrated L1-L5 from ../go-9x9 into go-9x9-master.');
