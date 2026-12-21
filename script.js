(function () {
  'use strict';

  /* ============================================================
     FIREBASE CONFIG — вставьте свои ключи из консоли Firebase
     (Project settings -> General -> Your apps -> Web app)
     ============================================================ */
const firebaseConfig = {
  apiKey: "AIzaSyDKURJgX4Pu_YFCFMsqSWB95OZceN-1KaQ",
  authDomain: "shahmati.firebaseapp.com",
  databaseURL: "https://shahmati-default-rtdb.firebaseio.com",
  projectId: "shahmati",
  storageBucket: "shahmati.firebasestorage.app",
  messagingSenderId: "924806498474",
  appId: "1:924806498474:web:49e625ff831b7c2d3ae8d3",
  measurementId: "G-3N95NB30H0"
};

  /* ============================================================
     CONSTANTS
     ============================================================ */
  const VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const MATE = 100000;

  const KNIGHT_OFFSETS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const KING_OFFSETS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const ORTHO = [[1,0],[-1,0],[0,1],[0,-1]];
  const ALL_DIRS = [...DIAG, ...ORTHO];

  const PST = {
    p: [
      [0,0,0,0,0,0,0,0],
      [50,50,50,50,50,50,50,50],
      [10,10,20,30,30,20,10,10],
      [5,5,10,25,25,10,5,5],
      [0,0,0,20,20,0,0,0],
      [5,-5,-10,0,0,-10,-5,5],
      [5,10,10,-20,-20,10,10,5],
      [0,0,0,0,0,0,0,0]
    ],
    n: [
      [-50,-40,-30,-30,-30,-30,-40,-50],
      [-40,-20,0,0,0,0,-20,-40],
      [-30,0,10,15,15,10,0,-30],
      [-30,5,15,20,20,15,5,-30],
      [-30,0,15,20,20,15,0,-30],
      [-30,5,10,15,15,10,5,-30],
      [-40,-20,0,5,5,0,-20,-40],
      [-50,-40,-30,-30,-30,-30,-40,-50]
    ],
    b: [
      [-20,-10,-10,-10,-10,-10,-10,-20],
      [-10,0,0,0,0,0,0,-10],
      [-10,0,5,10,10,5,0,-10],
      [-10,5,5,10,10,5,5,-10],
      [-10,0,10,10,10,10,0,-10],
      [-10,10,10,10,10,10,10,-10],
      [-10,5,0,0,0,0,5,-10],
      [-20,-10,-10,-10,-10,-10,-10,-20]
    ],
    r: [
      [0,0,0,0,0,0,0,0],
      [5,10,10,10,10,10,10,5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [0,0,0,5,5,0,0,0]
    ],
    q: [
      [-20,-10,-10,-5,-5,-10,-10,-20],
      [-10,0,0,0,0,0,0,-10],
      [-10,0,5,5,5,5,0,-10],
      [-5,0,5,5,5,5,0,-5],
      [0,0,5,5,5,5,0,-5],
      [-10,5,5,5,5,5,0,-10],
      [-10,0,5,0,0,0,0,-10],
      [-20,-10,-10,-5,-5,-10,-10,-20]
    ],
    kMid: [
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-20,-30,-30,-40,-40,-30,-30,-20],
      [-10,-20,-20,-20,-20,-20,-20,-10],
      [20,20,0,0,0,0,20,20],
      [20,30,10,0,0,10,30,20]
    ],
    kEnd: [
      [-50,-40,-30,-20,-20,-30,-40,-50],
      [-30,-20,-10,0,0,-10,-20,-30],
      [-30,-10,20,30,30,20,-10,-30],
      [-30,-10,30,40,40,30,-10,-30],
      [-30,-10,30,40,40,30,-10,-30],
      [-30,-10,20,30,30,20,-10,-30],
      [-30,-30,0,0,0,0,-30,-30],
      [-50,-30,-30,-30,-30,-30,-30,-50]
    ]
  };

  /* ============================================================
     I18N
     ============================================================ */
  const I18N = {
    ru: {
      title: 'Шахматы', vsAI: 'Против ИИ', vsLocal: 'Вдвоём',
      quickMatch: 'Быстрая игра', friendMatch: 'С кодом',
      quickDesc: 'Поиск случайного соперника (3+0). Если за 8 секунд никто не нашёлся — играем с ИИ.',
      searchOpponent: 'Поиск соперника...',
      enterCode: 'Введите код', join: 'Войти', createRoom: 'Создать комнату',
      yourCode: 'Ваш код:', shareCode: 'Поделитесь кодом с другом',
      difficulty: 'Сложность', easy: 'Новичок', medium: 'Любитель', hard: 'Мастер',
      color: 'Цвет', white: 'Белые', black: 'Чёрные', random: 'Случайно',
      autoFlip: 'Автоповорот доски', start: 'Начать игру', promote: 'Выберите фигуру',
      rematch: 'Новая игра', toMenu: 'В меню', whiteWins: 'Победа белых', blackWins: 'Победа чёрных',
      draw: 'Ничья', checkmate: 'Мат', stalemate: 'Пат', repetition: 'Троекратное повторение',
      material: 'Недостаток материала', fifty: 'Правило 50 ходов', resign: 'Сдаться',
      undo: 'Отменить ход', hint: 'Подсказка', sound: 'Звук', menu: 'Меню',
      thinking: 'Думает...', you: 'Вы', opponent: 'Соперник', player1: 'Игрок 1', player2: 'Игрок 2',
      undoAd: 'Посмотреть рекламу, чтобы отменить ход?',
      hintAd: 'Посмотреть рекламу, чтобы получить подсказку?',
      noUndo: 'Ходов больше нет', adFailed: 'Реклама недоступна',
      wins: 'Побед', losses: 'Поражений', draws: 'Ничьих', rating: 'Рейтинг',
      gameOver: 'Игра окончена', noHints: 'Подсказка недоступна',
      timeout: 'Время вышло', disconnect: 'Соперник отключился',
      waitingOpponent: 'Ожидание соперника...', roomNotFound: 'Комната не найдена',
      roomFull: 'Комната занята', connectionLost: 'Соединение потеряно',
      onlineUnavailable: 'Онлайн недоступен', reconnecting: 'Переподключение...',
      yourTurn: 'Ваш ход', oppTurn: 'Ход соперника', waiting: 'Ожидание',
      aiFallback: 'Соперник не найден — играем с ИИ',
      prank: 'Пранк-победа!'
    },
    en: {
      title: 'Chess', vsAI: 'vs AI', vsLocal: 'Two Players',
      quickMatch: 'Quick Match', friendMatch: 'With Code',
      quickDesc: 'Find a random opponent (3+0). If none found within 8 seconds — play vs AI.',
      searchOpponent: 'Searching for opponent...',
      enterCode: 'Enter code', join: 'Join', createRoom: 'Create Room',
      yourCode: 'Your code:', shareCode: 'Share this code with a friend',
      difficulty: 'Difficulty', easy: 'Beginner', medium: 'Amateur', hard: 'Master',
      color: 'Color', white: 'White', black: 'Black', random: 'Random',
      autoFlip: 'Auto-flip board', start: 'Start Game', promote: 'Choose piece',
      rematch: 'New Game', toMenu: 'Menu', whiteWins: 'White wins', blackWins: 'Black wins',
      draw: 'Draw', checkmate: 'Checkmate', stalemate: 'Stalemate', repetition: 'Threefold repetition',
      material: 'Insufficient material', fifty: 'Fifty-move rule', resign: 'Resign',
      undo: 'Undo move', hint: 'Hint', sound: 'Sound', menu: 'Menu',
      thinking: 'Thinking...', you: 'You', opponent: 'Opponent', player1: 'Player 1', player2: 'Player 2',
      undoAd: 'Watch an ad to undo your move?',
      hintAd: 'Watch an ad to get a hint?',
      noUndo: 'No moves to undo', adFailed: 'Ad unavailable',
      wins: 'Wins', losses: 'Losses', draws: 'Draws', rating: 'Rating',
      gameOver: 'Game Over', noHints: 'No hints available',
      timeout: 'Time out', disconnect: 'Opponent disconnected',
      waitingOpponent: 'Waiting for opponent...', roomNotFound: 'Room not found',
      roomFull: 'Room is full', connectionLost: 'Connection lost',
      onlineUnavailable: 'Online unavailable', reconnecting: 'Reconnecting...',
      yourTurn: 'Your turn', oppTurn: 'Opponent turn', waiting: 'Waiting',
      aiFallback: 'No opponent found — playing vs AI',
      prank: 'Prank win!'
    }
  };

  let LANG = 'ru';
  function t(key) { return (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key; }

  function detectLang() {
    let l = null;
    try {
      if (ysdk && ysdk.environment && ysdk.environment.i18n && ysdk.environment.i18n.lang) {
        l = ysdk.environment.i18n.lang;
      }
    } catch (e) {}
    if (!l) l = (navigator.language || navigator.userLanguage || 'ru').slice(0, 2);
    LANG = String(l).toLowerCase() === 'ru' ? 'ru' : 'en';
  }

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = val;
      else el.textContent = val;
    });
    document.documentElement.lang = LANG;
  }

  /* ============================================================
     CHESS ENGINE
     ============================================================ */
  function initialBoard() {
    const b = [];
    for (let r = 0; r < 8; r++) b.push(new Array(8).fill(null));
    const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let c = 0; c < 8; c++) {
      b[0][c] = { t: back[c], c: 'b' };
      b[1][c] = { t: 'p', c: 'b' };
      b[6][c] = { t: 'p', c: 'w' };
      b[7][c] = { t: back[c], c: 'w' };
    }
    return b;
  }

  function initialState() {
    return {
      board: initialBoard(), turn: 'w', castling: 15, ep: null,
      halfmove: 0, fullmove: 1, wk: [7, 4], bk: [0, 4]
    };
  }

  function isAttacked(b, r, c, by) {
    const pr = r + (by === 'w' ? 1 : -1);
    if (pr >= 0 && pr < 8) {
      if (c - 1 >= 0) { const p = b[pr][c - 1]; if (p && p.c === by && p.t === 'p') return true; }
      if (c + 1 < 8)  { const p = b[pr][c + 1]; if (p && p.c === by && p.t === 'p') return true; }
    }
    for (let i = 0; i < 8; i++) {
      const rr = r + KNIGHT_OFFSETS[i][0], cc = c + KNIGHT_OFFSETS[i][1];
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr][cc];
        if (p && p.c === by && p.t === 'n') return true;
      }
    }
    for (let i = 0; i < 8; i++) {
      const rr = r + KING_OFFSETS[i][0], cc = c + KING_OFFSETS[i][1];
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr][cc];
        if (p && p.c === by && p.t === 'k') return true;
      }
    }
    for (let i = 0; i < 4; i++) {
      const dr = ORTHO[i][0], dc = ORTHO[i][1];
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr][cc];
        if (p) {
          if (p.c === by && (p.t === 'r' || p.t === 'q')) return true;
          break;
        }
        rr += dr; cc += dc;
      }
    }
    for (let i = 0; i < 4; i++) {
      const dr = DIAG[i][0], dc = DIAG[i][1];
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr][cc];
        if (p) {
          if (p.c === by && (p.t === 'b' || p.t === 'q')) return true;
          break;
        }
        rr += dr; cc += dc;
      }
    }
    return false;
  }

  function inCheck(state, color) {
    const k = color === 'w' ? state.wk : state.bk;
    if (!k) return false;
    return isAttacked(state.board, k[0], k[1], color === 'w' ? 'b' : 'w');
  }

  function genPseudoMoves(state, color) {
    const moves = [];
    const b = state.board;
    const enemy = color === 'w' ? 'b' : 'w';

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p || p.c !== color) continue;

        if (p.t === 'p') {
          const dir = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          const promoRow = color === 'w' ? 0 : 7;
          const nr = r + dir;

          if (nr >= 0 && nr < 8 && !b[nr][c]) {
            if (nr === promoRow) {
              moves.push({ from: [r, c], to: [nr, c], promo: 'q' });
              moves.push({ from: [r, c], to: [nr, c], promo: 'r' });
              moves.push({ from: [r, c], to: [nr, c], promo: 'b' });
              moves.push({ from: [r, c], to: [nr, c], promo: 'n' });
            } else {
              moves.push({ from: [r, c], to: [nr, c] });
              const nr2 = r + 2 * dir;
              if (r === startRow && !b[nr2][c]) {
                moves.push({ from: [r, c], to: [nr2, c], double: true });
              }
            }
          }

          for (let k = -1; k <= 1; k += 2) {
            const nc = c + k;
            if (nc < 0 || nc > 7 || nr < 0 || nr > 7) continue;
            const target = b[nr][nc];
            if (target && target.c === enemy) {
              if (nr === promoRow) {
                moves.push({ from: [r, c], to: [nr, nc], promo: 'q' });
                moves.push({ from: [r, c], to: [nr, nc], promo: 'r' });
                moves.push({ from: [r, c], to: [nr, nc], promo: 'b' });
                moves.push({ from: [r, c], to: [nr, nc], promo: 'n' });
              } else {
                moves.push({ from: [r, c], to: [nr, nc] });
              }
            } else if (!target && state.ep && state.ep[0] === nr && state.ep[1] === nc) {
              moves.push({ from: [r, c], to: [nr, nc], ep: true });
            }
          }
        } else if (p.t === 'n') {
          for (let i = 0; i < 8; i++) {
            const nr = r + KNIGHT_OFFSETS[i][0], nc = c + KNIGHT_OFFSETS[i][1];
            if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
            const tgt = b[nr][nc];
            if (!tgt || tgt.c === enemy) moves.push({ from: [r, c], to: [nr, nc] });
          }
        } else if (p.t === 'b' || p.t === 'r' || p.t === 'q') {
          const dirs = p.t === 'b' ? DIAG : p.t === 'r' ? ORTHO : ALL_DIRS;
          for (let i = 0; i < dirs.length; i++) {
            const dr = dirs[i][0], dc = dirs[i][1];
            let nr = r + dr, nc = c + dc;
            while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
              const tgt = b[nr][nc];
              if (!tgt) { moves.push({ from: [r, c], to: [nr, nc] }); }
              else {
                if (tgt.c === enemy) moves.push({ from: [r, c], to: [nr, nc] });
                break;
              }
              nr += dr; nc += dc;
            }
          }
        } else if (p.t === 'k') {
          for (let i = 0; i < 8; i++) {
            const nr = r + KING_OFFSETS[i][0], nc = c + KING_OFFSETS[i][1];
            if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
            const tgt = b[nr][nc];
            if (!tgt || tgt.c === enemy) moves.push({ from: [r, c], to: [nr, nc] });
          }
          if (color === 'w' && r === 7 && c === 4) {
            if ((state.castling & 1) && !b[7][5] && !b[7][6] &&
                b[7][7] && b[7][7].t === 'r' && b[7][7].c === 'w' &&
                !isAttacked(b, 7, 4, 'b') && !isAttacked(b, 7, 5, 'b') && !isAttacked(b, 7, 6, 'b')) {
              moves.push({ from: [7, 4], to: [7, 6], castle: 'K' });
            }
            if ((state.castling & 2) && !b[7][3] && !b[7][2] && !b[7][1] &&
                b[7][0] && b[7][0].t === 'r' && b[7][0].c === 'w' &&
                !isAttacked(b, 7, 4, 'b') && !isAttacked(b, 7, 3, 'b') && !isAttacked(b, 7, 2, 'b')) {
              moves.push({ from: [7, 4], to: [7, 2], castle: 'Q' });
            }
          }
          if (color === 'b' && r === 0 && c === 4) {
            if ((state.castling & 4) && !b[0][5] && !b[0][6] &&
                b[0][7] && b[0][7].t === 'r' && b[0][7].c === 'b' &&
                !isAttacked(b, 0, 4, 'w') && !isAttacked(b, 0, 5, 'w') && !isAttacked(b, 0, 6, 'w')) {
              moves.push({ from: [0, 4], to: [0, 6], castle: 'K' });
            }
            if ((state.castling & 8) && !b[0][3] && !b[0][2] && !b[0][1] &&
                b[0][0] && b[0][0].t === 'r' && b[0][0].c === 'b' &&
                !isAttacked(b, 0, 4, 'w') && !isAttacked(b, 0, 3, 'w') && !isAttacked(b, 0, 2, 'w')) {
              moves.push({ from: [0, 4], to: [0, 2], castle: 'Q' });
            }
          }
        }
      }
    }
    return moves;
  }

  function applyMove(state, move) {
    const b = state.board.map(function (row) { return row.slice(); });
    const fr = move.from[0], fc = move.from[1];
    const tr = move.to[0], tc = move.to[1];
    const piece = b[fr][fc];
    const captured = b[tr][tc];

    if (move.ep) b[fr][tc] = null;

    b[tr][tc] = move.promo ? { t: move.promo, c: piece.c } : piece;
    b[fr][fc] = null;

    if (move.castle === 'K') { b[fr][5] = b[fr][7]; b[fr][7] = null; }
    else if (move.castle === 'Q') { b[fr][3] = b[fr][0]; b[fr][0] = null; }

    let wk = state.wk, bk = state.bk;
    if (piece.t === 'k') {
      if (piece.c === 'w') wk = [tr, tc];
      else bk = [tr, tc];
    }

    let castling = state.castling;
    if (piece.t === 'k') castling &= (piece.c === 'w' ? ~3 : ~12);
    if (piece.t === 'r') {
      if (fr === 7 && fc === 0) castling &= ~2;
      if (fr === 7 && fc === 7) castling &= ~1;
      if (fr === 0 && fc === 0) castling &= ~8;
      if (fr === 0 && fc === 7) castling &= ~4;
    }
    if (captured && captured.t === 'r') {
      if (tr === 7 && tc === 0) castling &= ~2;
      if (tr === 7 && tc === 7) castling &= ~1;
      if (tr === 0 && tc === 0) castling &= ~8;
      if (tr === 0 && tc === 7) castling &= ~4;
    }

    return {
      board: b, turn: state.turn === 'w' ? 'b' : 'w',
      castling: castling,
      ep: move.double ? [(fr + tr) >> 1, fc] : null,
      halfmove: (piece.t === 'p' || captured || move.ep) ? 0 : state.halfmove + 1,
      fullmove: state.turn === 'b' ? state.fullmove + 1 : state.fullmove,
      wk: wk, bk: bk
    };
  }

  function legalMoves(state) {
    const color = state.turn;
    const enemy = color === 'w' ? 'b' : 'w';
    const result = [];
    const pseudo = genPseudoMoves(state, color);
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const ns = applyMove(state, m);
      const nk = color === 'w' ? ns.wk : ns.bk;
      if (!nk) continue;
      if (!isAttacked(ns.board, nk[0], nk[1], enemy)) result.push(m);
    }
    return result;
  }

  function isValidMove(state, move) {
    if (!move || !move.from || !move.to) return false;
    if (!Array.isArray(move.from) || !Array.isArray(move.to)) return false;
    if (move.from.length !== 2 || move.to.length !== 2) return false;
    const legal = legalMoves(state);
    for (let i = 0; i < legal.length; i++) {
      const m = legal[i];
      if (m.from[0] === move.from[0] && m.from[1] === move.from[1] &&
          m.to[0] === move.to[0] && m.to[1] === move.to[1] &&
          (m.promo || null) === (move.promo || null)) {
        return true;
      }
    }
    return false;
  }

  function positionKey(state) {
    let s = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = state.board[r][c];
        s += p ? (p.c + p.t) : '.';
      }
    }
    s += '|' + state.turn + '|' + state.castling;
    if (state.ep) s += '|' + state.ep[0] + ',' + state.ep[1];
    return s;
  }

  function insufficientMaterial(board) {
    const nonKing = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.t !== 'k') nonKing.push({ t: p.t, c: p.c, col: (r + c) % 2 });
      }
    }
    if (nonKing.length === 0) return true;
    if (nonKing.length === 1 && (nonKing[0].t === 'b' || nonKing[0].t === 'n')) return true;
    if (nonKing.length === 2 && nonKing[0].t === 'b' && nonKing[1].t === 'b' &&
        nonKing[0].col === nonKing[1].col) return true;
    return false;
  }

  /* ============================================================
     AI — Evaluation & Search
     ============================================================ */
  function evaluate(state) {
    const b = state.board;
    let score = 0, nonPawnMat = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (p && p.t !== 'p' && p.t !== 'k') nonPawnMat += VALUES[p.t];
      }
    }
    const endgame = nonPawnMat < 2600;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        const val = VALUES[p.t];
        let pst;
        if (p.t === 'k') pst = endgame ? PST.kEnd : PST.kMid;
        else pst = PST[p.t];
        const rr = p.c === 'w' ? r : 7 - r;
        const s = val + pst[rr][c];
        score += p.c === 'w' ? s : -s;
      }
    }
    return state.turn === 'w' ? score : -score;
  }

  function moveOrderScore(m, b) {
    let s = 0;
    const victim = b[m.to[0]][m.to[1]];
    const attacker = b[m.from[0]][m.from[1]];
    if (victim) s += 10 * (VALUES[victim.t] / 100) - (VALUES[attacker.t] / 100);
    if (m.ep) s += 10;
    if (m.promo) s += 8;
    if (m.castle) s += 5;
    return s;
  }

  function orderMoves(moves, board) {
    const scored = moves.map(function (m) { return { m: m, s: moveOrderScore(m, board) }; });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.map(function (x) { return x.m; });
  }

  function search(state, depth, alpha, beta, ctx) {
    if (ctx.abort) return 0;
    ctx.nodes++;
    if ((ctx.nodes & 1023) === 0) {
      if (Date.now() - ctx.start > ctx.timeLimit) { ctx.abort = true; return 0; }
    }
    if (depth <= 0) return evaluate(state);

    const color = state.turn;
    const enemy = color === 'w' ? 'b' : 'w';
    let moves = orderMoves(genPseudoMoves(state, color), state.board);
    let legalCount = 0, best = -Infinity;

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const ns = applyMove(state, m);
      const nk = color === 'w' ? ns.wk : ns.bk;
      if (!nk) continue;
      if (isAttacked(ns.board, nk[0], nk[1], enemy)) continue;
      legalCount++;

      const sc = -search(ns, depth - 1, -beta, -alpha, ctx);
      if (sc > best) best = sc;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }

    if (legalCount === 0) {
      if (inCheck(state, color)) return -MATE + (ctx.maxDepth - depth);
      return 0;
    }
    return best;
  }

  function aiChooseMove(state, difficulty) {
    const moves = legalMoves(state);
    if (moves.length === 0) return null;

    if (difficulty === 'easy') {
      const caps = moves.filter(function (m) { return state.board[m.to[0]][m.to[1]] || m.ep; });
      if (caps.length > 0 && Math.random() < 0.7) return caps[Math.floor(Math.random() * caps.length)];
      return moves[Math.floor(Math.random() * moves.length)];
    }

    const maxDepth = difficulty === 'medium' ? 2 : 4;
    const ctx = {
      nodes: 0, maxDepth: maxDepth, start: Date.now(),
      timeLimit: difficulty === 'medium' ? 800 : 2200, abort: false
    };

    let bestMove = moves[0], bestScore = -Infinity;

    for (let d = 1; d <= maxDepth; d++) {
      if (Date.now() - ctx.start > ctx.timeLimit) break;
      ctx.abort = false;

      if (bestMove) {
        const idx = moves.indexOf(bestMove);
        if (idx > 0) { moves.splice(idx, 1); moves.unshift(bestMove); }
      }

      let alpha = -Infinity, localBest = null, localScore = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (ctx.abort) break;
        const m = moves[i];
        const ns = applyMove(state, m);
        const sc = -search(ns, d - 1, -Infinity, -alpha, ctx);
        if (sc > localScore) { localScore = sc; localBest = m; }
        if (sc > alpha) alpha = sc;
      }
      if (localBest && !ctx.abort) { bestMove = localBest; bestScore = localScore; }
      if (ctx.abort) break;
      if (Math.abs(bestScore) > MATE - 100) break;
    }
    return bestMove;
  }

  /* ============================================================
     AUDIO — Web Audio API
     ============================================================ */
  let audioCtx = null;
  let soundOn = true;

  function initAudio() {
    if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch (e) {}
  }

  function tone(freq, dur, type, vol, delay) {
    if (!audioCtx || !soundOn) return;
    try {
      const now = audioCtx.currentTime + (delay || 0);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.12, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + dur + 0.03);
    } catch (e) {}
  }

  function playSound(type) {
    if (!soundOn || !audioCtx) return;
    switch (type) {
      case 'move':    tone(200, 0.06, 'triangle', 0.15); tone(150, 0.08, 'sine', 0.1, 0.02); break;
      case 'capture': tone(120, 0.1, 'sawtooth', 0.12); tone(80, 0.16, 'triangle', 0.16, 0.02); break;
      case 'check':   tone(880, 0.08, 'square', 0.08); tone(1100, 0.12, 'square', 0.08, 0.09); break;
      case 'win':     tone(523, 0.12, 'triangle', 0.14, 0); tone(659, 0.12, 'triangle', 0.14, 0.11);
                      tone(784, 0.14, 'triangle', 0.14, 0.22); tone(1047, 0.25, 'triangle', 0.16, 0.34); break;
      case 'lose':    tone(392, 0.15, 'triangle', 0.12, 0); tone(330, 0.15, 'triangle', 0.12, 0.14);
                      tone(262, 0.3, 'triangle', 0.14, 0.28); break;
      case 'draw':    tone(440, 0.15, 'sine', 0.1, 0); tone(440, 0.2, 'sine', 0.1, 0.18); break;
      case 'click':   tone(600, 0.03, 'sine', 0.06); break;
    }
  }

  /* ============================================================
     YANDEX SDK WRAPPER
     ============================================================ */
  let ysdk = null;
  let stats = { wins: 0, losses: 0, draws: 0, rating: 1000 };

  async function initYandex() {
    try {
      if (typeof YaGames === 'undefined') return;
      ysdk = await YaGames.init();
      try { ysdk.features.LoadingAPI.ready(); } catch (e) {}
      detectLang();
      applyI18n();
      await loadStats();
    } catch (e) { console.warn('Yandex SDK init failed:', e); }
  }

  function showFullscreenAd(cb) {
    if (ysdk && ysdk.adv && ysdk.adv.showFullscreenAdv) {
      if (audioCtx && audioCtx.state === 'running') audioCtx.suspend();
      ysdk.adv.showFullscreenAdv({
        callbacks: {
          onClose: function () { if (audioCtx && soundOn) audioCtx.resume(); if (cb) cb(); },
          onError: function () { if (audioCtx && soundOn) audioCtx.resume(); if (cb) cb(); }
        }
      });
    } else { if (cb) cb(); }
  }

  function showRewardedAd(cb) {
    if (ysdk && ysdk.adv && ysdk.adv.showRewardedVideo) {
      if (audioCtx && audioCtx.state === 'running') audioCtx.suspend();
      let rewarded = false;
      ysdk.adv.showRewardedVideo({
        callbacks: {
          onRewarded: function () { rewarded = true; },
          onClose: function () { if (audioCtx && soundOn) audioCtx.resume(); if (cb) cb(rewarded); },
          onError: function () { if (audioCtx && soundOn) audioCtx.resume(); if (cb) cb(false); }
        }
      });
    } else { if (cb) cb(true); }
  }

  async function loadStats() {
    try {
      if (ysdk && ysdk.getPlayer) {
        const player = await ysdk.getPlayer({ scopes: false });
        const data = await player.getData(['stats']);
        if (data && data.stats) { stats = data.stats; updateStatsLine(); return; }
      }
    } catch (e) {}
    try {
      const s = localStorage.getItem('chessStats');
      if (s) { stats = JSON.parse(s); updateStatsLine(); }
    } catch (e) {}
  }

  async function saveStats() {
    try {
      if (ysdk && ysdk.getPlayer) {
        const player = await ysdk.getPlayer({ scopes: false });
        await player.setData({ stats: stats }, true);
      }
    } catch (e) {}
    try { localStorage.setItem('chessStats', JSON.stringify(stats)); } catch (e) {}
  }

  function updateStatsLine() {
    const el = document.getElementById('stats-line');
    if (!el) return;
    el.textContent = t('wins') + ': ' + stats.wins + '  ' + t('losses') + ': ' + stats.losses +
                     '  ' + t('draws') + ': ' + stats.draws + '  ' + t('rating') + ': ' + stats.rating;
  }

  /* ============================================================
     FIREBASE INIT
     ============================================================ */
  let fbApp = null, fbAuth = null, fbDb = null;
  let myUid = null;
  let myName = 'Guest' + Math.floor(Math.random() * 9000 + 1000);
  let firebaseReady = false;

  async function initFirebase() {
    try {
      if (typeof firebase === 'undefined' || !firebase.initializeApp) {
        console.warn('Firebase SDK not loaded');
        return;
      }
      if (!firebaseConfig || firebaseConfig.apiKey === 'YOUR_API_KEY') {
        console.warn('Firebase config not set — online modes disabled');
        return;
      }
      if (!firebase.apps.length) fbApp = firebase.initializeApp(firebaseConfig);
      fbAuth = firebase.auth();
      fbDb = firebase.database();

      const cred = await fbAuth.signInAnonymously();
      myUid = cred.user.uid;
      myName = 'Guest' + myUid.slice(0, 4).toUpperCase();
      firebaseReady = true;
      updateOnlineAvailability();
    } catch (e) {
      console.warn('Firebase init error:', e);
      firebaseReady = false;
    }
  }

  function updateOnlineAvailability() {
    document.querySelectorAll('.mode-btn[data-mode="quick"], .mode-btn[data-mode="friend"]').forEach(function (b) {
      b.disabled = !firebaseReady;
      b.style.opacity = firebaseReady ? '' : '0.4';
    });
  }

  /* ============================================================
     PIECE SVGs (Premium Staunton)
     ============================================================ */
  const PIECE_SHAPES = {
    p: `
      <circle cx="50" cy="20" r="13"/>
      <ellipse cx="50" cy="35" rx="15" ry="4"/>
      <path d="M40 35 Q40 55 36 72 L64 72 Q60 55 60 35 Z"/>
      <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>
      <path d="M37 45 L63 45" fill="none" stroke-width="1.6"/>
    `,
    r: `
      <path d="M25 34 L25 14 L37 14 L37 24 L44 24 L44 14 L56 14 L56 24 L63 24 L63 14 L75 14 L75 34 Z"/>
      <path d="M32 34 L68 34 L65 72 L35 72 Z"/>
      <path d="M32 44 L68 44" fill="none" stroke-width="1.6"/>
      <path d="M32 52 L68 52" fill="none" stroke-width="1.2"/>
      <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>
    `,
    n: `
      <path d="M30 90 Q28 84 32 78 Q36 72 36 64 Q36 54 38 46 Q42 36 48 30
               Q54 24 60 22 Q64 20 68 22 Q72 24 72 28 Q72 32 68 36
               Q64 40 62 46 Q60 52 62 58 Q64 66 66 72 Q68 78 68 84
               Q68 90 64 92 L34 92 Q32 92 30 90 Z"/>
      <path d="M58 15 L62 9 L66 15 Z"/>
      <circle cx="62" cy="26" r="2.2" fill="#1a1a1a" stroke="none"/>
      <path d="M44 50 Q48 60 46 70" fill="none" stroke-width="1.3"/>
    `,
    b: `
      <circle cx="50" cy="8" r="4"/>
      <path d="M50 12 Q40 22 38 38 Q37 44 38 48 L62 48 Q63 44 62 38 Q60 22 50 12 Z"/>
      <path d="M44 30 L56 22" fill="none" stroke-width="2"/>
      <rect x="34" y="48" width="32" height="5" rx="2"/>
      <path d="M38 53 Q38 62 36 72 L64 72 Q62 62 62 53 Z"/>
      <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>
    `,
    q: `
      <circle cx="24" cy="20" r="3"/>
      <circle cx="37" cy="22" r="3"/>
      <circle cx="50" cy="18" r="3.5"/>
      <circle cx="63" cy="22" r="3"/>
      <circle cx="76" cy="20" r="3"/>
      <path d="M24 24 L30 46 L37 26 L43 46 L50 22 L57 46 L63 26 L70 46 L76 24 L74 50 L26 50 Z"/>
      <circle cx="50" cy="8" r="4"/>
      <rect x="33" y="50" width="34" height="5" rx="2"/>
      <path d="M36 55 Q36 63 34 72 L66 72 Q64 63 64 55 Z"/>
      <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>
    `,
    k: `
      <path d="M48 4 L52 4 L52 10 L58 10 L58 14 L52 14 L52 20 L48 20 L48 14 L42 14 L42 10 L48 10 Z"/>
      <path d="M24 28 L30 48 L38 28 L44 48 L50 24 L56 48 L62 28 L70 48 L76 28 L74 52 L26 52 Z"/>
      <rect x="33" y="52" width="34" height="5" rx="2"/>
      <path d="M36 57 Q36 64 34 72 L66 72 Q64 64 64 57 Z"/>
      <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>
    `
  };

  function pieceSVG(type, color) {
    const isWhite = color === 'w';
    const gradId = isWhite ? 'grad-white' : 'grad-black';
    const shineId = isWhite ? 'shine-white' : 'shine-black';
    const stroke = isWhite ? '#1a1a1a' : '#dcdcdc';
    const shape = PIECE_SHAPES[type] || '';

    return '<svg class="piece-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' +
      '<g fill="url(#' + gradId + ')" stroke="' + stroke + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
        shape +
      '</g>' +
      '<circle cx="40" cy="24" r="30" fill="url(#' + shineId + ')" pointer-events="none"/>' +
    '</svg>';
  }

  /* ============================================================
     GAME STATE
     ============================================================ */
  const game = {
    mode: 'ai',
    difficulty: 'medium',
    colorChoice: 'w',
    humanColor: 'w',
    autoFlip: false,
    flipped: false,
    state: null,
    stateStack: [],
    moveStack: [],
    capturedStack: [],
    capturedBy: { w: [], b: [] },
    lastMove: null,
    selected: null,
    legalForSelected: null,
    gameOver: false,
    aiThinking: false,
    hintMove: null,
    posHistory: [],
    result: null,
    animating: false,
    fakeOpponentName: null
  };

  const online = {
    active: false,
    roomId: null,
    myColor: null,
    opponentUid: null,
    opponentName: null,
    opponentFound: false,
    isAIFallback: false,
    matchTimer: null,
    roomRef: null,
    listeners: [],
    timerInterval: null,
    whiteTime: 180000,
    blackTime: 180000,
    disconnectTimer: null,
    lastMoveTimestamp: 0,
    roomPrank: false
  };

  let prankMode = false; // локальный режим пранка (Ctrl+Shift+K)

  let cells = [];
  let boardEl = null;

  /* ============================================================
     RENDERING
     ============================================================ */
  function buildBoard() {
    if (!boardEl) return;
    boardEl.innerHTML = '';
    cells = [];
    for (let r = 0; r < 8; r++) cells.push(new Array(8).fill(null));

    for (let dr = 0; dr < 8; dr++) {
      for (let dc = 0; dc < 8; dc++) {
        const r = game.flipped ? 7 - dr : dr;
        const c = game.flipped ? 7 - dc : dc;
        const el = document.createElement('div');
        el.className = 'cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        el.dataset.r = r;
        el.dataset.c = c;
        boardEl.appendChild(el);
        cells[r][c] = el;
      }
    }
  }

  function addCoordinates() {
    const visualBottomRow = game.flipped ? 0 : 7;
    const visualLeftCol = game.flipped ? 7 : 0;

    for (let c = 0; c < 8; c++) {
      const el = cells[visualBottomRow][c];
      if (!el) continue;
      const coord = document.createElement('span');
      coord.className = 'coord coord-file';
      coord.textContent = String.fromCharCode(97 + c);
      el.appendChild(coord);
    }
    for (let r = 0; r < 8; r++) {
      const el = cells[r][visualLeftCol];
      if (!el) continue;
      const coord = document.createElement('span');
      coord.className = 'coord coord-rank';
      coord.textContent = String(8 - r);
      el.appendChild(coord);
    }
  }

  function updateBoard() {
    if (!cells.length) return;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const el = cells[r][c];
        el.className = 'cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        el.innerHTML = '';
      }
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = game.state.board[r][c];
        if (p) {
          const pEl = document.createElement('div');
          pEl.className = 'piece';
          pEl.innerHTML = pieceSVG(p.t, p.c);
          cells[r][c].appendChild(pEl);
        }
      }
    }

    if (game.lastMove) {
      const f = game.lastMove.from, to = game.lastMove.to;
      if (cells[f[0]] && cells[f[0]][f[1]]) cells[f[0]][f[1]].classList.add('last-move');
      if (cells[to[0]] && cells[to[0]][to[1]]) cells[to[0]][to[1]].classList.add('last-move');
    }

    if (inCheck(game.state, game.state.turn)) {
      const k = game.state.turn === 'w' ? game.state.wk : game.state.bk;
      if (k && cells[k[0]] && cells[k[0]][k[1]]) cells[k[0]][k[1]].classList.add('in-check');
    }

    if (game.selected) {
      const sr = game.selected[0], sc = game.selected[1];
      if (cells[sr] && cells[sr][sc]) cells[sr][sc].classList.add('selected');
      const moves = game.legalForSelected || [];
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const el = cells[m.to[0]][m.to[1]];
        if (!el) continue;
        if (game.state.board[m.to[0]][m.to[1]] || m.ep) el.classList.add('capture-target');
        else el.classList.add('move-target');
      }
    }

    if (game.hintMove) {
      const f = game.hintMove.from, to = game.hintMove.to;
      if (cells[f[0]] && cells[f[0]][f[1]]) cells[f[0]][f[1]].classList.add('hint-from');
      if (cells[to[0]] && cells[to[0]][to[1]]) cells[to[0]][to[1]].classList.add('hint-to');
    }

    addCoordinates();
  }

  function updateCaptured() {
    const bottomColor = game.flipped ? 'b' : 'w';
    const topColor = game.flipped ? 'w' : 'b';
    renderCapturedRow(document.getElementById('captured-top'), game.capturedBy[topColor]);
    renderCapturedRow(document.getElementById('captured-bottom'), game.capturedBy[bottomColor]);

    let wMat = 0, bMat = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = game.state.board[r][c];
        if (!p || p.t === 'k') continue;
        if (p.c === 'w') wMat += VALUES[p.t];
        else bMat += VALUES[p.t];
      }
    }
    const diff = wMat - bMat;
    const advTop = document.getElementById('adv-top');
    const advBottom = document.getElementById('adv-bottom');
    advTop.textContent = '';
    advBottom.textContent = '';
    if (diff > 0) {
      if (topColor === 'w') advTop.textContent = '+' + (diff / 100);
      else advBottom.textContent = '+' + (diff / 100);
    } else if (diff < 0) {
      if (topColor === 'b') advTop.textContent = '+' + (-diff / 100);
      else advBottom.textContent = '+' + (-diff / 100);
    }
  }

  function renderCapturedRow(container, pieces) {
    if (!container) return;
    container.innerHTML = '';
    const sorted = pieces.slice().sort(function (a, b) { return VALUES[b.t] - VALUES[a.t]; });
    for (let i = 0; i < sorted.length; i++) {
      const p = sorted[i];
      const el = document.createElement('div');
      el.className = 'cap-piece';
      el.innerHTML = pieceSVG(p.t, p.c);
      container.appendChild(el);
    }
  }

  function updatePlayerNames() {
    const bottomColor = game.flipped ? 'b' : 'w';
    const topColor = game.flipped ? 'w' : 'b';
    let bottomName = '', topName = '';

    if (game.mode === 'ai') {
      const humanAtBottom = bottomColor === game.humanColor;
      bottomName = humanAtBottom ? t('you') : (game.fakeOpponentName || t('opponent'));
      topName = humanAtBottom ? (game.fakeOpponentName || t('opponent')) : t('you');
    } else if (game.mode === 'local') {
      bottomName = t('player1');
      topName = t('player2');
    } else if (game.mode === 'online') {
      const meBottom = bottomColor === online.myColor;
      bottomName = meBottom ? myName : (online.opponentName || t('opponent'));
      topName = meBottom ? (online.opponentName || t('opponent')) : myName;
    }

    document.getElementById('name-top').textContent = topName;
    document.getElementById('name-bottom').textContent = bottomName;
  }

  function updateInfo() {
    updatePlayerNames();
    updateCaptured();
    updateTimerDisplay();
  }

  /* ============================================================
     TIMER (online)
     ============================================================ */
  function formatTime(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const mm = Math.floor(totalSec / 60);
    const ss = totalSec % 60;
    return mm + ':' + String(ss).padStart(2, '0');
  }

  function updateTimerDisplay() {
    const tTop = document.getElementById('time-top');
    const tBottom = document.getElementById('time-bottom');
    if (!tTop || !tBottom) return;

    if (game.mode !== 'online') {
      tTop.classList.add('hidden');
      tBottom.classList.add('hidden');
      return;
    }
    tTop.classList.remove('hidden');
    tBottom.classList.remove('hidden');

    const bottomColor = game.flipped ? 'b' : 'w';
    const topColor = game.flipped ? 'w' : 'b';
    const bottomTime = bottomColor === 'w' ? online.whiteTime : online.blackTime;
    const topTime = topColor === 'w' ? online.whiteTime : online.blackTime;

    tBottom.textContent = formatTime(bottomTime);
    tTop.textContent = formatTime(topTime);

    tBottom.classList.toggle('low', bottomTime < 30000);
    tTop.classList.toggle('low', topTime < 30000);
  }

  function startOnlineTimer() {
    stopOnlineTimer();
    online.timerInterval = setInterval(function () {
      if (!online.active || game.gameOver) return;
      if (game.state.turn === 'w') {
        online.whiteTime = Math.max(0, online.whiteTime - 1000);
      } else {
        online.blackTime = Math.max(0, online.blackTime - 1000);
      }
      updateTimerDisplay();

      if (online.whiteTime === 0 && game.state.turn === 'w') handleTimeout('w');
      else if (online.blackTime === 0 && game.state.turn === 'b') handleTimeout('b');
    }, 1000);
  }

  function stopOnlineTimer() {
    if (online.timerInterval) { clearInterval(online.timerInterval); online.timerInterval = null; }
  }

  function handleTimeout(color) {
    if (game.gameOver) return;
    const winner = color === 'w' ? 'b' : 'w';
    endGame(winner, 'timeout');
    syncGameOver({ winner: winner, reason: 'timeout' });
  }

  /* ============================================================
     GAME LOGIC
     ============================================================ */
  function startGame() {
    if (game.mode === 'quick') { quickMatch(); return; }
    if (game.mode === 'friend') { handleFriendFlow(); return; }

    game.state = initialState();
    game.stateStack = [];
    game.moveStack = [];
    game.capturedStack = [];
    game.capturedBy = { w: [], b: [] };
    game.lastMove = null;
    game.selected = null;
    game.legalForSelected = null;
    game.gameOver = false;
    game.aiThinking = false;
    game.hintMove = null;
    game.result = null;
    game.animating = false;
    game.fakeOpponentName = null;
    game.posHistory = [positionKey(game.state)];

    if (game.mode === 'ai') {
      game.humanColor = game.colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : game.colorChoice;
      game.flipped = game.humanColor === 'b';
    } else {
      game.flipped = false;
    }

    buildBoard();
    updateBoard();
    updateInfo();

    showScreen('game');

    if (game.mode === 'ai' && game.state.turn !== game.humanColor) scheduleAI();
  }

  function showScreen(name) {
    document.getElementById('menu').classList.toggle('hidden', name !== 'menu');
    document.getElementById('game').classList.toggle('hidden', name !== 'game');
  }

  function getCapturedPiece(state, move) {
    const tc = move.to[1];
    if (move.ep) return state.board[move.from[0]][tc];
    return state.board[move.to[0]][tc];
  }

  function doMove(move, opts) {
    opts = opts || {};
    if (game.gameOver) return;

    const animQueue = [];
    const fromCell = cells[move.from[0]] && cells[move.from[0]][move.from[1]];
    const toCell = cells[move.to[0]] && cells[move.to[0]][move.to[1]];

    if (fromCell && toCell) {
      const fr = fromCell.getBoundingClientRect();
      const tr = toCell.getBoundingClientRect();
      animQueue.push({
        toR: move.to[0], toC: move.to[1],
        dx: fr.left - tr.left, dy: fr.top - tr.top
      });
    }

    if (move.castle === 'K') {
      const rFromCell = cells[move.from[0]] && cells[move.from[0]][7];
      const rToCell = cells[move.from[0]] && cells[move.from[0]][5];
      if (rFromCell && rToCell) {
        const fr = rFromCell.getBoundingClientRect();
        const tr = rToCell.getBoundingClientRect();
        animQueue.push({ toR: move.from[0], toC: 5, dx: fr.left - tr.left, dy: fr.top - tr.top });
      }
    } else if (move.castle === 'Q') {
      const rFromCell = cells[move.from[0]] && cells[move.from[0]][0];
      const rToCell = cells[move.from[0]] && cells[move.from[0]][3];
      if (rFromCell && rToCell) {
        const fr = rFromCell.getBoundingClientRect();
        const tr = rToCell.getBoundingClientRect();
        animQueue.push({ toR: move.from[0], toC: 3, dx: fr.left - tr.left, dy: fr.top - tr.top });
      }
    }

    const mover = game.state.turn;
    const captured = getCapturedPiece(game.state, move);

    game.stateStack.push(game.state);
    game.moveStack.push(game.lastMove);
    game.capturedStack.push(captured ? { by: mover, piece: captured } : null);

    game.state = applyMove(game.state, move);
    game.lastMove = move;
    game.selected = null;
    game.legalForSelected = null;
    game.hintMove = null;

    if (captured) game.capturedBy[mover].push(captured);

    if (captured) playSound('capture'); else playSound('move');
    if (inCheck(game.state, game.state.turn)) playSound('check');

    updateBoard();
    updateInfo();

    if (animQueue.length > 0) {
      game.animating = true;
      let done = 0;
      const total = animQueue.length;

      animQueue.forEach(function (ad) {
        const destCell = cells[ad.toR] && cells[ad.toR][ad.toC];
        if (!destCell) { done++; return; }
        const pieceEl = destCell.querySelector('.piece');
        if (!pieceEl) { done++; return; }

        pieceEl.classList.add('animating');
        pieceEl.style.transition = 'none';
        pieceEl.style.transform = 'translate(' + ad.dx + 'px, ' + ad.dy + 'px) scale(1.08)';

        void pieceEl.offsetHeight;

        pieceEl.style.transition = 'transform 250ms cubic-bezier(0.22, 1, 0.36, 1)';
        pieceEl.style.transform = 'translate(0, 0) scale(1)';

        const finish = function () {
          pieceEl.classList.remove('animating');
          pieceEl.style.transition = '';
          pieceEl.style.transform = '';
          pieceEl.removeEventListener('transitionend', finish);
          done++;
          if (done >= total) game.animating = false;
        };
        pieceEl.addEventListener('transitionend', finish);
        setTimeout(function () { if (pieceEl.classList.contains('animating')) finish(); }, 400);
      });
    }

    if (game.mode === 'local' && game.autoFlip) setFlipped(game.state.turn === 'b');

    if (game.mode === 'online' && online.active && !opts.fromNetwork) {
      sendMoveToFirebase(move);
    }

    if (checkGameOver()) return;

    if (game.mode === 'ai' && game.state.turn !== game.humanColor) scheduleAI();
  }

  function setFlipped(v) {
    if (game.flipped === v) return;
    game.flipped = v;
    buildBoard();
    updateBoard();
    updateInfo();
  }

  function undoMove() {
    if (game.aiThinking || game.animating) return false;
    if (game.mode === 'online') return false;
    if (game.stateStack.length === 0) return false;

    let popped = 0;
    while (game.stateStack.length > 0 && popped < 2) {
      game.state = game.stateStack.pop();
      game.lastMove = game.moveStack.pop();
      const cap = game.capturedStack.pop();
      if (cap) {
        const arr = game.capturedBy[cap.by];
        const idx = arr.lastIndexOf(cap.piece);
        if (idx >= 0) arr.splice(idx, 1);
      }
      game.posHistory.pop();
      popped++;
      if (game.mode === 'local') break;
      if (game.state.turn === game.humanColor) break;
    }

    game.gameOver = false;
    game.result = null;
    game.selected = null;
    game.legalForSelected = null;
    game.hintMove = null;
    document.getElementById('gameover-modal').classList.add('hidden');

    if (game.mode === 'local' && game.autoFlip) setFlipped(game.state.turn === 'b');

    updateBoard();
    updateInfo();
    return true;
  }

  function canUndo() {
    if (game.mode === 'online') return false;
    const n = game.stateStack.length;
    if (game.mode === 'local') return n > 0;
    return game.humanColor === 'w' ? n >= 1 : n >= 2;
  }

  function resign() {
    if (game.gameOver) return;
    let winner;
    if (game.mode === 'ai') winner = game.humanColor === 'w' ? 'b' : 'w';
    else if (game.mode === 'online') winner = online.myColor === 'w' ? 'b' : 'w';
    else winner = game.state.turn === 'w' ? 'b' : 'w';

    endGame(winner, 'resign');
    if (game.mode === 'online') syncGameOver({ winner: winner, reason: 'resign' });
  }

  function scheduleAI() {
    if (game.gameOver) return;
    game.aiThinking = true;
    updatePlayerNames();

    setTimeout(function () {
      if (game.gameOver) { game.aiThinking = false; return; }
      let move = null;
      try { move = aiChooseMove(game.state, game.difficulty); }
      catch (e) { console.error('AI error:', e); }
      game.aiThinking = false;

      if (move && !game.gameOver) doMove(move);
      else { updatePlayerNames(); checkGameOver(); }
    }, 60);
  }

  function checkGameOver() {
    const moves = legalMoves(game.state);
    if (moves.length === 0) {
      if (inCheck(game.state, game.state.turn)) {
        endGame(game.state.turn === 'w' ? 'b' : 'w', 'checkmate');
      } else endGame('draw', 'stalemate');
      return true;
    }
    if (game.state.halfmove >= 100) { endGame('draw', 'fifty'); return true; }
    if (insufficientMaterial(game.state.board)) { endGame('draw', 'material'); return true; }

    const key = positionKey(game.state);
    game.posHistory.push(key);
    let count = 0;
    for (let i = 0; i < game.posHistory.length; i++) if (game.posHistory[i] === key) count++;
    if (count >= 3) { endGame('draw', 'repetition'); return true; }
    return false;
  }

  function endGame(winner, reason) {
    if (game.gameOver) return;
    game.gameOver = true;
    game.result = { winner: winner, reason: reason };

    let title = winner === 'draw' ? t('draw') : (winner === 'w' ? t('whiteWins') : t('blackWins'));
    const sub = reason === 'prank' ? t('prank') : t(reason);

    let humanResult = null;
    if (game.mode === 'ai') {
      if (winner === 'draw') humanResult = 'draw';
      else humanResult = (winner === game.humanColor) ? 'win' : 'loss';
    }
    if (humanResult === 'win') playSound('win');
    else if (humanResult === 'loss') playSound('lose');
    else if (humanResult === 'draw') playSound('draw');
    else playSound(winner === 'draw' ? 'draw' : 'win');

    if (humanResult) updateStats(humanResult);

    stopOnlineTimer();
    document.getElementById('gameover-title').textContent = title;
    document.getElementById('gameover-sub').textContent = sub;
    setTimeout(function () {
      if (game.gameOver) document.getElementById('gameover-modal').classList.remove('hidden');
    }, 550);
  }

  function updateStats(result) {
    let delta = 0;
    if (result === 'win') {
      stats.wins++;
      if (game.difficulty === 'easy') delta = 10;
      else if (game.difficulty === 'medium') delta = 20;
      else delta = 40;
    } else if (result === 'loss') {
      stats.losses++;
      if (game.difficulty === 'easy') delta = -5;
      else if (game.difficulty === 'medium') delta = -12;
      else delta = -24;
    } else {
      stats.draws++;
      delta = 2;
    }
    stats.rating = Math.max(100, stats.rating + delta);
    updateStatsLine();
    saveStats();
  }

  /* ============================================================
     PROMOTION
     ============================================================ */
  function showPromotion(toMove) {
    const color = game.state.turn;
    const modal = document.getElementById('promo-modal');
    const opts = modal.querySelector('.promo-options');
    opts.innerHTML = '';

    ['q', 'r', 'b', 'n'].forEach(function (type) {
      const btn = document.createElement('button');
      btn.className = 'promo-btn';
      btn.innerHTML = pieceSVG(type, color);
      btn.addEventListener('click', function () {
        modal.classList.add('hidden');
        const move = (game.legalForSelected || []).find(function (m) {
          return m.to[0] === toMove.to[0] && m.to[1] === toMove.to[1] && m.promo === type;
        });
        if (move) doMove(move);
      });
      opts.appendChild(btn);
    });

    modal.classList.remove('hidden');
  }

  /* ============================================================
     BOARD CLICK
     ============================================================ */
  function onBoardClick(e) {
    initAudio();
    if (game.gameOver || game.aiThinking || game.animating) return;

    if (game.mode === 'ai' && game.state.turn !== game.humanColor) return;
    if (game.mode === 'online' && game.state.turn !== online.myColor) return;

    const cell = e.target.closest ? e.target.closest('.cell') : null;
    if (!cell) return;

    const r = parseInt(cell.dataset.r, 10);
    const c = parseInt(cell.dataset.c, 10);

    // ============ PRANK MODE ============
    if (prankMode && game.mode === 'online' && online.active &&
        game.state.turn === online.myColor) {

      // Shift + клик по пустой клетке → спавним ферзя
      if (e.shiftKey && !game.state.board[r][c]) {
        e.preventDefault();
        spawnPrankQueen(r, c);
        return;
      }

      // Клик по вражескому королю → взрыв + победа
      const enemyColor = online.myColor === 'w' ? 'b' : 'w';
      const enemyKingPos = enemyColor === 'w' ? game.state.wk : game.state.bk;
      const target = game.state.board[r][c];

      if (enemyKingPos && enemyKingPos[0] === r && enemyKingPos[1] === c &&
          target && target.t === 'k' && target.c === enemyColor) {
        const attacker = game.selected || findAnyOwnPiece();
        if (attacker) prankKillKing(attacker, [r, c]);
        return;
      }
    }
    // ============ END PRANK MODE ============

    if (game.selected) {
      const move = (game.legalForSelected || []).find(function (m) {
        return m.to[0] === r && m.to[1] === c;
      });
      if (move) {
        if (move.promo) showPromotion(move);
        else doMove(move);
        return;
      }
    }

    const piece = game.state.board[r][c];
    if (piece && piece.c === game.state.turn) {
      if (game.selected && game.selected[0] === r && game.selected[1] === c) {
        game.selected = null;
        game.legalForSelected = null;
      } else {
        game.selected = [r, c];
        const all = legalMoves(game.state);
        game.legalForSelected = all.filter(function (m) {
          return m.from[0] === r && m.from[1] === c;
        });
        playSound('click');
      }
      updateBoard();
      return;
    }

    game.selected = null;
    game.legalForSelected = null;
    updateBoard();
  }

  /* ============================================================
     TOAST & ONLINE STATUS
     ============================================================ */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2200);
  }

  function showOnlineStatus(msg, cls) {
    const el = document.getElementById('online-status');
    if (!el) return;
    if (!msg) { el.classList.add('hidden'); return; }
    el.textContent = msg;
    el.className = 'online-status' + (cls ? ' ' + cls : '');
  }

  function hideOnlineStatus() {
    const el = document.getElementById('online-status');
    if (el) el.classList.add('hidden');
  }

  /* ============================================================
     PRANK HELPERS
     ============================================================ */
  function showExplosion(r, c) {
    const cell = cells[r] && cells[r][c];
    if (!cell) return;
    const rect = cell.getBoundingClientRect();
    const boom = document.createElement('div');
    boom.className = 'explosion';
    boom.textContent = '💥';
    boom.style.left = rect.left + 'px';
    boom.style.top = rect.top + 'px';
    boom.style.width = rect.width + 'px';
    boom.style.height = rect.height + 'px';
    document.body.appendChild(boom);
    setTimeout(function () { boom.remove(); }, 850);
  }

  function spawnPrankQueen(r, c) {
    if (game.mode !== 'online' || !online.active) return;
    const color = online.myColor;
    if (game.state.board[r][c]) { showToast('Cell not empty'); return; }

    game.state.board[r][c] = { t: 'q', c: color };
    updateBoard();
    updateInfo();
    playSound('move');

    fbDb.ref('rooms/' + online.roomId + '/prank').set(true).catch(function () {});
    fbDb.ref('rooms/' + online.roomId + '/lastMove').set({
      from: [r, c],
      to: [r, c],
      spawn: 'q',
      color: color,
      by: myUid,
      prank: true,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    }).catch(function () {});

    showToast('👑 Queen spawned!');
  }

  function prankKillKing(from, to) {
    if (game.mode !== 'online' || !online.active) return;
    const attacker = game.state.board[from[0]][from[1]];
    if (!attacker) { showToast('No piece selected'); return; }

    game.state.board[to[0]][to[1]] = attacker;
    game.state.board[from[0]][from[1]] = null;

    if (online.myColor === 'w') game.state.bk = null;
    else game.state.wk = null;

    game.lastMove = { from: from, to: to };

    updateBoard();
    showExplosion(to[0], to[1]);
    playSound('capture');
    setTimeout(function () { playSound('win'); }, 200);

    fbDb.ref('rooms/' + online.roomId + '/prank').set(true).catch(function () {});
    fbDb.ref('rooms/' + online.roomId + '/lastMove').set({
      from: from,
      to: to,
      by: myUid,
      prank: true,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    }).catch(function () {});
    fbDb.ref('rooms/' + online.roomId).update({
      status: 'finished',
      winner: online.myColor,
      reason: 'prank'
    }).catch(function () {});

    setTimeout(function () {
      if (!game.gameOver) endGame(online.myColor, 'prank');
    }, 700);
  }

  function findAnyOwnPiece() {
    const myColor = game.mode === 'online' ? online.myColor : game.humanColor;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = game.state.board[r][c];
        if (p && p.c === myColor && p.t !== 'k') return [r, c];
      }
    }
    return null;
  }

  function handlePrankMove(md) {
    if (md.spawn) {
      game.state.board[md.to[0]][md.to[1]] = { t: md.spawn, c: md.color };
      game.lastMove = { from: md.from, to: md.to };
      updateBoard();
      updateInfo();
      playSound('move');
      return;
    }

    const target = game.state.board[md.to[0]][md.to[1]];
    const attacker = game.state.board[md.from[0]][md.from[1]];
    if (target && target.t === 'k' && attacker) {
      game.state.board[md.to[0]][md.to[1]] = attacker;
      game.state.board[md.from[0]][md.from[1]] = null;
      if (target.c === 'w') game.state.wk = null;
      else game.state.bk = null;
      game.lastMove = { from: md.from, to: md.to };

      updateBoard();
      showExplosion(md.to[0], md.to[1]);
      playSound('capture');
      setTimeout(function () { playSound('win'); }, 200);

      const winnerColor = (md.by === myUid)
        ? online.myColor
        : (online.myColor === 'w' ? 'b' : 'w');
      setTimeout(function () {
        if (!game.gameOver) endGame(winnerColor, 'prank');
      }, 700);
    }
  }

  /* ============================================================
     ONLINE — Matchmaking, Friend code, Sync
     ============================================================ */
  let pendingMatchCancel = false;

  function randomAIName() {
    const names = ['Alex', 'Maria', 'Ivan', 'Sofia', 'Dmitry', 'Elena', 'Max', 'Anna', 'Nikita', 'Olga',
                   'Pavel', 'Victoria', 'Sergey', 'Natasha', 'Andrey', 'Katya', 'Roman', 'Julia'];
    return names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 90 + 10);
  }

  async function quickMatch() {
    if (!firebaseReady) { showToast(t('onlineUnavailable')); return; }

    pendingMatchCancel = false;
    showOnlineStatus(t('searchOpponent'));
    document.getElementById('matchmaking-status').classList.remove('hidden');

    try {
      const snap = await fbDb.ref('rooms').orderByChild('status').equalTo('waiting').once('value');
      const now = Date.now();
      let found = null;
      snap.forEach(function (child) {
        if (found) return;
        const d = child.val();
        if (!d) return;
        if (d.hostId === myUid) return;
        if (!d.createdAt || (now - d.createdAt) > 60000) return;
        if (d.mode !== 'quick') return; // не захватываем friend-комнаты
        found = { id: child.key, data: d };
      });

      if (found) {
        await fbDb.ref('rooms/' + found.id).update({
          status: 'playing',
          blackPlayer: { uid: myUid, name: myName }
        });
        online.myColor = 'b';
        online.opponentUid = found.data.hostId;
        online.opponentName = found.data.whitePlayer ? found.data.whitePlayer.name : 'Host';
        online.opponentFound = true;
        enterOnlineGame(found.id, 'b');
        return;
      }

      const newRef = fbDb.ref('rooms').push();
      const roomId = newRef.key;
      await newRef.set({
        status: 'waiting',
        hostId: myUid,
        whitePlayer: { uid: myUid, name: myName },
        blackPlayer: null,
        turn: 'w',
        createdAt: Date.now(),
        lastMove: null,
        moveHistory: {},
        mode: 'quick'
      });

      online.myColor = 'w';
      online.roomId = roomId;

      const bpRef = fbDb.ref('rooms/' + roomId + '/blackPlayer');
      bpRef.on('value', function (s) {
        if (s.exists() && !online.opponentFound) {
          online.opponentFound = true;
          online.opponentUid = s.val().uid;
          online.opponentName = s.val().name;
          clearTimeout(online.matchTimer);
          document.getElementById('matchmaking-status').classList.add('hidden');
          enterOnlineGame(roomId, 'w');
        }
      });

      online.matchTimer = setTimeout(function () {
        if (online.opponentFound) return;
        if (pendingMatchCancel) return;
        fbDb.ref('rooms/' + roomId).remove().catch(function () {});
        bpRef.off();
        document.getElementById('matchmaking-status').classList.add('hidden');
        hideOnlineStatus();
        showToast(t('aiFallback'));
        startAIFallbackGame();
      }, 8000);

    } catch (e) {
      console.error('quickMatch error:', e);
      document.getElementById('matchmaking-status').classList.add('hidden');
      hideOnlineStatus();
      showToast(t('onlineUnavailable'));
    }
  }

  function startAIFallbackGame() {
    game.mode = 'ai';
    game.difficulty = 'medium';
    game.colorChoice = 'w';
    game.humanColor = 'w';
    game.fakeOpponentName = randomAIName();
    game.state = initialState();
    game.stateStack = []; game.moveStack = []; game.capturedStack = [];
    game.capturedBy = { w: [], b: [] };
    game.lastMove = null; game.selected = null; game.legalForSelected = null;
    game.gameOver = false; game.aiThinking = false; game.hintMove = null;
    game.result = null; game.animating = false;
    game.posHistory = [positionKey(game.state)];
    game.flipped = false;
    buildBoard();
    updateBoard();
    updateInfo();
    showScreen('game');
  }

  function handleFriendFlow() {
    showToast(t('enterCode'));
  }

  async function createFriendRoom() {
    if (!firebaseReady) { showToast(t('onlineUnavailable')); return; }

    let code = null;
    for (let attempt = 0; attempt < 15; attempt++) {
      const candidate = String(Math.floor(1000 + Math.random() * 9000));
      const snap = await fbDb.ref('rooms/' + candidate).once('value');
      if (!snap.exists()) { code = candidate; break; }
    }
    if (!code) { showToast(t('onlineUnavailable')); return; }

    try {
      await fbDb.ref('rooms/' + code).set({
        status: 'waiting',
        hostId: myUid,
        whitePlayer: { uid: myUid, name: myName },
        blackPlayer: null,
        turn: 'w',
        createdAt: Date.now(),
        lastMove: null,
        moveHistory: {},
        mode: 'friend',
        code: code
      });

      document.getElementById('my-code').textContent = code;
      document.getElementById('my-code-display').classList.remove('hidden');

      try { fbDb.ref('rooms/' + code + '/blackPlayer').off(); } catch (e) {}
      fbDb.ref('rooms/' + code + '/blackPlayer').on('value', function (s) {
        if (s.exists() && !online.opponentFound) {
          online.opponentFound = true;
          online.opponentUid = s.val().uid;
          online.opponentName = s.val().name;
          enterOnlineGame(code, 'w');
        }
      });
      online.roomId = code;
      online.myColor = 'w';
    } catch (e) {
      console.error('createFriendRoom error:', e);
      showToast(t('onlineUnavailable'));
    }
  }

  async function joinFriendRoom(code) {
    if (!firebaseReady) { showToast(t('onlineUnavailable')); return; }
    if (!/^\d{4}$/.test(code)) { showToast(t('roomNotFound')); return; }

    try {
      const snap = await fbDb.ref('rooms/' + code).once('value');
      if (!snap.exists()) { showToast(t('roomNotFound')); return; }
      const data = snap.val();

      // Я — хост этой waiting-комнаты → пере-входим как хост
      if (data.status === 'waiting' && data.hostId === myUid) {
        showToast(t('waitingOpponent'));
        reenterHostRoom(code);
        return;
      }

      // Я уже в этой комнате как guest
      if (data.blackPlayer && data.blackPlayer.uid === myUid) {
        online.myColor = 'b';
        online.opponentUid = data.hostId;
        online.opponentName = data.whitePlayer ? data.whitePlayer.name : 'Host';
        online.opponentFound = true;
        enterOnlineGame(code, 'b');
        return;
      }

      // Реально занята
      if (data.status !== 'waiting') {
        showToast(t('roomFull'));
        return;
      }

      await fbDb.ref('rooms/' + code).update({
        status: 'playing',
        blackPlayer: { uid: myUid, name: myName }
      });

      online.myColor = 'b';
      online.opponentUid = data.hostId;
      online.opponentName = data.whitePlayer ? data.whitePlayer.name : 'Host';
      online.opponentFound = true;
      enterOnlineGame(code, 'b');
    } catch (e) {
      console.error('joinFriendRoom error:', e);
      showToast(t('onlineUnavailable'));
    }
  }

  function reenterHostRoom(code) {
    online.roomId = code;
    online.myColor = 'w';
    online.opponentFound = false;
    document.getElementById('my-code').textContent = code;
    document.getElementById('my-code-display').classList.remove('hidden');

    try { fbDb.ref('rooms/' + code + '/blackPlayer').off(); } catch (e) {}

    const bpRef = fbDb.ref('rooms/' + code + '/blackPlayer');
    bpRef.on('value', function (s) {
      if (s.exists() && !online.opponentFound) {
        online.opponentFound = true;
        online.opponentUid = s.val().uid;
        online.opponentName = s.val().name;
        enterOnlineGame(code, 'w');
      }
    });
  }

  function enterOnlineGame(roomId, myColor) {
    online.active = true;
    online.roomId = roomId;
    online.myColor = myColor;
    online.whiteTime = 180000;
    online.blackTime = 180000;
    online.roomPrank = false;

    game.mode = 'online';
    game.state = initialState();
    game.stateStack = []; game.moveStack = []; game.capturedStack = [];
    game.capturedBy = { w: [], b: [] };
    game.lastMove = null; game.selected = null; game.legalForSelected = null;
    game.gameOver = false; game.aiThinking = false; game.hintMove = null;
    game.result = null; game.animating = false;
    game.fakeOpponentName = null;
    game.posHistory = [positionKey(game.state)];
    game.flipped = myColor === 'b';

    buildBoard();
    updateBoard();
    updateInfo();
    showScreen('game');

    // Presence
    const presenceRef = fbDb.ref('rooms/' + roomId + '/presence/' + myUid);
    presenceRef.set(true);
    presenceRef.onDisconnect().remove();

    // Watch prank flag
    online.roomPrank = false;
    const prankRef = fbDb.ref('rooms/' + roomId + '/prank');
    const prankCb = prankRef.on('value', function (s) {
      online.roomPrank = s.val() === true;
    });
    online.listeners.push({ ref: prankRef, event: 'value', cb: prankCb });

    if (online.opponentUid) {
      const oppPresence = fbDb.ref('rooms/' + roomId + '/presence/' + online.opponentUid);
      const cb = oppPresence.on('value', function (s) {
        if (!s.exists()) startDisconnectTimer();
        else cancelDisconnectTimer();
      });
      online.listeners.push({ ref: oppPresence, event: 'value', cb: cb });
    }

    online.roomRef = fbDb.ref('rooms/' + roomId);
    const lastMoveCb = online.roomRef.child('lastMove').on('value', function (s) {
      const md = s.val();
      if (!md) return;
      if (md.by === myUid) return;
      if (game.gameOver) return;

      // ============ PRANK MOVE ============
      if (md.prank) {
        if (!online.roomPrank) {
          console.warn('[online] Prank move rejected — room flag not set');
          return;
        }
        handlePrankMove(md);
        return;
      }
      // ============ END PRANK MOVE ============

      const move = {
        from: md.from, to: md.to,
        promo: md.promo || undefined,
        ep: md.ep || false,
        castle: md.castle || null,
        double: md.double || false
      };

      if (game.state.turn === online.myColor) {
        console.warn('[online] Ignoring move — not opponent turn');
        return;
      }
      if (!isValidMove(game.state, move)) {
        console.warn('[online] Invalid move from opponent', move);
        return;
      }
      if (game.lastMove &&
          game.lastMove.from[0] === move.from[0] && game.lastMove.from[1] === move.from[1] &&
          game.lastMove.to[0] === move.to[0] && game.lastMove.to[1] === move.to[1] &&
          (game.lastMove.promo || null) === (move.promo || null)) {
        return;
      }

      doMove(move, { fromNetwork: true });
    });
    online.listeners.push({ ref: online.roomRef.child('lastMove'), event: 'value', cb: lastMoveCb });

    const winRef = online.roomRef.child('winner');
    const winCb = winRef.on('value', function (s) {
      if (!s.exists()) return;
      if (game.gameOver) return;
      const winner = s.val();
      const reason = online.roomRef.child('reason');
      reason.once('value').then(function (rs) {
        endGame(winner, rs.val() || 'resign');
      });
    });
    online.listeners.push({ ref: winRef, event: 'value', cb: winCb });

    startOnlineTimer();
    showOnlineStatus(game.state.turn === myColor ? t('yourTurn') : t('oppTurn'), 'ok');
  }

  function startDisconnectTimer() {
    if (online.disconnectTimer) return;
    showOnlineStatus(t('reconnecting'), 'error');
    online.disconnectTimer = setTimeout(function () {
      if (!online.active || game.gameOver) return;
      const winner = online.myColor;
      endGame(winner, 'disconnect');
    }, 10000);
  }

  function cancelDisconnectTimer() {
    if (online.disconnectTimer) {
      clearTimeout(online.disconnectTimer);
      online.disconnectTimer = null;
    }
    if (online.active && game.mode === 'online' && !game.gameOver) {
      showOnlineStatus(game.state.turn === online.myColor ? t('yourTurn') : t('oppTurn'), 'ok');
    }
  }

  async function sendMoveToFirebase(move) {
    if (!online.active || !online.roomId || !firebaseReady) return;
    try {
      const updates = {};
      updates['lastMove'] = {
        from: move.from, to: move.to,
        promo: move.promo || null,
        ep: move.ep || false,
        castle: move.castle || null,
        double: move.double || false,
        by: myUid,
        timestamp: firebase.database.ServerValue.TIMESTAMP
      };
      updates['turn'] = game.state.turn;

      const histRef = fbDb.ref('rooms/' + online.roomId + '/moveHistory');
      histRef.once('value').then(function (s) {
        const n = s.exists() ? s.numChildren() : 0;
        const upd2 = Object.assign({}, updates);
        upd2['moveHistory/' + n] = {
          from: move.from, to: move.to,
          promo: move.promo || null,
          ep: move.ep || false,
          castle: move.castle || null,
          by: myUid
        };
        return fbDb.ref('rooms/' + online.roomId).update(upd2);
      }).catch(function (e) { console.error('sendMoveToFirebase error:', e); });
    } catch (e) {
      console.error('sendMoveToFirebase error:', e);
    }
  }

  async function syncGameOver(result) {
    if (!online.active || !online.roomId || !firebaseReady) return;
    try {
      await fbDb.ref('rooms/' + online.roomId).update({
        status: 'finished',
        winner: result.winner,
        reason: result.reason
      });
    } catch (e) {}
  }

  function cleanupOnline() {
    if (online.timerInterval) { clearInterval(online.timerInterval); online.timerInterval = null; }
    if (online.matchTimer) { clearTimeout(online.matchTimer); online.matchTimer = null; }
    if (online.disconnectTimer) { clearTimeout(online.disconnectTimer); online.disconnectTimer = null; }

    for (let i = 0; i < online.listeners.length; i++) {
      try { online.listeners[i].ref.off(online.listeners[i].event, online.listeners[i].cb); } catch (e) {}
    }
    online.listeners = [];

    if (online.roomId && myUid && firebaseReady) {
      try { fbDb.ref('rooms/' + online.roomId + '/presence/' + myUid).remove(); } catch (e) {}
    }

    online.active = false;
    online.roomId = null;
    online.myColor = null;
    online.opponentUid = null;
    online.opponentName = null;
    online.opponentFound = false;
    online.isAIFallback = false;
    online.roomPrank = false;
  }

  /* ============================================================
     MENU / UI EVENTS
     ============================================================ */
  function bindUI() {
    document.querySelectorAll('.mode-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initAudio();
        document.querySelectorAll('.mode-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        game.mode = btn.dataset.mode;
        playSound('click');

        document.getElementById('ai-panel').classList.toggle('hidden', game.mode !== 'ai');
        document.getElementById('local-panel').classList.toggle('hidden', game.mode !== 'local');
        document.getElementById('online-quick-panel').classList.toggle('hidden', game.mode !== 'quick');
        document.getElementById('online-friend-panel').classList.toggle('hidden', game.mode !== 'friend');
        document.getElementById('start-btn').classList.toggle('hidden', game.mode === 'friend');
      });
    });

    document.querySelectorAll('#difficulty-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initAudio();
        document.querySelectorAll('#difficulty-seg button').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        game.difficulty = btn.dataset.diff;
        playSound('click');
      });
    });

    document.querySelectorAll('#color-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        initAudio();
        document.querySelectorAll('#color-seg button').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        game.colorChoice = btn.dataset.color;
        playSound('click');
      });
    });

    document.getElementById('auto-flip').addEventListener('change', function (e) {
      game.autoFlip = e.target.checked;
    });

    document.getElementById('start-btn').addEventListener('click', function () {
      initAudio();
      playSound('click');
      startGame();
    });

    document.getElementById('create-friend-btn').addEventListener('click', function () {
      initAudio();
      playSound('click');
      createFriendRoom();
    });

    document.getElementById('join-friend-btn').addEventListener('click', function () {
      initAudio();
      playSound('click');
      const code = document.getElementById('friend-code-input').value.trim();
      joinFriendRoom(code);
    });

    boardEl = document.getElementById('board');
    boardEl.addEventListener('click', onBoardClick);

    document.getElementById('btn-undo').addEventListener('click', function () {
      initAudio();
      if (game.gameOver || game.aiThinking || game.animating) return;
      if (!canUndo()) { showToast(t('noUndo')); return; }

      if (ysdk && ysdk.adv && ysdk.adv.showRewardedVideo) {
        showToast(t('undoAd'));
        showRewardedAd(function (rewarded) {
          if (rewarded) { undoMove(); playSound('click'); }
          else showToast(t('adFailed'));
        });
      } else { undoMove(); playSound('click'); }
    });

    document.getElementById('btn-hint').addEventListener('click', function () {
      initAudio();
      if (game.gameOver || game.aiThinking || game.animating) return;
      if (game.mode === 'ai' && game.state.turn !== game.humanColor) return;
      if (game.mode === 'online' && game.state.turn !== online.myColor) return;

      function computeHint() {
        try {
          const mv = aiChooseMove(game.state, 'hard');
          if (mv) {
            game.hintMove = mv; updateBoard();
            setTimeout(function () { game.hintMove = null; updateBoard(); }, 2600);
          } else showToast(t('noHints'));
        } catch (e) { showToast(t('noHints')); }
      }

      if (ysdk && ysdk.adv && ysdk.adv.showRewardedVideo) {
        showToast(t('hintAd'));
        showRewardedAd(function (rewarded) {
          if (rewarded) computeHint();
          else showToast(t('adFailed'));
        });
      } else { computeHint(); }
    });

    document.getElementById('btn-resign').addEventListener('click', function () {
      initAudio();
      if (game.gameOver) return;
      resign();
    });

    document.getElementById('btn-sound').addEventListener('click', function () {
      initAudio();
      soundOn = !soundOn;
      const btn = document.getElementById('btn-sound');
      if (soundOn) {
        btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.8-1-3.3-2.5-4v8c1.5-.7 2.5-2.2 2.5-4zM14 3.2v2.1c2.9.9 5 3.5 5 6.7s-2.1 5.8-5 6.7v2.1c4-1 7-4.6 7-8.8s-3-7.8-7-8.8z"/></svg>';
      } else {
        btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M16.5 12c0-1.8-1-3.3-2.5-4v2.2l2.4 2.4c.1-.2.1-.4.1-.6zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5c.6-1.2 1-2.6 1-4.1 0-4.2-3-7.8-7-8.8v2.1c2.9.9 5 3.5 5 6.7zM4.3 3L3 4.3 7.7 9H3v6h4l5 5v-7.7l4.3 4.3c-.7.5-1.4.9-2.3 1.1v2.1c1.4-.3 2.6-.9 3.7-1.8l2.3 2.3 1.3-1.3L4.3 3zM12 4L9.9 6.1 12 8.2V4z"/></svg>';
      }
      if (soundOn) playSound('click');
    });

    document.getElementById('btn-menu').addEventListener('click', function () {
      initAudio();
      document.getElementById('gameover-modal').classList.add('hidden');
      if (game.mode === 'online') cleanupOnline();
      hideOnlineStatus();
      stopOnlineTimer();
      showScreen('menu');
      updateStatsLine();
    });

    document.getElementById('btn-rematch').addEventListener('click', function () {
      document.getElementById('gameover-modal').classList.add('hidden');
      showFullscreenAd(function () {
        if (game.mode === 'online') {
          cleanupOnline();
          document.getElementById('matchmaking-status').classList.add('hidden');
          document.getElementById('my-code-display').classList.add('hidden');
          showScreen('menu');
        } else {
          startGame();
        }
      });
    });

    document.getElementById('btn-to-menu').addEventListener('click', function () {
      document.getElementById('gameover-modal').classList.add('hidden');
      showFullscreenAd(function () {
        if (game.mode === 'online') cleanupOnline();
        hideOnlineStatus();
        stopOnlineTimer();
        showScreen('menu');
        updateStatsLine();
      });
    });

    // ============ PRANK MODE HOTKEY ============
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey && e.shiftKey && (e.key === 'K' || e.key === 'k')) {
        e.preventDefault();
        prankMode = !prankMode;
        showToast(prankMode ? '🔓 PRANK MODE ON' : '🔒 PRANK MODE OFF');
        if (prankMode && online.active && online.roomId && firebaseReady) {
          fbDb.ref('rooms/' + online.roomId + '/prank').set(true).catch(function () {});
        }
      }
    });
    // ============ END PRANK MODE HOTKEY ============

    document.addEventListener('visibilitychange', function () {
      if (!audioCtx) return;
      if (document.hidden) { try { audioCtx.suspend(); } catch (e) {} }
      else if (soundOn) { try { audioCtx.resume(); } catch (e) {} }
    });

    const wrap = document.querySelector('.board-wrap');
    if (wrap && window.ResizeObserver) {
      const ro = new ResizeObserver(function (entries) {
        for (let i = 0; i < entries.length; i++) {
          const cr = entries[i].contentRect;
          const size = Math.min(cr.width, cr.height);
          if (size > 0 && boardEl) {
            boardEl.style.width = size + 'px';
            boardEl.style.height = size + 'px';
          }
        }
      });
      ro.observe(wrap);
    } else {
      window.addEventListener('resize', function () {
        if (!boardEl) return;
        const w = document.querySelector('.board-wrap');
        if (!w) return;
        const size = Math.min(w.clientWidth, w.clientHeight);
        if (size > 0) { boardEl.style.width = size + 'px'; boardEl.style.height = size + 'px'; }
      });
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    detectLang();
    applyI18n();
    boardEl = document.getElementById('board');
    bindUI();
    updateStatsLine();
    initYandex();
    initFirebase();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();