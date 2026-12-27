'use strict';

(() => {
  const E = GoEngine;
  const AI = GoAI;
  const Classics = GoClassics;
  const P2P = GoP2P;

  const PREFS_KEY = 'go-9x9-master.prefs';
  const PREFS_SCHEMA = 1;
  const LANG_KEY = 'go-9x9-master.language';
  const LEVEL_KEY = 'go-9x9-master.level';
  const KOMI_KEY = 'go-9x9-master.komi';
  const EVAL_STRENGTH_KEY = 'go-9x9-master.evalStrength';

  // DOM Elements
  const $ = id => document.getElementById(id);
  const el = {
    appTitle: $('appTitle'),
    modeBadge: $('modeBadge'),
    version: $('version'),
    levelSelect: $('levelSelect'),
    language: $('language'),
    quickShareBtn: $('quickShareBtn'),
    help: $('help'),
    turnDot: $('turnDot'),
    statusText: $('statusText'),
    capturesInfo: $('capturesInfo'),
    resumeAiBtn: $('resumeAiBtn'),
    backToStudyBtn: $('backToStudyBtn'),
    localAssistSelect: $('localAssistSelect'),
    pvpRulesBtn: $('pvpRulesBtn'),
    shareResultBtn: $('shareResultBtn'),
    statusMeta: $('statusMeta'),
    scoringBanner: $('scoringBanner'),
    scoringHeadline: $('scoringHeadline'),
    scoringScoreLine: $('scoringScoreLine'),
    resumePlayBtn: $('resumePlayBtn'),
    confirmScoreBtn: $('confirmScoreBtn'),
    pvpConsentBanner: $('pvpConsentBanner'),
    pvpConsentText: $('pvpConsentText'),
    pvpAcceptBtn: $('pvpAcceptBtn'),
    pvpDeclineBtn: $('pvpDeclineBtn'),
    moveLog: $('moveLog'),
    boardWrap: $('boardWrap'),
    evalBar: $('evalBar'),
    evalBarFill: $('evalBarFill'),
    boardSvg: $('boardSvg'),
    playBar: $('playBar'),
    undoBtn: $('undoBtn'),
    redoBtn: $('redoBtn'),
    swapBtn: $('swapBtn'),
    passBtn: $('passBtn'),
    evalBtn: $('evalBtn'),
    evalStrengthSelect: $('evalStrengthSelect'),
    newGameQuickBtn: $('newGameQuickBtn'),
    menuBtn: $('menuBtn'),
    setupBar: $('setupBar'),
    setupBrushBlack: $('setupBrushBlack'),
    setupBrushWhite: $('setupBrushWhite'),
    setupBrushEmpty: $('setupBrushEmpty'),
    setupTurnBtn: $('setupTurnBtn'),
    setupKomiBtn: $('setupKomiBtn'),
    setupShareBtn: $('setupShareBtn'),
    setupClearBtn: $('setupClearBtn'),
    setupCancelBtn: $('setupCancelBtn'),
    setupStartBtn: $('setupStartBtn'),
    studyBar: $('studyBar'),
    studyTitle: $('studyTitle'),
    studyNote: $('studyNote'),
    studyMoves: $('studyMoves'),
    studyFirstBtn: $('studyFirstBtn'),
    studyPrevBtn: $('studyPrevBtn'),
    studyPlayBtn: $('studyPlayBtn'),
    studyPlayLabel: $('studyPlayLabel'),
    studyNextBtn: $('studyNextBtn'),
    studyEvalBtn: $('studyEvalBtn'),
    studyGuessBtn: $('studyGuessBtn'),
    studyHintBtn: $('studyHintBtn'),
    studyTakeoverBtn: $('studyTakeoverBtn'),
    studyShareBtn: $('studyShareBtn'),
    studyListBtn: $('studyListBtn'),
    studyExitBtn: $('studyExitBtn'),
    studyStatus: $('studyStatus'),
    helpDialog: $('helpDialog'),
    newGameDialog: $('newGameDialog'),
    newGameBtn: $('newGameBtn'),
    newGameSideRow: $('newGameSideRow'),
    optSideBlack: $('optSideBlack'),
    optSideWhite: $('optSideWhite'),
    modesDialog: $('modesDialog'),
    soloAiBtn: $('soloAiBtn'),
    pvpModeBtn: $('pvpModeBtn'),
    studyLibraryBtn: $('studyLibraryBtn'),
    endgameBtn: $('endgameBtn'),
    ioModeBtn: $('ioModeBtn'),
    resignMenuBtn: $('resignMenuBtn'),
    studyDialog: $('studyDialog'),
    studySearch: $('studySearch'),
    studyCats: $('studyCats'),
    studyList: $('studyList'),
    ioDialog: $('ioDialog'),
    ioCopySgfBtn: $('ioCopySgfBtn'),
    ioCopyMovesBtn: $('ioCopyMovesBtn'),
    ioDownloadSgfBtn: $('ioDownloadSgfBtn'),
    ioDownloadTxtBtn: $('ioDownloadTxtBtn'),
    ioImportInput: $('ioImportInput'),
    ioImportBtn: $('ioImportBtn'),
    shareDialog: $('shareDialog'),
    shareRoomBox: $('shareRoomBox'),
    shareRoomLinkBtn: $('shareRoomLinkBtn'),
    shareRoomQrBtn: $('shareRoomQrBtn'),
    shareRoomDesc: $('shareRoomDesc'),
    shareAppBtn: $('shareAppBtn'),
    shareBoardBtn: $('shareBoardBtn'),
    showQrBtn: $('showQrBtn'),
    copyShareUrlBtn: $('copyShareUrlBtn'),
    copyNotationBtn: $('copyNotationBtn'),
    qrDialog: $('qrDialog'),
    qrBox: $('qrBox'),
    qrCaption: $('qrCaption'),
    pvpDialog: $('pvpDialog'),
    pvpLobbyView: $('pvpLobbyView'),
    pvpActiveView: $('pvpActiveView'),
    pvpTabCreate: $('pvpTabCreate'),
    pvpTabJoin: $('pvpTabJoin'),
    pvpTabLocal: $('pvpTabLocal'),
    pvpPaneCreate: $('pvpPaneCreate'),
    pvpPaneJoin: $('pvpPaneJoin'),
    pvpPaneLocal: $('pvpPaneLocal'),
    pvpKomiSelect: $('pvpKomiSelect'),
    pvpAssistSelect: $('pvpAssistSelect'),
    pvpCreateBtn: $('pvpCreateBtn'),
    pvpCodeInput: $('pvpCodeInput'),
    pvpJoinBtn: $('pvpJoinBtn'),
    pvpLocalKomiSelect: $('pvpLocalKomiSelect'),
    pvpLocalAssistSelect: $('pvpLocalAssistSelect'),
    pvpStartLocalBtn: $('pvpStartLocalBtn'),
    pvpCodeDisplay: $('pvpCodeDisplay'),
    pvpQrBox: $('pvpQrBox'),
    pvpModalStatus: $('pvpModalStatus'),
    pvpMidAssistRow: $('pvpMidAssistRow'),
    pvpMidAssistSelect: $('pvpMidAssistSelect'),
    pvpCopyBtn: $('pvpCopyBtn'),
    pvpLeaveBtn: $('pvpLeaveBtn'),
    pvpErrorText: $('pvpErrorText'),
    errorEscape: $('errorEscape'),
    errorEscapeMsg: $('errorEscapeMsg'),
    errorResetBtn: $('errorResetBtn'),
    errorReloadBtn: $('errorReloadBtn'),
    errorDismissBtn: $('errorDismissBtn'),
    appToast: $('appToast')
  };

  // App State
  let langPref = 'auto';
  let lang = 'en';
  let aiLevel = 2;
  let defaultKomi = E.DEFAULT_KOMI;
  let evalStrength = 'deep';
  let humanColor = E.BLACK;
  let mode = 'ai'; // 'ai' | 'local' | 'online' | 'spectate' | 'study' | 'setup'
  let state = E.createState({ komi: defaultKomi });
  let hoverIdx = -1;
  let kbIdx = -1;
  let evalOn = false;
  let evalResults = [];
  let aiThinking = false;
  let aiTimer = null;

  // Setup mode state
  let setupBrush = E.BLACK;
  let setupBackupState = null;
  let setupClearPending = false;
  let setupClearTimer = null;

  // Study mode state
  let studyItem = null;
  let studyMoves = [];
  let studyIndex = 0;
  let studyPlayTimer = null;
  let studyGuessMode = false;
  let evalPausedByGuess = false;
  let studyHintStage = 0;
  let studyPlyUsedHint = false;
  let studyPlyHadWrong = false;
  let studyGuessStats = { pureHits: 0, totalPlies: 0, wrongTries: 0, hintsUsed: 0 };
  let studyReturnSnapshot = null;
  let studyCategory = 'all';

  // Two-player & P2P state
  let assistRule = 'off'; // 'off' | 'both' | 'black' | 'white'
  let pvpSession = null;
  let pvpMyColor = E.BLACK;
  let pvpRoomCode = '';
  let pvpSpectatorCount = 0;
  let pendingAssistProposal = null;
  let scoreRev = 0;
  let myScoreAgreed = false;
  let peerScoreAgreed = false;

  // Storage helpers (strictly getItem/setItem/removeItem for archive isolation)
  function safeGet(k, fb) {
    try { return localStorage.getItem(k) ?? fb; } catch { return fb; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, String(v)); } catch {}
  }
  function safeRemove(k) {
    try { localStorage.removeItem(k); } catch {}
  }

  function validLangPref(v) {
    return v === 'auto' || (typeof v === 'string' && Boolean(messages[v]));
  }
  function validEvalStrength(v) {
    return v === 'fast' || v === 'deep' || v === 'ultra';
  }
  function validKomi(v) {
    const n = Number(v);
    return Number.isFinite(n) && E.KOMI_OPTIONS.includes(n) ? n : E.DEFAULT_KOMI;
  }

  let bgTheme = 'warm';
  let bgCustom = '#f4f1e8';
  const BG_PRESETS = {
    warm: { bg: '#f4f1e8', surface: '#fbf9f3', surface2: '#ece7da', ink: '#2c2a26', muted: '#5f5b53', line: '#dad4c5', accent: '#38574a', accentInk: '#f7f5ee', danger: '#9f352b', dark: false },
    parchment: { bg: '#dfd9cb', surface: '#e8e2d5', surface2: '#d5cebe', ink: '#27231e', muted: '#524b41', line: '#c4bba8', accent: '#355245', accentInk: '#ffffff', danger: '#9b2c23', dark: false },
    sage: { bg: '#d3dfd4', surface: '#dfe9e0', surface2: '#c8d6c9', ink: '#1e2820', muted: '#465448', line: '#b4c6b6', accent: '#2c5540', accentInk: '#ffffff', danger: '#9b2c23', dark: false },
    slate: { bg: '#d4dce3', surface: '#e0e7ed', surface2: '#c8d2dc', ink: '#1d252d', muted: '#47535f', line: '#b2beca', accent: '#2b4f6e', accentInk: '#ffffff', danger: '#9b2c23', dark: false },
    walnut: { bg: '#231f1b', surface: '#2e2923', surface2: '#3a332b', ink: '#f3ece0', muted: '#c2b6a3', line: '#4d443a', accent: '#7da68d', accentInk: '#141c17', danger: '#e06c62', dark: true },
    charcoal: { bg: '#161918', surface: '#202523', surface2: '#2a312e', ink: '#eef1ed', muted: '#b1bbb5', line: '#3b4440', accent: '#7bb396', accentInk: '#111814', danger: '#e06c62', dark: true }
  };
  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }
  function relLum([r, g, b]) {
    const f = c => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function deriveCustomPalette(hex) {
    const rgb = hexToRgb(hex) || [244, 241, 232];
    const dark = relLum(rgb) < 0.32;
    const sh = d => rgbToHex(rgb[0] + d, rgb[1] + d, rgb[2] + d);
    return {
      bg: rgbToHex(...rgb),
      surface: sh(dark ? 14 : 11),
      surface2: sh(dark ? 26 : -14),
      ink: dark ? '#f2f0eb' : '#1f1d1a',
      muted: dark ? '#c2beb5' : '#4a4640',
      line: sh(dark ? 44 : -32),
      accent: dark ? '#7cb396' : '#2f5242',
      accentInk: dark ? '#101814' : '#ffffff',
      danger: dark ? '#e06c62' : '#9f352b',
      dark
    };
  }
  function applyBgTheme(key, customHex) {
    const p = key === 'custom' ? deriveCustomPalette(customHex) : (BG_PRESETS[key] || BG_PRESETS.warm);
    const rs = document.documentElement.style;
    rs.setProperty('--bg', p.bg);
    rs.setProperty('--surface', p.surface);
    rs.setProperty('--surface-2', p.surface2);
    rs.setProperty('--btn', p.surface);
    rs.setProperty('--btn-active', p.surface2);
    rs.setProperty('--ink', p.ink);
    rs.setProperty('--muted', p.muted);
    rs.setProperty('--line', p.line);
    rs.setProperty('--border', p.line);
    rs.setProperty('--accent', p.accent);
    rs.setProperty('--accent-ink', p.accentInk);
    rs.setProperty('--danger', p.danger);
    rs.setProperty('--banner-bg', p.dark ? '#23342c' : '#edf3ef');
    rs.setProperty('--banner-border', p.dark ? '#3f5f4f' : '#b5c9be');
    rs.setProperty('--error-bg', p.dark ? '#3d2523' : '#fdf6f5');
    rs.setProperty('--error-border', p.dark ? '#8a433d' : '#c99a94');
    document.body.dataset.bgDark = p.dark ? '1' : '0';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', p.bg);
    for (const sw of document.querySelectorAll('.bg-swatch')) {
      sw.setAttribute('aria-checked', sw.dataset.bgTheme === key ? 'true' : 'false');
    }
    const picker = $('bgColorPicker');
    if (picker) picker.value = key === 'custom' && /^#[0-9a-f]{6}$/i.test(customHex || '') ? customHex : p.bg;
  }

  function loadPrefs() {
    const validBg = new Set(['warm', 'parchment', 'sage', 'slate', 'walnut', 'charcoal', 'custom']);
    let parsed = null;
    const raw = safeGet(PREFS_KEY, '');
    if (raw) {
      try {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object' && obj.schemaVersion === PREFS_SCHEMA) {
          parsed = obj;
        }
      } catch {
        parsed = null;
      }
    }
    const langVal = parsed && validLangPref(parsed.lang) ? parsed.lang : safeGet(LANG_KEY, 'auto');
    const levelRaw = parsed ? parsed.level : safeGet(LEVEL_KEY, '2');
    const komiRaw = parsed ? parsed.komi : safeGet(KOMI_KEY, String(E.DEFAULT_KOMI));
    const evalRaw = parsed ? parsed.evalStrength : safeGet(EVAL_STRENGTH_KEY, 'deep');
    return {
      langPref: validLangPref(langVal) ? langVal : 'auto',
      aiLevel: Math.max(1, Math.min(6, Math.round(Number(levelRaw) || 2))),
      defaultKomi: validKomi(komiRaw),
      evalStrength: validEvalStrength(evalRaw) ? evalRaw : 'deep',
      bgTheme: parsed && validBg.has(parsed.bgTheme) ? parsed.bgTheme : 'warm',
      bgCustom: parsed && typeof parsed.bgCustom === 'string' && /^#[0-9a-f]{6}$/i.test(parsed.bgCustom) ? parsed.bgCustom : '#f4f1e8'
    };
  }

  function savePrefs() {
    const payload = {
      schemaVersion: PREFS_SCHEMA,
      lang: langPref,
      level: aiLevel,
      komi: defaultKomi,
      evalStrength,
      bgTheme,
      bgCustom
    };
    safeSet(PREFS_KEY, JSON.stringify(payload));
    safeSet(LANG_KEY, langPref);
    safeSet(LEVEL_KEY, aiLevel);
    safeSet(KOMI_KEY, defaultKomi);
    safeSet(EVAL_STRENGTH_KEY, evalStrength);
  }

  // Global error escape hatch (friendly self-recovery without breaking normal UI)
  function showErrorEscape() {
    if (!el.errorEscape) return;
    if (el.errorEscapeMsg) el.errorEscapeMsg.textContent = t('errBannerText');
    el.errorEscape.hidden = false;
  }
  window.addEventListener('error', () => { showErrorEscape(); });
  window.addEventListener('unhandledrejection', () => { showErrorEscape(); });

  // Translation helper
  function t(key, vars) {
    const dict = messages[lang] || messages.en;
    let s = dict[key] || (messages.en && messages.en[key]) || '';
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        s = s.replaceAll('{' + k + '}', String(v));
      }
    }
    return s;
  }

  // Toast near trigger element (top-layer popover="manual", 1.8s smooth fade, zero layout shift)
  let toastTimer = null;
  let toastHideTimer = null;
  function showToast(text, anchorEl) {
    const box = el.appToast;
    if (!box) return;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    if (toastHideTimer) { clearTimeout(toastHideTimer); toastHideTimer = null; }
    box.classList.remove('is-leaving');
    box.textContent = text;
    try {
      if (box.matches(':popover-open')) box.hidePopover();
      box.showPopover();
    } catch {
      box.style.display = 'block';
    }
    // Position near anchor or bottom-center
    const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : null;
    const bw = box.offsetWidth || 200;
    const bh = box.offsetHeight || 38;
    let left = (window.innerWidth - bw) / 2;
    let top = window.innerHeight - bh - 24;
    if (rect && rect.width > 0) {
      left = Math.max(12, Math.min(window.innerWidth - bw - 12, rect.left + rect.width / 2 - bw / 2));
      top = rect.top > bh + 16 ? rect.top - bh - 8 : rect.bottom + 8;
      top = Math.max(12, Math.min(window.innerHeight - bh - 12, top));
    }
    box.style.position = 'fixed';
    box.style.left = Math.round(left) + 'px';
    box.style.top = Math.round(top) + 'px';
    toastTimer = setTimeout(() => {
      box.classList.add('is-leaving');
      toastHideTimer = setTimeout(() => {
        try { box.hidePopover(); } catch { box.style.display = 'none'; }
        box.classList.remove('is-leaving');
      }, 200);
    }, 1800);
  }

  function copyText(text, anchorEl) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(t('copied'), anchorEl),
        () => fallbackCopy(text, anchorEl)
      );
    } else {
      fallbackCopy(text, anchorEl);
    }
  }

  function fallbackCopy(text, anchorEl) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    showToast(ok ? t('copied') : t('copyFailed'), anchorEl);
  }

  function downloadFile(filename, content, mime, anchorEl) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('downloaded'), anchorEl);
  }

  // Render QR <svg> directly via QrEncode(url, 'svg', ...)
  function renderQrInto(container, url) {
    container.replaceChildren();
    try {
      const svgText = QrEncode(url, 'svg', { ecc: 'medium', border: 2 });
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const svgEl = doc.documentElement;
      if (svgEl && svgEl.tagName.toLowerCase() === 'svg') {
        container.appendChild(document.importNode(svgEl, true));
      }
    } catch {
      container.textContent = url;
    }
  }

  function buildCanonicalAppUrl() {
    if (location.protocol === 'file:' || !location.origin || location.origin === 'null') {
      return 'https://peterkuo.github.io/go-9x9-master/';
    }
    return location.origin + location.pathname;
  }

  function shareCleanApp(anchorEl) {
    const url = buildCanonicalAppUrl();
    if (navigator.share) {
      navigator.share({
        title: t('appTitle'),
        text: t('soloAiDesc'),
        url
      }).catch(err => {
        if (err && err.name === 'AbortError') return;
        copyText(url, anchorEl);
      });
    } else {
      copyText(url, anchorEl);
    }
  }

  function buildShareUrl() {
    const base = buildCanonicalAppUrl();
    const u = new URL(base);
    if (mode === 'online' && pvpRoomCode) {
      u.searchParams.set('room', pvpRoomCode);
      return u.toString();
    }
    let hasInit = false;
    for (let i = 0; i < E.CELLS; i++) if (state.initialBoard[i] !== E.EMPTY) { hasInit = true; break; }
    if (hasInit || state.initialTurn !== E.BLACK) {
      const initSt = E.createState({ board: state.initialBoard, turn: state.initialTurn, komi: state.komi });
      u.searchParams.set('pos', E.encodePosition(initSt));
    } else if (state.komi !== E.DEFAULT_KOMI) {
      u.searchParams.set('k', String(state.komi));
    }
    if (state.history.length > 0) {
      u.searchParams.set('m', state.history.map(m => E.formatCoord(m.idx)).join('.'));
    } else if (!hasInit) {
      u.searchParams.set('pos', E.encodePosition(state));
    }
    return u.toString();
  }

  // Evaluation eligibility
  function canUseEval() {
    if (mode === 'spectate' || mode === 'setup') return false;
    if (mode === 'study' && studyGuessMode) return false;
    if (mode === 'local' || mode === 'online') {
      if (assistRule === 'off') return false;
      if (assistRule === 'both') return true;
      if (assistRule === 'black') return state.turn === E.BLACK && (mode === 'local' || pvpMyColor === E.BLACK);
      if (assistRule === 'white') return state.turn === E.WHITE && (mode === 'local' || pvpMyColor === E.WHITE);
    }
    return true;
  }

  function resetStudyPlyHintState() {
    studyHintStage = 0;
    studyPlyUsedHint = false;
    studyPlyHadWrong = false;
  }

  function resetStudyGuessStats() {
    studyGuessStats = { pureHits: 0, totalPlies: 0, wrongTries: 0, hintsUsed: 0 };
  }

  function restoreEvalAfterGuess() {
    if (evalPausedByGuess) {
      evalOn = true;
      evalPausedByGuess = false;
    }
  }

  function formatGuessStats() {
    const pct = studyGuessStats.totalPlies > 0
      ? Math.round((studyGuessStats.pureHits / studyGuessStats.totalPlies) * 100)
      : 0;
    return t('studyGuessStatsFmt', {
      pure: studyGuessStats.pureHits,
      total: studyGuessStats.totalPlies,
      pct,
      wrong: studyGuessStats.wrongTries,
      hints: studyGuessStats.hintsUsed
    });
  }

  function getZoneKey(idx) {
    const r = Math.floor(idx / E.SIZE);
    const c = idx % E.SIZE;
    const vr = r < 3 ? 0 : r < 6 ? 1 : 2;
    const hc = c < 3 ? 0 : c < 6 ? 1 : 2;
    const table = [
      ['zoneUL', 'zoneU', 'zoneUR'],
      ['zoneL', 'zoneC', 'zoneR'],
      ['zoneLL', 'zoneLo', 'zoneLR']
    ];
    return table[vr][hc];
  }

  function evalBudgetMs() {
    return evalStrength === 'ultra' ? 950 : evalStrength === 'deep' ? 450 : 200;
  }

  // Core AI & Evaluation hooks (kept clean for go-9x9-master sync-ui.mjs patching)
  let evalSeq = 0;
  let aiSeq = 0;
  let scoringSeq = 0;

  function applyInitialDeadStonesAndRefine() {
    const mySeq = ++scoringSeq;
    const dead = AI.estimateDeadStones(state);
    E.setDeadStonesMask(state, dead);
    const snap = E.cloneState(state);
    AI.estimateDeadStonesAsync(snap).then(refined => {
      if (mySeq !== scoringSeq || state.status !== 'scoring') return;
      E.setDeadStonesMask(state, refined);
      if (mode === 'online' && pvpSession) {
        scoreRev++;
        myScoreAgreed = false;
        peerScoreAgreed = false;
        pvpSession.send({ type: 'score_dead', rev: scoreRev, mask: Array.from(state.deadStones) });
        broadcastSpectatorState();
      }
      renderAll();
    }).catch(() => {});
  }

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
      .catch(() => {
        if (seq !== evalSeq) return;
        evalOn = false;
        evalResults = [];
        showToast(t('modelLoadFailed'), mode === 'study' ? el.studyEvalBtn : el.evalBtn);
        updateStatus();
        renderBoard();
      });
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
            applyInitialDeadStonesAndRefine();
          }
        }
        renderAll();
      }).catch(() => {
        if (seq !== aiSeq) return;
        aiThinking = false;
        showToast(t('aiLoadFallback'));
        const fallbackMove = AI.chooseMove(snap, 5);
        if (fallbackMove) {
          const res = E.applyMoveIdx(state, fallbackMove.idx);
          if (res.ok && res.scoring) {
            applyInitialDeadStonesAndRefine();
          }
        }
        renderAll();
      });
    }, 40);
  }

  // SVG Board Rendering (9x9 Go board with coordinates, star points, stones, last move, Ko, territory, eval badges)
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAD = 42;
  const STEP = 47; // 42 + 8*47 + 42 = 460

  function svgEl(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function renderBoard() {
    const svg = el.boardSvg;
    svg.replaceChildren();

    // Subtle radial stone gradients for realistic slate & clamshell shading
    const defs = svgEl('defs', null, svg);
    const bGrad = svgEl('radialGradient', { id: 'stoneBlackGrad', cx: '34%', cy: '30%', r: '70%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#50504a' }, bGrad);
    svgEl('stop', { offset: '42%', 'stop-color': '#232320' }, bGrad);
    svgEl('stop', { offset: '100%', 'stop-color': '#0d0d0c' }, bGrad);
    const wGrad = svgEl('radialGradient', { id: 'stoneWhiteGrad', cx: '32%', cy: '28%', r: '72%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }, wGrad);
    svgEl('stop', { offset: '62%', 'stop-color': '#f1eee4' }, wGrad);
    svgEl('stop', { offset: '100%', 'stop-color': '#d2cbb9' }, wGrad);

    // Board grid
    for (let i = 0; i < E.SIZE; i++) {
      const pos = PAD + i * STEP;
      svgEl('line', { x1: PAD, y1: pos, x2: PAD + 8 * STEP, y2: pos, stroke: '#49381f', 'stroke-width': i === 0 || i === 8 ? 2 : 1.2 }, svg);
      svgEl('line', { x1: pos, y1: PAD, x2: pos, y2: PAD + 8 * STEP, stroke: '#49381f', 'stroke-width': i === 0 || i === 8 ? 2 : 1.2 }, svg);

      // Coordinates
      const colTxt = svgEl('text', { x: pos, y: 20, 'text-anchor': 'middle', 'font-size': 12, fill: '#4d3a1c', 'font-weight': 700 }, svg);
      colTxt.textContent = E.COL_LABELS[i];
      const rowTxt = svgEl('text', { x: 16, y: pos + 4, 'text-anchor': 'middle', 'font-size': 12, fill: '#4d3a1c', 'font-weight': 700 }, svg);
      rowTxt.textContent = String(E.SIZE - i);
    }

    // 9x9 Star points (Hoshi): C3, G3, C7, G7, E5
    for (const [sr, sc] of [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]]) {
      svgEl('circle', { cx: PAD + sc * STEP, cy: PAD + sr * STEP, r: 4, fill: '#49381f' }, svg);
    }

    // Territory preview squares during scoring or finished-by-score
    if ((state.status === 'scoring' || (state.status === 'finished' && state.winReason === 'score')) && state.scoreDetail && state.scoreDetail.territoryMap) {
      const tm = state.scoreDetail.territoryMap;
      for (let i = 0; i < E.CELLS; i++) {
        if (tm[i] === E.EMPTY) continue;
        const r = Math.floor(i / E.SIZE);
        const c = i % E.SIZE;
        const x = PAD + c * STEP;
        const y = PAD + r * STEP;
        svgEl('rect', {
          x: x - 6, y: y - 6, width: 12, height: 12, rx: 2,
          fill: tm[i] === E.BLACK ? '#1a1a18' : '#fcfbf7',
          stroke: '#5d4726', 'stroke-width': 1.2, opacity: 0.85
        }, svg);
      }
    }

    // Ko forbidden point marker
    if (state.status === 'playing' && state.koPoint >= 0) {
      const kr = Math.floor(state.koPoint / E.SIZE);
      const kc = state.koPoint % E.SIZE;
      const kx = PAD + kc * STEP;
      const ky = PAD + kr * STEP;
      svgEl('rect', {
        x: kx - 7, y: ky - 7, width: 14, height: 14,
        fill: 'none', stroke: '#9f352b', 'stroke-width': 2
      }, svg);
    }

    // Stones
    for (let i = 0; i < E.CELLS; i++) {
      const v = state.board[i];
      if (v === E.EMPTY) continue;
      const r = Math.floor(i / E.SIZE);
      const c = i % E.SIZE;
      const cx = PAD + c * STEP;
      const cy = PAD + r * STEP;
      const isDead = (state.status === 'scoring' || state.status === 'finished') && state.deadStones[i] === 1;

      const g = svgEl('g', isDead ? { opacity: 0.42 } : null, svg);
      // Subtle shadow
      svgEl('circle', { cx: cx + 1.5, cy: cy + 2.2, r: 20.5, fill: 'rgba(0,0,0,0.24)' }, g);
      svgEl('circle', {
        cx, cy, r: 20.5,
        fill: v === E.BLACK ? 'url(#stoneBlackGrad)' : 'url(#stoneWhiteGrad)',
        stroke: v === E.BLACK ? '#0a0a09' : '#8f8776',
        'stroke-width': 1.2
      }, g);

      if (isDead) {
        svgEl('line', { x1: cx - 8, y1: cy - 8, x2: cx + 8, y2: cy + 8, stroke: '#b52b20', 'stroke-width': 3 }, g);
        svgEl('line', { x1: cx + 8, y1: cy - 8, x2: cx - 8, y2: cy + 8, stroke: '#b52b20', 'stroke-width': 3 }, g);
      }
    }

    // Last move marker
    if (state.lastMove && !state.lastMove.pass && state.lastMove.idx >= 0) {
      const lr = state.lastMove.r;
      const lc = state.lastMove.c;
      const v = state.board[state.lastMove.idx];
      if (v !== E.EMPTY) {
        svgEl('circle', {
          cx: PAD + lc * STEP, cy: PAD + lr * STEP, r: 6.5,
          fill: 'none', stroke: v === E.BLACK ? '#f7f5ee' : '#2c2a26', 'stroke-width': 2.2
        }, svg);
      }
    }

    // Hover preview stone
    if (hoverIdx >= 0 && state.board[hoverIdx] === E.EMPTY && (mode === 'setup' || state.status === 'playing')) {
      const hr = Math.floor(hoverIdx / E.SIZE);
      const hc = hoverIdx % E.SIZE;
      const previewColor = mode === 'setup' ? setupBrush : state.turn;
      if (previewColor === E.BLACK || previewColor === E.WHITE) {
        const illegal = mode !== 'setup' && E.getIllegalReason(state, hoverIdx);
        if (!illegal) {
          svgEl('circle', {
            cx: PAD + hc * STEP, cy: PAD + hr * STEP, r: 19,
            fill: previewColor === E.BLACK ? 'rgba(25,25,23,0.38)' : 'rgba(252,251,247,0.68)',
            stroke: previewColor === E.BLACK ? 'rgba(0,0,0,0.45)' : 'rgba(110,105,95,0.6)',
            'stroke-width': 1.2,
            'pointer-events': 'none'
          }, svg);
        }
      }
    }

    // Keyboard focus cursor
    if (kbIdx >= 0 && kbIdx < E.CELLS) {
      const kr = Math.floor(kbIdx / E.SIZE);
      const kc = kbIdx % E.SIZE;
      const kx = PAD + kc * STEP;
      const ky = PAD + kr * STEP;
      svgEl('rect', {
        x: kx - 21, y: ky - 21, width: 42, height: 42, rx: 6,
        fill: 'none', stroke: '#38574a', 'stroke-width': 2.6, 'stroke-dasharray': '5 3',
        'pointer-events': 'none'
      }, svg);
    }

    // Study two-stage hint overlay (Stage 1: 3x3 zone, Stage 2: exact point)
    if (mode === 'study' && studyGuessMode && studyHintStage > 0 && studyIndex < studyMoves.length) {
      const targetIdx = studyMoves[studyIndex];
      if (targetIdx >= 0 && targetIdx < E.CELLS) {
        const tr = Math.floor(targetIdx / E.SIZE);
        const tc = targetIdx % E.SIZE;
        if (studyHintStage === 1) {
          const r0 = Math.floor(tr / 3) * 3;
          const c0 = Math.floor(tc / 3) * 3;
          svgEl('rect', {
            x: PAD + c0 * STEP - STEP * 0.42,
            y: PAD + r0 * STEP - STEP * 0.42,
            width: STEP * 2.84,
            height: STEP * 2.84,
            rx: 8,
            fill: 'rgba(217, 155, 38, 0.18)',
            stroke: '#b57614',
            'stroke-width': 2.4,
            'stroke-dasharray': '6 4',
            'pointer-events': 'none'
          }, svg);
        } else {
          const hx = PAD + tc * STEP;
          const hy = PAD + tr * STEP;
          svgEl('circle', {
            cx: hx, cy: hy, r: 20,
            fill: 'rgba(217, 155, 38, 0.26)',
            stroke: '#b57614', 'stroke-width': 3,
            'pointer-events': 'none'
          }, svg);
          svgEl('circle', {
            cx: hx, cy: hy, r: 5,
            fill: '#b57614',
            'pointer-events': 'none'
          }, svg);
        }
      }
    }

    // Evaluate overlay badges
    if (evalOn && canUseEval() && evalResults.length > 0 && state.status === 'playing') {
      for (let i = 0; i < evalResults.length; i++) {
        const ev = evalResults[i];
        if (ev.pass || ev.idx < 0) continue;
        const cx = PAD + ev.c * STEP;
        const cy = PAD + ev.r * STEP;
        const isBest = i === 0;
        svgEl('circle', {
          cx, cy, r: isBest ? 17.5 : 15,
          fill: isBest ? 'rgba(46,74,62,0.96)' : 'rgba(46,74,62,0.86)',
          stroke: '#f7f5ee', 'stroke-width': isBest ? 2.1 : 1.3,
          'pointer-events': 'none'
        }, svg);
        const pct = Math.round(ev.winRate * 100) + '%';
        const txt = svgEl('text', {
          x: cx, y: cy + 4, 'text-anchor': 'middle',
          'font-size': isBest ? 10.5 : 9.5, 'font-weight': 700, fill: '#f7f5ee',
          'pointer-events': 'none'
        }, svg);
        txt.textContent = pct;
      }
    }
  }

  function svgPointToIdx(clientX, clientY) {
    const rect = el.boardSvg.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const x = ((clientX - rect.left) / rect.width) * 460;
    const y = ((clientY - rect.top) / rect.height) * 460;
    const c = Math.round((x - PAD) / STEP);
    const r = Math.round((y - PAD) / STEP);
    if (!E.inBounds(r, c)) return -1;
    const dx = Math.abs(x - (PAD + c * STEP));
    const dy = Math.abs(y - (PAD + r * STEP));
    if (dx > STEP * 0.48 || dy > STEP * 0.48) return -1;
    return r * E.SIZE + c;
  }

  // Board interactions
  function handleBoardClick(idx) {
    if (idx < 0) return;

    if (mode === 'setup') {
      state.board[idx] = setupBrush;
      state.initialBoard[idx] = setupBrush;
      renderBoard();
      return;
    }

    if (mode === 'study') {
      if (!studyGuessMode || !studyItem) return;
      if (studyIndex >= studyMoves.length) return;
      const expected = studyMoves[studyIndex];
      if (idx === expected) {
        studyGuessStats.totalPlies++;
        if (!studyPlyUsedHint && !studyPlyHadWrong) studyGuessStats.pureHits++;
        const statsStr = formatGuessStats();
        stepStudy(studyIndex + 1);
        el.studyStatus.textContent = t('studyGuessRightStats', { stats: statsStr });
      } else {
        studyPlyHadWrong = true;
        studyGuessStats.wrongTries++;
        el.studyStatus.textContent = t('studyGuessWrongStats', { stats: formatGuessStats() });
      }
      return;
    }

    if (mode === 'spectate') return;

    // Scoring phase: tap any stone to toggle dead/alive group
    if (state.status === 'scoring') {
      if (state.board[idx] === E.EMPTY) return;
      scoringSeq++;
      const res = E.toggleDeadGroup(state, idx);
      if (res.ok) {
        if (mode === 'online' && pvpSession) {
          scoreRev++;
          myScoreAgreed = false;
          peerScoreAgreed = false;
          pvpSession.send({ type: 'score_dead', rev: scoreRev, mask: Array.from(state.deadStones) });
          broadcastSpectatorState();
        }
        renderAll();
      }
      return;
    }

    if (state.status !== 'playing' || aiThinking) return;
    if (mode === 'ai' && state.turn !== humanColor) return;
    if (mode === 'online' && state.turn !== pvpMyColor) return;

    const illegal = E.getIllegalReason(state, idx);
    if (illegal) {
      const msgKey = illegal === 'ko' ? 'illegalKo' : illegal === 'superko' ? 'illegalSuperko' : illegal === 'suicide' ? 'illegalSuicide' : null;
      if (msgKey) showToast(t(msgKey), el.boardWrap);
      return;
    }

    const plyBefore = state.history.length;
    const colorBefore = state.turn;
    const res = E.applyMoveIdx(state, idx);
    if (!res.ok) return;

    if (mode === 'online' && pvpSession) {
      pvpSession.send({ type: 'move', ply: plyBefore, color: colorBefore, idx, pass: false });
      broadcastSpectatorState();
    }

    renderAll();
    if (mode === 'ai' && state.status === 'playing' && state.turn !== humanColor) {
      triggerAI();
    }
  }

  function handlePass() {
    if (mode === 'spectate' || mode === 'setup' || mode === 'study') return;
    if (state.status !== 'playing' || aiThinking) return;
    if (mode === 'ai' && state.turn !== humanColor) return;
    if (mode === 'online' && state.turn !== pvpMyColor) return;

    const plyBefore = state.history.length;
    const colorBefore = state.turn;
    const res = E.applyMoveIdx(state, E.PASS);
    if (!res.ok) return;

    if (res.scoring) {
      applyInitialDeadStonesAndRefine();
      scoreRev++;
      myScoreAgreed = false;
      peerScoreAgreed = false;
    }

    if (mode === 'online' && pvpSession) {
      pvpSession.send({ type: 'move', ply: plyBefore, color: colorBefore, idx: E.PASS, pass: true });
      if (res.scoring) {
        pvpSession.send({ type: 'score_dead', rev: scoreRev, mask: Array.from(state.deadStones) });
      }
      broadcastSpectatorState();
    }

    renderAll();
    if (mode === 'ai' && state.status === 'playing' && state.turn !== humanColor) {
      triggerAI();
    }
  }

  // Status & Move Log rendering
  function updateStatus() {
    const modeKey = mode === 'ai' ? 'modeAi' : mode === 'local' ? 'modeLocal' : mode === 'online' ? 'modeOnline' : mode === 'spectate' ? 'modeSpectate' : mode === 'study' ? 'modeStudy' : 'modeSetup';
    el.modeBadge.textContent = t(modeKey);
    el.levelSelect.hidden = mode !== 'ai';
    el.localAssistSelect.hidden = mode !== 'local';
    el.pvpRulesBtn.hidden = mode !== 'online';
    el.backToStudyBtn.hidden = !studyReturnSnapshot || mode === 'study';
    el.shareResultBtn.hidden = state.status !== 'finished';

    el.playBar.hidden = mode === 'setup' || mode === 'study';
    el.setupBar.hidden = mode !== 'setup';
    el.studyBar.hidden = mode !== 'study';
    el.moveLog.hidden = mode === 'setup' || mode === 'study';

    // Captures + Komi display
    el.capturesInfo.textContent = `● ${state.captures[E.BLACK]} · ○ ${state.captures[E.WHITE]} · K${state.komi}`;

    // Turn indicator & status text
    el.turnDot.className = 'stone-dot ' + (state.turn === E.BLACK ? 'black' : 'white');
    if (aiThinking) {
      el.statusText.textContent = t('aiThinking');
    } else if (state.status === 'scoring') {
      el.statusText.textContent = t('scoringPrompt');
    } else if (state.status === 'finished') {
      if (state.winReason === 'score' && state.scoreDetail) {
        const d = state.scoreDetail.diff;
        el.statusText.textContent = d > 0 ? t('blackWinsScore', { diff: d }) : d < 0 ? t('whiteWinsScore', { diff: -d }) : t('drawGame');
      } else if (state.winReason === 'timeout') {
        el.statusText.textContent = state.winner === E.BLACK ? t('blackWinsTimeout') : t('whiteWinsTimeout');
      } else {
        el.statusText.textContent = state.winner === E.BLACK ? t('blackWinsResign') : t('whiteWinsResign');
      }
    } else if (state.lastMove && state.lastMove.pass) {
      const side = state.lastMove.color === E.BLACK ? t('black') : t('white');
      const next = state.turn === E.BLACK ? t('blackTurn') : t('whiteTurn');
      el.statusText.textContent = `${t('passedStatus', { side })} · ${next}`;
    } else if (mode === 'online') {
      el.statusText.textContent = state.turn === pvpMyColor ? t('pvpYourTurn') : t('pvpOppTurn');
    } else {
      el.statusText.textContent = state.turn === E.BLACK ? t('blackTurn') : t('whiteTurn');
    }

    // Eval summary in statusMeta & slim #evalBar
    if (evalOn && canUseEval() && evalResults.length > 0 && state.status === 'playing' && !(mode === 'study' && studyGuessMode)) {
      const blackWr = state.turn === E.BLACK ? evalResults[0].winRate : (1 - evalResults[0].winRate);
      if (el.evalBar && el.evalBarFill) {
        el.evalBar.hidden = false;
        el.evalBarFill.style.width = Math.max(2, Math.min(98, Math.round(blackWr * 100))) + '%';
      }
    } else if (el.evalBar) {
      el.evalBar.hidden = true;
    }

    if (evalOn && canUseEval() && evalResults.length > 0 && state.status === 'playing') {
      const best = evalResults[0];
      const pct = Math.round(best.winRate * 100);
      const lead = best.scoreDiff >= 0 ? `+${best.scoreDiff}` : String(best.scoreDiff);
      el.statusMeta.textContent = `${E.formatCoord(best.idx)} · ${pct}% (${lead})`;
    } else if (mode === 'online' && pvpSpectatorCount > 0) {
      el.statusMeta.textContent = t('pvpSpectators', { n: pvpSpectatorCount });
    } else {
      el.statusMeta.textContent = `#${state.history.length}`;
    }

    // Scoring banner
    el.scoringBanner.hidden = state.status !== 'scoring';
    if (state.status === 'scoring' && state.scoreDetail) {
      const sd = state.scoreDetail;
      const leader = sd.diff > 0 ? `B+${sd.diff}` : sd.diff < 0 ? `W+${-sd.diff}` : '0';
      el.scoringScoreLine.textContent = `● ${sd.blackScore} (${sd.blackStones}+${sd.blackTerritory})  vs  ○ ${sd.whiteScore} (${sd.whiteStones}+${sd.whiteTerritory}+${sd.komi})  →  ${leader}`;
      if (mode === 'online') {
        if (myScoreAgreed && !peerScoreAgreed) el.scoringHeadline.textContent = t('scoringWaitingPeer');
        else if (peerScoreAgreed && !myScoreAgreed) el.scoringHeadline.textContent = t('scoringPeerAgreed');
        else el.scoringHeadline.textContent = t('scoringPrompt');
      } else {
        el.scoringHeadline.textContent = t('scoringPrompt');
      }
      el.confirmScoreBtn.disabled = mode === 'spectate' || (mode === 'online' && myScoreAgreed);
      el.resumePlayBtn.disabled = mode === 'spectate';
    }

    // Resume AI button (when user jumped back in history or swapped so it's AI's turn)
    el.resumeAiBtn.hidden = !(mode === 'ai' && state.status === 'playing' && !aiThinking && state.turn !== humanColor);

    // Action bar buttons state
    const isOnline = mode === 'online' || mode === 'spectate';
    el.undoBtn.disabled = isOnline || aiThinking || state.history.length === 0;
    el.redoBtn.disabled = isOnline || aiThinking || state.redoStack.length === 0;
    el.swapBtn.disabled = isOnline || aiThinking || state.status !== 'playing';
    el.passBtn.disabled = mode === 'spectate' || aiThinking || state.status !== 'playing' || (mode === 'ai' && state.turn !== humanColor) || (mode === 'online' && state.turn !== pvpMyColor);
    el.evalBtn.disabled = !canUseEval() || state.status !== 'playing';
    el.evalBtn.setAttribute('aria-pressed', String(evalOn && canUseEval()));
    el.evalStrengthSelect.hidden = !(evalOn && state.status === 'playing' && canUseEval());
    el.studyEvalBtn.disabled = studyGuessMode;
    el.studyEvalBtn.setAttribute('aria-pressed', String(evalOn && !studyGuessMode));
  }

  function renderMoveLog() {
    el.moveLog.replaceChildren();
    const startChip = document.createElement('button');
    startChip.type = 'button';
    startChip.className = 'move-chip' + (state.history.length === 0 ? ' active' : '');
    startChip.textContent = '0';
    startChip.onclick = () => {
      if (mode === 'online' || mode === 'spectate') return;
      cancelAI();
      E.jumpToPly(state, 0);
      renderAll();
    };
    el.moveLog.appendChild(startChip);

    const curLen = state.history.length;
    for (let i = 0; i < curLen; i++) {
      const m = state.history[i];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'move-chip' + (i === curLen - 1 ? ' active' : '');
      const capStr = m.captured && m.captured.length ? `×${m.captured.length}` : '';
      chip.textContent = `${i + 1}.${m.color === E.BLACK ? '●' : '○'}${E.formatCoord(m.idx)}${capStr}`;
      chip.onclick = () => {
        if (mode === 'online' || mode === 'spectate') return;
        cancelAI();
        E.jumpToPly(state, i + 1);
        renderAll();
      };
      el.moveLog.appendChild(chip);
    }

    // Future moves in redoStack (shown dimmed so user can click forward)
    for (let j = state.redoStack.length - 1; j >= 0; j--) {
      const m = state.redoStack[j];
      const ply = curLen + (state.redoStack.length - j);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'move-chip future';
      chip.textContent = `${ply}.${m.color === E.BLACK ? '●' : '○'}${E.formatCoord(m.idx)}`;
      chip.onclick = () => {
        if (mode === 'online' || mode === 'spectate') return;
        cancelAI();
        E.jumpToPly(state, ply);
        renderAll();
      };
      el.moveLog.appendChild(chip);
    }
    el.moveLog.scrollLeft = el.moveLog.scrollWidth;
    el.moveLog.scrollTop = el.moveLog.scrollHeight;
  }

  // Setup Mode (Endgame / Tsumego editor)
  function enterSetupMode() {
    cancelAI();
    stopStudyAutoPlay();
    setupBackupState = E.cloneState(state);
    mode = 'setup';
    state = E.createState({ board: state.board, turn: state.turn, komi: state.komi });
    setupBrush = E.BLACK;
    updateSetupUI();
    renderAll();
  }

  function updateSetupUI() {
    el.setupBrushBlack.setAttribute('aria-pressed', String(setupBrush === E.BLACK));
    el.setupBrushWhite.setAttribute('aria-pressed', String(setupBrush === E.WHITE));
    el.setupBrushEmpty.setAttribute('aria-pressed', String(setupBrush === E.EMPTY));
    el.setupTurnBtn.textContent = state.turn === E.BLACK ? `● ${t('blackTurn')}` : `○ ${t('whiteTurn')}`;
    el.setupKomiBtn.textContent = `${t('komiLabel')} ${state.komi}`;
  }

  // Study Mode (Classics & Tsumego)
  function stopStudyAutoPlay() {
    if (studyPlayTimer) { clearInterval(studyPlayTimer); studyPlayTimer = null; }
    el.studyPlayBtn.setAttribute('aria-pressed', 'false');
    el.studyPlayLabel.textContent = t('studyPlay');
  }

  function openStudyLibrary() {
    renderStudyList();
    el.studyDialog.showModal();
  }

  function renderStudyList() {
    const cats = [
      ['all', t('catAll')],
      ['classic', t('catClassic')],
      ['opening', t('catOpening')],
      ['tsumego', t('catTsumego')],
      ['tesuji', t('catTesuji')]
    ];
    el.studyCats.replaceChildren();
    for (const [key, label] of cats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn';
      btn.setAttribute('aria-pressed', String(studyCategory === key));
      btn.textContent = label;
      btn.onclick = () => { studyCategory = key; renderStudyList(); };
      el.studyCats.appendChild(btn);
    }

    const q = (el.studySearch.value || '').trim().toLowerCase();
    el.studyList.replaceChildren();
    for (const item of Classics.ITEMS) {
      if (studyCategory !== 'all' && item.category !== studyCategory) continue;
      const title = item.title[lang] || item.title.en;
      const note = item.note[lang] || item.note.en;
      if (q && !title.toLowerCase().includes(q) && !note.toLowerCase().includes(q)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-item';
      const st = document.createElement('strong');
      st.textContent = title;
      const sp = document.createElement('span');
      sp.textContent = note;
      btn.append(st, sp);
      btn.onclick = () => {
        el.studyDialog.close();
        loadStudyItem(item);
      };
      el.studyList.appendChild(btn);
    }
  }

  function loadStudyItem(item) {
    cancelAI();
    stopStudyAutoPlay();
    leavePvpQuietly();
    studyItem = item;
    studyMoves = item.moves.map(c => E.parseCoord(c));
    studyIndex = 0;
    studyGuessMode = false;
    resetStudyPlyHintState();
    resetStudyGuessStats();
    restoreEvalAfterGuess();
    studyReturnSnapshot = null;
    mode = 'study';
    state = Classics.buildInitialState(item, E);
    el.studyStatus.textContent = '';
    el.studyGuessBtn.setAttribute('aria-pressed', 'false');
    renderAll();
  }

  function stepStudy(target) {
    if (!studyItem) return;
    const clamped = Math.max(0, Math.min(studyMoves.length, target));
    state = Classics.buildInitialState(studyItem, E);
    for (let i = 0; i < clamped; i++) {
      E.applyMoveIdx(state, studyMoves[i]);
    }
    studyIndex = clamped;
    resetStudyPlyHintState();
    renderAll();
  }

  function renderStudyBar() {
    if (!studyItem) return;
    el.studyTitle.textContent = studyItem.title[lang] || studyItem.title.en;
    const note = studyItem.note[lang] || studyItem.note.en;
    el.studyNote.textContent = note;
    el.studyNote.hidden = !note;

    el.studyMoves.replaceChildren();
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'move-chip' + (studyIndex === 0 ? ' active' : '');
    startBtn.textContent = t('studyStartChip');
    startBtn.onclick = () => { stopStudyAutoPlay(); stepStudy(0); };
    el.studyMoves.appendChild(startBtn);

    for (let i = 0; i < studyMoves.length; i++) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'move-chip' + (studyIndex === i + 1 ? ' active' : '');
      chip.textContent = (studyGuessMode && i >= studyIndex)
        ? `${i + 1}.?`
        : `${i + 1}.${E.formatCoord(studyMoves[i])}`;
      chip.onclick = () => { stopStudyAutoPlay(); stepStudy(i + 1); };
      el.studyMoves.appendChild(chip);
    }
    el.studyFirstBtn.disabled = studyIndex === 0;
    el.studyPrevBtn.disabled = studyIndex === 0;
    el.studyNextBtn.disabled = studyIndex >= studyMoves.length;
    el.studyHintBtn.hidden = !studyGuessMode;
    el.studyHintBtn.disabled = !studyGuessMode || studyIndex >= studyMoves.length;
    const activeChip = el.studyMoves.querySelector('.move-chip.active');
    if (activeChip) {
      el.studyMoves.scrollLeft = Math.max(0, activeChip.offsetLeft - el.studyMoves.clientWidth / 2 + activeChip.offsetWidth / 2);
    }
  }

  // P2P Room Logic
  function leavePvpQuietly() {
    if (pvpSession) {
      pvpSession.close();
      pvpSession = null;
    }
    pvpRoomCode = '';
    pvpSpectatorCount = 0;
    pendingAssistProposal = null;
    el.pvpConsentBanner.hidden = true;
  }

  function broadcastSpectatorState() {
    if (mode !== 'online' || !pvpSession || pvpSession.role !== 'host') return;
    pvpSession.sendToSpectators({
      type: 'sync',
      pos: E.encodePosition(E.createState({ board: state.initialBoard, turn: state.initialTurn, komi: state.komi })),
      moves: state.history.map(m => ({ idx: m.idx, pass: m.pass })),
      status: state.status,
      dead: Array.from(state.deadStones),
      winner: state.winner,
      winReason: state.winReason
    });
  }

  function startPvpSession(role, roomCode, komi, initAssist) {
    leavePvpQuietly();
    cancelAI();
    stopStudyAutoPlay();
    pvpRoomCode = roomCode;
    pvpMyColor = role === 'host' ? E.BLACK : E.WHITE;
    assistRule = initAssist || 'off';
    mode = 'online';
    state = E.createState({ komi: komi ?? defaultKomi });
    el.pvpLobbyView.hidden = true;
    el.pvpActiveView.hidden = false;
    el.pvpCodeDisplay.textContent = roomCode;
    el.pvpMidAssistSelect.value = assistRule;
    el.pvpErrorText.hidden = true;
    renderQrInto(el.pvpQrBox, buildShareUrl());
    el.pvpModalStatus.textContent = role === 'host' ? t('pvpWaiting') : t('pvpConnecting');

    pvpSession = P2P.createSession(role, 'go-9x9-master', roomCode, {
      onStatus(st, detail) {
        if (st === 'waiting') {
          el.pvpModalStatus.textContent = t('pvpWaiting');
        } else if (st === 'connecting') {
          el.pvpModalStatus.textContent = t('pvpConnecting');
        } else if (st === 'connected') {
          el.pvpModalStatus.textContent = t('pvpConnected');
          if (role === 'host') {
            pvpSession.send({ type: 'hello', komi: state.komi, assist: assistRule });
          }
          if (el.pvpDialog.open) el.pvpDialog.close();
          showToast(t('pvpConnected'));
          renderAll();
        } else if (st === 'reconnecting') {
          el.pvpModalStatus.textContent = t('pvpReconnecting');
          showToast(t('pvpReconnecting'));
        } else if (st === 'disconnected') {
          const msg = !navigator.onLine ? t('pvpSelfOffline') : t('pvpDisconnected');
          el.pvpModalStatus.textContent = msg;
          showToast(msg);
          renderAll();
        } else if (st === 'error') {
          el.pvpErrorText.textContent = detail === 'room-not-found' ? t('pvpRoomNotFound') : String(detail);
          el.pvpErrorText.hidden = false;
        }
      },
      onSpectatorCount(n) {
        pvpSpectatorCount = n;
        updateStatus();
      },
      onSpectatorJoin(sendFn) {
        sendFn({
          type: 'spectate_init',
          pos: E.encodePosition(E.createState({ board: state.initialBoard, turn: state.initialTurn, komi: state.komi })),
          moves: state.history.map(m => ({ idx: m.idx, pass: m.pass })),
          status: state.status,
          dead: Array.from(state.deadStones)
        });
      },
      onMessage(msg) {
        if (!msg || !msg.type) return;
        if (msg.type === 'hello') {
          state = E.createState({ komi: typeof msg.komi === 'number' ? msg.komi : defaultKomi });
          assistRule = msg.assist || 'off';
          el.pvpMidAssistSelect.value = assistRule;
          renderAll();
        } else if (msg.type === 'spectate_init' || msg.type === 'sync') {
          mode = 'spectate';
          const base = E.decodePosition(msg.pos) || E.createState({ komi: defaultKomi });
          if (Array.isArray(msg.moves)) {
            for (const mv of msg.moves) E.applyMoveIdx(base, mv.pass ? E.PASS : mv.idx);
          }
          if (msg.status === 'scoring' && Array.isArray(msg.dead)) {
            E.setDeadStonesMask(base, msg.dead);
          }
          state = base;
          if (el.pvpDialog.open) el.pvpDialog.close();
          renderAll();
        } else if (msg.type === 'move') {
          const oppColor = E.opponent(pvpMyColor);
          const v = P2P.validateIncomingMove(E, state, msg, oppColor);
          if (!v.ok) return;
          const res = E.applyMoveIdx(state, v.idx);
          if (res.ok && res.scoring) {
            scoreRev++;
            myScoreAgreed = false;
            peerScoreAgreed = false;
          }
          broadcastSpectatorState();
          renderAll();
        } else if (msg.type === 'score_dead') {
          const v = P2P.validateScoringPacket(E, state, msg);
          if (!v.ok) return;
          scoreRev = msg.rev;
          myScoreAgreed = false;
          peerScoreAgreed = false;
          E.setDeadStonesMask(state, msg.mask);
          broadcastSpectatorState();
          renderAll();
        } else if (msg.type === 'score_agree') {
          const v = P2P.validateScoringPacket(E, state, msg);
          if (!v.ok || msg.rev !== scoreRev) return;
          peerScoreAgreed = true;
          if (myScoreAgreed && peerScoreAgreed) {
            E.finalizeScore(state);
          }
          broadcastSpectatorState();
          renderAll();
        } else if (msg.type === 'score_resume') {
          E.resumeFromScoring(state);
          myScoreAgreed = false;
          peerScoreAgreed = false;
          broadcastSpectatorState();
          renderAll();
        } else if (msg.type === 'resign') {
          E.resign(state, E.opponent(pvpMyColor), 'resign');
          broadcastSpectatorState();
          renderAll();
        } else if (msg.type === 'assist_req') {
          pendingAssistProposal = msg.rule;
          const label = t('assist' + msg.rule[0].toUpperCase() + msg.rule.slice(1));
          el.pvpConsentText.textContent = t('pvpAssistRequest', { rule: label });
          el.pvpConsentBanner.hidden = false;
        } else if (msg.type === 'assist_resp') {
          if (msg.accepted) {
            assistRule = msg.rule;
            el.pvpMidAssistSelect.value = assistRule;
            if (el.pvpDialog.open) el.pvpDialog.close();
            const label = t('assist' + assistRule[0].toUpperCase() + assistRule.slice(1));
            showToast(t('pvpAssistUpdated', { rule: label }));
            renderAll();
          } else {
            el.pvpMidAssistSelect.value = assistRule;
            showToast(t('pvpAssistDeclined'));
          }
        }
      }
    });
    renderAll();
  }

  // Export crisp PNG board
  function exportBoardPng(anchorEl) {
    const canvas = document.createElement('canvas');
    canvas.width = 920;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');
    const xml = new XMLSerializer().serializeToString(el.boardSvg);
    const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#e1bd7f';
      ctx.fillRect(0, 0, 920, 920);
      ctx.drawImage(img, 0, 0, 920, 920);
      URL.revokeObjectURL(url);
      canvas.toBlob(blob => {
        if (!blob) return;
        const pngUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('href', pngUrl);
        a.setAttribute('download', 'go-9x9-master-board.png');
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
        showToast(t('downloaded'), anchorEl);
      }, 'image/png');
    };
    img.setAttribute('src', url);
  }

  // Language application
  function applyLanguage() {
    lang = langPref === 'auto'
      ? detectLanguage(navigator.languages, navigator.language)
      : (messages[langPref] ? langPref : 'en');
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('appTitle');

    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.getAttribute('data-text');
      if (key) node.textContent = t(key);
    }

    // Populate level selector
    el.levelSelect.replaceChildren();
    for (let lv = 1; lv <= 6; lv++) {
      const opt = document.createElement('option');
      opt.value = String(lv);
      opt.textContent = t('level' + lv);
      el.levelSelect.appendChild(opt);
    }
    el.levelSelect.value = String(aiLevel);

    // Populate language selector
    el.language.replaceChildren();
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = t('autoLang');
    el.language.appendChild(autoOpt);
    for (const [code, name] of Object.entries(languageNames)) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = name;
      el.language.appendChild(opt);
    }
    el.language.value = langPref;

    el.studySearch.placeholder = t('studySearchPlaceholder');
    el.quickShareBtn.setAttribute('aria-label', t('share'));
    el.quickShareBtn.setAttribute('title', t('share'));
    el.help.setAttribute('aria-label', t('help'));
    el.help.setAttribute('title', t('help'));
    el.levelSelect.setAttribute('aria-label', t('soloAiMode'));
    el.language.setAttribute('aria-label', t('autoLang'));
    el.evalStrengthSelect.setAttribute('aria-label', t('evaluate'));

    // R042: Other apps link in Help dialog footer (created via setAttribute to keep offline.html regex clean)
    const footer = el.helpDialog.querySelector('footer');
    if (footer) {
      let otherLink = $('otherAppsLink');
      if (!otherLink) {
        otherLink = document.createElement('a');
        otherLink.id = 'otherAppsLink';
        otherLink.setAttribute('href', 'https://peterkuo.github.io/webApps/');
        otherLink.setAttribute('target', '_blank');
        otherLink.setAttribute('rel', 'noopener noreferrer');
        footer.appendChild(otherLink);
      }
      otherLink.textContent = t('otherApps');
    }

    renderAll();
  }

  // Wire UI Events
  el.boardSvg.addEventListener('pointermove', ev => {
    const idx = svgPointToIdx(ev.clientX, ev.clientY);
    if (idx !== hoverIdx) {
      hoverIdx = idx;
      renderBoard();
    }
  });
  el.boardSvg.addEventListener('pointerleave', () => {
    if (hoverIdx !== -1) {
      hoverIdx = -1;
      renderBoard();
    }
  });
  el.boardSvg.addEventListener('click', ev => {
    const idx = svgPointToIdx(ev.clientX, ev.clientY);
    handleBoardClick(idx);
  });
  el.boardSvg.addEventListener('keydown', ev => {
    const dirs = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1]
    };
    if (dirs[ev.key]) {
      ev.preventDefault();
      if (kbIdx < 0) {
        kbIdx = 4 * E.SIZE + 4; // Center (E5)
      } else {
        const [dr, dc] = dirs[ev.key];
        const r = Math.max(0, Math.min(E.SIZE - 1, Math.floor(kbIdx / E.SIZE) + dr));
        const c = Math.max(0, Math.min(E.SIZE - 1, (kbIdx % E.SIZE) + dc));
        kbIdx = r * E.SIZE + c;
      }
      renderBoard();
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      if (kbIdx < 0) {
        kbIdx = 4 * E.SIZE + 4;
        renderBoard();
      } else {
        handleBoardClick(kbIdx);
      }
    } else if (ev.key === 'Escape' && kbIdx >= 0) {
      kbIdx = -1;
      renderBoard();
    }
  });
  el.boardSvg.addEventListener('blur', () => {
    if (kbIdx !== -1) {
      kbIdx = -1;
      renderBoard();
    }
  });

  el.levelSelect.addEventListener('change', () => {
    aiLevel = Math.max(1, Math.min(6, Number(el.levelSelect.value) || 3));
    savePrefs();
    renderAll();
  });

  el.language.addEventListener('change', () => {
    langPref = validLangPref(el.language.value) ? el.language.value : 'auto';
    savePrefs();
    applyLanguage();
  });

  el.help.addEventListener('click', () => el.helpDialog.showModal());

  el.quickShareBtn.addEventListener('click', () => {
    const inOnline = mode === 'online' && pvpRoomCode;
    el.shareRoomBox.hidden = !inOnline;
    if (inOnline) {
      el.shareRoomDesc.textContent = `${t('pvpRoomCode')}: ${pvpRoomCode}`;
    }
    el.shareDialog.showModal();
  });

  el.undoBtn.addEventListener('click', () => {
    if (mode === 'online' || mode === 'spectate' || aiThinking) return;
    if (mode === 'ai') {
      E.undo(state);
      if (state.turn !== humanColor && state.history.length > 0) E.undo(state);
    } else {
      E.undo(state);
    }
    renderAll();
  });

  el.redoBtn.addEventListener('click', () => {
    if (mode === 'online' || mode === 'spectate' || aiThinking) return;
    E.redo(state);
    if (mode === 'ai' && state.turn !== humanColor && state.redoStack.length > 0) E.redo(state);
    renderAll();
  });

  el.swapBtn.addEventListener('click', () => {
    if (mode === 'online' || mode === 'spectate' || aiThinking) return;
    if (mode === 'ai') {
      humanColor = E.opponent(humanColor);
      renderAll();
      if (state.status === 'playing' && state.turn !== humanColor) triggerAI();
    } else {
      state.turn = E.opponent(state.turn);
      renderAll();
    }
  });

  el.passBtn.addEventListener('click', handlePass);

  el.resumeAiBtn.addEventListener('click', () => {
    if (mode === 'ai' && state.status === 'playing' && state.turn !== humanColor) {
      triggerAI();
    }
  });

  el.backToStudyBtn.addEventListener('click', () => {
    if (!studyReturnSnapshot) return;
    cancelAI();
    studyItem = studyReturnSnapshot.item;
    studyMoves = studyReturnSnapshot.moves;
    studyIndex = studyReturnSnapshot.index;
    studyReturnSnapshot = null;
    mode = 'study';
    stepStudy(studyIndex);
  });

  el.evalBtn.addEventListener('click', () => {
    evalOn = !evalOn;
    renderAll();
  });

  el.evalStrengthSelect.addEventListener('change', () => {
    evalStrength = validEvalStrength(el.evalStrengthSelect.value) ? el.evalStrengthSelect.value : 'deep';
    savePrefs();
    if (evalOn) renderAll();
  });

  el.localAssistSelect.addEventListener('change', () => {
    assistRule = el.localAssistSelect.value;
    if (!canUseEval()) evalOn = false;
    renderAll();
  });

  // Scoring confirmation buttons
  el.confirmScoreBtn.addEventListener('click', () => {
    if (state.status !== 'scoring') return;
    if (mode === 'online' && pvpSession) {
      myScoreAgreed = true;
      pvpSession.send({ type: 'score_agree', rev: scoreRev });
      if (myScoreAgreed && peerScoreAgreed) E.finalizeScore(state);
      broadcastSpectatorState();
    } else {
      E.finalizeScore(state);
    }
    renderAll();
  });

  el.resumePlayBtn.addEventListener('click', () => {
    if (state.status !== 'scoring') return;
    E.resumeFromScoring(state);
    myScoreAgreed = false;
    peerScoreAgreed = false;
    if (mode === 'online' && pvpSession) {
      pvpSession.send({ type: 'score_resume' });
      broadcastSpectatorState();
    }
    renderAll();
  });

  // New Game dialog
  let selectedNewKomi = defaultKomi;
  let selectedNewSide = E.BLACK;
  el.newGameQuickBtn.addEventListener('click', () => {
    selectedNewKomi = state.komi;
    selectedNewSide = humanColor;
    el.newGameSideRow.hidden = mode !== 'ai';
    for (const b of el.newGameDialog.querySelectorAll('[data-komi]')) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-komi')) === selectedNewKomi));
    }
    el.optSideBlack.setAttribute('aria-pressed', String(selectedNewSide === E.BLACK));
    el.optSideWhite.setAttribute('aria-pressed', String(selectedNewSide === E.WHITE));
    el.newGameDialog.showModal();
  });

  for (const b of el.newGameDialog.querySelectorAll('[data-komi]')) {
    b.addEventListener('click', () => {
      selectedNewKomi = Number(b.getAttribute('data-komi'));
      for (const x of el.newGameDialog.querySelectorAll('[data-komi]')) {
        x.setAttribute('aria-pressed', String(x === b));
      }
    });
  }
  el.optSideBlack.addEventListener('click', () => {
    selectedNewSide = E.BLACK;
    el.optSideBlack.setAttribute('aria-pressed', 'true');
    el.optSideWhite.setAttribute('aria-pressed', 'false');
  });
  el.optSideWhite.addEventListener('click', () => {
    selectedNewSide = E.WHITE;
    el.optSideBlack.setAttribute('aria-pressed', 'false');
    el.optSideWhite.setAttribute('aria-pressed', 'true');
  });
  el.newGameBtn.addEventListener('click', () => {
    el.newGameDialog.close();
    cancelAI();
    stopStudyAutoPlay();
    leavePvpQuietly();
    defaultKomi = validKomi(selectedNewKomi);
    savePrefs();
    humanColor = selectedNewSide;
    if (mode === 'online' || mode === 'spectate' || mode === 'study' || mode === 'setup') mode = 'ai';
    studyGuessMode = false;
    el.studyGuessBtn.setAttribute('aria-pressed', 'false');
    resetStudyPlyHintState();
    restoreEvalAfterGuess();
    studyReturnSnapshot = null;
    state = E.createState({ komi: defaultKomi });
    renderAll();
    if (mode === 'ai' && humanColor === E.WHITE) triggerAI();
  });

  // Modes dialog
  el.menuBtn.addEventListener('click', () => {
    el.resignMenuBtn.hidden = state.status !== 'playing' || mode === 'study' || mode === 'setup' || mode === 'spectate';
    el.modesDialog.showModal();
  });
  el.soloAiBtn.addEventListener('click', () => {
    el.modesDialog.close();
    leavePvpQuietly();
    stopStudyAutoPlay();
    studyGuessMode = false;
    el.studyGuessBtn.setAttribute('aria-pressed', 'false');
    resetStudyPlyHintState();
    restoreEvalAfterGuess();
    mode = 'ai';
    renderAll();
    if (state.status === 'playing' && state.turn !== humanColor) triggerAI();
  });
  el.pvpModeBtn.addEventListener('click', () => {
    el.modesDialog.close();
    el.pvpLobbyView.hidden = Boolean(pvpSession);
    el.pvpActiveView.hidden = !pvpSession;
    el.pvpDialog.showModal();
  });
  el.studyLibraryBtn.addEventListener('click', () => {
    el.modesDialog.close();
    openStudyLibrary();
  });
  el.endgameBtn.addEventListener('click', () => {
    el.modesDialog.close();
    enterSetupMode();
  });
  el.ioModeBtn.addEventListener('click', () => {
    el.modesDialog.close();
    el.ioImportInput.value = '';
    el.ioDialog.showModal();
  });
  el.resignMenuBtn.addEventListener('click', () => {
    el.modesDialog.close();
    if (state.status !== 'playing') return;
    const loser = mode === 'ai' ? humanColor : mode === 'online' ? pvpMyColor : state.turn;
    E.resign(state, loser, 'resign');
    if (mode === 'online' && pvpSession) {
      pvpSession.send({ type: 'resign' });
      broadcastSpectatorState();
    }
    renderAll();
  });

  // Setup mode controls
  el.setupBrushBlack.addEventListener('click', () => { setupBrush = E.BLACK; updateSetupUI(); });
  el.setupBrushWhite.addEventListener('click', () => { setupBrush = E.WHITE; updateSetupUI(); });
  el.setupBrushEmpty.addEventListener('click', () => { setupBrush = E.EMPTY; updateSetupUI(); });
  el.setupTurnBtn.addEventListener('click', () => {
    state.turn = E.opponent(state.turn);
    state.initialTurn = state.turn;
    updateSetupUI();
  });
  el.setupKomiBtn.addEventListener('click', () => {
    const idx = E.KOMI_OPTIONS.indexOf(state.komi);
    state.komi = E.KOMI_OPTIONS[(idx + 1) % E.KOMI_OPTIONS.length];
    updateSetupUI();
  });
  function resetSetupClearConfirm() {
    setupClearPending = false;
    if (setupClearTimer) { clearTimeout(setupClearTimer); setupClearTimer = null; }
    el.setupClearBtn.classList.remove('danger-btn');
    el.setupClearBtn.textContent = t('setupClear');
  }
  el.setupClearBtn.addEventListener('click', () => {
    let hasStone = false;
    for (let i = 0; i < E.CELLS; i++) if (state.board[i] !== E.EMPTY) { hasStone = true; break; }
    if (!hasStone) { resetSetupClearConfirm(); return; }
    if (!setupClearPending) {
      setupClearPending = true;
      el.setupClearBtn.classList.add('danger-btn');
      el.setupClearBtn.textContent = t('setupClearConfirm');
      setupClearTimer = setTimeout(resetSetupClearConfirm, 3000);
      return;
    }
    resetSetupClearConfirm();
    state.board.fill(E.EMPTY);
    state.initialBoard.fill(E.EMPTY);
    renderBoard();
  });
  el.setupCancelBtn.addEventListener('click', () => {
    resetSetupClearConfirm();
    if (setupBackupState) state = setupBackupState;
    mode = 'ai';
    renderAll();
  });
  el.setupStartBtn.addEventListener('click', () => {
    resetSetupClearConfirm();
    state = E.createState({ board: state.board, turn: state.turn, komi: state.komi });
    humanColor = state.turn;
    mode = 'ai';
    renderAll();
  });
  el.setupShareBtn.addEventListener('click', () => {
    renderQrInto(el.qrBox, buildShareUrl());
    el.qrDialog.showModal();
  });

  // Study mode controls
  el.studySearch.addEventListener('input', renderStudyList);
  el.studyFirstBtn.addEventListener('click', () => { stopStudyAutoPlay(); stepStudy(0); });
  el.studyPrevBtn.addEventListener('click', () => { stopStudyAutoPlay(); stepStudy(studyIndex - 1); });
  el.studyNextBtn.addEventListener('click', () => { stopStudyAutoPlay(); stepStudy(studyIndex + 1); });
  el.studyPlayBtn.addEventListener('click', () => {
    if (studyPlayTimer) {
      stopStudyAutoPlay();
    } else {
      el.studyPlayBtn.setAttribute('aria-pressed', 'true');
      el.studyPlayLabel.textContent = t('studyPause');
      studyPlayTimer = setInterval(() => {
        if (studyIndex >= studyMoves.length) { stopStudyAutoPlay(); return; }
        stepStudy(studyIndex + 1);
      }, 900);
    }
  });
  el.studyEvalBtn.addEventListener('click', () => {
    if (studyGuessMode) return;
    evalOn = !evalOn;
    renderAll();
  });
  el.studyGuessBtn.addEventListener('click', () => {
    studyGuessMode = !studyGuessMode;
    el.studyGuessBtn.setAttribute('aria-pressed', String(studyGuessMode));
    el.studyStatus.textContent = '';
    resetStudyPlyHintState();
    if (studyGuessMode) {
      stopStudyAutoPlay();
      resetStudyGuessStats();
      if (evalOn) {
        evalPausedByGuess = true;
        evalOn = false;
      }
      evalResults = [];
    } else {
      restoreEvalAfterGuess();
    }
    renderAll();
  });
  el.studyHintBtn.addEventListener('click', () => {
    if (mode !== 'study' || !studyGuessMode || !studyItem || studyIndex >= studyMoves.length) return;
    const expected = studyMoves[studyIndex];
    if (studyHintStage === 0) {
      studyHintStage = 1;
      if (!studyPlyUsedHint) {
        studyPlyUsedHint = true;
        studyGuessStats.hintsUsed++;
      }
      const statsStr = formatGuessStats();
      el.studyStatus.textContent = expected === E.PASS
        ? t('studyHintPass', { stats: statsStr })
        : t('studyHintStage1', { zone: t(getZoneKey(expected)), stats: statsStr });
      renderBoard();
    } else if (studyHintStage === 1) {
      studyHintStage = 2;
      const statsStr = formatGuessStats();
      el.studyStatus.textContent = expected === E.PASS
        ? t('studyHintPass', { stats: statsStr })
        : t('studyHintStage2', { coord: E.formatCoord(expected), stats: statsStr });
      renderBoard();
    }
  });
  el.studyTakeoverBtn.addEventListener('click', () => {
    stopStudyAutoPlay();
    studyGuessMode = false;
    el.studyGuessBtn.setAttribute('aria-pressed', 'false');
    resetStudyPlyHintState();
    restoreEvalAfterGuess();
    studyReturnSnapshot = { item: studyItem, moves: studyMoves.slice(), index: studyIndex };
    humanColor = state.turn;
    mode = 'ai';
    renderAll();
  });
  el.studyShareBtn.addEventListener('click', () => {
    renderQrInto(el.qrBox, buildShareUrl());
    el.qrDialog.showModal();
  });
  el.studyListBtn.addEventListener('click', openStudyLibrary);
  el.studyExitBtn.addEventListener('click', () => {
    stopStudyAutoPlay();
    studyGuessMode = false;
    el.studyGuessBtn.setAttribute('aria-pressed', 'false');
    resetStudyPlyHintState();
    restoreEvalAfterGuess();
    studyItem = null;
    mode = 'ai';
    state = E.createState({ komi: defaultKomi });
    renderAll();
  });

  // I/O SGF & Notation Dialog
  el.ioCopySgfBtn.addEventListener('click', () => copyText(E.exportSGF(state, { app: 'TaiOne Go 9x9 Master' }), el.ioCopySgfBtn));
  el.ioCopyMovesBtn.addEventListener('click', () => copyText(E.exportTextNotation(state), el.ioCopyMovesBtn));
  el.ioDownloadSgfBtn.addEventListener('click', () => downloadFile('go-9x9-master-game.sgf', E.exportSGF(state, { app: 'TaiOne Go 9x9 Master' }), 'application/x-go-sgf;charset=utf-8', el.ioDownloadSgfBtn));
  el.ioDownloadTxtBtn.addEventListener('click', () => downloadFile('go-9x9-master-notation.txt', E.exportTextNotation(state), 'text/plain;charset=utf-8', el.ioDownloadTxtBtn));
  el.ioImportBtn.addEventListener('click', () => {
    const parsed = E.parseNotation(el.ioImportInput.value);
    if (!parsed.ok) {
      showToast(t('importFail'), el.ioImportBtn);
      return;
    }
    cancelAI();
    stopStudyAutoPlay();
    leavePvpQuietly();
    state = parsed.state;
    mode = 'ai';
    humanColor = state.turn;
    el.ioDialog.close();
    showToast(t('importOk'));
    renderAll();
  });

  // Share Dialog
  el.shareResultBtn.addEventListener('click', () => el.quickShareBtn.click());
  el.shareAppBtn.addEventListener('click', () => shareCleanApp(el.shareAppBtn));
  el.shareBoardBtn.addEventListener('click', () => exportBoardPng(el.shareBoardBtn));
  el.showQrBtn.addEventListener('click', () => {
    el.shareDialog.close();
    renderQrInto(el.qrBox, buildShareUrl());
    el.qrDialog.showModal();
  });
  el.copyShareUrlBtn.addEventListener('click', () => copyText(buildShareUrl(), el.copyShareUrlBtn));
  el.copyNotationBtn.addEventListener('click', () => copyText(E.exportSGF(state, { app: 'TaiOne Go 9x9 Master' }), el.copyNotationBtn));
  el.shareRoomLinkBtn.addEventListener('click', () => copyText(buildShareUrl(), el.shareRoomLinkBtn));
  el.shareRoomQrBtn.addEventListener('click', () => {
    el.shareDialog.close();
    renderQrInto(el.qrBox, buildShareUrl());
    el.qrDialog.showModal();
  });

  // P2P Dialog Tabs & Actions
  function setPvpTab(tab) {
    el.pvpTabCreate.setAttribute('aria-pressed', String(tab === 'create'));
    el.pvpTabJoin.setAttribute('aria-pressed', String(tab === 'join'));
    el.pvpTabLocal.setAttribute('aria-pressed', String(tab === 'local'));
    el.pvpPaneCreate.hidden = tab !== 'create';
    el.pvpPaneJoin.hidden = tab !== 'join';
    el.pvpPaneLocal.hidden = tab !== 'local';
  }
  el.pvpTabCreate.addEventListener('click', () => setPvpTab('create'));
  el.pvpTabJoin.addEventListener('click', () => setPvpTab('join'));
  el.pvpTabLocal.addEventListener('click', () => setPvpTab('local'));

  el.pvpCreateBtn.addEventListener('click', () => {
    const code = P2P.generateRoomCode();
    startPvpSession('host', code, Number(el.pvpKomiSelect.value), el.pvpAssistSelect.value);
  });
  el.pvpJoinBtn.addEventListener('click', () => {
    const code = P2P.sanitizeRoomCode(el.pvpCodeInput.value);
    if (code.length < 4) {
      el.pvpErrorText.textContent = t('pvpRoomNotFound');
      el.pvpErrorText.hidden = false;
      return;
    }
    startPvpSession('guest', code, defaultKomi, 'off');
  });
  el.pvpCodeInput.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); el.pvpJoinBtn.click(); }
  });
  el.pvpStartLocalBtn.addEventListener('click', () => {
    el.pvpDialog.close();
    leavePvpQuietly();
    cancelAI();
    stopStudyAutoPlay();
    assistRule = el.pvpLocalAssistSelect.value;
    el.localAssistSelect.value = assistRule;
    mode = 'local';
    state = E.createState({ komi: Number(el.pvpLocalKomiSelect.value) });
    renderAll();
  });
  el.pvpCopyBtn.addEventListener('click', () => copyText(buildShareUrl(), el.pvpCopyBtn));
  el.pvpLeaveBtn.addEventListener('click', () => {
    leavePvpQuietly();
    el.pvpDialog.close();
    mode = 'ai';
    renderAll();
  });
  el.pvpRulesBtn.addEventListener('click', () => {
    el.pvpLobbyView.hidden = true;
    el.pvpActiveView.hidden = false;
    el.pvpDialog.showModal();
  });
  el.pvpMidAssistSelect.addEventListener('change', () => {
    if (mode !== 'online' || !pvpSession) return;
    const desired = el.pvpMidAssistSelect.value;
    pvpSession.send({ type: 'assist_req', rule: desired });
    showToast(t('pvpAssistWaiting'), el.pvpMidAssistSelect);
  });
  el.pvpAcceptBtn.addEventListener('click', () => {
    if (!pendingAssistProposal || !pvpSession) return;
    assistRule = pendingAssistProposal;
    pendingAssistProposal = null;
    el.pvpConsentBanner.hidden = true;
    el.pvpMidAssistSelect.value = assistRule;
    pvpSession.send({ type: 'assist_resp', accepted: true, rule: assistRule });
    renderAll();
  });
  el.pvpDeclineBtn.addEventListener('click', () => {
    if (!pendingAssistProposal || !pvpSession) return;
    const prop = pendingAssistProposal;
    pendingAssistProposal = null;
    el.pvpConsentBanner.hidden = true;
    pvpSession.send({ type: 'assist_resp', accepted: false, rule: prop });
  });

  // Error escape hatch controls
  el.errorResetBtn.addEventListener('click', () => {
    for (const k of [PREFS_KEY, LANG_KEY, LEVEL_KEY, KOMI_KEY, EVAL_STRENGTH_KEY]) safeRemove(k);
    langPref = 'auto';
    aiLevel = 2;
    defaultKomi = E.DEFAULT_KOMI;
    evalStrength = 'deep';
    el.evalStrengthSelect.value = evalStrength;
    state = E.createState({ komi: defaultKomi });
    mode = 'ai';
    el.errorEscape.hidden = true;
    applyLanguage();
  });
  el.errorReloadBtn.addEventListener('click', () => { history.go(0); });
  el.errorDismissBtn.addEventListener('click', () => { el.errorEscape.hidden = true; });

  // Unified keyboard shortcuts (? opens Help, Esc closes native dialogs / error banner)
  document.addEventListener('keydown', ev => {
    if (ev.defaultPrevented) return;
    if (ev.key === 'Escape' && el.errorEscape && !el.errorEscape.hidden && !document.querySelector('dialog[open]')) {
      el.errorEscape.hidden = true;
      return;
    }
    const target = ev.target;
    const tag = target && target.tagName ? target.tagName : '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable);
    if (ev.key === '?' && !typing && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !document.querySelector('dialog[open]')) {
      ev.preventDefault();
      el.helpDialog.showModal();
    }
  });

  // Close dialogs smoothly when clicking the backdrop outside the card
  for (const dlg of [el.helpDialog, el.newGameDialog, el.modesDialog, el.studyDialog, el.ioDialog, el.shareDialog, el.qrDialog, el.pvpDialog]) {
    if (!dlg) continue;
    dlg.addEventListener('click', ev => {
      if (ev.target === dlg) dlg.close();
    });
  }

  // Expose update-safety check for site.js
  window.__go9x9MasterCanUpdate = () => state.history.length === 0 && !pvpSession;

  // Initialize from versioned preferences storage & URL parameters
  if (typeof RELEASE !== 'undefined') el.version.textContent = RELEASE;
  const prefs = loadPrefs();
  langPref = prefs.langPref;
  const urlParams = new URLSearchParams(location.search);
  const urlLang = matchLanguage(urlParams.get('lang'));
  if (urlLang) langPref = urlLang;

  aiLevel = prefs.aiLevel;
  defaultKomi = prefs.defaultKomi;
  evalStrength = prefs.evalStrength;
  bgTheme = prefs.bgTheme || 'warm';
  bgCustom = prefs.bgCustom || '#f4f1e8';
  el.evalStrengthSelect.value = evalStrength;
  applyBgTheme(bgTheme, bgCustom);
  for (const sw of document.querySelectorAll('.bg-swatch')) {
    sw.addEventListener('click', () => {
      bgTheme = sw.dataset.bgTheme;
      savePrefs();
      applyBgTheme(bgTheme, bgCustom);
    });
  }
  const bgPicker = $('bgColorPicker');
  if (bgPicker) {
    bgPicker.addEventListener('input', () => {
      bgTheme = 'custom';
      bgCustom = bgPicker.value;
      savePrefs();
      applyBgTheme('custom', bgCustom);
    });
  }

  state = E.createState({ komi: defaultKomi });

  // Restore position or room from URL
  const roomParam = P2P.sanitizeRoomCode(urlParams.get('room'));
  const posParam = urlParams.get('pos');
  const mParam = urlParams.get('m');
  if (roomParam.length >= 4) {
    applyLanguage();
    el.pvpDialog.showModal();
    startPvpSession('guest', roomParam, defaultKomi, 'off');
  } else {
    if (posParam || mParam) {
      const parsed = E.parseNotation(location.href);
      if (parsed.ok) state = parsed.state;
    }
    applyLanguage();
  }
})();
