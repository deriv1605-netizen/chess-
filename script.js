(function () {
  'use strict';

  /* ============================================================
     FIREBASE CONFIG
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
  const ALL_COLORS = ['red', 'blue', 'yellow', 'green'];
  const PLAYERS_BY_COUNT = {
    3: ['red', 'blue', 'green'],
    4: ['red', 'blue', 'yellow', 'green']
  };

  const PAWN_DIR = { red: [-1, 0], blue: [0, 1], yellow: [1, 0], green: [0, -1] };
  const PAWN_START = {
    red:    { axis: 'row', value: 12 },
    blue:   { axis: 'col', value: 1 },
    yellow: { axis: 'row', value: 1 },
    green:  { axis: 'col', value: 12 }
  };
  const PAWN_PROMO = {
    red:    { axis: 'row', value: 0 },
    blue:   { axis: 'col', value: 13 },
    yellow: { axis: 'row', value: 13 },
    green:  { axis: 'col', value: 0 }
  };
  const ROTATION = { red: 0, blue: -90, yellow: 180, green: 90 };
  const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 10000 };

  const KNIGHT_OFFSETS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const KING_OFFSETS   = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const DIAG_DIRS      = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const ORTHO_DIRS     = [[1,0],[-1,0],[0,1],[0,-1]];
  const ALL_DIRS       = [...DIAG_DIRS, ...ORTHO_DIRS];

  const PIECE_COLORS = {
    red:     { main: '#d64545', stroke: '#7b1f1a', shine: '#ff8080' },
    blue:    { main: '#3a7ec4', stroke: '#1a4a6b', shine: '#7bc0f0' },
    yellow:  { main: '#e6b800', stroke: '#8b7000', shine: '#fff080' },
    green:   { main: '#2a9d4e', stroke: '#145a2e', shine: '#70e890' },
    neutral: { main: '#888888', stroke: '#555555', shine: '#bbbbbb' }
  };

  const PIECE_SHAPES = {
    p: `<circle cx="50" cy="20" r="13"/>
        <ellipse cx="50" cy="35" rx="15" ry="4"/>
        <path d="M40 35 Q40 55 36 72 L64 72 Q60 55 60 35 Z"/>
        <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>`,
    r: `<path d="M25 34 L25 14 L37 14 L37 24 L44 24 L44 14 L56 14 L56 24 L63 24 L63 14 L75 14 L75 34 Z"/>
        <path d="M32 34 L68 34 L65 72 L35 72 Z"/>
        <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>`,
    n: `<path d="M30 90 Q28 84 32 78 Q36 72 36 64 Q36 54 38 46 Q42 36 48 30 Q54 24 60 22 Q64 20 68 22 Q72 24 72 28 Q72 32 68 36 Q64 40 62 46 Q60 52 62 58 Q64 66 66 72 Q68 78 68 84 Q68 90 64 92 L34 92 Q32 92 30 90 Z"/>
        <path d="M58 15 L62 9 L66 15 Z"/>
        <circle cx="62" cy="26" r="2.2" fill="#1a1a1a" stroke="none"/>`,
    b: `<circle cx="50" cy="8" r="4"/>
        <path d="M50 12 Q40 22 38 38 Q37 44 38 48 L62 48 Q63 44 62 38 Q60 22 50 12 Z"/>
        <path d="M44 30 L56 22" fill="none" stroke-width="2"/>
        <rect x="34" y="48" width="32" height="5" rx="2"/>
        <path d="M38 53 Q38 62 36 72 L64 72 Q62 62 62 53 Z"/>
        <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>`,
    q: `<circle cx="24" cy="20" r="3"/>
        <circle cx="37" cy="22" r="3"/>
        <circle cx="50" cy="18" r="3.5"/>
        <circle cx="63" cy="22" r="3"/>
        <circle cx="76" cy="20" r="3"/>
        <path d="M24 24 L30 46 L37 26 L43 46 L50 22 L57 46 L63 26 L70 46 L76 24 L74 50 L26 50 Z"/>
        <circle cx="50" cy="8" r="4"/>
        <rect x="33" y="50" width="34" height="5" rx="2"/>
        <path d="M36 55 Q36 63 34 72 L66 72 Q64 63 64 55 Z"/>
        <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>`,
    k: `<path d="M48 4 L52 4 L52 10 L58 10 L58 14 L52 14 L52 20 L48 20 L48 14 L42 14 L42 10 L48 10 Z"/>
        <path d="M24 28 L30 48 L38 28 L44 48 L50 24 L56 48 L62 28 L70 48 L76 28 L74 52 L26 52 Z"/>
        <rect x="33" y="52" width="34" height="5" rx="2"/>
        <path d="M36 57 Q36 64 34 72 L66 72 Q64 64 64 57 Z"/>
        <path d="M26 72 L74 72 Q80 78 78 85 Q76 92 66 93 L34 93 Q24 92 22 85 Q20 78 26 72 Z"/>`
  };

  /* ============================================================
     MEME OPENINGS
     ============================================================ */
  const MEME_OPENINGS = {
    petr:     { name: 'Дебют Петра I',     icon: '👑', desc: 'Одна из ваших пешек — настоящий король. Когда соперник съест видимого короля, он поймёт, что это был двойник!' },
    genghis:  { name: 'Дебют Чингисхана',  icon: '🐴', desc: 'Все 8 стартовых пешек заменяются на коней.' },
    wall:     { name: 'Берлинская стена',  icon: '🧱', desc: 'В начале партии перед вашими пешками появляются 4 нейтральные пешки-баррикады. Их можно срубить.' },
    napoleon: { name: 'Дебют Наполеона',   icon: '❄️', desc: 'Ферзь сразу выходит вперёд на 2 клетки. Фигуры, зашедшие на 2 последние линии соперника, замерзают.' },
    gigachad: { name: 'Бонгклауд',          icon: '🛡️', desc: 'Король прыгает вперёд поверх пешки и получает щит на 2 хода.' },
    twoKings: { name: 'Двойная монархия',  icon: '♔', desc: 'Пешка при превращении может стать королём. Чтобы выбыть, нужно потерять всех королей.' }
  };
  const MEME_OPENING_LIST = ['petr', 'genghis', 'wall', 'napoleon', 'gigachad', 'twoKings'];

  function resolveOpeningType(selected) {
    if (!selected || selected === 'random' || !MEME_OPENINGS[selected]) {
      return MEME_OPENING_LIST[Math.floor(Math.random() * MEME_OPENING_LIST.length)];
    }
    return selected;
  }

  /* ============================================================
     GEOMETRY
     ============================================================ */
  function isActive(r, c) {
    if (r < 0 || r >= 14 || c < 0 || c >= 14) return false;
    const inRowCorner = (r < 3 || r > 10);
    const inColCorner = (c < 3 || c > 10);
    return !(inRowCorner && inColCorner);
  }

  function makeEmptyBoard() {
    const b = [];
    for (let r = 0; r < 14; r++) b.push(new Array(14).fill(null));
    return b;
  }

  function createInitialBoard(playerCount) {
    const b = makeEmptyBoard();
    const backStd = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    const backRev = ['r', 'n', 'b', 'k', 'q', 'b', 'n', 'r'];

    for (let c = 3; c <= 10; c++) {
      b[13][c] = { piece: backStd[c - 3], color: 'red' };
      b[12][c] = { piece: 'p', color: 'red' };
    }
    for (let r = 3; r <= 10; r++) {
      b[r][0] = { piece: backStd[r - 3], color: 'blue' };
      b[r][1] = { piece: 'p', color: 'blue' };
    }
    if (playerCount === 4) {
      for (let c = 3; c <= 10; c++) {
        b[0][c] = { piece: backRev[c - 3], color: 'yellow' };
        b[1][c] = { piece: 'p', color: 'yellow' };
      }
    }
    for (let r = 3; r <= 10; r++) {
      b[r][13] = { piece: backRev[r - 3], color: 'green' };
      b[r][12] = { piece: 'p', color: 'green' };
    }
    return b;
  }

  /* ============================================================
     GAME STATE
     ============================================================ */
  const game = {
    mode: 'local',
    playerCount: 4,
    players: ['red', 'blue', 'yellow', 'green'],
    board: null,
    currentPlayer: 'red',
    eliminated: new Set(),
    lastMove: null,
    selected: null,
    legalMoves: null,
    gameOver: false,
    winner: null,
    humanColor: 'red',
    myColor: 'red',
    aiPlayers: new Set(),
    capturedBy: { red: [], blue: [], yellow: [], green: [] },
    // meme
    memeMode: false,
    memeOpenings: {},         // { red: {type, disguisedPos?}, blue: ... }
    selectedOpening: 'random', // menu selection
    // online
    roomId: null,
    myUid: null,
    playerNames: { red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green' },
    roomRef: null,
    listeners: []
  };

  let cells = [];
  let boardEl = null;
  let fbReady = false;
  let fbDb = null;
  let fbAuth = null;
  let ysdk = null;

  /* ============================================================
     MEME — APPLY OPENINGS AT GAME START
     ============================================================ */
  function applyMemeOpenings(state) {
    if (!state.memeMode || !state.memeOpenings) return;

    for (const color of state.players) {
      const opening = state.memeOpenings[color];
      if (!opening || !opening.type) continue;

      switch (opening.type) {
        case 'petr':     applyPetr(state, color, opening); break;
        case 'genghis':  applyGenghis(state, color); break;
        case 'wall':     applyWall(state, color); break;
        case 'napoleon': applyNapoleon(state, color); break;
        case 'gigachad': applyGigachad(state, color); break;
        case 'twoKings': /* только разрешает превращение в короля */ break;
      }
    }
  }

  function applyPetr(state, color, opening) {
    const pawns = [];
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.piece === 'p') pawns.push([r, c]);
      }
    }
    if (pawns.length === 0) return;

    let pos = opening.disguisedPos;
    if (!pos) {
      pos = pawns[Math.floor(Math.random() * pawns.length)];
      opening.disguisedPos = pos;
    }
    const piece = state.board[pos[0]][pos[1]];
    if (piece && piece.piece === 'p') {
      piece.flags = piece.flags || {};
      piece.flags.isTrueKing = true;
    }
  }

  function applyGenghis(state, color) {
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.piece === 'p') p.piece = 'n';
      }
    }
  }

  function getWallPositions(color) {
    switch (color) {
      case 'red':    return [[11, 5], [11, 6], [11, 7], [11, 8]];
      case 'blue':   return [[5, 2],  [6, 2],  [7, 2],  [8, 2]];
      case 'yellow': return [[2, 5],  [2, 6],  [2, 7],  [2, 8]];
      case 'green':  return [[5, 11], [6, 11], [7, 11], [8, 11]];
    }
    return [];
  }

  function applyWall(state, color) {
    for (const [r, c] of getWallPositions(color)) {
      if (isActive(r, c) && !state.board[r][c]) {
        state.board[r][c] = { piece: 'p', color: 'neutral', flags: { wall: true } };
      }
    }
  }

  function applyNapoleon(state, color) {
    let queenPos = null;
    for (let r = 0; r < 14 && !queenPos; r++) {
      for (let c = 0; c < 14 && !queenPos; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.piece === 'q') queenPos = [r, c];
      }
    }
    if (!queenPos) return;

    const [dr, dc] = PAWN_DIR[color];
    const nr = queenPos[0] + 2 * dr;
    const nc = queenPos[1] + 2 * dc;
    if (isActive(nr, nc) && !state.board[nr][nc]) {
      state.board[nr][nc] = state.board[queenPos[0]][queenPos[1]];
      state.board[queenPos[0]][queenPos[1]] = null;
    }
  }

  function applyGigachad(state, color) {
    let kingPos = null;
    for (let r = 0; r < 14 && !kingPos; r++) {
      for (let c = 0; c < 14 && !kingPos; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.piece === 'k') kingPos = [r, c];
      }
    }
    if (!kingPos) return;

    const [dr, dc] = PAWN_DIR[color];
    const nr = kingPos[0] + dr;
    const nc = kingPos[1] + dc;
    if (isActive(nr, nc)) {
      state.board[nr][nc] = state.board[kingPos[0]][kingPos[1]];
      state.board[nr][nc].flags = state.board[nr][nc].flags || {};
      state.board[nr][nc].flags.shield = 2;
      state.board[kingPos[0]][kingPos[1]] = null;
    }
  }

  /* ============================================================
     FAR ZONE / FREEZE (Наполеон)
     ============================================================ */
  function isFarZone(color, r, c) {
    switch (color) {
      case 'red':    return r <= 1;
      case 'yellow': return r >= 12;
      case 'blue':   return c >= 12;
      case 'green':  return c <= 1;
    }
    return false;
  }

  function markPendingFreeze(state, piece, r, c) {
    if (!state.memeOpenings[piece.color]) return;
    if (state.memeOpenings[piece.color].type !== 'napoleon') return;
    if (!isFarZone(piece.color, r, c)) return;

    const target = state.board[r][c];
    if (!target) return;
    target.flags = target.flags || {};
    target.flags.pendingFreeze = true;
  }

  function applyPendingFreezes(state, color) {
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.flags && p.flags.pendingFreeze) {
          p.flags.frozen = true;
          delete p.flags.pendingFreeze;
        }
      }
    }
  }

  function clearFrozenPieces(state, color) {
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.flags && p.flags.frozen) {
          delete p.flags.frozen;
        }
      }
    }
  }

  function decrementShields(state, color) {
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.flags && p.flags.shield > 0) {
          p.flags.shield--;
          if (p.flags.shield <= 0) delete p.flags.shield;
        }
      }
    }
  }

  /* ============================================================
     MOVE GENERATION
     ============================================================ */
  function canCapturePiece(target, color) {
    if (!target) return false;
    if (target.color === color) return false;
    if (target.flags && target.flags.shield > 0) return false; // shield
    return true;
  }

  function genPawnMoves(state, r, c, color) {
    const moves = [];
    const board = state.board;
    const [dr, dc] = PAWN_DIR[color];
    const startInfo = PAWN_START[color];
    const promoInfo = PAWN_PROMO[color];
    const isOnStart = (startInfo.axis === 'row') ? r === startInfo.value : c === startInfo.value;
    const isPromo = (nr, nc) => (promoInfo.axis === 'row') ? nr === promoInfo.value : nc === promoInfo.value;

    const nr = r + dr, nc = c + dc;
    if (isActive(nr, nc) && !board[nr][nc]) {
      if (isPromo(nr, nc)) {
        ['q', 'r', 'b', 'n'].forEach(p => moves.push({ from: [r, c], to: [nr, nc], promo: p }));
      } else {
        moves.push({ from: [r, c], to: [nr, nc] });
        if (isOnStart) {
          const nr2 = r + 2 * dr, nc2 = c + 2 * dc;
          if (isActive(nr2, nc2) && !board[nr2][nc2]) {
            moves.push({ from: [r, c], to: [nr2, nc2] });
          }
        }
      }
    }

    const lateral = [[-dc, dr], [dc, -dr]];
    for (const [ldr, ldc] of lateral) {
      const cr = r + dr + ldr, cc = c + dc + ldc;
      if (!isActive(cr, cc)) continue;
      const target = board[cr][cc];
      if (canCapturePiece(target, color)) {
        if (isPromo(cr, cc)) {
          ['q', 'r', 'b', 'n'].forEach(p => moves.push({ from: [r, c], to: [cr, cc], promo: p }));
        } else {
          moves.push({ from: [r, c], to: [cr, cc] });
        }
      }
    }
    return moves;
  }

  function genKnightMoves(state, r, c, color) {
    const moves = [];
    for (const [dr, dc] of KNIGHT_OFFSETS) {
      const nr = r + dr, nc = c + dc;
      if (!isActive(nr, nc)) continue;
      const t = state.board[nr][nc];
      if (!t) moves.push({ from: [r, c], to: [nr, nc] });
      else if (canCapturePiece(t, color)) moves.push({ from: [r, c], to: [nr, nc] });
    }
    return moves;
  }

  function genKingMoves(state, r, c, color) {
    const moves = [];
    for (const [dr, dc] of KING_OFFSETS) {
      const nr = r + dr, nc = c + dc;
      if (!isActive(nr, nc)) continue;
      const t = state.board[nr][nc];
      if (!t) moves.push({ from: [r, c], to: [nr, nc] });
      else if (canCapturePiece(t, color)) moves.push({ from: [r, c], to: [nr, nc] });
    }
    return moves;
  }

  function genSlidingMoves(state, r, c, color, dirs) {
    const moves = [];
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (isActive(nr, nc)) {
        const t = state.board[nr][nc];
        if (!t) {
          moves.push({ from: [r, c], to: [nr, nc] });
        } else {
          if (canCapturePiece(t, color)) moves.push({ from: [r, c], to: [nr, nc] });
          break; // blocked
        }
        nr += dr; nc += dc;
      }
    }
    return moves;
  }

  function getPieceMoves(state, r, c) {
    const piece = state.board[r][c];
    if (!piece) return [];
    if (piece.color === 'neutral') return []; // walls don't move
    if (piece.flags && piece.flags.frozen) return []; // frozen
    const color = piece.color;
    switch (piece.piece) {
      case 'p': return genPawnMoves(state, r, c, color);
      case 'n': return genKnightMoves(state, r, c, color);
      case 'b': return genSlidingMoves(state, r, c, color, DIAG_DIRS);
      case 'r': return genSlidingMoves(state, r, c, color, ORTHO_DIRS);
      case 'q': return genSlidingMoves(state, r, c, color, ALL_DIRS);
      case 'k': return genKingMoves(state, r, c, color);
    }
    return [];
  }

  function getAllLegalMoves(state, color) {
    const all = [];
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const piece = state.board[r][c];
        if (!piece || piece.color !== color) continue;
        const moves = getPieceMoves(state, r, c);
        for (const m of moves) all.push(m);
      }
    }
    return all;
  }

  /* ============================================================
     APPLY MOVE
     ============================================================ */
  function applyMove(state, move) {
    const board = state.board;
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const piece = board[fr][fc];
    const captured = board[tr][tc];
    if (!piece) return null;

    const events = [];
    const movingColor = piece.color;

    // Capture handling — check king logic BEFORE mutating
    let capturedEliminated = null;
    if (captured && captured.color !== 'neutral') {
      capturedEliminated = handleKingCapture(state, captured);
      if (capturedEliminated) events.push(capturedEliminated);
    }

    // Execute the move
    board[tr][tc] = move.promo ? { piece: move.promo, color: piece.color } : piece;
    board[fr][fc] = null;

    // Preserve flags on moved piece (except freeze/shield that were on old piece)
    if (move.promo) {
      // New piece has fresh state
    }

    state.lastMove = { from: move.from, to: move.to, promo: move.promo || null };

    // Track captures
    if (captured && captured.color !== 'neutral' && state.capturedBy[piece.color]) {
      state.capturedBy[piece.color].push({ piece: captured.piece, color: captured.color });
    }

    // Mark freeze pending for napoleon
    const movedPiece = board[tr][tc];
    if (movedPiece) markPendingFreeze(state, movedPiece, tr, tc);

    // Check win
    const alive = state.players.filter(p => !state.eliminated.has(p));
    if (alive.length <= 1) {
      state.winner = alive[0] || 'draw';
      state.gameOver = true;
      return { winner: state.winner, events };
    }

    // Clear frozen pieces for this player (they were frozen during this turn)
    clearFrozenPieces(state, movingColor);

    // Advance turn, then process the new player's start-of-turn effects
    advanceTurn(state);
    const nextPlayer = state.currentPlayer;

    // Start of next player's turn:
    applyPendingFreezes(state, nextPlayer);
    decrementShields(state, nextPlayer);

    return { events };
  }

  function countKings(state, color) {
    let count = 0;
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color && p.piece === 'k') count++;
      }
    }
    return count;
  }

  function handleKingCapture(state, captured) {
    const color = captured.color;
    const opening = state.memeOpenings && state.memeOpenings[color];

    // Пётр I: true king (disguised pawn) captured → eliminate
    if (captured.flags && captured.flags.isTrueKing) {
      eliminatePlayer(state, color);
      return { type: 'true_king_captured', color };
    }

    // Пётр I: visible king captured → NOT elimination
    if (captured.piece === 'k' && opening && opening.type === 'petr') {
      return { type: 'fake_king', color };
    }

    // Regular king captured
    if (captured.piece === 'k') {
      // Двойная монархия — need to count remaining
      const remaining = countKings(state, color) - 1; // exclude the one being captured
      if (remaining <= 0) {
        eliminatePlayer(state, color);
        return { type: 'king_captured_eliminated', color };
      }
      return { type: 'king_captured_alive', color };
    }
    return null;
  }

  function eliminatePlayer(state, color) {
    if (state.eliminated.has(color)) return;
    state.eliminated.add(color);
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        const p = state.board[r][c];
        if (p && p.color === color) {
          state.board[r][c] = { piece: p.piece, color: 'neutral', flags: { wall: true } };
        }
      }
    }
  }

  function advanceTurn(state) {
    const players = state.players;
    let idx = players.indexOf(state.currentPlayer);
    for (let i = 0; i < players.length; i++) {
      idx = (idx + 1) % players.length;
      const next = players[idx];
      if (!state.eliminated.has(next)) {
        state.currentPlayer = next;
        return;
      }
    }
  }

  /* ============================================================
     AI
     ============================================================ */
  function aiChooseMove(state) {
    const moves = getAllLegalMoves(state, state.currentPlayer);
    if (moves.length === 0) return null;

    let best = null, bestScore = -Infinity;
    for (const m of moves) {
      let score = 0;
      const target = state.board[m.to[0]][m.to[1]];
      if (target) {
        score += PIECE_VALUES[target.piece] || 0;
        if (target.piece === 'k' && target.color !== 'neutral') score += 20000;
      }
      if (m.promo) score += 800;
      score += Math.random() * 15;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    return best;
  }

  /* ============================================================
     SVG RENDERER
     ============================================================ */
  function pieceSVG(type, color, rotation) {
    const c = PIECE_COLORS[color] || PIECE_COLORS.neutral;
    const shape = PIECE_SHAPES[type] || '';
    const rot = rotation || 0;
    return `<svg class="piece-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" style="transform: rotate(${rot}deg)">` +
      `<g fill="${c.main}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">` + shape + `</g>` +
      `<ellipse cx="38" cy="30" rx="20" ry="16" fill="${c.shine}" opacity="0.35"/>` +
    `</svg>`;
  }

  /* ============================================================
     RENDERING
     ============================================================ */
  function getViewColor() {
    if (game.mode === 'online') return game.myColor;
    return game.humanColor;
  }

  function isMyPiece(piece) {
    if (!piece) return false;
    if (game.mode === 'online') return piece.color === game.myColor;
    return piece.color === game.humanColor;
  }

  function getBadges(piece) {
    if (!piece || !piece.flags) return [];
    const arr = [];
    const mine = isMyPiece(piece);
    // 👑 только владельцу (для Пётр I)
    if (piece.flags.isTrueKing && mine) arr.push('👑');
    if (piece.flags.frozen) arr.push('❄️');
    if (piece.flags.shield > 0) arr.push('🛡️');
    if (piece.flags.wall) arr.push('🧱');
    return arr;
  }

  function render() {
    if (!boardEl) return;
    const viewColor = getViewColor();
    const rotation = ROTATION[viewColor] || 0;
    boardEl.style.transform = `rotate(${rotation}deg)`;

    boardEl.innerHTML = '';
    cells = [];

    for (let r = 0; r < 14; r++) {
      cells[r] = [];
      for (let c = 0; c < 14; c++) {
        const el = document.createElement('div');
        el.className = 'cell';
        el.dataset.r = r;
        el.dataset.c = c;

        if (!isActive(r, c)) {
          el.classList.add('inactive');
        } else {
          el.classList.add((r + c) % 2 === 0 ? 'light' : 'dark');

          const piece = game.board[r][c];
          if (piece) {
            const pieceEl = document.createElement('div');
            pieceEl.className = 'piece';
            if (piece.flags && piece.flags.frozen) pieceEl.classList.add('frozen');
            if (piece.flags && piece.flags.shield > 0) pieceEl.classList.add('shielded');
            if (piece.flags && piece.flags.wall) pieceEl.classList.add('wall');

            pieceEl.innerHTML = pieceSVG(piece.piece, piece.color, -rotation);

            // Badges
            const badges = getBadges(piece);
            if (badges.length) {
              const bd = document.createElement('div');
              bd.className = 'piece-badges';
              for (const b of badges) {
                const bEl = document.createElement('span');
                bEl.className = 'piece-badge';
                bEl.textContent = b;
                bd.appendChild(bEl);
              }
              pieceEl.appendChild(bd);
            }
            el.appendChild(pieceEl);
          }

          if (game.lastMove) {
            if (game.lastMove.to[0] === r && game.lastMove.to[1] === c) el.classList.add('last-move');
            if (game.lastMove.from[0] === r && game.lastMove.from[1] === c) el.classList.add('last-move');
          }
          if (game.selected && game.selected[0] === r && game.selected[1] === c) {
            el.classList.add('selected');
          }
          if (game.legalMoves) {
            const isTarget = game.legalMoves.some(m => m.to[0] === r && m.to[1] === c);
            if (isTarget) {
              if (game.board[r][c]) el.classList.add('capture');
              else el.classList.add('move-dot');
            }
          }
        }

        el.addEventListener('click', onCellClick);
        boardEl.appendChild(el);
        cells[r][c] = el;
      }
    }

    renderStatusPanel();
    renderTurnInfo();
  }

  function renderStatusPanel() {
    document.querySelectorAll('.player-badge').forEach(badge => {
      const color = badge.dataset.color;
      const isPlayer = game.players.includes(color);
      const isTurn = color === game.currentPlayer && !game.gameOver;
      const isYou = game.mode === 'online'
        ? color === game.myColor
        : (game.mode === 'local' && color === game.humanColor);

      badge.classList.toggle('active', isTurn);
      badge.classList.toggle('eliminated', isPlayer && game.eliminated.has(color));
      badge.classList.toggle('you', isYou);
      badge.style.display = isPlayer ? '' : 'none';

      badge.querySelector('.pname').textContent = game.playerNames[color] || color;

      const capturedVal = (game.capturedBy[color] || []).reduce((s, p) => s + (PIECE_VALUES[p.piece] || 0), 0);
      badge.querySelector('.pmat').textContent = '+' + Math.floor(capturedVal / 100);

      // Opening
      const openingEl = badge.querySelector('.popening');
      const opening = game.memeOpenings && game.memeOpenings[color];
      if (opening && opening.type && MEME_OPENINGS[opening.type]) {
        const meta = MEME_OPENINGS[opening.type];
        openingEl.textContent = meta.icon;
        openingEl.dataset.opening = opening.type;
        badge.title = meta.name + ' — ' + meta.desc;
      } else {
        openingEl.textContent = '';
        openingEl.dataset.opening = '';
        badge.title = '';
      }
    });
  }

  function renderTurnInfo() {
    const el = document.getElementById('turn-info');
    if (!el) return;
    if (game.gameOver) {
      el.textContent = game.winner === 'draw' ? 'Ничья' : (game.playerNames[game.winner] || game.winner) + ' победил';
      return;
    }
    el.textContent = 'Ход: ' + (game.playerNames[game.currentPlayer] || game.currentPlayer);
  }

  /* ============================================================
     CELL CLICK
     ============================================================ */
  function onCellClick(e) {
    if (game.gameOver) return;

    const target = e.target.closest ? e.target.closest('.cell') : null;
    if (!target) return;
    const r = parseInt(target.dataset.r, 10);
    const c = parseInt(target.dataset.c, 10);

    let myTurnColor;
    if (game.mode === 'online') {
      if (game.currentPlayer !== game.myColor) return;
      myTurnColor = game.myColor;
    } else {
      if (game.currentPlayer !== game.humanColor) return;
      myTurnColor = game.humanColor;
    }

    if (game.selected && game.legalMoves) {
      const move = game.legalMoves.find(m => m.to[0] === r && m.to[1] === c);
      if (move) {
        if (move.promo) showPromotionModal(move);
        else makeMove(move);
        return;
      }
    }

    const piece = game.board[r][c];
    if (piece && piece.color === myTurnColor) {
      if (piece.flags && piece.flags.frozen) {
        showToast('❄️ Эта фигура заморожена и пропускает ход');
        return;
      }
      if (game.selected && game.selected[0] === r && game.selected[1] === c) {
        game.selected = null;
        game.legalMoves = null;
      } else {
        game.selected = [r, c];
        game.legalMoves = getPieceMoves(game, r, c);
      }
      render();
      return;
    }

    game.selected = null;
    game.legalMoves = null;
    render();
  }

  /* ============================================================
     PROMOTION (with twoKings option)
     ============================================================ */
  function showPromotionModal(toMove) {
    const color = game.currentPlayer;
    const modal = document.getElementById('promo-modal');
    const opts = modal.querySelector('.promo-options');
    opts.innerHTML = '';

    const choices = ['q', 'r', 'b', 'n'];
    // Two Kings: allow king promotion
    if (game.memeMode && game.memeOpenings[color] && game.memeOpenings[color].type === 'twoKings') {
      choices.push('k');
    }

    choices.forEach(type => {
      const btn = document.createElement('button');
      btn.className = 'promo-btn';
      btn.innerHTML = pieceSVG(type, color, 0);
      btn.addEventListener('click', () => {
        modal.classList.add('hidden');
        const move = game.legalMoves.find(m =>
          m.to[0] === toMove.to[0] && m.to[1] === toMove.to[1] && m.promo === type
        );
        if (move) makeMove(move);
      });
      opts.appendChild(btn);
    });

    modal.classList.remove('hidden');
  }

  /* ============================================================
     MAKE MOVE + TURN LOOP
     ============================================================ */
  function makeMove(move) {
    if (game.gameOver) return;

    const result = applyMove(game, move);
    game.selected = null;
    game.legalMoves = null;

    // Process meme events → toasts
    if (result && result.events) {
      for (const ev of result.events) {
        handleMemeEvent(ev);
      }
    }

    if (game.mode === 'online' && fbReady && game.roomId) pushStateToFirebase();

    render();

    if (result && result.winner) { endGame(result.winner); return; }

    if (game.mode === 'local' && game.aiPlayers.has(game.currentPlayer)) scheduleAI();
  }

  function handleMemeEvent(ev) {
    switch (ev.type) {
      case 'fake_king':
        showToast('👑 Это был двойник! Настоящий король где-то среди пешек!');
        break;
      case 'true_king_captured':
        showToast('💀 Настоящий король найден и обезврежен! ' + (game.playerNames[ev.color] || ev.color) + ' выбывает');
        break;
      case 'king_captured_alive':
        showToast('♔ Один из королей пал — но монархия ещё держится!');
        break;
      case 'king_captured_eliminated':
        showToast('💀 ' + (game.playerNames[ev.color] || ev.color) + ' выбывает!');
        break;
    }
  }

  function scheduleAI() {
    const currentColor = game.currentPlayer;
    setTimeout(() => {
      if (game.gameOver) return;
      if (game.currentPlayer !== currentColor) return;

      if (game.eliminated.has(currentColor)) {
        advanceTurn(game);
        render();
        if (game.mode === 'local' && game.aiPlayers.has(game.currentPlayer)) scheduleAI();
        return;
      }

      const move = aiChooseMove(game);
      if (move) makeMove(move);
      else {
        advanceTurn(game);
        render();
        if (game.mode === 'local' && game.aiPlayers.has(game.currentPlayer)) scheduleAI();
      }
    }, 500);
  }

  function endGame(winner) {
    if (game.gameOver) return;
    game.gameOver = true;
    game.winner = winner;

    const modal = document.getElementById('gameover-modal');
    const titleEl = document.getElementById('gameover-title');
    const subEl = document.getElementById('gameover-sub');

    if (winner === 'draw') {
      titleEl.textContent = 'Ничья';
      subEl.textContent = 'Никто не победил';
    } else {
      titleEl.textContent = (game.playerNames[winner] || winner) + ' победил!';
      subEl.textContent = 'Последний выживший';
    }

    if (game.mode === 'online' && fbReady && game.roomId) {
      fbDb.ref('rooms/' + game.roomId).update({ status: 'finished', winner: winner }).catch(() => {});
    }

    setTimeout(() => modal.classList.remove('hidden'), 600);
  }

  /* ============================================================
     GAME INITIALIZATION
     ============================================================ */
  function buildMemeOpenings(playerCount, humanColor, selectedOpening) {
    const openings = {};
    const players = PLAYERS_BY_COUNT[playerCount];
    for (const color of players) {
      if (color === humanColor) {
        const type = resolveOpeningType(selectedOpening);
        const cfg = { type };
        if (type === 'petr') cfg.disguisedPos = randomDisguisedPos(color);
        openings[color] = cfg;
      } else {
        const type = resolveOpeningType('random');
        const cfg = { type };
        if (type === 'petr') cfg.disguisedPos = randomDisguisedPos(color);
        openings[color] = cfg;
      }
    }
    return openings;
  }

  function randomDisguisedPos(color) {
    // Random pawn position for this color
    const candidates = [];
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        if (isActive(r, c)) {
          // pawn positions
          if (color === 'red' && r === 12 && c >= 3 && c <= 10) candidates.push([r, c]);
          if (color === 'blue' && c === 1 && r >= 3 && r <= 10) candidates.push([r, c]);
          if (color === 'yellow' && r === 1 && c >= 3 && c <= 10) candidates.push([r, c]);
          if (color === 'green' && c === 12 && r >= 3 && r <= 10) candidates.push([r, c]);
        }
      }
    }
    if (candidates.length === 0) return [12, 6];
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function initLocalGame(playerCount) {
    game.mode = 'local';
    game.playerCount = playerCount;
    game.players = PLAYERS_BY_COUNT[playerCount].slice();
    game.board = createInitialBoard(playerCount);
    game.currentPlayer = 'red';
    game.eliminated = new Set();
    game.lastMove = null;
    game.selected = null;
    game.legalMoves = null;
    game.gameOver = false;
    game.winner = null;
    game.humanColor = 'red';
    game.capturedBy = { red: [], blue: [], yellow: [], green: [] };
    game.aiPlayers = new Set(game.players.filter(p => p !== 'red'));

    game.playerNames = { red: 'You (Red)', blue: 'AI Blue', yellow: 'AI Yellow', green: 'AI Green' };
    if (playerCount === 3) game.playerNames.yellow = '';

    if (game.memeMode) {
      game.memeOpenings = buildMemeOpenings(playerCount, 'red', game.selectedOpening);
      applyMemeOpenings(game);
    } else {
      game.memeOpenings = {};
    }

    render();
    showScreen('game');
  }

  /* ============================================================
     FIREBASE
     ============================================================ */
  async function initFirebase() {
    try {
      if (typeof firebase === 'undefined' || !firebase.initializeApp) return;
      if (!firebaseConfig || firebaseConfig.apiKey === 'YOUR_API_KEY') return;
      if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      fbAuth = firebase.auth();
      fbDb = firebase.database();
      const cred = await fbAuth.signInAnonymously();
      game.myUid = cred.user.uid;
      fbReady = true;
      updateOnlineAvailability();
    } catch (e) {
      console.warn('Firebase init error:', e);
      fbReady = false;
    }
  }

  function updateOnlineAvailability() {
    const onlineBtn = document.querySelector('.mode-btn[data-mode="online"]');
    if (onlineBtn) {
      onlineBtn.disabled = !fbReady;
      onlineBtn.style.opacity = fbReady ? '' : '0.4';
    }
  }

  function serializeBoard(board) {
    const out = [];
    for (let r = 0; r < 14; r++) {
      const row = [];
      for (let c = 0; c < 14; c++) {
        const p = board[r][c];
        if (!p) { row.push(null); continue; }
        let s = p.piece + p.color[0];
        const flags = [];
        if (p.flags) {
          if (p.flags.isTrueKing) flags.push('K');
          if (p.flags.frozen) flags.push('F');
          if (p.flags.pendingFreeze) flags.push('P');
          if (p.flags.shield > 0) flags.push('S' + p.flags.shield);
          if (p.flags.wall) flags.push('W');
        }
        if (flags.length) s += ':' + flags.join('');
        row.push(s);
      }
      out.push(row);
    }
    return out;
  }

  function deserializeBoard(data) {
    const b = makeEmptyBoard();
    if (!Array.isArray(data)) return b;
    const colorMap = { r: 'red', b: 'blue', y: 'yellow', g: 'green', n: 'neutral' };
    for (let r = 0; r < 14; r++) {
      if (!Array.isArray(data[r])) continue;
      for (let c = 0; c < 14; c++) {
        const cell = data[r][c];
        if (!cell) continue;
        const parts = cell.split(':');
        const base = parts[0];
        const flagsStr = parts[1] || '';
        const piece = base[0];
        const color = colorMap[base[1]];
        if (!piece || !color) continue;

        const flags = {};
        if (flagsStr) {
          const tokens = flagsStr.match(/[KFPWS]\d*/g) || [];
          for (const tk of tokens) {
            if (tk === 'K') flags.isTrueKing = true;
            else if (tk === 'F') flags.frozen = true;
            else if (tk === 'P') flags.pendingFreeze = true;
            else if (tk === 'W') flags.wall = true;
            else if (tk.startsWith('S')) flags.shield = parseInt(tk.slice(1), 10) || 1;
          }
        }
        const obj = { piece, color };
        if (Object.keys(flags).length) obj.flags = flags;
        b[r][c] = obj;
      }
    }
    return b;
  }

  async function createRoom(playerCount) {
    if (!fbReady) { showToast('Онлайн недоступен'); return; }

    let code = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      const cand = String(Math.floor(1000 + Math.random() * 9000));
      const snap = await fbDb.ref('rooms/' + cand).once('value');
      if (!snap.exists()) { code = cand; break; }
    }
    if (!code) { showToast('Не удалось создать комнату'); return; }

    const playersObj = {};
    PLAYERS_BY_COUNT[playerCount].forEach((col, i) => {
      playersObj[col] = i === 0 ? { uid: game.myUid, name: 'Player' + game.myUid.slice(0, 4).toUpperCase() } : null;
    });

    const initialBoard = createInitialBoard(playerCount);
    const room = {
      hostUid: game.myUid,
      playerCount: playerCount,
      players: playersObj,
      status: 'waiting',
      turn: 'red',
      board: serializeBoard(initialBoard),
      eliminated: [],
      lastMove: null,
      winner: null,
      capturedBy: { red: [], blue: [], yellow: [], green: [] },
      createdAt: Date.now(),
      memeMode: game.memeMode,
      memeOpenings: {}
    };

    if (game.memeMode) {
      const type = resolveOpeningType(game.selectedOpening);
      const cfg = { type };
      if (type === 'petr') cfg.disguisedPos = randomDisguisedPos('red');
      room.memeOpenings.red = cfg;
    }

    try {
      await fbDb.ref('rooms/' + code).set(room);
      game.roomId = code;
      game.myColor = 'red';
      document.getElementById('my-code').textContent = code;
      document.getElementById('my-code-display').classList.remove('hidden');
      attachRoomListener(code);
      showToast('Комната ' + code + ' создана');
    } catch (e) {
      console.error(e);
      showToast('Ошибка создания комнаты');
    }
  }

  async function joinRoom(code) {
    if (!fbReady) { showToast('Онлайн недоступен'); return; }
    if (!/^\d{4}$/.test(code)) { showToast('Код должен быть 4 цифры'); return; }

    try {
      const snap = await fbDb.ref('rooms/' + code).once('value');
      if (!snap.exists()) { showToast('Комната не найдена'); return; }
      const room = snap.val();
      if (room.status !== 'waiting') { showToast('Комната уже играется'); return; }

      let freeColor = null;
      for (const col of PLAYERS_BY_COUNT[room.playerCount]) {
        if (!room.players[col]) { freeColor = col; break; }
      }
      if (!freeColor) { showToast('Комната заполнена'); return; }

      const playerName = 'Player' + game.myUid.slice(0, 4).toUpperCase();
      const updates = {};
      updates['players/' + freeColor] = { uid: game.myUid, name: playerName };

      if (room.memeMode) {
        const type = resolveOpeningType(game.selectedOpening);
        const cfg = { type };
        if (type === 'petr') cfg.disguisedPos = randomDisguisedPos(freeColor);
        updates['memeOpenings/' + freeColor] = cfg;
      }

      const totalSlots = room.playerCount;
      let filledCount = 0;
      for (const col of PLAYERS_BY_COUNT[room.playerCount]) {
        if (room.players[col] || col === freeColor) filledCount++;
      }
      if (filledCount >= totalSlots) updates['status'] = 'playing';

      await fbDb.ref('rooms/' + code).update(updates);
      game.roomId = code;
      game.myColor = freeColor;
      attachRoomListener(code);
      showToast('Вы вошли как ' + freeColor);
    } catch (e) {
      console.error(e);
      showToast('Ошибка входа');
    }
  }

  function attachRoomListener(code) {
    if (game.roomRef) {
      game.listeners.forEach(l => { try { l.ref.off(l.event, l.cb); } catch (e) {} });
      game.listeners = [];
    }
    game.roomRef = fbDb.ref('rooms/' + code);
    const cb = game.roomRef.on('value', snap => {
      const room = snap.val();
      if (!room) return;
      updateLobbyDisplay(room);

      if (room.status === 'playing' && game.mode !== 'online') {
        startOnlineGame(room);
      } else if (room.status === 'playing' && game.mode === 'online') {
        syncOnlineState(room);
      }
    });
    game.listeners.push({ ref: game.roomRef, event: 'value', cb });
  }

  function updateLobbyDisplay(room) {
    const list = document.getElementById('lobby-list');
    if (!list) return;
    list.innerHTML = '';
    for (const col of PLAYERS_BY_COUNT[room.playerCount]) {
      const slot = document.createElement('div');
      slot.className = 'slot';
      const p = room.players[col];
      if (p) {
        slot.classList.add('taken');
        const op = room.memeOpenings && room.memeOpenings[col];
        const opIcon = op && MEME_OPENINGS[op.type] ? ' ' + MEME_OPENINGS[op.type].icon : '';
        slot.textContent = col + ': ' + p.name + opIcon + (p.uid === game.myUid ? ' (вы)' : '');
      } else {
        slot.textContent = col + ': — свободно —';
      }
      list.appendChild(slot);
    }
  }

  function startOnlineGame(room) {
    game.mode = 'online';
    game.playerCount = room.playerCount;
    game.players = PLAYERS_BY_COUNT[room.playerCount].slice();
    game.board = deserializeBoard(room.board);
    game.currentPlayer = room.turn || 'red';
    game.eliminated = new Set(room.eliminated || []);
    game.lastMove = room.lastMove || null;
    game.selected = null;
    game.legalMoves = null;
    game.gameOver = room.status === 'finished';
    game.winner = room.winner || null;
    game.capturedBy = room.capturedBy || { red: [], blue: [], yellow: [], green: [] };
    game.aiPlayers = new Set();

    game.memeMode = !!room.memeMode;
    game.memeOpenings = room.memeOpenings || {};

    // Apply meme openings if this is a fresh game (board is initial)
    if (game.memeMode && isInitialBoardState(room) && !room._memeApplied) {
      applyMemeOpenings(game);
      if (room.players[game.myColor] && room.players[game.myColor].uid === game.myUid) {
        // Only host pushes the applied state
        if (room.hostUid === game.myUid) {
          pushStateToFirebase();
          fbDb.ref('rooms/' + game.roomId + '/_memeApplied').set(true).catch(() => {});
        }
      }
    }

    game.playerNames = {};
    for (const col of game.players) {
      const p = room.players[col];
      game.playerNames[col] = p ? p.name : col;
    }

    render();
    showScreen('game');
  }

  function isInitialBoardState(room) {
    // Heuristic: no pieces have been captured and lastMove is null
    return !room.lastMove;
  }

  function syncOnlineState(room) {
    game.board = deserializeBoard(room.board);
    game.currentPlayer = room.turn;
    game.eliminated = new Set(room.eliminated || []);
    game.lastMove = room.lastMove;
    game.capturedBy = room.capturedBy || { red: [], blue: [], yellow: [], green: [] };
    game.memeMode = !!room.memeMode;
    game.memeOpenings = room.memeOpenings || {};

    if (room.status === 'finished' && room.winner && !game.gameOver) {
      endGame(room.winner);
      render();
      return;
    }

    if (!game.gameOver) {
      game.selected = null;
      game.legalMoves = null;
      render();
    }
  }

  function pushStateToFirebase() {
    if (!fbReady || !game.roomId) return;
    const updates = {
      board: serializeBoard(game.board),
      turn: game.currentPlayer,
      eliminated: Array.from(game.eliminated),
      lastMove: game.lastMove,
      capturedBy: game.capturedBy
    };
    fbDb.ref('rooms/' + game.roomId).update(updates).catch(e => console.error('push error:', e));
  }

  /* ============================================================
     YANDEX GAMES SDK
     ============================================================ */
  async function initYandex() {
    try {
      if (typeof YaGames === 'undefined') return;
      ysdk = await YaGames.init();
      try { ysdk.features.LoadingAPI.ready(); } catch (e) {}
    } catch (e) { console.warn('Yandex SDK init failed:', e); }
  }

  function showFullscreenAd(cb) {
    if (ysdk && ysdk.adv && ysdk.adv.showFullscreenAdv) {
      ysdk.adv.showFullscreenAdv({
        callbacks: {
          onClose: () => { if (cb) cb(); },
          onError: () => { if (cb) cb(); }
        }
      });
    } else { if (cb) cb(); }
  }

  /* ============================================================
     UI EVENTS
     ============================================================ */
  function showScreen(name) {
    document.getElementById('menu').classList.toggle('hidden', name !== 'menu');
    document.getElementById('game').classList.toggle('hidden', name !== 'game');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
  }

  function updateMemeHint() {
    const sel = document.getElementById('meme-opening-select');
    const hint = document.getElementById('meme-opening-hint');
    if (!sel || !hint) return;
    const val = sel.value;
    if (val === 'random') {
      hint.textContent = '🎲 Случайный дебют — судьба решит за вас';
    } else if (MEME_OPENINGS[val]) {
      hint.textContent = MEME_OPENINGS[val].desc;
    }
  }

  function bindUI() {
    // Mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.mode = btn.dataset.mode;
        document.getElementById('local-panel').classList.toggle('hidden', game.mode !== 'local');
        document.getElementById('online-panel').classList.toggle('hidden', game.mode !== 'online');
        document.getElementById('start-btn').classList.toggle('hidden', game.mode === 'online');
      });
    });

    // Player count selectors
    document.querySelectorAll('#count-seg-local button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#count-seg-local button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.localPlayerCount = parseInt(btn.dataset.count, 10);
      });
    });
    document.querySelectorAll('#count-seg-online button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#count-seg-online button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.onlinePlayerCount = parseInt(btn.dataset.count, 10);
      });
    });
    game.localPlayerCount = 4;
    game.onlinePlayerCount = 4;

    // Meme mode
    const memeCheckbox = document.getElementById('meme-mode-checkbox');
    const memePanel = document.getElementById('meme-opening-panel');
    const memeSelect = document.getElementById('meme-opening-select');

    memeCheckbox.addEventListener('change', () => {
      game.memeMode = memeCheckbox.checked;
      memePanel.classList.toggle('hidden', !game.memeMode);
      if (game.memeMode) updateMemeHint();
    });

    memeSelect.addEventListener('change', () => {
      game.selectedOpening = memeSelect.value;
      updateMemeHint();
    });
    game.selectedOpening = 'random';

    // Start button (local)
    document.getElementById('start-btn').addEventListener('click', () => {
      initLocalGame(game.localPlayerCount);
    });

    // Create room
    document.getElementById('create-room-btn').addEventListener('click', () => {
      createRoom(game.onlinePlayerCount);
    });

    // Join room
    document.getElementById('join-room-btn').addEventListener('click', () => {
      const code = document.getElementById('join-code-input').value.trim();
      joinRoom(code);
    });

    // Board click
    boardEl = document.getElementById('board');
    boardEl.addEventListener('click', onCellClick);

    // Controls
    document.getElementById('btn-resign').addEventListener('click', () => {
      if (game.gameOver) return;
      let winner;
      if (game.mode === 'online') {
        winner = game.myColor === 'red' ? 'blue' : 'red';
      } else {
        eliminatePlayer(game, game.humanColor);
        const alive = game.players.filter(p => !game.eliminated.has(p));
        winner = alive.length === 1 ? alive[0] : null;
      }
      if (winner) endGame(winner);
      else { advanceTurn(game); render(); }
    });

    document.getElementById('btn-menu').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      showScreen('menu');
    });

    // Game over modal
    document.getElementById('btn-rematch').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      showFullscreenAd(() => {
        if (game.mode === 'online') showScreen('menu');
        else initLocalGame(game.localPlayerCount);
      });
    });

    document.getElementById('btn-to-menu').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      showFullscreenAd(() => showScreen('menu'));
    });

    // Board sizing
    const wrap = document.querySelector('.board-wrap');
    if (wrap && window.ResizeObserver) {
      const ro = new ResizeObserver(entries => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          const size = Math.min(width, height);
          if (size > 0 && boardEl) {
            boardEl.style.width = size + 'px';
            boardEl.style.height = size + 'px';
          }
        }
      });
      ro.observe(wrap);
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    boardEl = document.getElementById('board');
    bindUI();
    initYandex();
    initFirebase();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
