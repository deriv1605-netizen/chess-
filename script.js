(function () {
  'use strict';

  /* ============================================================
     FIREBASE CONFIG — вставьте свои ключи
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
     CONFIG
     ============================================================ */
  const CONFIG = {
    chaosTitle: 'Хаос-шахматы 12×12',
    classicBoardSize: 8,
    chaosBoardSize: 12,
    aiDepths: { easy: 1, medium: 2, hard: 3 },
    aiTimeLimit: { easy: 400, medium: 900, hard: 2200 }
  };

  const PIECE_VALUES = {
    p: 100, n: 320, b: 330, r: 500, q: 900, k: 10000,
    cobra: 400, wizard: 550, guardian: 350, pathfinder: 380,
    vanguard: 400, berserker: 450, magister: 340, kingsguard: 300
  };
  const PIECE_NAMES = {
    p: 'Пешка', n: 'Конь', b: 'Слон', r: 'Ладья', q: 'Ферзь', k: 'Король',
    cobra: 'Кобра', wizard: 'Волшебник', guardian: 'Страж',
    pathfinder: 'Следопыт', vanguard: 'Авангард', berserker: 'Берсерк',
    magister: 'Магистр', kingsguard: 'Гвардеец Короля'
  };
  const PIECE_DESCS = {
    cobra: 'Прыгает на (3,2) или (2,3) — как верблюд, но дальше коня.',
    wizard: 'Ладья до 4 клеток, может прыгать через фигуры и меняться местами с ними.',
    guardian: 'Ходит по ортогонали на 1–2 клетки. 2 жизни. 1 раз за партию меняется с королём.',
    pathfinder: 'Прыгает как верблюд: на (3,1) или (1,3).',
    vanguard: 'Вперёд на 1–3 клетки (прямо или по диагонали). Назад — только 1 клетка.',
    berserker: 'Ходит на 1–2 клетки в любом направлении (мини-ферзь).',
    magister: 'Слон до 3 клеток. 1 раз за ход может перескочить свою пешку.',
    kingsguard: 'Ходит как король (1 клетка). Не уязвим для Q/R/B с дистанции >2.'
  };

  /* ============================================================
     SVG PIECES — Cburnett standard + custom compositions
     ============================================================ */
  const CBURNETT_SVG = {
    /* ---------- WHITE ---------- */
    p_w: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" style="fill:#ffffff;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/></g>`,
    r_w: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" style="fill:#ffffff;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"/><path d="M34 14l-3 3H14l-3-3" style="fill:#ffffff;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"/><path d="M31 17v12.5H14V17" style="fill:#ffffff;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5" style="fill:#ffffff;stroke:#000000;stroke-width:1.5;stroke-linejoin:miter"/><path d="M11 14h23" style="fill:none;stroke:#000000;stroke-width:1.5;stroke-linejoin:miter"/></g>`,
    n_w: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" style="fill:#ffffff;stroke:#000000"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" style="fill:#ffffff;stroke:#000000"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" style="fill:#000000;stroke:#000000"/><path d="M15 15.5a.5 1.5 0 1 1-1 0 .5 1.5 0 1 1 1 0z" transform="matrix(.866 .5 -.5 .866 6.5 -.5)" style="fill:#000000;stroke:#000000"/></g>`,
    b_w: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><g style="fill:#ffffff;stroke:#000000;stroke-linecap:butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" style="fill:none;stroke:#000000;stroke-linejoin:miter"/></g>`,
    q_w: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><g style="fill:#ffffff;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z" transform="matrix(1 0 0 -1 0 40)"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V7l-5 12-4-10-4 10-5-12v18l-7-11z"/></g><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" style="fill:#ffffff;stroke:#000000;stroke-linecap:butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" style="fill:none;stroke:#000000;stroke-linejoin:miter"/></g>`,
    k_w: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M22.5 11.63V6M20 8h5" style="fill:none;stroke:#000000;stroke-width:1.5;stroke-linejoin:miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" style="fill:#ffffff;stroke:#000000;stroke-linecap:butt;stroke-linejoin:miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" style="fill:#ffffff;stroke:#000000"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" style="fill:none;stroke:#000000;stroke-linejoin:miter"/></g>`,
    /* ---------- BLACK ---------- */
    p_b: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" style="fill:#000000;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/></g>`,
    r_b: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" style="fill:#000000;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"/><path d="M14 29.5v-13h17v13H14z" style="fill:#000000;stroke:#000000;stroke-width:1.5;stroke-linejoin:miter;stroke-linecap:butt"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5" style="fill:#000000;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"/></g>`,
    n_b: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" style="fill:#000000;stroke:#000000"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" style="fill:#000000;stroke:#000000"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" style="fill:#ffffff;stroke:#ffffff"/><path d="M15 15.5a.5 1.5 0 1 1-1 0 .5 1.5 0 1 1 1 0z" transform="matrix(.866 .5 -.5 .866 6.5 -.5)" style="fill:#ffffff;stroke:#ffffff"/></g>`,
    b_b: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><g style="fill:#000000;stroke:#000000;stroke-linecap:butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" style="fill:none;stroke:#ffffff;stroke-linejoin:miter"/></g>`,
    q_b: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><g style="fill:#000000;stroke:#000000;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:miter"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z" transform="matrix(1 0 0 -1 0 40)"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V7l-5 12-4-10-4 10-5-12v18l-7-11z"/></g><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" style="fill:#000000;stroke:#000000;stroke-linecap:butt"/><path d="M11 38.5a35 35 1 0 0 23 0" transform="matrix(1 0 0 1 0 -5)" style="fill:none;stroke:#ffffff;stroke-linejoin:miter"/><path d="M11.5 29.5c3.5-1 18.5-1 22 0M12 33c6-1 15-1 21 0" style="fill:none;stroke:#ffffff;stroke-linejoin:miter"/></g>`,
    k_b: `<g style="fill:none;fill-opacity:1;fill-rule:evenodd;stroke:#000000;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:4;stroke-opacity:1"><path d="M22.5 11.63V6" style="fill:none;stroke:#000000;stroke-width:1.5;stroke-linejoin:miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" style="fill:#000000;stroke:#000000;stroke-linecap:butt;stroke-linejoin:miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" style="fill:#000000;stroke:#000000"/><path d="M20 8h5" style="fill:none;stroke:#ffffff;stroke-width:1.5;stroke-linejoin:miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" style="fill:none;stroke:#ffffff;stroke-linejoin:miter"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" style="fill:none;stroke:#ffffff;stroke-linejoin:miter"/></g>`
  };

  const BASE_PAWN = 'M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z';
  const BASE_WIDE = 'M9 39h27v-3H9v3zM12 36v-4h21v4H12z';

  function buildCustomPiece(type, isWhite) {
    const fill = isWhite ? '#ffffff' : '#1a1a1a';
    const stroke = '#000000';
    const fillDetail = isWhite ? '#000000' : '#ffffff';
    const S = `fill:${fill};stroke:${stroke};stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round`;
    const F = `fill:${fillDetail};stroke:none`;
    const ST = `fill:none;stroke:${stroke};stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round`;

    switch (type) {
      case 'cobra':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M14 33 C14 28 26 30 26 25 C26 21 18 21 18 17 C18 13 24 12 22.5 10" style="${ST}"/>
          <ellipse cx="22.5" cy="11" rx="7" ry="5"/>
          <circle cx="22.5" cy="7" r="3"/>
          <circle cx="21" cy="6.5" r="0.7" style="${F}"/>
          <path d="M22.5 4 L22.5 2 M22.5 2.5 L21 1.5 M22.5 2.5 L24 1.5" style="${ST};stroke-width:1"/>
        </g>`;
      case 'wizard':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M15 33 C15 26 18 22 22.5 22 C27 22 30 26 30 33 Z"/>
          <circle cx="22.5" cy="17" r="4"/>
          <ellipse cx="22.5" cy="13" rx="9" ry="1.8"/>
          <path d="M16.5 13 L22.5 3 L28.5 13 Z"/>
          <path d="M22.5 7 L23 9 L25 9 L23.5 10.5 L24 12.5 L22.5 11.2 L21 12.5 L21.5 10.5 L20 9 L22 9 Z" style="${F}"/>
        </g>`;
      case 'guardian':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M14 33 C14 24 18 20 22.5 20 C27 20 31 24 31 33 Z"/>
          <path d="M17.5 15 C17.5 11 19.5 8.5 22.5 8.5 C25.5 8.5 27.5 11 27.5 15 L27.5 20 L17.5 20 Z"/>
          <path d="M22.5 8.5 L22.5 4 L24 5 L26 4 L25 6 L26 8 L24 7 L22.5 8.5"/>
          <path d="M19 25 L26 25 L26 30.5 C26 32.5 25 33.5 22.5 34.5 C20 33.5 19 32.5 19 30.5 Z"/>
          <path d="M22.5 26 L22.5 33 M20 29 L25 29" style="${ST};stroke-width:1.2"/>
          <circle cx="20.5" cy="14" r="0.6" style="${F}"/>
          <circle cx="24.5" cy="14" r="0.6" style="${F}"/>
        </g>`;
      case 'pathfinder':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M17 33 C17 25 19 19 22 13 L25 8 L28 12 L30 16 C31 20 31 24 30 28 L30 33 Z"/>
          <path d="M24 8 L26 4 L27.5 9.5 Z"/>
          <circle cx="25.5" cy="13" r="0.8" style="${F}"/>
          <polygon points="22.5,19 26.5,23 22.5,27 18.5,23" style="${ST};stroke-width:1.2"/>
          <path d="M22.5 25 L22.5 21 M21 22.5 L22.5 21 L24 22.5" style="${ST};stroke-width:1"/>
        </g>`;
      case 'vanguard':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M15 33 C15 25 18 22 22.5 22 C27 22 30 25 30 33 Z"/>
          <circle cx="22.5" cy="18" r="4"/>
          <path d="M18 17 C18 13 20 11 22.5 11 C25 11 27 13 27 17 Z"/>
          <path d="M22.5 30 L22.5 4" style="${ST};stroke-width:1.5"/>
          <polygon points="22.5,1 20.5,5.5 22.5,4.5 24.5,5.5"/>
        </g>`;
      case 'berserker':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="${BASE_WIDE}"/>
          <path d="M15 32 L15 20 C15 15 18 13 22.5 13 C27 13 30 15 30 20 L30 32 Z"/>
          <path d="M15 18 L15 8 L19 14 L22.5 6 L26 14 L30 8 L30 18 Z"/>
          <polygon points="15,8 12,3 17,6"/>
          <polygon points="30,8 33,3 28,6"/>
          <polygon points="19,14 21,16 19,17 18,15" style="${F}"/>
          <polygon points="26,14 24,16 26,17 27,15" style="${F}"/>
          <path d="M20 19 L22.5 21 L25 19" style="${ST}"/>
        </g>`;
      case 'magister':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M15 32 C15 24 17 20 22.5 20 C28 20 30 24 30 32 Z"/>
          <path d="M17 20 C17 14 20 10 22.5 8 C25 10 28 14 28 20 Z"/>
          <path d="M22.5 12 L22.5 18" style="${ST};stroke-width:1.2"/>
          <circle cx="22.5" cy="8" r="2"/>
          <rect x="20" y="22" width="5" height="6"/>
          <path d="M21 24 L24 24 M21 26 L24 26" style="${ST};stroke-width:0.9"/>
        </g>`;
      case 'kingsguard':
        return `<g style="${S}">
          <path d="${BASE_PAWN}"/>
          <path d="M15 32 L15 22 C15 18 18 16 22.5 16 C27 16 30 18 30 22 L30 32 Z"/>
          <circle cx="22.5" cy="14" r="4"/>
          <path d="M18 12 L18 7 L20.5 10 L22.5 5 L24.5 10 L27 7 L27 12 Z"/>
          <path d="M22.5 4 L22.5 1 M21 2.5 L24 2.5" style="${ST};stroke-width:1.2"/>
          <path d="M19 21 L26 21 L26 27 C26 29 25 30.5 22.5 31.5 C20 30.5 19 29 19 27 Z"/>
          <path d="M22.5 22 L22.5 30 M20 26 L25 26" style="${ST};stroke-width:1.2"/>
        </g>`;
      default:
        return `<g style="${S}"><path d="${BASE_PAWN}"/></g>`;
    }
  }

  function pieceSVG(type, color) {
    const isWhite = color === 'w';
    const key = type + '_' + (isWhite ? 'w' : 'b');
    const inner = CBURNETT_SVG[key] || buildCustomPiece(type, isWhite);
    return `<svg class="piece-svg ${isWhite ? 'pw' : 'pb'}" viewBox="0 0 45 45" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  }

  /* ============================================================
     BOARD OPERATIONS
     ============================================================ */
  function makeBoard(size) {
    const b = [];
    for (let r = 0; r < size; r++) b.push(new Array(size).fill(null));
    return b;
  }
  function inBounds(size, r, c) { return r >= 0 && r < size && c >= 0 && c < size; }

  function setupClassic() {
    const b = makeBoard(8);
    const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let c = 0; c < 8; c++) {
      b[0][c] = { t: back[c], c: 'b' };
      b[1][c] = { t: 'p', c: 'b' };
      b[6][c] = { t: 'p', c: 'w' };
      b[7][c] = { t: back[c], c: 'w' };
    }
    return { board: b, size: 8, turn: 'w', castling: 15, ep: null, halfmove: 0, fullmove: 1, wk: [7, 4], bk: [0, 4], moveCount: 0 };
  }

  function setupChaos() {
    const b = makeBoard(12);
    const backChaos = ['wizard', 'cobra', 'r', 'n', 'b', 'q', 'k', 'b', 'n', 'r', 'cobra', 'wizard'];
    const midChaos = ['guardian', 'pathfinder', 'vanguard', 'berserker', 'magister', 'kingsguard', 'kingsguard', 'magister', 'berserker', 'vanguard', 'pathfinder', 'guardian'];
    for (let c = 0; c < 12; c++) {
      b[0][c] = { t: backChaos[c], c: 'b' };
      b[1][c] = { t: midChaos[c], c: 'b' };
      b[2][c] = { t: 'p', c: 'b' };
      b[9][c] = { t: 'p', c: 'w' };
      b[10][c] = { t: midChaos[c], c: 'w' };
      b[11][c] = { t: backChaos[c], c: 'w' };
    }
    for (let c = 0; c < 12; c++) {
      if (b[1][c] && b[1][c].t === 'guardian') b[1][c].lives = 2;
      if (b[10][c] && b[10][c].t === 'guardian') b[10][c].lives = 2;
    }
    let wk = null, bk = null;
    for (let c = 0; c < 12; c++) {
      if (b[11][c] && b[11][c].t === 'k') wk = [11, c];
      if (b[0][c] && b[0][c].t === 'k') bk = [0, c];
    }
    return { board: b, size: 12, turn: 'w', castling: 0, ep: null, halfmove: 0, fullmove: 1, wk: wk, bk: bk, guardianSwaps: { w: true, b: true }, moveCount: 0 };
  }

  /* ============================================================
     MOVE GENERATION
     ============================================================ */
  const KNIGHT_OFFSETS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const KING_OFFSETS   = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const DIAG_DIRS      = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const ORTHO_DIRS     = [[1,0],[-1,0],[0,1],[0,-1]];
  const ALL_DIRS       = [...DIAG_DIRS, ...ORTHO_DIRS];
  const CAMEL_OFFSETS  = [[-3,-1],[-3,1],[-1,-3],[-1,3],[1,-3],[1,3],[3,-1],[3,1]];
  const COBRA_OFFSETS  = [[-3,-2],[-3,2],[-2,-3],[-2,3],[2,-3],[2,3],[3,-2],[3,2]];
  const BERSERK_OFFSETS = [];
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) if (dr || dc) BERSERK_OFFSETS.push([dr, dc]);
  const PAWN_DIR = { w: [-1, 0], b: [1, 0] };

  function getPieceMoves(state, r, c) {
    const piece = state.board[r][c];
    if (!piece) return [];
    const size = state.size;
    const color = piece.c;
    const moves = [];
    const dir = PAWN_DIR[color];
    const add = (nr, nc, extra) => {
      if (!inBounds(size, nr, nc)) return;
      const t = state.board[nr][nc];
      if (t && t.c === color) return;
      moves.push(Object.assign({ from: [r, c], to: [nr, nc] }, extra || {}));
    };

    switch (piece.t) {
      case 'p': {
        const startRow = size === 8 ? (color === 'w' ? 6 : 1) : (color === 'w' ? 9 : 2);
        const promoRow = size === 8 ? (color === 'w' ? 0 : 7) : (color === 'w' ? 0 : 11);
        const promoOpts = size === 8 ? ['q', 'r', 'b', 'n'] : ['q', 'r', 'b', 'n', 'wizard', 'cobra', 'guardian', 'pathfinder', 'vanguard', 'berserker', 'magister', 'kingsguard'];
        const nr = r + dir[0], nc = c + dir[1];
        if (inBounds(size, nr, nc) && !state.board[nr][nc]) {
          if (nr === promoRow) promoOpts.forEach(p => moves.push({ from: [r, c], to: [nr, nc], promo: p }));
          else {
            moves.push({ from: [r, c], to: [nr, nc] });
            if (r === startRow) {
              const nr2 = r + 2 * dir[0], nc2 = c + 2 * dir[1];
              if (inBounds(size, nr2, nc2) && !state.board[nr2][nc2]) moves.push({ from: [r, c], to: [nr2, nc2], double: true });
            }
          }
        }
        for (const dc of [-1, 1]) {
          const nr2 = r + dir[0], nc2 = c + dc;
          if (!inBounds(size, nr2, nc2)) continue;
          const t = state.board[nr2][nc2];
          if (t && t.c !== color) {
            if (nr2 === promoRow) promoOpts.forEach(p => moves.push({ from: [r, c], to: [nr2, nc2], promo: p }));
            else moves.push({ from: [r, c], to: [nr2, nc2] });
          }
        }
        if (size === 8 && state.ep) {
          if (state.ep[0] === r + dir[0] && Math.abs(state.ep[1] - c) === 1) moves.push({ from: [r, c], to: [state.ep[0], state.ep[1]], ep: true });
        }
        break;
      }
      case 'n': for (const [dr, dc] of KNIGHT_OFFSETS) add(r + dr, c + dc); break;
      case 'b': {
        for (const [dr, dc] of DIAG_DIRS) {
          let nr = r + dr, nc = c + dc;
          while (inBounds(size, nr, nc)) {
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc] });
            else { if (t.c !== color && !(t.t === 'kingsguard' && (Math.abs(nr - r) > 2 || Math.abs(nc - c) > 2))) moves.push({ from: [r, c], to: [nr, nc] }); break; }
            nr += dr; nc += dc;
          }
        }
        break;
      }
      case 'r': {
        for (const [dr, dc] of ORTHO_DIRS) {
          let nr = r + dr, nc = c + dc;
          while (inBounds(size, nr, nc)) {
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc] });
            else { if (t.c !== color && !(t.t === 'kingsguard' && (Math.abs(nr - r) > 2 || Math.abs(nc - c) > 2))) moves.push({ from: [r, c], to: [nr, nc] }); break; }
            nr += dr; nc += dc;
          }
        }
        break;
      }
      case 'q': {
        for (const [dr, dc] of ALL_DIRS) {
          let nr = r + dr, nc = c + dc;
          while (inBounds(size, nr, nc)) {
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc] });
            else { if (t.c !== color && !(t.t === 'kingsguard' && (Math.abs(nr - r) > 2 || Math.abs(nc - c) > 2))) moves.push({ from: [r, c], to: [nr, nc] }); break; }
            nr += dr; nc += dc;
          }
        }
        break;
      }
      case 'k': {
        for (const [dr, dc] of KING_OFFSETS) add(r + dr, c + dc);
        if (size === 8) {
          if (color === 'w' && r === 7 && c === 4) {
            if ((state.castling & 1) && !state.board[7][5] && !state.board[7][6] && state.board[7][7] && state.board[7][7].t === 'r' && state.board[7][7].c === 'w' && !isAttacked(state, 7, 4, 'b') && !isAttacked(state, 7, 5, 'b') && !isAttacked(state, 7, 6, 'b')) moves.push({ from: [7, 4], to: [7, 6], castle: 'K' });
            if ((state.castling & 2) && !state.board[7][3] && !state.board[7][2] && !state.board[7][1] && state.board[7][0] && state.board[7][0].t === 'r' && state.board[7][0].c === 'w' && !isAttacked(state, 7, 4, 'b') && !isAttacked(state, 7, 3, 'b') && !isAttacked(state, 7, 2, 'b')) moves.push({ from: [7, 4], to: [7, 2], castle: 'Q' });
          }
          if (color === 'b' && r === 0 && c === 4) {
            if ((state.castling & 4) && !state.board[0][5] && !state.board[0][6] && state.board[0][7] && state.board[0][7].t === 'r' && state.board[0][7].c === 'b' && !isAttacked(state, 0, 4, 'w') && !isAttacked(state, 0, 5, 'w') && !isAttacked(state, 0, 6, 'w')) moves.push({ from: [0, 4], to: [0, 6], castle: 'K' });
            if ((state.castling & 8) && !state.board[0][3] && !state.board[0][2] && !state.board[0][1] && state.board[0][0] && state.board[0][0].t === 'r' && state.board[0][0].c === 'b' && !isAttacked(state, 0, 4, 'w') && !isAttacked(state, 0, 3, 'w') && !isAttacked(state, 0, 2, 'w')) moves.push({ from: [0, 4], to: [0, 2], castle: 'Q' });
          }
        }
        break;
      }
      case 'cobra': for (const [dr, dc] of COBRA_OFFSETS) add(r + dr, c + dc); break;
      case 'wizard': {
        for (const [dr, dc] of ORTHO_DIRS) {
          for (let step = 1; step <= 4; step++) {
            const nr = r + dr * step, nc = c + dc * step;
            if (!inBounds(size, nr, nc)) break;
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc] });
            else { moves.push({ from: [r, c], to: [nr, nc], swap: true }); break; }
          }
        }
        break;
      }
      case 'guardian': {
        for (const [dr, dc] of ORTHO_DIRS) {
          for (let step = 1; step <= 2; step++) {
            const nr = r + dr * step, nc = c + dc * step;
            if (!inBounds(size, nr, nc)) break;
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc] });
            else { if (t.c !== color && !(t.t === 'kingsguard' && (Math.abs(nr - r) > 2 || Math.abs(nc - c) > 2))) moves.push({ from: [r, c], to: [nr, nc] }); break; }
          }
        }
        if (state.guardianSwaps && state.guardianSwaps[color]) {
          const kingPos = color === 'w' ? state.wk : state.bk;
          if (kingPos) moves.push({ from: [r, c], to: kingPos, kingSwap: true });
        }
        break;
      }
      case 'pathfinder': for (const [dr, dc] of CAMEL_OFFSETS) add(r + dr, c + dc); break;
      case 'vanguard': {
        for (const [dr, dc] of [[dir[0], 0], [dir[0], 1], [dir[0], -1]]) {
          for (let step = 1; step <= 3; step++) {
            const nr = r + dr * step, nc = c + dc * step;
            if (!inBounds(size, nr, nc)) break;
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc] });
            else { if (t.c !== color && !(t.t === 'kingsguard' && step > 2)) moves.push({ from: [r, c], to: [nr, nc] }); break; }
          }
        }
        const br = r - dir[0], bc = c;
        if (inBounds(size, br, bc)) { const t = state.board[br][bc]; if (!t || t.c !== color) moves.push({ from: [r, c], to: [br, bc] }); }
        break;
      }
      case 'berserker': {
        for (const [dr, dc] of BERSERK_OFFSETS) {
          const nr = r + dr, nc = c + dc;
          if (!inBounds(size, nr, nc)) continue;
          const t = state.board[nr][nc];
          let clear = true;
          if (Math.abs(dr) === 2 || Math.abs(dc) === 2) {
            const sr = Math.sign(dr), sc = Math.sign(dc);
            let cr = r + sr, cc = c + sc;
            while (cr !== nr || cc !== nc) { if (state.board[cr][cc]) { clear = false; break; } cr += sr; cc += sc; }
          }
          if (!clear) continue;
          if (!t) moves.push({ from: [r, c], to: [nr, nc] });
          else if (t.c !== color && !(t.t === 'kingsguard' && Math.max(Math.abs(dr), Math.abs(dc)) > 2)) moves.push({ from: [r, c], to: [nr, nc] });
        }
        break;
      }
      case 'magister': {
        for (const [dr, dc] of DIAG_DIRS) {
          let jumpedPawn = false;
          for (let step = 1; step <= 3; step++) {
            const nr = r + dr * step, nc = c + dc * step;
            if (!inBounds(size, nr, nc)) break;
            const t = state.board[nr][nc];
            if (!t) moves.push({ from: [r, c], to: [nr, nc], slip: jumpedPawn });
            else if (t.c === color && t.t === 'p' && !jumpedPawn) { jumpedPawn = true; continue; }
            else { if (t.c !== color && !(t.t === 'kingsguard' && step > 2)) moves.push({ from: [r, c], to: [nr, nc], slip: jumpedPawn }); break; }
          }
        }
        break;
      }
      case 'kingsguard': for (const [dr, dc] of KING_OFFSETS) add(r + dr, c + dc); break;
    }
    return moves;
  }

  function isAttacked(state, r, c, byColor) {
    const size = state.size;
    for (let rr = 0; rr < size; rr++) {
      for (let cc = 0; cc < size; cc++) {
        const p = state.board[rr][cc];
        if (!p || p.c !== byColor) continue;
        const moves = getPieceMoves(state, rr, cc);
        for (const m of moves) {
          if (m.to[0] === r && m.to[1] === c) {
            const target = state.board[r][c];
            if (target && target.t === 'kingsguard') {
              const dist = Math.max(Math.abs(rr - r), Math.abs(cc - c));
              if (dist > 2 && (p.t === 'q' || p.t === 'r' || p.t === 'b')) continue;
            }
            return true;
          }
        }
      }
    }
    return false;
  }

  function inCheck(state, color) {
    const k = color === 'w' ? state.wk : state.bk;
    if (!k) return false;
    return isAttacked(state, k[0], k[1], color === 'w' ? 'b' : 'w');
  }

  function getLegalMoves(state, r, c) {
    const piece = state.board[r][c];
    if (!piece) return [];
    const all = getPieceMoves(state, r, c);
    const color = piece.c, enemy = color === 'w' ? 'b' : 'w';
    const legal = [];
    for (const m of all) {
      const ns = applyMoveInternal(state, m);
      if (!ns) continue;
      const k = color === 'w' ? ns.wk : ns.bk;
      if (!k) continue;
      if (!isAttacked(ns, k[0], k[1], enemy)) legal.push(m);
    }
    return legal;
  }

  function applyMoveInternal(state, move) {
    const size = state.size;
    const b = state.board.map(row => row.slice());
    const [fr, fc] = move.from;
    const [tr, tc] = move.to;
    const piece = b[fr][fc];
    if (!piece) return null;
    const captured = b[tr][tc];

    if (move.swap) { b[fr][fc] = captured; b[tr][tc] = piece; }
    else if (move.kingSwap) { const king = b[tr][tc]; b[fr][fc] = king; b[tr][tc] = piece; }
    else { b[fr][fc] = null; b[tr][tc] = move.promo ? { t: move.promo, c: piece.c } : piece; }

    if (move.castle === 'K') { b[fr][5] = b[fr][7]; b[fr][7] = null; }
    else if (move.castle === 'Q') { b[fr][3] = b[fr][0]; b[fr][0] = null; }
    if (move.ep) b[fr][tc] = null;

    let wk = state.wk, bk = state.bk;
    if (piece.t === 'k') { if (piece.c === 'w') wk = [tr, tc]; else bk = [tr, tc]; }
    if (captured && captured.t === 'k' && !move.swap && !move.kingSwap) { if (captured.c === 'w') wk = null; else bk = null; }

    let castling = state.castling;
    if (piece.t === 'k') castling &= (piece.c === 'w' ? ~3 : ~12);
    if (piece.t === 'r') { if (fr === 7 && fc === 0) castling &= ~2; if (fr === 7 && fc === 7) castling &= ~1; if (fr === 0 && fc === 0) castling &= ~8; if (fr === 0 && fc === 7) castling &= ~4; }
    if (captured && captured.t === 'r') { if (tr === 7 && tc === 0) castling &= ~2; if (tr === 7 && tc === 7) castling &= ~1; if (tr === 0 && tc === 0) castling &= ~8; if (tr === 0 && tc === 7) castling &= ~4; }

    let guardianSwaps = state.guardianSwaps ? { ...state.guardianSwaps } : { w: false, b: false };
    if (move.kingSwap) guardianSwaps[piece.c] = false;

    const ns = {
      board: b, size: size, turn: state.turn === 'w' ? 'b' : 'w', castling: castling,
      ep: (move.double && size === 8) ? [(fr + tr) >> 1, fc] : null,
      halfmove: (piece.t === 'p' || captured) ? 0 : state.halfmove + 1,
      fullmove: state.turn === 'b' ? state.fullmove + 1 : state.fullmove,
      wk: wk, bk: bk, guardianSwaps: guardianSwaps,
      moveCount: (state.moveCount || 0) + 1
    };

    if (captured && captured.t === 'guardian' && !move.swap && !move.kingSwap) {
      const lives = captured.lives !== undefined ? captured.lives : 2;
      if (lives > 1) {
        const adj = getAdjacentEmpty(ns, tr, tc);
        if (adj) { captured.lives = lives - 1; ns.board[adj[0]][adj[1]] = captured; }
      }
    }
    return ns;
  }

  function getAdjacentEmpty(state, r, c) {
    for (const [dr, dc] of KING_OFFSETS) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(state.size, nr, nc) && !state.board[nr][nc]) return [nr, nc];
    }
    return null;
  }

  /* ============================================================
     SERIALIZATION (for Firebase)
     ============================================================ */
  function serializeBoard(board) {
    return board.map(row => row.map(p => {
      if (!p) return null;
      let s = p.c + p.t;
      if (p.lives !== undefined) s += p.lives;
      return s;
    }));
  }

  const PIECE_TYPES_SORTED = ['kingsguard','pathfinder','berserker','guardian','magister','vanguard','wizard','cobra','p','n','b','r','q','k'];
  function deserializeBoard(data, size) {
    const b = makeBoard(size);
    if (!Array.isArray(data)) return b;
    for (let r = 0; r < size; r++) {
      if (!Array.isArray(data[r])) continue;
      for (let c = 0; c < size; c++) {
        const cell = data[r][c];
        if (!cell || typeof cell !== 'string') continue;
        const color = cell[0];
        let rest = cell.slice(1);
        let type = null;
        for (const t of PIECE_TYPES_SORTED) if (rest.startsWith(t)) { type = t; rest = rest.slice(t.length); break; }
        if (!type) continue;
        const obj = { t: type, c: color };
        if (rest && /^\d+$/.test(rest)) obj.lives = parseInt(rest, 10);
        b[r][c] = obj;
      }
    }
    return b;
  }

  function serializeState(state) {
    return {
      size: state.size,
      board: serializeBoard(state.board),
      turn: state.turn,
      castling: state.castling || 0,
      ep: state.ep || null,
      halfmove: state.halfmove || 0,
      fullmove: state.fullmove || 1,
      wk: state.wk || null,
      bk: state.bk || null,
      guardianSwaps: state.guardianSwaps || null,
      moveCount: state.moveCount || 0
    };
  }

  function deserializeState(data) {
    if (!data) return null;
    const size = data.size || 8;
    return {
      size: size,
      board: deserializeBoard(data.board, size),
      turn: data.turn || 'w',
      castling: data.castling || 0,
      ep: data.ep || null,
      halfmove: data.halfmove || 0,
      fullmove: data.fullmove || 1,
      wk: data.wk || null,
      bk: data.bk || null,
      guardianSwaps: data.guardianSwaps || { w: false, b: false },
      moveCount: data.moveCount || 0
    };
  }

  function serializeMoveForFirebase(move) {
    return {
      from: move.from, to: move.to,
      promo: move.promo || null,
      castle: move.castle || null,
      ep: move.ep || false,
      double: move.double || false,
      swap: move.swap || false,
      kingSwap: move.kingSwap || false,
      by: online.myUid
    };
  }
  function deserializeMoveFromFirebase(data) {
    return {
      from: data.from, to: data.to,
      promo: data.promo || undefined,
      castle: data.castle || undefined,
      ep: data.ep || false,
      double: data.double || false,
      swap: data.swap || false,
      kingSwap: data.kingSwap || false
    };
  }

  /* ============================================================
     GAME STATE
     ============================================================ */
  const game = {
    mode: 'classic',
    difficulty: 'medium',
    humanColor: 'w',
    colorChoice: 'w',
    winCondition: 'checkmate',
    state: null,
    stateStack: [],
    selected: null,
    legalMoves: null,
    lastMove: null,
    gameOver: false,
    aiThinking: false,
    flipped: false,
    capturedBy: { w: [], b: [] },
    posHistory: [],
    online: false
  };

  const online = {
    active: false,
    roomId: null,
    myUid: null,
    myColor: null,
    opponentUid: null,
    opponentColor: null,
    roomRef: null,
    listeners: [],
    disconnectTimer: null,
    lastProcessedMoveKey: null,
    syncInterval: null
  };

  let cells = [];
  let boardEl = null;
  let ysdk = null;
  let fbApp = null, fbAuth = null, fbDb = null, fbReady = false;

  /* ============================================================
     FIREBASE INIT
     ============================================================ */
  async function initFirebase() {
    try {
      if (typeof firebase === 'undefined' || !firebase.initializeApp) return;
      if (!firebaseConfig || firebaseConfig.apiKey === 'YOUR_API_KEY') {
        console.warn('[firebase] config not set');
        return;
      }
      if (!firebase.apps.length) fbApp = firebase.initializeApp(firebaseConfig);
      fbAuth = firebase.auth();
      fbDb = firebase.database();
      const cred = await fbAuth.signInAnonymously();
      online.myUid = cred.user.uid;
      fbReady = true;
      updateOnlineAvailability();
    } catch (e) {
      console.warn('[firebase] init failed:', e);
      fbReady = false;
    }
  }

  function updateOnlineAvailability() {
    const toggle = document.getElementById('online-toggle');
    if (toggle) {
      toggle.disabled = !fbReady;
      toggle.parentElement.style.opacity = fbReady ? '' : '0.4';
    }
  }

  /* ============================================================
     RENDERING
     ============================================================ */
  function getSize() { return game.state ? game.state.size : 8; }

  function buildBoard() {
    if (!boardEl) return;
    const size = getSize();
    boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    boardEl.innerHTML = '';
    cells = [];
    for (let r = 0; r < size; r++) cells.push(new Array(size).fill(null));
    for (let dr = 0; dr < size; dr++) {
      for (let dc = 0; dc < size; dc++) {
        const r = game.flipped ? size - 1 - dr : dr;
        const c = game.flipped ? size - 1 - dc : dc;
        const el = document.createElement('div');
        el.className = 'cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        el.dataset.r = r; el.dataset.c = c;
        boardEl.appendChild(el);
        cells[r][c] = el;
      }
    }
  }

  function updateBoard() {
    const size = getSize();
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const el = cells[r][c];
        el.className = 'cell ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        el.innerHTML = '';
        const piece = game.state.board[r][c];
        if (piece) {
          const pEl = document.createElement('div');
          pEl.className = 'piece';
          pEl.dataset.piece = piece.t;
          pEl.dataset.color = piece.c;
          pEl.innerHTML = pieceSVG(piece.t, piece.c);
          if (piece.t === 'guardian') {
            const lives = piece.lives !== undefined ? piece.lives : 2;
            const badge = document.createElement('span');
            badge.className = 'piece-lives';
            badge.textContent = '❤'.repeat(lives);
            pEl.appendChild(badge);
          }
          el.appendChild(pEl);
        }
      }
    }
    if (game.lastMove) {
      const f = game.lastMove.from, t = game.lastMove.to;
      if (cells[f[0]] && cells[f[0]][f[1]]) cells[f[0]][f[1]].classList.add('last-move');
      if (cells[t[0]] && cells[t[0]][t[1]]) cells[t[0]][t[1]].classList.add('last-move');
    }
    if (!game.gameOver && inCheck(game.state, game.state.turn)) {
      const k = game.state.turn === 'w' ? game.state.wk : game.state.bk;
      if (k && cells[k[0]] && cells[k[0]][k[1]]) cells[k[0]][k[1]].classList.add('in-check');
    }
    if (game.selected) {
      const [sr, sc] = game.selected;
      if (cells[sr] && cells[sr][sc]) cells[sr][sc].classList.add('selected');
      if (game.legalMoves) {
        for (const m of game.legalMoves) {
          const el = cells[m.to[0]][m.to[1]];
          if (!el) continue;
          const target = game.state.board[m.to[0]][m.to[1]];
          if (target || m.ep) el.classList.add('capture');
          else el.classList.add('move-dot');
        }
      }
    }
  }

  function updateInfo() {
    const botColor = game.flipped ? 'b' : 'w';
    const topColor = game.flipped ? 'w' : 'b';
    const botIsHuman = botColor === game.humanColor;
    const topIsHuman = topColor === game.humanColor;
    document.getElementById('bot-name').textContent = botIsHuman ? 'Вы' : (game.online ? 'Соперник' : 'ИИ');
    document.getElementById('top-name').textContent = topIsHuman ? 'Вы' : (game.online ? 'Соперник' : 'ИИ');
    document.getElementById('bot-avatar').style.background = botColor === 'w' ? 'linear-gradient(135deg, #f0f0e8, #c0c0b0)' : 'linear-gradient(135deg, #444, #111)';
    document.getElementById('top-avatar').style.background = topColor === 'w' ? 'linear-gradient(135deg, #f0f0e8, #c0c0b0)' : 'linear-gradient(135deg, #444, #111)';
    document.getElementById('bot-captured').innerHTML = renderCaptured(game.capturedBy[botColor]);
    document.getElementById('top-captured').innerHTML = renderCaptured(game.capturedBy[topColor]);
  }

  function renderCaptured(pieces) {
    if (!pieces || pieces.length === 0) return '';
    const sorted = pieces.slice().sort((a, b) => (PIECE_VALUES[b.t] || 0) - (PIECE_VALUES[a.t] || 0));
    return sorted.map(p => `<span class="cap-piece" data-piece="${p.t}" title="${PIECE_NAMES[p.t] || p.t}" style="display:inline-block;width:18px;height:18px;vertical-align:middle;margin-right:1px;">${pieceSVG(p.t, p.c)}</span>`).join('');
  }

  function showStatusBanner(text, cls) {
    const el = document.getElementById('status-banner');
    if (!text) { el.classList.add('hidden'); return; }
    el.textContent = text;
    el.className = 'status-banner' + (cls ? ' ' + cls : '');
  }

  /* ============================================================
     CLICK HANDLER
     ============================================================ */
  function onBoardClick(e) {
    if (game.gameOver || game.aiThinking) return;
    if (game.state.turn !== game.humanColor) return;

    const cell = e.target.closest ? e.target.closest('.cell') : null;
    if (!cell) return;
    const r = parseInt(cell.dataset.r, 10);
    const c = parseInt(cell.dataset.c, 10);

    if (game.selected && game.legalMoves) {
      const move = game.legalMoves.find(m => m.to[0] === r && m.to[1] === c);
      if (move) {
        const promoMoves = game.legalMoves.filter(m => m.to[0] === r && m.to[1] === c && m.promo);
        if (promoMoves.length > 0) showPromotionModal(promoMoves);
        else doMove(move);
        return;
      }
    }

    const piece = game.state.board[r][c];
    if (piece && piece.c === game.humanColor) {
      if (game.selected && game.selected[0] === r && game.selected[1] === c) {
        game.selected = null; game.legalMoves = null;
      } else {
        game.selected = [r, c];
        game.legalMoves = getLegalMoves(game.state, r, c);
      }
      updateBoard();
      return;
    }
    game.selected = null; game.legalMoves = null;
    updateBoard();
  }

  /* ============================================================
     MOVE EXECUTION (с анимацией)
     ============================================================ */
  function doMove(move, opts) {
    opts = opts || {};
    if (game.gameOver) return;

    // === 1. ЗАХВАТ ПОЗИЦИЙ ДЛЯ АНИМАЦИИ ===
    const animSteps = [];
    const fromCell = cells[move.from[0]] && cells[move.from[0]][move.from[1]];
    const toCell = cells[move.to[0]] && cells[move.to[0]][move.to[1]];

    if (fromCell && toCell) {
      const fr = fromCell.getBoundingClientRect();
      const tr = toCell.getBoundingClientRect();
      if (move.swap || move.kingSwap) {
        animSteps.push({ toR: move.to[0], toC: move.to[1], dx: fr.left - tr.left, dy: fr.top - tr.top });
        if (game.state.board[move.to[0]][move.to[1]]) {
          animSteps.push({ toR: move.from[0], toC: move.from[1], dx: tr.left - fr.left, dy: tr.top - fr.top });
        }
      } else {
        animSteps.push({ toR: move.to[0], toC: move.to[1], dx: fr.left - tr.left, dy: fr.top - tr.top });
      }
    }
    if (move.castle === 'K') {
      const rf = cells[move.from[0]] && cells[move.from[0]][7];
      const rt = cells[move.from[0]] && cells[move.from[0]][5];
      if (rf && rt) {
        const fr = rf.getBoundingClientRect();
        const tr = rt.getBoundingClientRect();
        animSteps.push({ toR: move.from[0], toC: 5, dx: fr.left - tr.left, dy: fr.top - tr.top });
      }
    } else if (move.castle === 'Q') {
      const rf = cells[move.from[0]] && cells[move.from[0]][0];
      const rt = cells[move.from[0]] && cells[move.from[0]][3];
      if (rf && rt) {
        const fr = rf.getBoundingClientRect();
        const tr = rt.getBoundingClientRect();
        animSteps.push({ toR: move.from[0], toC: 3, dx: fr.left - tr.left, dy: fr.top - tr.top });
      }
    }

    // === 2. ПРИМЕНИТЬ ХОД ===
    game.stateStack.push(game.state);
    game.posHistory.push(positionKey(game.state));
    const captured = getCapturedPiece(game.state, move);
    const ns = applyMoveInternal(game.state, move);
    if (!ns) return;

    if (captured && !move.swap && !move.kingSwap) {
      const capturer = game.state.turn;
      const lives = (captured.t === 'guardian') ? (captured.lives !== undefined ? captured.lives : 2) : 1;
      if (!(captured.t === 'guardian' && lives > 1)) game.capturedBy[capturer].push({ t: captured.t, c: captured.c });
    }

    game.state = ns;
    game.lastMove = move;
    game.selected = null;
    game.legalMoves = null;

    updateBoard();
    updateInfo();

    // === 3. АНИМАЦИЯ СКОЛЬЖЕНИЯ ===
    for (const step of animSteps) {
      const destCell = cells[step.toR] && cells[step.toR][step.toC];
      if (!destCell) continue;
      const pieceEl = destCell.querySelector('.piece');
      if (!pieceEl) continue;
      pieceEl.classList.add('animating-piece');
      pieceEl.style.transition = 'none';
      pieceEl.style.transform = `translate(${step.dx}px, ${step.dy}px) scale(1.06)`;
      void pieceEl.offsetHeight;
      pieceEl.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
      pieceEl.style.transform = 'translate(0, 0) scale(1)';
      setTimeout(() => {
        pieceEl.classList.remove('animating-piece');
        pieceEl.style.transition = '';
        pieceEl.style.transform = '';
      }, 280);
    }

    // === 4. ОТПРАВКА В FIREBASE (если онлайн) ===
    if (game.online && !opts.fromNetwork && fbReady && online.roomId) {
      pushStateToFirebase(move);
    }

    if (checkGameOver()) return;

    if (game.online) {
      showStatusBanner(game.state.turn === game.humanColor ? 'Ваш ход' : 'Ход соперника', '');
    } else if (game.state.turn !== game.humanColor) {
      scheduleAI();
    } else {
      showStatusBanner('Ваш ход', '');
    }
  }

  function getCapturedPiece(state, move) {
    if (move.ep) return state.board[move.from[0]][move.to[1]];
    return state.board[move.to[0]][move.to[1]];
  }

  function positionKey(state) {
    let s = '';
    for (let r = 0; r < state.size; r++) for (let c = 0; c < state.size; c++) { const p = state.board[r][c]; s += p ? (p.c + p.t[0]) : '.'; }
    s += '|' + state.turn;
    if (state.ep) s += '|' + state.ep.join(',');
    s += '|' + state.castling;
    return s;
  }

  function checkGameOver() {
    const size = game.state.size;
    if (game.mode === 'chaos' && game.winCondition === 'capture') {
      const wk = game.state.wk, bk = game.state.bk;
      if (!wk || !bk) { endGame(!wk ? 'b' : 'w', 'king_capture'); return true; }
      return false;
    }
    const moves = getAllLegalMoves(game.state, game.state.turn);
    if (moves.length === 0) {
      if (inCheck(game.state, game.state.turn)) endGame(game.state.turn === 'w' ? 'b' : 'w', 'checkmate');
      else endGame('draw', 'stalemate');
      return true;
    }
    if (size === 8) {
      const key = positionKey(game.state);
      let count = 0;
      for (const k of game.posHistory) if (k === key) count++;
      if (count >= 3) { endGame('draw', 'repetition'); return true; }
    }
    return false;
  }

  function getAllLegalMoves(state, color) {
    const all = [];
    for (let r = 0; r < state.size; r++) for (let c = 0; c < state.size; c++) {
      const p = state.board[r][c];
      if (!p || p.c !== color) continue;
      const moves = getLegalMoves(state, r, c);
      for (const m of moves) all.push(m);
    }
    return all;
  }

  function endGame(winner, reason) {
    if (game.gameOver) return;
    game.gameOver = true;
    showStatusBanner('', '');
    const title = document.getElementById('gameover-title');
    const sub = document.getElementById('gameover-sub');
    if (winner === 'draw') {
      title.textContent = 'Ничья';
      sub.textContent = reason === 'stalemate' ? 'Пат' : reason === 'repetition' ? 'Троекратное повторение' : '';
    } else {
      const wonByHuman = winner === game.humanColor;
      title.textContent = wonByHuman ? '🎉 Победа!' : '😔 Поражение';
      sub.textContent = reason === 'checkmate' ? 'Мат' : reason === 'king_capture' ? 'Король повержен' : reason === 'resign' ? 'Сдача' : reason === 'disconnect' ? 'Соперник отключился' : '';
    }
    if (game.online && fbReady && online.roomId) {
      fbDb.ref('rooms/' + online.roomId).update({ status: 'finished', winner: winner, reason: reason }).catch(() => {});
    }
    setTimeout(() => document.getElementById('gameover-modal').classList.remove('hidden'), 600);
  }

  /* ============================================================
     PROMOTION MODAL
     ============================================================ */
  function showPromotionModal(promotionMoves) {
    const modal = document.getElementById('promo-modal');
    const opts = document.getElementById('promo-options');
    opts.innerHTML = '';
    const color = game.state.turn;
    const seen = new Set();
    for (const m of promotionMoves) {
      if (seen.has(m.promo)) continue;
      seen.add(m.promo);
      const btn = document.createElement('button');
      btn.className = 'promo-btn';
      btn.title = PIECE_NAMES[m.promo] || m.promo;
      btn.innerHTML = pieceSVG(m.promo, color);
      btn.addEventListener('click', () => { modal.classList.add('hidden'); doMove(m); });
      opts.appendChild(btn);
    }
    modal.classList.remove('hidden');
  }

  /* ============================================================
     AI
     ============================================================ */
  function evaluate(state) {
    let score = 0;
    for (let r = 0; r < state.size; r++) for (let c = 0; c < state.size; c++) {
      const p = state.board[r][c];
      if (!p) continue;
      let val = PIECE_VALUES[p.t] || 0;
      if (p.t === 'guardian') { const lives = p.lives !== undefined ? p.lives : 2; val = 175 * lives; }
      const centerDist = Math.abs(r - state.size / 2) + Math.abs(c - state.size / 2);
      score += (p.c === 'w' ? 1 : -1) * (val + Math.max(0, 10 - centerDist) * 2);
    }
    return state.turn === 'w' ? score : -score;
  }

  function aiChooseMove() {
    const state = game.state;
    const moves = getAllLegalMoves(state, state.turn);
    if (moves.length === 0) return null;
    if (game.difficulty === 'easy') {
      const caps = moves.filter(m => state.board[m.to[0]][m.to[1]]);
      if (caps.length > 0 && Math.random() < 0.6) return caps[Math.floor(Math.random() * caps.length)];
      return moves[Math.floor(Math.random() * moves.length)];
    }
    const depth = CONFIG.aiDepths[game.difficulty] || 2;
    const ctx = { start: Date.now(), timeLimit: CONFIG.aiTimeLimit[game.difficulty] || 900, abort: false, nodes: 0, maxDepth: depth };
    let bestMove = moves[0], bestScore = -Infinity;
    for (let d = 1; d <= depth; d++) {
      if (Date.now() - ctx.start > ctx.timeLimit) break;
      ctx.abort = false;
      let localBest = null, localScore = -Infinity, alpha = -Infinity;
      const ordered = moves.slice().sort((a, b) => (state.board[b.to[0]][b.to[1]] ? PIECE_VALUES[state.board[b.to[0]][b.to[1]].t] : 0) - (state.board[a.to[0]][a.to[1]] ? PIECE_VALUES[state.board[a.to[0]][a.to[1]].t] : 0));
      for (const m of ordered) {
        if (ctx.abort) break;
        const ns = applyMoveInternal(state, m);
        if (!ns) continue;
        const sc = -negamax(ns, d - 1, -Infinity, -alpha, ctx);
        if (sc > localScore) { localScore = sc; localBest = m; }
        if (sc > alpha) alpha = sc;
      }
      if (localBest && !ctx.abort) { bestMove = localBest; bestScore = localScore; }
      if (ctx.abort) break;
    }
    return bestMove;
  }

  function negamax(state, depth, alpha, beta, ctx) {
    if (ctx.abort) return 0;
    ctx.nodes++;
    if ((ctx.nodes & 1023) === 0 && Date.now() - ctx.start > ctx.timeLimit) { ctx.abort = true; return 0; }
    const moves = getAllLegalMoves(state, state.turn);
    if (moves.length === 0) return inCheck(state, state.turn) ? -100000 + depth : 0;
    if (depth <= 0) return evaluate(state);
    let best = -Infinity;
    for (const m of moves) {
      if (ctx.abort) break;
      const ns = applyMoveInternal(state, m);
      if (!ns) continue;
      const sc = -negamax(ns, depth - 1, -beta, -alpha, ctx);
      if (sc > best) best = sc;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }

  function scheduleAI() {
    if (game.gameOver || game.online) return;
    game.aiThinking = true;
    showStatusBanner('ИИ думает...', '');
    setTimeout(() => {
      if (game.gameOver || game.online) { game.aiThinking = false; return; }
      const move = aiChooseMove();
      game.aiThinking = false;
      if (move) doMove(move);
      else checkGameOver();
    }, 60);
  }

  /* ============================================================
     UNDO
     ============================================================ */
  function undoMove() {
    if (game.online) { showToast('В онлайн-игре отмена недоступна'); return; }
    if (game.aiThinking || game.stateStack.length < 2) return;
    game.state = game.stateStack.pop();
    game.stateStack.pop();
    game.posHistory.pop();
    game.posHistory.pop();
    game.lastMove = null;
    game.selected = null;
    game.legalMoves = null;
    game.gameOver = false;
    document.getElementById('gameover-modal').classList.add('hidden');
    updateBoard();
    updateInfo();
    showStatusBanner('Ваш ход', '');
  }

  /* ============================================================
     TOOLTIPS
     ============================================================ */
  function setupTooltips() {
    const tooltip = document.getElementById('tooltip');
    let hideTimer = null;
    document.addEventListener('mouseover', e => {
      const pieceEl = e.target.closest && e.target.closest('.piece');
      if (!pieceEl) return;
      const type = pieceEl.dataset.piece;
      if (!type || !PIECE_DESCS[type]) return;
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      tooltip.innerHTML = `<div class="tt-name">${PIECE_NAMES[type] || type}</div>${PIECE_DESCS[type]}`;
      tooltip.classList.remove('hidden');
      const rect = pieceEl.getBoundingClientRect();
      const ttRect = tooltip.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - ttRect.width / 2;
      let top = rect.top - ttRect.height - 8;
      if (left < 8) left = 8;
      if (left + ttRect.width > window.innerWidth - 8) left = window.innerWidth - ttRect.width - 8;
      if (top < 8) top = rect.bottom + 8;
      tooltip.style.left = left + 'px';
      tooltip.style.top = top + 'px';
    });
    document.addEventListener('mouseout', e => {
      const pieceEl = e.target.closest && e.target.closest('.piece');
      if (!pieceEl) return;
      hideTimer = setTimeout(() => tooltip.classList.add('hidden'), 100);
    });
  }

  /* ============================================================
     RULES MODAL
     ============================================================ */
  function showRulesModal() {
    const grid = document.getElementById('rules-grid');
    grid.innerHTML = '';
    const newPieces = ['cobra', 'wizard', 'guardian', 'pathfinder', 'vanguard', 'berserker', 'magister', 'kingsguard'];
    for (const type of newPieces) {
      const item = document.createElement('div');
      item.className = 'rule-item';
      item.innerHTML = `<div class="rule-icon">${pieceSVG(type, 'w')}</div><div class="rule-text"><div class="rule-name">${PIECE_NAMES[type]}</div><div class="rule-desc">${PIECE_DESCS[type]}</div></div>`;
      grid.appendChild(item);
    }
    document.getElementById('rules-modal').classList.remove('hidden');
  }

  /* ============================================================
     YANDEX SDK
     ============================================================ */
  async function initYandex() {
    try {
      if (typeof YaGames === 'undefined') return;
      ysdk = await YaGames.init();
      try { ysdk.features.LoadingAPI.ready(); } catch (e) {}
    } catch (e) {}
  }
  function showFullscreenAd(cb) {
    if (ysdk && ysdk.adv && ysdk.adv.showFullscreenAdv) {
      ysdk.adv.showFullscreenAdv({ callbacks: { onClose: () => { if (cb) cb(); }, onError: () => { if (cb) cb(); } } });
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
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  function showOnlineLine(text, cls) {
    const el = document.getElementById('online-status-line');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'hint' + (cls ? ' ' + cls : '');
  }

  function startGame() {
    if (game.online) return;
    game.stateStack = [];
    game.selected = null;
    game.legalMoves = null;
    game.lastMove = null;
    game.gameOver = false;
    game.aiThinking = false;
    game.capturedBy = { w: [], b: [] };
    game.posHistory = [];
    game.state = game.mode === 'classic' ? setupClassic() : setupChaos();
    if (game.colorChoice === 'random') game.humanColor = Math.random() < 0.5 ? 'w' : 'b';
    else game.humanColor = game.colorChoice;
    game.flipped = game.humanColor === 'b';
    buildBoard();
    updateBoard();
    updateInfo();
    showScreen('game');
    showStatusBanner('Ваш ход', '');
    if (game.state.turn !== game.humanColor) scheduleAI();
  }

  /* ============================================================
     ONLINE — ROOM LIFECYCLE
     ============================================================ */
  async function createRoom() {
    if (!fbReady) { showToast('Онлайн недоступен'); showOnlineLine('Firebase не подключён', 'error'); return; }
    const mode = game.mode;
    let hostColor = game.colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : game.colorChoice;
    const guestColor = hostColor === 'w' ? 'b' : 'w';
    const initialState = mode === 'classic' ? setupClassic() : setupChaos();

    let code = null;
    for (let i = 0; i < 20; i++) {
      const c = String(Math.floor(1000 + Math.random() * 9000));
      const snap = await fbDb.ref('rooms/' + c).once('value');
      if (!snap.exists()) { code = c; break; }
    }
    if (!code) { showToast('Не удалось создать комнату'); return; }

    try {
      await fbDb.ref('rooms/' + code).set({
        hostUid: online.myUid,
        hostColor: hostColor,
        guestUid: null,
        guestColor: guestColor,
        status: 'waiting',
        mode: mode,
        winCondition: game.winCondition,
        state: serializeState(initialState),
        turn: initialState.turn,
        lastMove: null,
        winner: null,
        reason: null,
        createdAt: Date.now()
      });
      online.roomId = code;
      online.myColor = hostColor;
      online.opponentColor = guestColor;
      online.active = true;
      document.getElementById('my-code').textContent = code;
      document.getElementById('my-code-display').classList.remove('hidden');
      showOnlineLine('Ожидание соперника...', 'ok');

      const guestRef = fbDb.ref('rooms/' + code + '/guestUid');
      const guestCb = guestRef.on('value', snap => {
        if (!snap.exists() || !snap.val()) return;
        if (online.opponentUid) return;
        online.opponentUid = snap.val();
        fbDb.ref('rooms/' + code).once('value').then(rs => {
          const room = rs.val();
          if (!room) return;
          beginOnlineGame(room.state, hostColor, code, room);
        });
      });
      online.listeners.push({ ref: guestRef, event: 'value', cb: guestCb });
    } catch (e) {
      console.error('[online] createRoom:', e);
      showToast('Ошибка создания комнаты');
    }
  }

  async function joinRoom(code) {
    if (!fbReady) { showToast('Онлайн недоступен'); return; }
    if (!/^\d{4}$/.test(code)) { showToast('Код — 4 цифры'); return; }
    try {
      const snap = await fbDb.ref('rooms/' + code).once('value');
      if (!snap.exists()) { showToast('Комната не найдена'); return; }
      const room = snap.val();

      if (room.hostUid === online.myUid) {
        online.roomId = code;
        online.myColor = room.hostColor;
        online.opponentColor = room.guestColor;
        online.active = true;
        if (room.guestUid) {
          online.opponentUid = room.guestUid;
          beginOnlineGame(room.state, room.hostColor, code, room);
        } else {
          document.getElementById('my-code').textContent = code;
          document.getElementById('my-code-display').classList.remove('hidden');
          showOnlineLine('Ожидание соперника...', 'ok');
        }
        return;
      }

      if (room.guestUid === online.myUid) {
        online.roomId = code;
        online.myColor = room.guestColor;
        online.opponentColor = room.hostColor;
        online.opponentUid = room.hostUid;
        online.active = true;
        beginOnlineGame(room.state, room.guestColor, code, room);
        return;
      }

      if (room.guestUid) { showToast('Комната занята'); return; }
      if (room.status !== 'waiting') { showToast('Игра уже идёт'); return; }

      await fbDb.ref('rooms/' + code).update({
        guestUid: online.myUid,
        status: 'playing'
      });
      online.roomId = code;
      online.myColor = room.guestColor;
      online.opponentColor = room.hostColor;
      online.opponentUid = room.hostUid;
      online.active = true;
      beginOnlineGame(room.state, room.guestColor, code, room);
    } catch (e) {
      console.error('[online] joinRoom:', e);
      showToast('Ошибка входа');
    }
  }

  function beginOnlineGame(serializedState, myColor, code, room) {
    if (game.online) return;
    game.online = true;
    online.roomId = code;
    online.myColor = myColor;
    online.opponentColor = myColor === 'w' ? 'b' : 'w';
    game.mode = room.mode || 'classic';
    game.winCondition = room.winCondition || 'checkmate';
    game.humanColor = myColor;
    game.flipped = myColor === 'b';
    game.state = deserializeState(serializedState);
    game.stateStack = [];
    game.selected = null;
    game.legalMoves = null;
    game.lastMove = null;
    game.gameOver = false;
    game.aiThinking = false;
    game.capturedBy = { w: [], b: [] };
    game.posHistory = [];
    online.lastProcessedMoveKey = null;

    buildBoard();
    updateBoard();
    updateInfo();
    showScreen('game');
    showStatusBanner(game.state.turn === myColor ? 'Ваш ход' : 'Ход соперника', '');

    attachRoomListener(code, myColor);
  }

  function attachRoomListener(code, myColor) {
    for (const l of online.listeners) { try { l.ref.off(l.event, l.cb); } catch (e) {} }
    online.listeners = [];

    const myPresenceRef = fbDb.ref('rooms/' + code + '/presence/' + online.myUid);
    myPresenceRef.set(true);
    myPresenceRef.onDisconnect().remove();

    if (online.opponentUid) {
      const oppPresRef = fbDb.ref('rooms/' + code + '/presence/' + online.opponentUid);
      const oppPresCb = oppPresRef.on('value', snap => {
        if (snap.exists() && snap.val() === true) {
          if (online.disconnectTimer) { clearTimeout(online.disconnectTimer); online.disconnectTimer = null; }
        } else if (!online.disconnectTimer && !game.gameOver) {
          online.disconnectTimer = setTimeout(() => {
            if (game.gameOver) return;
            endGame(online.myColor, 'disconnect');
          }, 15000);
        }
      });
      online.listeners.push({ ref: oppPresRef, event: 'value', cb: oppPresCb });
    }

    const lastMoveRef = fbDb.ref('rooms/' + code + '/lastMove');
    const lastMoveCb = lastMoveRef.on('value', snap => {
      const md = snap.val();
      if (!md) return;
      if (md.by === online.myUid) return;
      if (game.gameOver) return;

      if (game.state.turn !== online.opponentColor) {
        console.warn('[online] Move received but it is not opponent turn — ignored');
        return;
      }

      const moveKey = JSON.stringify({ from: md.from, to: md.to, promo: md.promo, castle: md.castle, swap: md.swap, kingSwap: md.kingSwap, ts: md.timestamp });
      if (online.lastProcessedMoveKey === moveKey) return;

      const move = deserializeMoveFromFirebase(md);

      if (!validateIncomingMove(move)) {
        console.warn('[online] Invalid move from opponent — ignored');
        return;
      }

      online.lastProcessedMoveKey = moveKey;
      doMove(move, { fromNetwork: true });
    });
    online.listeners.push({ ref: lastMoveRef, event: 'value', cb: lastMoveCb });

    const winnerRef = fbDb.ref('rooms/' + code + '/winner');
    const winnerCb = winnerRef.on('value', snap => {
      if (!snap.exists() || !snap.val()) return;
      if (game.gameOver) return;
      const winner = snap.val();
      const reasonRef = fbDb.ref('rooms/' + code + '/reason');
      reasonRef.once('value').then(rs => {
        const reason = rs.val() || 'unknown';
        endGame(winner, reason);
      });
    });
    online.listeners.push({ ref: winnerRef, event: 'value', cb: winnerCb });

    // PERIODIC RE-SYNC (защита от зависания)
    if (online.syncInterval) clearInterval(online.syncInterval);
    online.syncInterval = setInterval(() => {
      if (!game.online || game.gameOver || !online.roomId) return;
      fbDb.ref('rooms/' + online.roomId).once('value').then(snap => {
        const room = snap.val();
        if (!room || !room.state || room.status === 'finished') return;

        const remoteState = deserializeState(room.state);
        const localCount = game.state.moveCount || 0;
        const remoteCount = remoteState.moveCount || 0;

        if (remoteCount > localCount) {
          console.warn('[online] State behind — reloading from server');
          game.state = remoteState;
          game.lastMove = room.lastMove || null;
          game.selected = null;
          game.legalMoves = null;
          updateBoard();
          updateInfo();
          showStatusBanner(game.state.turn === game.humanColor ? 'Ваш ход' : 'Ход соперника', '');
        } else if (localCount > remoteCount) {
          console.warn('[online] State ahead — re-pushing to server');
          const lastMove = game.lastMove || { from: [0, 0], to: [0, 0] };
          pushStateToFirebase(lastMove);
        }
      }).catch(() => {});
    }, 4000);
  }

  function validateIncomingMove(move) {
    if (!move || !move.from || !move.to) return false;
    if (!Array.isArray(move.from) || !Array.isArray(move.to)) return false;
    const legal = getAllLegalMoves(game.state, online.opponentColor);
    return legal.some(m =>
      m.from[0] === move.from[0] && m.from[1] === move.from[1] &&
      m.to[0] === move.to[0] && m.to[1] === move.to[1] &&
      (m.promo || null) === (move.promo || null) &&
      (m.castle || null) === (move.castle || null) &&
      (!!m.swap) === (!!move.swap) &&
      (!!m.kingSwap) === (!!move.kingSwap)
    );
  }

  function pushStateToFirebase(move) {
    if (!fbReady || !online.roomId) return;
    const updates = {
      state: serializeState(game.state),
      turn: game.state.turn,
      lastMove: Object.assign(serializeMoveForFirebase(move), { timestamp: firebase.database.ServerValue.TIMESTAMP })
    };
    let attempt = 0;
    const tryPush = () => {
      fbDb.ref('rooms/' + online.roomId).update(updates)
        .catch(e => {
          attempt++;
          if (attempt < 4) {
            console.warn('[online] push failed, retry', attempt, e);
            setTimeout(tryPush, 250 * attempt);
          } else {
            console.error('[online] push failed after 4 attempts', e);
          }
        });
    };
    tryPush();
  }

  function cleanupOnline() {
    if (online.syncInterval) { clearInterval(online.syncInterval); online.syncInterval = null; }
    if (online.disconnectTimer) { clearTimeout(online.disconnectTimer); online.disconnectTimer = null; }
    for (const l of online.listeners) { try { l.ref.off(l.event, l.cb); } catch (e) {} }
    online.listeners = [];
    if (online.roomId && online.myUid && fbReady) {
      try { fbDb.ref('rooms/' + online.roomId + '/presence/' + online.myUid).remove(); } catch (e) {}
    }
    online.active = false;
    online.roomId = null;
    online.myColor = null;
    online.opponentUid = null;
    online.opponentColor = null;
    online.lastProcessedMoveKey = null;
    game.online = false;
  }

  /* ============================================================
     BIND UI
     ============================================================ */
  function bindUI() {
    document.querySelectorAll('.mode-card').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-card').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.mode = btn.dataset.mode;
        document.getElementById('classic-panel').classList.toggle('hidden', game.mode !== 'classic');
        document.getElementById('chaos-panel').classList.toggle('hidden', game.mode !== 'chaos');
      });
    });

    document.querySelectorAll('#diff-seg button, #diff-seg-2 button').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.difficulty = btn.dataset.diff;
      });
    });

    document.querySelectorAll('#color-seg button, #color-seg-2 button').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.colorChoice = btn.dataset.color;
      });
    });

    document.querySelectorAll('#win-seg button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#win-seg button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        game.winCondition = btn.dataset.win;
      });
    });

    const onlineToggle = document.getElementById('online-toggle');
    const onlineOptions = document.getElementById('online-options');
    const startBtn = document.getElementById('start-btn');
    onlineToggle.addEventListener('change', () => {
      onlineOptions.classList.toggle('hidden', !onlineToggle.checked);
      startBtn.classList.toggle('hidden', onlineToggle.checked);
      if (!onlineToggle.checked) showOnlineLine('');
    });

    document.getElementById('create-room-btn').addEventListener('click', () => {
      document.getElementById('my-code-display').classList.add('hidden');
      createRoom();
    });

    document.getElementById('join-room-btn').addEventListener('click', () => {
      const code = document.getElementById('join-code-input').value.trim();
      joinRoom(code);
    });

    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('rules-btn').addEventListener('click', showRulesModal);
    document.getElementById('rules-close').addEventListener('click', () => document.getElementById('rules-modal').classList.add('hidden'));

    boardEl = document.getElementById('board');
    boardEl.addEventListener('click', onBoardClick);

    document.getElementById('btn-undo').addEventListener('click', undoMove);
    document.getElementById('btn-resign').addEventListener('click', () => {
      if (game.gameOver) return;
      if (game.online) endGame(online.opponentColor, 'resign');
      else endGame(game.humanColor === 'w' ? 'b' : 'w', 'resign');
    });
    document.getElementById('btn-menu').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      if (game.online) cleanupOnline();
      showScreen('menu');
      document.getElementById('my-code-display').classList.add('hidden');
      showOnlineLine('');
      document.getElementById('online-toggle').checked = false;
      document.getElementById('online-options').classList.add('hidden');
      document.getElementById('start-btn').classList.remove('hidden');
    });
    document.getElementById('btn-rematch').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      showFullscreenAd(() => {
        if (game.online) { cleanupOnline(); showScreen('menu'); }
        else startGame();
      });
    });
    document.getElementById('btn-menu-2').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.add('hidden');
      showFullscreenAd(() => {
        if (game.online) cleanupOnline();
        showScreen('menu');
      });
    });

    const wrap = document.querySelector('.board-wrap');
    if (wrap && window.ResizeObserver) {
      const ro = new ResizeObserver(entries => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          const size = Math.min(width, height);
          if (size > 0 && boardEl) { boardEl.style.width = size + 'px'; boardEl.style.height = size + 'px'; }
        }
      });
      ro.observe(wrap);
    }
  }

  function init() {
    boardEl = document.getElementById('board');
    bindUI();
    setupTooltips();
    initYandex();
    initFirebase();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
