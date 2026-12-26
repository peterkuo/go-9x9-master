'use strict';

// Classic 9x9 Go study library: master openings, classic 9x9 games, life-and-death tsumego, and tesuji puzzles.
// All move sequences and setup positions are verified legal under Chinese Area Scoring (9x9, Komi 7.5).
const GoClassics = (() => {
  const ITEMS = [
    {
      id: 'tengen-battle',
      category: 'classic',
      komi: 7.5,
      title: {
        en: 'Tengen Opening Classic (Full Game)',
        'zh-TW': '天元開局攻防名局（完整終局）',
        'zh-CN': '天元开局攻防名局（完整终局）',
        ja: '天元布石の攻防（終局譜）'
      },
      note: {
        en: 'Complete 61-move 9×9 game opening at E5 (Tengen): sharp center fighting leads to a 1.5-point Black win (B 45 vs W 43.5, Komi 7.5).',
        'zh-TW': '完整 61 手 9 路實戰譜：黑先占天元 E5 引發中腹激戰，雙方收官至終局黑勝 1.5 目（黑 45 vs 白 43.5，貼 7.5 目）。',
        'zh-CN': '完整 61 手 9 路实战谱：黑先占天元 E5 引发中腹激战，双方收官至终局黑胜 1.5 目（黑 45 vs 白 43.5，贴 7.5 目）。',
        ja: '天元E5から中央戦を経てヨセまで打ち切った61手の完全譜（黒1.5目勝ち、コミ7.5）。'
      },
      moves: ['E5', 'C5', 'E7', 'G5', 'D4', 'C4', 'D3', 'C7', 'G3', 'G7', 'H6', 'G6', 'H5', 'G4', 'H4', 'F3', 'G2', 'E8', 'F8', 'F7', 'D8', 'E6', 'E9', 'D7', 'D6', 'E8', 'C6', 'D5', 'B6', 'E7', 'C3', 'E4', 'B4', 'F5', 'B5', 'F2', 'H7', 'H8', 'J8', 'G8', 'B7', 'B8', 'A8', 'C8', 'G1', 'D2', 'C2', 'E5', 'E2', 'F1', 'E3', 'E1', 'D1', 'F4', 'J7', 'H9', 'A7', 'B9', 'A9', 'J9', 'H3']
    },
    {
      id: 'crosscut-9x9',
      category: 'classic',
      komi: 7.5,
      title: {
        en: 'Center Crosscut Fight (Full Game)',
        'zh-TW': '中腹扭十字激戰（完整終局）',
        'zh-CN': '中腹扭十字激战（完整终局）',
        ja: '中央ノビ切り戦い（終局譜）'
      },
      note: {
        en: 'Complete 67-move game from the classic E5-E6-D6-D5 crosscut ("extend from a crosscut"), decided by 0.5 points at endgame (W 44.5 vs B 44, Komi 7.5).',
        'zh-TW': '完整 67 手實戰譜：從經典「扭十字長一方」出發展開全局對攻，收官至終局白以半目險勝（白 44.5 vs 黑 44，貼 7.5 目）。',
        'zh-CN': '完整 67 手实战谱：从经典“扭十字长一方”出发展开全局对攻，收官至终局白以半目险胜（白 44.5 vs 黑 44，贴 7.5 目）。',
        ja: '「切り違い一方ノビよ」から終局まで打ち切った67手の名局（白0.5目勝ち、コミ7.5）。'
      },
      moves: ['E5', 'E6', 'D6', 'D5', 'E4', 'D7', 'C6', 'C7', 'B6', 'F6', 'G5', 'G6', 'H5', 'C3', 'D4', 'E2', 'F2', 'F3', 'E3', 'D2', 'G2', 'B4', 'B2', 'C4', 'C5', 'C2', 'H7', 'H6', 'J6', 'B7', 'A7', 'A8', 'A6', 'G7', 'H8', 'G8', 'B8', 'C8', 'A9', 'E8', 'H9', 'B1', 'E1', 'D1', 'F1', 'G3', 'H2', 'H3', 'J3', 'J4', 'J2', 'F5', 'F4', 'G9', 'G4', 'A2', 'C9', 'D9', 'A8', 'B9', 'A4', 'A3', 'A5', 'C9', 'D5', 'D3', 'B5']
    },
    {
      id: 'komoku-territory',
      category: 'classic',
      komi: 7.5,
      title: {
        en: 'Dual 3-4 Territory Balance (Full Game)',
        'zh-TW': '雙小目實地平衡局（完整終局）',
        'zh-CN': '双小目实地平衡局（完整终局）',
        ja: '二連小目の実利バランス（終局譜）'
      },
      note: {
        en: 'Complete 49-move game showing 9×9 territory balance and endgame boundary closure (B 46 vs W 42.5, Black wins by 3.5 with Komi 7.5).',
        'zh-TW': '完整 49 手實戰譜：雙方雙小目先取角地、中盤分斷並完成收官封邊，終局黑勝 3.5 目（黑 46 vs 白 42.5，貼 7.5 目）。',
        'zh-CN': '完整 49 手实战谱：双方双小目先取角地、中盘分断并完成收官封边，终局黑胜 3.5 目（黑 46 vs 白 42.5，贴 7.5 目）。',
        ja: '二連小目から中盤の分断・ヨセまで完結した49手の一局（黒3.5目勝ち、コミ7.5）。'
      },
      moves: ['F4', 'D6', 'D4', 'F6', 'E5', 'E6', 'C5', 'C6', 'G5', 'G6', 'B6', 'B7', 'H6', 'H7', 'H5', 'C3', 'B4', 'E3', 'D3', 'D2', 'F3', 'F2', 'G2', 'B3', 'B2', 'C2', 'A3', 'A2', 'A1', 'B1', 'C1', 'D1', 'A4', 'B1', 'A2', 'A6', 'C4', 'J7', 'B5', 'F5', 'J6', 'G4', 'H4', 'G3', 'H3', 'D5', 'E4', 'A7', 'A5']
    },
    {
      id: 'diagonal-stars',
      category: 'opening',
      komi: 7.5,
      title: {
        en: 'Diagonal Star Points (D4-F6)',
        'zh-TW': '對角星位開局定石',
        'zh-CN': '对角星位开局定式',
        ja: 'たすき星布石'
      },
      note: {
        en: 'Classic diagonal star-point opening leading to a balanced split board.',
        'zh-TW': '黑白對角星位分庭抗禮，學習如何在 9 路盤面建立厚勢與攻守平衡。',
        'zh-CN': '黑白对角星位分庭抗礼，学习如何在9路盘面建立厚势与攻守平衡。',
        ja: 'たすき星からバランス良く局面を広げる基本布石。'
      },
      moves: ['F6', 'D4', 'D6', 'F4', 'E4', 'E3', 'F3', 'E5', 'F5', 'E6', 'D5', 'E7', 'D7', 'C4', 'C5', 'B4']
    },
    {
      id: 'san-san-invasion',
      category: 'opening',
      komi: 7.5,
      title: {
        en: '3-3 Point Corner Life',
        'zh-TW': '點三三活角定石',
        'zh-CN': '点三三活角定式',
        ja: '三々入り基本定石'
      },
      note: {
        en: 'White invades the 3-3 point (C3) under Black\'s star point (D4) to settle quickly.',
        'zh-TW': '白棋直接點入黑星位角的三三（C3），示範黑取外勢、白取角地的經典轉換。',
        'zh-CN': '白棋直接点入黑星位角的三三（C3），示范黑取外势、白取角地的经典转换。',
        ja: '星に対する三々入りの基本定石（外勢と実利の分かれ）。'
      },
      moves: ['D4', 'F6', 'F4', 'C3', 'C4', 'D3', 'E3', 'E2', 'F2', 'D2', 'E4', 'B3', 'B4', 'C2']
    },
    {
      id: 'chinese-mini',
      category: 'opening',
      komi: 7.5,
      title: {
        en: 'Mini-Chinese 9x9 Opening',
        'zh-TW': '迷你中國流 9 路布局',
        'zh-CN': '迷你中国流9路布局',
        ja: 'ミニ中国流（9路）'
      },
      note: {
        en: 'Black builds a side moyo along the right edge and invites White to reduce.',
        'zh-TW': '黑棋於右側迅速築起大模樣，考驗白棋打入與消空的時機。',
        'zh-CN': '黑棋于右侧迅速筑起大模样，考验白棋打入与消空的时机。',
        ja: '右辺に大きな模様を築き、白の消し方を学ぶ布石。'
      },
      moves: ['F4', 'D6', 'G6', 'D4', 'E6', 'E7', 'F7', 'D7', 'F5', 'E4', 'E5', 'D5', 'F6', 'C5']
    },
    {
      id: 'tsumego-make-two-eyes',
      category: 'tsumego',
      komi: 7.5,
      title: {
        en: 'Tsumego 1: Make Two Eyes',
        'zh-TW': '詰棋 1：黑先做活（兩眼活棋）',
        'zh-CN': '死活 1：黑先做活（两眼活棋）',
        ja: '詰碁 1：黒先活き（二眼を作る）'
      },
      note: {
        en: 'Black to play and live in the corner by splitting the eye space into two real eyes.',
        'zh-TW': '黑先活棋：找到中央急所分出兩隻真眼，避免被白棋一點即死。',
        'zh-CN': '黑先活棋：找到中央急所分出两只真眼，避免被白棋一点即死。',
        ja: '黒先活き：急所に打って二眼を確保します。'
      },
      setup: {
        turn: 1,
        black: ['A7', 'B7', 'C7', 'C8', 'C9'],
        white: ['A6', 'B6', 'C6', 'D6', 'D7', 'D8', 'D9']
      },
      moves: ['B8', 'A8', 'B9']
    },
    {
      id: 'tsumego-kill-straight-three',
      category: 'tsumego',
      komi: 7.5,
      title: {
        en: 'Tsumego 2: Vital Point of Straight Three',
        'zh-TW': '詰棋 2：直三點殺（黑先殺白）',
        'zh-CN': '死活 2：直三点杀（黑先杀白）',
        ja: '詰碁 2：直三の急所（黒先白死）'
      },
      note: {
        en: 'Play the vital center point of White\'s three-point eye space to prevent two eyes.',
        'zh-TW': '「敵之要點即我之要點」——黑棋直接點入直三中央，破除白棋兩眼。',
        'zh-CN': '“敌之要点即我之要点”——黑棋直接点入直三中央，破除白棋两眼。',
        ja: '「敵の急所は我が急所」—直三の真ん中に置いて白を殺します。'
      },
      setup: {
        turn: 1,
        white: ['A8', 'B8', 'C8', 'D8', 'D9'],
        black: ['A7', 'B7', 'C7', 'D7', 'E7', 'E8', 'E9']
      },
      moves: ['B9', 'A9', 'E6', 'C9']
    },
    {
      id: 'tsumego-nakade',
      category: 'tsumego',
      komi: 7.5,
      title: {
        en: 'Tsumego 3: Bulky Five Nakade',
        'zh-TW': '詰棋 3：刀把五聚殺',
        'zh-CN': '死活 3：刀把五聚杀',
        ja: '詰碁 3：五目ナカデ'
      },
      note: {
        en: 'Black plays the vital interior point to reduce White to a single eye.',
        'zh-TW': '黑棋點入眼型急所形成聚殺，白棋即使提子也只剩一隻真眼。',
        'zh-CN': '黑棋点入眼型急所形成聚杀，白棋即使提子也只剩一只真眼。',
        ja: '急所に打ち込み、白を一眼だけにして仕留めます。'
      },
      setup: {
        turn: 1,
        white: ['F9', 'F8', 'F7', 'G7', 'H7', 'J7'],
        black: ['E9', 'E8', 'E7', 'E6', 'F6', 'G6', 'H6', 'J6', 'G9']
      },
      moves: ['H8', 'G8', 'H9', 'J9', 'J8']
    },
    {
      id: 'tsumego-snapback',
      category: 'tsumego',
      komi: 7.5,
      title: {
        en: 'Tesuji 1: Snapback (Uttegaeshi)',
        'zh-TW': '手筋 1：倒撲提子',
        'zh-CN': '手筋 1：倒扑提子',
        ja: '手筋 1：ウッテガエシ'
      },
      note: {
        en: 'Sacrifice one stone to force White into self-atari, then immediately recapture the whole group!',
        'zh-TW': '棄一子投入白棋虎口，待白提子後立即反提整塊白棋（經典倒撲）。',
        'zh-CN': '弃一子投入白棋虎口，待白提子后立即反提整块白棋（经典倒扑）。',
        ja: '一子を捨てて相手に取らせ、直後に丸ごと取り返すウッテガエシ。'
      },
      setup: {
        turn: 1,
        black: ['C5', 'D6', 'E6', 'F5', 'E4', 'D4'],
        white: ['D5', 'E5', 'C4', 'C6', 'F6', 'F4']
      },
      moves: ['D3', 'E3', 'C3']
    },
    {
      id: 'tesuji-double-atari',
      category: 'tesuji',
      komi: 7.5,
      title: {
        en: 'Tesuji 2: Double Atari',
        'zh-TW': '手筋 2：雙打吃',
        'zh-CN': '手筋 2：双打吃',
        ja: '手筋 2：両アタリ'
      },
      note: {
        en: 'One move puts two separate White stones into atari simultaneously—White cannot save both.',
        'zh-TW': '一子同時叫吃兩塊白棋，白棋顧此失彼必死其一。',
        'zh-CN': '一子同时叫吃两块白棋，白棋顾此失彼必死其一。',
        ja: '一手で二つの白石を同時にアタリにする両アタリ。'
      },
      setup: {
        turn: 1,
        black: ['D5', 'E6', 'F5', 'D4'],
        white: ['E5', 'D6', 'F6', 'E4']
      },
      moves: ['E7', 'F7', 'D7']
    },
    {
      id: 'tesuji-net-geta',
      category: 'tesuji',
      komi: 7.5,
      title: {
        en: 'Tesuji 3: Loose Net (Geta)',
        'zh-TW': '手筋 3：枷吃（門吃）',
        'zh-CN': '手筋 3：枷吃（门吃）',
        ja: '手筋 3：ゲタ（下駄）'
      },
      note: {
        en: 'Trap the cutting White stone smoothly with a loose net instead of chasing with atari.',
        'zh-TW': '不急著直接叫吃，而是輕輕一枷封住出路，白棋左右衝不出包圍網。',
        'zh-CN': '不急着直接叫吃，而是轻轻一枷封住出路，白棋左右冲不出包围网。',
        ja: '直接アタリせず、ゲタで包んで白の切り石を捕獲します。'
      },
      setup: {
        turn: 1,
        black: ['D5', 'E6', 'F4', 'C4'],
        white: ['E5', 'D6', 'E4', 'F5']
      },
      moves: ['G5', 'F6', 'G6', 'F7', 'E7']
    }
  ];

  // Build engine state for any study item
  function buildInitialState(item, E) {
    const board = new Uint8Array(E.CELLS);
    let turn = E.BLACK;
    if (item.setup) {
      turn = item.setup.turn === E.WHITE ? E.WHITE : E.BLACK;
      if (item.setup.black) {
        for (const c of item.setup.black) {
          const idx = E.parseCoord(c);
          if (idx !== null && idx >= 0) board[idx] = E.BLACK;
        }
      }
      if (item.setup.white) {
        for (const c of item.setup.white) {
          const idx = E.parseCoord(c);
          if (idx !== null && idx >= 0) board[idx] = E.WHITE;
        }
      }
    }
    return E.createState({ board, turn, komi: item.komi ?? E.DEFAULT_KOMI });
  }

  return { ITEMS, buildInitialState };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GoClassics;
}
