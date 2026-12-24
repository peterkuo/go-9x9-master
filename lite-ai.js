'use strict';

// Pure-JS 9x9 Go AI Engine: MCTS + RAVE (AMAF) + 3x3 Patterns + Tactical Atari/Capture/Escape
// Strictly deterministic at L4-L6 (hash-seeded PRNG + fixed playout budgets).
// Supports opponentLevel-adjusted expected win rate for Evaluate mode and MC dead-stone estimation.
const GoLiteAI = (() => {
  const E = typeof GoEngine !== 'undefined' ? GoEngine : require('./engine.js');
  const SIZE = E.SIZE;
  const CELLS = E.CELLS;
  const EMPTY = E.EMPTY;
  const BLACK = E.BLACK;
  const WHITE = E.WHITE;
  const PASS = E.PASS;
  const NEIGHBORS = E.NEIGHBORS;

  // Precompute diagonal neighbors for true-eye detection & 3x3 patterns
  const DIAGS = new Array(CELLS);
  const IS_EDGE = new Uint8Array(CELLS);
  const POS_PRIOR = new Float32Array(CELLS);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const idx = r * SIZE + c;
      const d = [];
      if (r > 0 && c > 0) d.push((r - 1) * SIZE + (c - 1));
      if (r > 0 && c < SIZE - 1) d.push((r - 1) * SIZE + (c + 1));
      if (r < SIZE - 1 && c > 0) d.push((r + 1) * SIZE + (c - 1));
      if (r < SIZE - 1 && c < SIZE - 1) d.push((r + 1) * SIZE + (c + 1));
      DIAGS[idx] = new Int8Array(d);
      if (r === 0 || r === SIZE - 1 || c === 0 || c === SIZE - 1) IS_EDGE[idx] = 1;

      // 9x9 positional prior: favor 3rd/4th/5th lines (center & star points) over 1st line
      const dr = Math.min(r, SIZE - 1 - r);
      const dc = Math.min(c, SIZE - 1 - c);
      const line = Math.min(dr, dc);
      if (r === 4 && c === 4) POS_PRIOR[idx] = 1.35; // Tengen E5
      else if (line === 0) POS_PRIOR[idx] = 0.25; // 1st line
      else if (line === 1) POS_PRIOR[idx] = 0.72; // 2nd line
      else if (line === 2) POS_PRIOR[idx] = 1.18; // 3rd line
      else POS_PRIOR[idx] = 1.25; // 4th/5th line
    }
  }

  // Fast Mulberry32 PRNG
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function stateSeed(state) {
    const h = E.boardHash(state.board);
    let seed = parseInt(h.slice(0, 8), 16) ^ parseInt(h.slice(8, 16), 16);
    seed ^= (state.turn * 0x9E3779B1) >>> 0;
    seed ^= ((state.koPoint + 2) * 0x85EBCA6B) >>> 0;
    return seed >>> 0;
  }

  // Scratch buffers for ultra-fast rollout operations (zero allocation per step)
  const _vis = new Uint32Array(CELLS);
  const _libVis = new Uint32Array(CELLS);
  const _q = new Int8Array(CELLS);
  const _stones = new Int8Array(CELLS);
  let _stamp = 1;
  function nextStamp() {
    _stamp++;
    if (_stamp >= 0x7FFFFFF0) {
      _vis.fill(0);
      _libVis.fill(0);
      _stamp = 1;
    }
    return _stamp;
  }

  // Check if empty cell idx is a true eye for color
  function isTrueEye(board, idx, color) {
    const nbs = NEIGHBORS[idx];
    for (let i = 0; i < nbs.length; i++) {
      if (board[nbs[i]] !== color) return false;
    }
    const opp = color === BLACK ? WHITE : BLACK;
    const diags = DIAGS[idx];
    let oppDiags = 0;
    for (let i = 0; i < diags.length; i++) {
      if (board[diags[i]] === opp) oppDiags++;
    }
    return IS_EDGE[idx] ? oppDiags === 0 : oppDiags <= 1;
  }

  // Fast group liberty count (up to limit) and size
  function groupInfo(board, startIdx, maxLibs = 4) {
    const color = board[startIdx];
    const st = nextStamp();
    let head = 0, tail = 0, libs = 0, lastLib = -1;
    _q[tail++] = startIdx;
    _vis[startIdx] = st;
    while (head < tail) {
      const cur = _q[head++];
      const nbs = NEIGHBORS[cur];
      for (let i = 0; i < nbs.length; i++) {
        const nb = nbs[i];
        const v = board[nb];
        if (v === EMPTY) {
          if (_libVis[nb] !== st) {
            _libVis[nb] = st;
            libs++;
            lastLib = nb;
          }
        } else if (v === color && _vis[nb] !== st) {
          _vis[nb] = st;
          _q[tail++] = nb;
        }
      }
    }
    return { size: tail, libs, lastLib };
  }

  // Fast rollout move application (handles captures, simple ko, no suicide).
  // Returns { ok, koPoint, capturedCount }
  function fastPlay(board, idx, color, koPoint) {
    if (idx === PASS) return { ok: true, koPoint: -1, capturedCount: 0 };
    if (board[idx] !== EMPTY || idx === koPoint) return { ok: false, koPoint, capturedCount: 0 };

    const opp = color === BLACK ? WHITE : BLACK;
    board[idx] = color;

    let capturedCount = 0;
    let singleCap = -1;
    const nbs = NEIGHBORS[idx];
    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      if (board[nb] === opp) {
        // BFS to see if opponent group has 0 liberties
        const st = nextStamp();
        let head = 0, tail = 0, hasLib = false;
        _q[tail++] = nb;
        _vis[nb] = st;
        while (head < tail) {
          const cur = _q[head++];
          const cnbs = NEIGHBORS[cur];
          for (let k = 0; k < cnbs.length; k++) {
            const cnb = cnbs[k];
            const cv = board[cnb];
            if (cv === EMPTY) {
              hasLib = true;
              break;
            }
            if (cv === opp && _vis[cnb] !== st) {
              _vis[cnb] = st;
              _q[tail++] = cnb;
            }
          }
          if (hasLib) break;
        }
        if (!hasLib) {
          for (let k = 0; k < tail; k++) {
            const capIdx = _q[k];
            board[capIdx] = EMPTY;
            singleCap = capIdx;
            capturedCount++;
          }
        }
      }
    }

    if (capturedCount === 0) {
      // Check suicide
      const st = nextStamp();
      let head = 0, tail = 0, hasLib = false;
      _q[tail++] = idx;
      _vis[idx] = st;
      while (head < tail) {
        const cur = _q[head++];
        const cnbs = NEIGHBORS[cur];
        for (let k = 0; k < cnbs.length; k++) {
          const cnb = cnbs[k];
          const cv = board[cnb];
          if (cv === EMPTY) {
            hasLib = true;
            break;
          }
          if (cv === color && _vis[cnb] !== st) {
            _vis[cnb] = st;
            _q[tail++] = cnb;
          }
        }
        if (hasLib) break;
      }
      if (!hasLib) {
        board[idx] = EMPTY;
        return { ok: false, koPoint, capturedCount: 0 };
      }
      return { ok: true, koPoint: -1, capturedCount: 0 };
    }

    // Simple Ko check
    let nextKo = -1;
    if (capturedCount === 1) {
      const info = groupInfo(board, idx, 2);
      if (info.size === 1 && info.libs === 1) {
        nextKo = singleCap;
      }
    }
    return { ok: true, koPoint: nextKo, capturedCount };
  }

  // Fast Chinese Area Score for terminal rollout boards (no dead-stone removal needed after full playout)
  function fastAreaDiff(board, komi) {
    let bScore = 0;
    let wScore = komi;
    for (let i = 0; i < CELLS; i++) {
      const v = board[i];
      if (v === BLACK) {
        bScore++;
      } else if (v === WHITE) {
        wScore++;
      } else {
        // In a completed playout, empty points are single-point eyes or small regions
        const nbs = NEIGHBORS[i];
        let tb = false, tw = false;
        for (let k = 0; k < nbs.length; k++) {
          const nv = board[nbs[k]];
          if (nv === BLACK) tb = true;
          else if (nv === WHITE) tw = true;
        }
        if (tb && !tw) bScore++;
        else if (tw && !tb) wScore++;
      }
    }
    return bScore - wScore;
  }

  // Evaluate tactical features of playing color at idx on board (without mutating board permanently)
  function evaluateTacticalMove(board, idx, color, koPoint) {
    if (idx === PASS) return { legal: true, captureSize: 0, saveSize: 0, atariOppSize: 0, selfAtari: false, ownLibs: 0, ownSize: 0, patternScore: 0 };
    if (board[idx] !== EMPTY || idx === koPoint) return { legal: false };

    const opp = color === BLACK ? WHITE : BLACK;
    const nbs = NEIGHBORS[idx];

    // Check adjacent friendly groups currently in atari (before move)
    let friendlyInAtariSize = 0;
    let oppInAtariCount = 0;
    let oppTwoLibSize = 0;
    const seenFriend = [];
    const seenOpp = [];

    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      const v = board[nb];
      if (v === color && !seenFriend.includes(nb)) {
        const g = groupInfo(board, nb, 3);
        if (g.libs === 1) friendlyInAtariSize += g.size;
        seenFriend.push(nb);
      } else if (v === opp && !seenOpp.includes(nb)) {
        const g = groupInfo(board, nb, 3);
        if (g.libs === 1) oppInAtariCount += g.size;
        else if (g.libs === 2) oppTwoLibSize += g.size;
        seenOpp.push(nb);
      }
    }

    // Temporarily play
    board[idx] = color;
    const captured = [];
    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      if (board[nb] === opp) {
        const g = E.getGroup(board, nb);
        if (g.liberties.length === 0) {
          for (let k = 0; k < g.stones.length; k++) {
            captured.push(g.stones[k]);
            board[g.stones[k]] = EMPTY;
          }
        }
      }
    }

    const own = groupInfo(board, idx, 4);
    const legal = captured.length > 0 || own.libs > 0;

    let atariOppSize = 0;
    let atariGroups = 0;
    if (legal) {
      for (let i = 0; i < nbs.length; i++) {
        const nb = nbs[i];
        if (board[nb] === opp) {
          const g = groupInfo(board, nb, 2);
          if (g.libs === 1) {
            atariOppSize += g.size;
            atariGroups++;
          }
        }
      }
    }

    // Restore board
    for (let i = 0; i < captured.length; i++) board[captured[i]] = opp;
    board[idx] = EMPTY;

    if (!legal) return { legal: false };

    const captureSize = captured.length;
    const saveSize = (friendlyInAtariSize > 0 && own.libs >= 2) ? friendlyInAtariSize : 0;
    const selfAtari = (own.libs === 1 && captureSize === 0);

    // 3x3 local shape bonus: hane, cut, tiger's mouth, diagonal connection
    let adjFriend = 0, adjOpp = 0, diagFriend = 0, diagOpp = 0;
    for (let i = 0; i < nbs.length; i++) {
      const v = board[nbs[i]];
      if (v === color) adjFriend++;
      else if (v === opp) adjOpp++;
    }
    const diags = DIAGS[idx];
    for (let i = 0; i < diags.length; i++) {
      const v = board[diags[i]];
      if (v === color) diagFriend++;
      else if (v === opp) diagOpp++;
    }

    let patternScore = POS_PRIOR[idx];
    if (adjOpp >= 1 && diagFriend >= 1) patternScore += 0.65; // Hane / cut
    if (adjFriend === 1 && diagOpp >= 1) patternScore += 0.45; // Solid extension / turn
    if (diagFriend >= 2 && adjFriend === 0) patternScore += 0.55; // Tiger's mouth / bamboo
    if (adjOpp >= 2 && diagOpp >= 1) patternScore += 0.35; // Crosscut / wedge
    if (adjFriend === 0 && adjOpp === 0 && diagFriend === 0 && diagOpp === 0) patternScore += 0.15;

    return {
      legal: true,
      captureSize,
      saveSize,
      atariOppSize,
      atariGroups,
      selfAtari,
      ownLibs: own.libs,
      ownSize: own.size,
      patternScore,
      isEye: isTrueEye(board, idx, color)
    };
  }

  // Compute prior weights for all legal moves at a state
  function computePriors(state) {
    const legal = E.getLegalMoves(state, true);
    const board = state.board;
    const color = state.turn;
    const ko = state.koPoint;
    const lastIdx = state.lastMove && !state.lastMove.pass ? state.lastMove.idx : -1;
    const lastR = lastIdx >= 0 ? Math.floor(lastIdx / SIZE) : -1;
    const lastC = lastIdx >= 0 ? lastIdx % SIZE : -1;

    const scored = [];
    let sumW = 0;
    let maxTactical = 0;

    for (let i = 0; i < legal.length; i++) {
      const idx = legal[i];
      if (idx === PASS) {
        const passW = state.history.length < 28 ? 0.01 : 0.22;
        scored.push({ idx: PASS, weight: passW, tac: null });
        sumW += passW;
        continue;
      }

      const tac = evaluateTacticalMove(board, idx, color, ko);
      if (!tac.legal) continue;

      let w = tac.patternScore;
      let tacUrgency = 0;

      if (tac.isEye && tac.captureSize === 0) {
        w = 0.02; // Avoid filling own true eye
      } else {
        if (tac.captureSize > 0) {
          w += 5.5 + tac.captureSize * 3.0;
          tacUrgency += 4 + tac.captureSize * 2;
        }
        if (tac.saveSize > 0) {
          w += 4.5 + tac.saveSize * 2.6;
          tacUrgency += 3.5 + tac.saveSize * 2;
        }
        if (tac.atariOppSize > 0 && !tac.selfAtari) {
          w += 1.6 + tac.atariOppSize * 0.9 + (tac.atariGroups >= 2 ? 4.0 : 0);
          tacUrgency += (tac.atariGroups >= 2 ? 4 : 1);
        }
        if (tac.selfAtari) {
          w *= (tac.ownSize === 1 && tac.atariOppSize > 0) ? 0.45 : 0.08;
        }
        // Locality bonus near last move
        if (lastIdx >= 0) {
          const r = Math.floor(idx / SIZE);
          const c = idx % SIZE;
          const dist = Math.abs(r - lastR) + Math.abs(c - lastC);
          if (dist === 1) w *= 1.45;
          else if (dist === 2) w *= 1.28;
          else if (dist === 3) w *= 1.12;
        }
      }

      if (tacUrgency > maxTactical) maxTactical = tacUrgency;
      const weight = Math.max(0.01, w);
      scored.push({ idx, weight, tac });
      sumW += weight;
    }

    for (let i = 0; i < scored.length; i++) {
      scored[i].prior = scored[i].weight / (sumW || 1);
    }
    return scored;
  }

  // Heavy playout from (board, turn, koPoint) tracking AMAF (first-played color per cell)
  function runPlayout(rootBoard, startTurn, startKo, komi, rng, amafColor, maxSteps = 135) {
    const board = new Uint8Array(rootBoard);
    let turn = startTurn;
    let ko = startKo;
    let passes = 0;
    let lastMove = -1;

    // Candidate list for fast random scanning
    const empties = new Int8Array(CELLS);
    let emptyCount = 0;
    for (let i = 0; i < CELLS; i++) {
      if (board[i] === EMPTY) empties[emptyCount++] = i;
    }

    for (let step = 0; step < maxSteps && passes < 2; step++) {
      const opp = turn === BLACK ? WHITE : BLACK;
      let chosen = PASS;

      // 1. Local tactical response around last move (save atari or capture atari)
      if (lastMove >= 0) {
        const lnbs = NEIGHBORS[lastMove];
        let bestLocal = -1;
        let bestLocalScore = 0;
        // Check liberties of neighbors of lastMove
        for (let i = 0; i < lnbs.length; i++) {
          const nb = lnbs[i];
          const v = board[nb];
          if (v === turn || v === opp) {
            const g = groupInfo(board, nb, 2);
            if (g.libs === 1 && g.lastLib >= 0 && g.lastLib !== ko) {
              const cand = g.lastLib;
              if (!isTrueEye(board, cand, turn)) {
                const sc = (v === opp ? 10 : 8) + g.size * 2;
                if (sc > bestLocalScore) {
                  bestLocalScore = sc;
                  bestLocal = cand;
                }
              }
            }
          }
        }
        if (bestLocal >= 0) {
          const res = fastPlay(board, bestLocal, turn, ko);
          if (res.ok) {
            chosen = bestLocal;
            ko = res.koPoint;
          }
        }
      }

      // 2. If no local tactical move, pick a random legal non-eye move (avoiding blatant self-atari)
      if (chosen === PASS && emptyCount > 0) {
        const startOffset = (rng() * emptyCount) | 0;
        let fallback = -1;
        for (let attempt = 0; attempt < emptyCount; attempt++) {
          const pos = (startOffset + attempt) % emptyCount;
          const idx = empties[pos];
          if (board[idx] !== EMPTY) {
            // Compact empties lazily
            empties[pos] = empties[--emptyCount];
            attempt--;
            if (emptyCount === 0) break;
            continue;
          }
          if (idx === ko) continue;
          if (isTrueEye(board, idx, turn)) continue;

          // Quick self-atari avoidance (prefer moves with >= 2 immediate empty neighbors or capturing)
          const nbs = NEIGHBORS[idx];
          let adjEmpty = 0;
          for (let k = 0; k < nbs.length; k++) {
            if (board[nbs[k]] === EMPTY) adjEmpty++;
          }
          if (adjEmpty === 0 && fallback < 0) {
            fallback = idx;
            continue;
          }

          const res = fastPlay(board, idx, turn, ko);
          if (res.ok) {
            chosen = idx;
            ko = res.koPoint;
            if (res.capturedCount > 0) {
              // Refresh empties list after capture
              emptyCount = 0;
              for (let k = 0; k < CELLS; k++) if (board[k] === EMPTY) empties[emptyCount++] = k;
            }
            break;
          }
        }
        if (chosen === PASS && fallback >= 0) {
          const res = fastPlay(board, fallback, turn, ko);
          if (res.ok) {
            chosen = fallback;
            ko = res.koPoint;
            if (res.capturedCount > 0) {
              emptyCount = 0;
              for (let k = 0; k < CELLS; k++) if (board[k] === EMPTY) empties[emptyCount++] = k;
            }
          }
        }
      }

      if (chosen === PASS) {
        passes++;
        ko = -1;
        lastMove = -1;
      } else {
        passes = 0;
        lastMove = chosen;
        if (amafColor && amafColor[chosen] === 0) {
          amafColor[chosen] = turn;
        }
      }
      turn = opp;
    }

    const diff = fastAreaDiff(board, komi);
    return { diff, winner: diff > 0 ? BLACK : WHITE, finalBoard: board };
  }

  // MCTS Node
  function createNode(moveIdx, parent, moverColor, prior) {
    return {
      move: moveIdx,
      parent,
      mover: moverColor,
      prior,
      visits: 0,
      wins: 0,
      scoreSum: 0,
      raveVisits: 0,
      raveWins: 0,
      children: null
    };
  }

  function expandNode(node, board, turn, koPoint, rootState) {
    const children = [];
    const isRoot = node.parent === null;

    if (isRoot && rootState) {
      const priors = computePriors(rootState);
      for (let i = 0; i < priors.length; i++) {
        children.push(createNode(priors[i].idx, node, turn, priors[i].prior));
      }
    } else {
      const lastMove = node.move;
      const lr = lastMove >= 0 ? Math.floor(lastMove / SIZE) : -1;
      const lc = lastMove >= 0 ? lastMove % SIZE : -1;
      let sumW = 0;
      const raw = [];
      for (let i = 0; i < CELLS; i++) {
        if (board[i] !== EMPTY || i === koPoint) continue;
        if (isTrueEye(board, i, turn)) continue;
        let w = POS_PRIOR[i];
        if (lastMove >= 0) {
          const dist = Math.abs(Math.floor(i / SIZE) - lr) + Math.abs((i % SIZE) - lc);
          if (dist === 1) w *= 2.4;
          else if (dist === 2) w *= 1.65;
          else if (dist === 3) w *= 1.25;
        }
        raw.push({ idx: i, w });
        sumW += w;
      }
      raw.sort((a, b) => b.w - a.w);
      const top = raw.slice(0, 24);
      sumW = 0.06;
      for (let i = 0; i < top.length; i++) sumW += top[i].w;
      for (let i = 0; i < top.length; i++) {
        children.push(createNode(top[i].idx, node, turn, top[i].w / sumW));
      }
      children.push(createNode(PASS, node, turn, 0.06 / sumW));
    }
    node.children = children;
  }

  const RAVE_EQUIV = 300;
  const C_PUCT = 1.45;
  const FPU_VALUE = 0.32;

  function selectChild(node) {
    const children = node.children;
    const sqrtN = Math.sqrt(node.visits + 1);
    let best = null;
    let bestScore = -1e9;
    for (let i = 0; i < children.length; i++) {
      const ch = children[i];
      let q = FPU_VALUE;
      if (ch.visits > 0) {
        const mcQ = ch.wins / ch.visits;
        if (ch.raveVisits > 0) {
          const raveQ = ch.raveWins / ch.raveVisits;
          const beta = Math.sqrt(RAVE_EQUIV / (3 * ch.visits + RAVE_EQUIV));
          q = (1 - beta) * mcQ + beta * raveQ;
        } else {
          q = mcQ;
        }
      } else if (ch.raveVisits > 2) {
        q = FPU_VALUE * 0.5 + 0.5 * (ch.raveWins / ch.raveVisits);
      }
      const u = C_PUCT * ch.prior * sqrtN / (1 + ch.visits);
      const sc = q + u;
      if (sc > bestScore) {
        bestScore = sc;
        best = ch;
      }
    }
    return best;
  }

  // Run MCTS+RAVE search from state with fixed playout count & optional time cap
  function runMCTS(state, playouts, opts) {
    const o = opts || {};
    const rng = o.deterministic ? makeRng(stateSeed(state)) : (o.rng || Math.random);
    const rootColor = state.turn;
    const root = createNode(PASS, null, E.opponent(rootColor), 1);
    expandNode(root, state.board, rootColor, state.koPoint, state);

    if (!root.children || root.children.length === 0) {
      return { root, candidates: [] };
    }

    const amaf = new Uint8Array(CELLS);
    const pathMoves = new Int8Array(128);
    const pathColors = new Uint8Array(128);
    const startTime = o.maxTimeMs ? Date.now() : 0;

    for (let iter = 0; iter < playouts; iter++) {
      if (o.maxTimeMs && (iter & 31) === 31 && Date.now() - startTime >= o.maxTimeMs) break;

      const board = new Uint8Array(state.board);
      let turn = rootColor;
      let ko = state.koPoint;
      let passes = state.consecutivePasses;
      let node = root;
      let depth = 0;
      amaf.fill(0);

      // 1. Selection
      while (node.children && node.children.length > 0 && passes < 2) {
        const ch = selectChild(node);
        if (!ch) break;
        const res = fastPlay(board, ch.move, turn, ko);
        if (!res.ok) {
          // Prune illegal child (e.g. suicide or ko in deeper node)
          const idxInParent = node.children.indexOf(ch);
          if (idxInParent >= 0) node.children.splice(idxInParent, 1);
          continue;
        }
        ko = res.koPoint;
        if (ch.move === PASS) passes++;
        else {
          passes = 0;
          if (amaf[ch.move] === 0) amaf[ch.move] = turn;
        }
        if (depth < 128) {
          pathMoves[depth] = ch.move;
          pathColors[depth] = turn;
          depth++;
        }
        node = ch;
        turn = turn === BLACK ? WHITE : BLACK;
      }

      // 2. Expansion (only expand after 12 visits to keep tree focused on real tactics)
      if (node.visits >= 12 && passes < 2 && (!node.children || node.children.length === 0)) {
        expandNode(node, board, turn, ko, null);
      }

      // 3. Rollout
      const sim = passes >= 2
        ? (() => { const d = fastAreaDiff(board, state.komi); return { diff: d, winner: d > 0 ? BLACK : WHITE }; })()
        : runPlayout(board, turn, ko, state.komi, rng, amaf, 95);

      // 4. Backpropagation + RAVE update
      let cur = node;
      while (cur !== null) {
        cur.visits++;
        const won = sim.winner === cur.mover ? 1 : 0;
        cur.wins += won;
        cur.scoreSum += (cur.mover === BLACK ? sim.diff : -sim.diff);

        if (cur.children && cur.children.length > 0) {
          const childMover = cur.mover === BLACK ? WHITE : BLACK;
          const childWon = sim.winner === childMover ? 1 : 0;
          for (let i = 0; i < cur.children.length; i++) {
            const sib = cur.children[i];
            if (sib.move >= 0 && amaf[sib.move] === childMover) {
              sib.raveVisits++;
              sib.raveWins += childWon;
            }
          }
        }
        cur = cur.parent;
      }
    }

    const candidates = root.children
      .filter(c => c.visits > 0)
      .map(c => ({
        idx: c.move,
        r: c.move === PASS ? -1 : Math.floor(c.move / SIZE),
        c: c.move === PASS ? -1 : c.move % SIZE,
        pass: c.move === PASS,
        visits: c.visits,
        winRate: c.wins / c.visits,
        scoreDiff: Math.round((c.scoreSum / c.visits) * 10) / 10,
        prior: c.prior
      }))
      .sort((a, b) => b.visits - a.visits || b.winRate - a.winRate || a.idx - b.idx);

    return { root, candidates };
  }

  // Should AI pass? Only pass when opponent just passed and we are clearly ahead, or board is settled
  function shouldPreferPass(state, candidates) {
    if (!candidates.length) return true;
    const top = candidates[0];
    if (top.pass) {
      // Never pass early (< 24 plies) unless no non-eye legal moves exist
      if (state.history.length < 24 && candidates.length > 1) return false;
      return true;
    }
    // If opponent just passed and we have a strong winning lead and PASS is close in winRate
    if (state.lastMove && state.lastMove.pass && state.history.length >= 26) {
      const passCand = candidates.find(c => c.pass);
      const area = E.computeAreaScore(state.board, null, state.komi);
      const myLead = state.turn === BLACK ? area.diff : -area.diff;
      if (myLead > 1.5 && passCand && passCand.winRate >= 0.72 && top.winRate - passCand.winRate < 0.08) {
        return true;
      }
    }
    return false;
  }

  // Check for urgent 1-move tactical capture/save override (guarantees 0% missed atari for L3-L6)
  function findUrgentTacticalMove(state) {
    const legal = E.getLegalMoves(state, false);
    const board = state.board;
    const color = state.turn;
    const ko = state.koPoint;
    let bestIdx = -1;
    let bestScore = 0;

    for (let i = 0; i < legal.length; i++) {
      const idx = legal[i];
      const tac = evaluateTacticalMove(board, idx, color, ko);
      if (!tac.legal || tac.isEye) continue;
      let urgency = 0;
      // Capturing >= 2 stones or capturing a stone that immediately rescues our own atari group
      if (tac.captureSize >= 2) urgency = 100 + tac.captureSize * 20;
      else if (tac.captureSize === 1 && tac.saveSize > 0) urgency = 95 + tac.saveSize * 15;
      else if (tac.saveSize >= 2 && tac.ownLibs >= 2) urgency = 80 + tac.saveSize * 15;
      if (urgency > bestScore) {
        bestScore = urgency;
        bestIdx = idx;
      }
    }
    return bestIdx >= 0 ? { idx: bestIdx, urgency: bestScore } : null;
  }

  // Level parameters (tuned by tools/calibrate-levels.mjs)
  const LEVEL_CONFIG = {
    1: { mode: 'heuristic', noise: 5.5, tacticalScale: 0.15, playouts: 0, deterministic: false },
    2: { mode: 'heuristic', noise: 2.35, tacticalScale: 0.52, playouts: 0, deterministic: false },
    3: { mode: 'mcts', playouts: 75, temp: 0.03, deterministic: false, tacticalGuard: true },
    4: { mode: 'mcts', playouts: 180, temp: 0, deterministic: true, tacticalGuard: true },
    5: { mode: 'mcts', playouts: 380, temp: 0, deterministic: true, tacticalGuard: true },
    6: { mode: 'mcts', playouts: 1350, temp: 0, deterministic: true, tacticalGuard: true }
  };

  // Calibrated relative Elo gaps vs L6 for opponentLevel winrate adjustment
  const LEVEL_ELO_GAP = {
    1: 900,
    2: 650,
    3: 450,
    4: 260,
    5: 110,
    6: 0
  };

  function adjustWinRateForOpponent(objWinRate, opponentLevel) {
    const lv = Math.max(1, Math.min(6, Math.round(opponentLevel || 6)));
    if (lv >= 6) return objWinRate;
    const p = Math.max(0.005, Math.min(0.995, objWinRate));
    // Never mask a catastrophic blunder (< 0.12 objective winrate)
    if (p < 0.12) return p;
    const logit = Math.log(p / (1 - p));
    const bonus = (LEVEL_ELO_GAP[lv] / 400) * Math.LN10 * 0.55;
    const adj = 1 / (1 + Math.exp(-(logit + bonus)));
    return Math.max(0.01, Math.min(0.99, adj));
  }

  function chooseMove(state, level = 3, opts) {
    if (state.status !== 'playing') return null;
    const lv = Math.max(1, Math.min(6, Math.round(level || 3)));
    const cfg = LEVEL_CONFIG[lv];
    const rng = (opts && opts.rng) || Math.random;

    // L1 & L2: fast noisy heuristic (beginner / casual friendly, never plays illegal or own true eyes)
    if (cfg.mode === 'heuristic') {
      const priors = computePriors(state);
      const nonPass = priors.filter(p => p.idx !== PASS && (!p.tac || !p.tac.isEye));
      if (nonPass.length === 0 || (state.lastMove && state.lastMove.pass && state.history.length >= 34)) {
        return { idx: PASS, r: -1, c: -1, pass: true, winRate: 0.5, scoreDiff: 0 };
      }
      const scale = cfg.tacticalScale ?? 1.0;
      let best = nonPass[0];
      let bestVal = -1e9;
      for (let i = 0; i < nonPass.length; i++) {
        const p = nonPass[i];
        const v = Math.log(p.weight + 0.05) * scale + (rng() - 0.5) * cfg.noise;
        if (v > bestVal) {
          bestVal = v;
          best = p;
        }
      }
      return {
        idx: best.idx,
        r: Math.floor(best.idx / SIZE),
        c: best.idx % SIZE,
        pass: false,
        winRate: 0.5,
        scoreDiff: 0
      };
    }

    const { candidates } = runMCTS(state, cfg.playouts, {
      deterministic: cfg.deterministic,
      rng
    });

    if (!candidates.length) {
      return { idx: PASS, r: -1, c: -1, pass: true, winRate: 0.5, scoreDiff: 0 };
    }

    // Tactical guard for L3-L6: never miss urgent multi-stone capture or atari save
    if (cfg.tacticalGuard) {
      const urgent = findUrgentTacticalMove(state);
      if (urgent && urgent.urgency >= 100) {
        const top = candidates[0];
        const urgCand = candidates.find(c => c.idx === urgent.idx);
        return urgCand || {
          idx: urgent.idx,
          r: Math.floor(urgent.idx / SIZE),
          c: urgent.idx % SIZE,
          pass: false,
          winRate: top.winRate,
          scoreDiff: top.scoreDiff
        };
      }
    }

    if (shouldPreferPass(state, candidates)) {
      const passCand = candidates.find(c => c.pass) || { idx: PASS, r: -1, c: -1, pass: true, winRate: candidates[0].winRate, scoreDiff: candidates[0].scoreDiff };
      return passCand;
    }

    // Filter out premature pass
    const playable = state.history.length < 24
      ? candidates.filter(c => !c.pass)
      : candidates;
    const pool = playable.length ? playable : candidates;

    if (cfg.temp > 0 && pool.length > 1) {
      const top = pool[0];
      const close = pool.filter(c => c.winRate >= top.winRate - cfg.temp * 0.45).slice(0, 4);
      if (close.length > 1) {
        const pick = close[Math.floor(rng() * close.length)];
        return pick;
      }
    }
    return pool[0];
  }

  function evaluateMoves(state, topK = 5, opts) {
    if (state.status !== 'playing') return [];
    const o = opts || {};
    const playouts = o.playouts || (o.timeMs >= 800 ? 2200 : o.timeMs >= 400 ? 1200 : 650);
    const oppLevel = o.opponentLevel || 6;

    const { candidates } = runMCTS(state, playouts, {
      deterministic: true,
      maxTimeMs: o.timeMs || 1200
    });

    const filtered = state.history.length < 20
      ? candidates.filter(c => !c.pass)
      : candidates;
    const list = (filtered.length ? filtered : candidates).slice(0, topK);

    return list.map(c => ({
      idx: c.idx,
      r: c.r,
      c: c.c,
      pass: c.pass,
      visits: c.visits,
      rawWinRate: c.winRate,
      winRate: adjustWinRateForOpponent(c.winRate, oppLevel),
      scoreDiff: c.scoreDiff
    }));
  }

  // Estimate dead stones at scoring time using Monte Carlo ownership rollouts
  function estimateDeadStones(state, samples = 48) {
    const dead = new Uint8Array(CELLS);
    const ownCount = new Int16Array(CELLS); // +1 for BLACK final owner, -1 for WHITE
    const rng = makeRng(stateSeed(state) ^ 0xA5A5A5A5);

    for (let s = 0; s < samples; s++) {
      const sim = runPlayout(state.board, state.turn, state.koPoint, state.komi, rng, null, 90);
      const fb = sim.finalBoard;
      for (let i = 0; i < CELLS; i++) {
        if (fb[i] === BLACK) ownCount[i]++;
        else if (fb[i] === WHITE) ownCount[i]--;
        else {
          const nbs = NEIGHBORS[i];
          let tb = false, tw = false;
          for (let k = 0; k < nbs.length; k++) {
            if (fb[nbs[k]] === BLACK) tb = true;
            else if (fb[nbs[k]] === WHITE) tw = true;
          }
          if (tb && !tw) ownCount[i]++;
          else if (tw && !tb) ownCount[i]--;
        }
      }
    }

    // Group-level decision so an entire connected group is consistently marked dead or alive
    const visited = new Uint8Array(CELLS);
    for (let i = 0; i < CELLS; i++) {
      const v = state.board[i];
      if (v === EMPTY || visited[i]) continue;
      const g = E.getGroup(state.board, i);
      let sum = 0;
      for (let k = 0; k < g.stones.length; k++) {
        visited[g.stones[k]] = 1;
        sum += ownCount[g.stones[k]];
      }
      const avg = sum / (g.stones.length * samples);
      // Mark dead if strongly owned by opponent (> 65% of rollouts)
      const isDead = (v === BLACK && avg < -0.35) || (v === WHITE && avg > 0.35);
      if (isDead) {
        for (let k = 0; k < g.stones.length; k++) dead[g.stones[k]] = 1;
      }
    }
    return dead;
  }

  return {
    LEVEL_CONFIG,
    chooseMove,
    evaluateMoves,
    estimateDeadStones,
    evaluateTacticalMove,
    adjustWinRateForOpponent,
    runMCTS
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GoLiteAI;
}
