// Mapa ilustrado de Madrid en SVG. Todo va con atributos de presentación (no clases)
// para que el mismo marcado sirva también al exportarlo como imagen para el PDF.
const INK = '#3b2a1a';
const HAND = "'Gochi Hand', 'Comic Sans MS', cursive";
const SERIF = "'Fraunces', Georgia, serif";
const SANS = "'Figtree', Arial, sans-serif";

const ROADS = [
  { id: 'rd-castellana', w: 22, d: 'M 736 -60 L 733 125 L 745 230 L 735 330 L 731 373 L 702 455 L 681 518 L 692 650 L 712 842 L 722 1060',
    labels: [['Paseo de la Castellana', '4%'], ['Recoletos', '50%'], ['Paseo del Prado', '68%']] },
  { id: 'rd-granvia', w: 19, d: 'M 300 410 L 362 444 L 430 490 L 520 498 L 615 525 L 640 528', labels: [['Gran Vía', '33%']] },
  { id: 'rd-alcala', w: 16, d: 'M 478 579 L 560 548 L 615 528 L 681 518 L 766 501 L 860 492 L 1060 470', labels: [['Calle de Alcalá', '58%']] },
  { id: 'rd-mayor', w: 12, d: 'M 160 617 L 262 612 L 330 606 L 402 600 L 430 590 L 478 579', labels: [['Calle Mayor', '30%']] },
  { id: 'rd-bailen', w: 12, d: 'M 305 380 L 303 470 L 300 552 L 298 700 L 300 840', labels: [['Bailén', '58%']] },
  { id: 'rd-princesa', w: 14, d: 'M 70 20 L 130 140 L 190 240 L 250 330 L 309 416', labels: [['Princesa', '42%']] },
  { id: 'rd-fuencarral', w: 13, d: 'M 520 498 L 526 420 L 532 347 L 515 271 L 505 150 L 500 -40', labels: [['Fuencarral', '12%']] },
  { id: 'rd-genova', w: 11, d: 'M 140 292 L 330 280 L 515 271 L 620 300 L 731 373', labels: [['Sagasta · Génova', '62%']] },
  { id: 'rd-preciados', w: 8, d: 'M 430 492 L 478 579', labels: [] },
  { id: 'rd-atocha', w: 10, d: 'M 478 579 L 560 700 L 712 842', labels: [['Calle de Atocha', '30%']] },
  { id: 'rd-toledo', w: 10, d: 'M 402 600 L 380 720 L 360 860 L 350 1060', labels: [['Toledo', '45%']] },
  { id: 'rd-villaverde', w: 11, d: 'M 500 140 L 733 125 L 940 112', labels: [['R. Fdez. Villaverde', '10%']] },
  { id: 'rd-conchaespina', w: 9, d: 'M 733 52 L 960 40', labels: [] },
  { id: 'rd-serrano', w: 9, d: 'M 800 120 L 780 300 L 772 470', labels: [['Serrano', '40%']] },
];

const RIVER = 'M 118 -60 C 88 150 140 300 104 450 C 74 600 132 750 110 900 C 100 980 120 1040 116 1060';

const PARKS = {
  casaCampo: 'M -700 -700 L 78 -700 L 68 200 C 58 400 88 600 68 1700 L -700 1700 Z',
  oeste: 'M 128 178 L 218 226 L 244 330 L 218 420 L 152 432 L 126 330 Z',
  moro: 'M 140 520 L 238 516 L 244 640 L 150 650 Z',
  retiro: 'M 792 470 L 1000 452 L 1012 832 L 802 842 C 782 700 786 600 792 470 Z',
};

// Árboles en posiciones fijas para que el mapa salga siempre igual (también en el PDF).
const TREES = [
  [20, 120], [40, 260], [10, 420], [44, 560], [20, 700], [46, 860], [14, 980], [-20, 330], [-30, 760],
  [150, 250], [190, 300], [160, 380], [210, 360],
  [165, 545], [210, 560], [170, 610], [215, 625],
  [820, 500], [870, 480], [930, 490], [975, 520], [820, 700], [830, 780], [900, 800], [960, 760],
  [970, 640], [950, 560], [890, 540], [910, 720],
];

function tree(x, y, r = 9) {
  return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#6aa857" stroke="${INK}" stroke-width="1.6"/>`
    + `<circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#9bd07f"/></g>`;
}

function label(x, y, text, size = 15, opts = {}) {
  const fill = opts.fill || INK;
  const family = opts.family || HAND;
  const weight = opts.weight || 400;
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}"`
    + ` stroke="#f7ecd0" stroke-width="4" paint-order="stroke" ${opts.extra || ''}>${text}</text>`;
}

// Monumentos dibujados. Cada uno se centra en su punto real del mapa.
const LANDMARKS = {
  bernabeu: (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="0" rx="44" ry="26" fill="#eef1f4" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="0" cy="0" rx="34" ry="18" fill="#cfd6dc" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="0" cy="1" rx="22" ry="11" fill="#7fbf63" stroke="${INK}" stroke-width="1.5"/>
    <line x1="0" y1="-10" x2="0" y2="12" stroke="#fff" stroke-width="1.5"/>
    <circle cx="0" cy="1" r="3.5" fill="none" stroke="#fff" stroke-width="1.2"/>
    <path d="M -38 -14 L -38 -30 L -28 -26 L -38 -22" fill="#d7263d" stroke="${INK}" stroke-width="1.2"/>
    <path d="M 38 -14 L 38 -30 L 48 -26 L 38 -22" fill="#f2c14e" stroke="${INK}" stroke-width="1.2"/>
  </g>${label(x, y + 44, 'Bernabéu', 17)}`,

  eci: (x, y) => `<g transform="translate(${x} ${y})">
    <rect x="-34" y="-44" width="58" height="38" rx="3" fill="#fffaf0" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-34" y="-44" width="58" height="9" fill="#4f9a4a" stroke="${INK}" stroke-width="2"/>
    <g fill="#9fd3ea" stroke="${INK}" stroke-width="1">
      <rect x="-28" y="-30" width="9" height="8"/><rect x="-15" y="-30" width="9" height="8"/><rect x="-2" y="-30" width="9" height="8"/><rect x="11" y="-30" width="9" height="8"/>
      <rect x="-28" y="-18" width="9" height="8"/><rect x="11" y="-18" width="9" height="8"/>
    </g>
    <rect x="-12" y="-18" width="14" height="12" fill="#e8b04a" stroke="${INK}" stroke-width="1.2"/>
  </g>${label(x - 60, y - 22, 'El Corte', 13)}${label(x - 60, y - 8, 'Inglés', 13)}`,

  mercadillo: (x, y) => `<g transform="translate(${x + 18} ${y + 2})">
    <rect x="-14" y="-6" width="26" height="16" fill="#fffaf0" stroke="${INK}" stroke-width="2"/>
    <path d="M -18 -6 L -14 -18 L 12 -18 L 16 -6 Z" fill="#d7263d" stroke="${INK}" stroke-width="2"/>
    <path d="M -9 -18 L -10 -6 M 0 -18 L 0 -6 M 8 -18 L 9 -6" stroke="#fff" stroke-width="3"/>
    <path d="M 26 12 L 34 -12 L 42 12 Z" fill="#3f8a4b" stroke="${INK}" stroke-width="2"/>
    <circle cx="34" cy="-13" r="2.5" fill="#f2c14e"/>
  </g>`,

  hipnotico: (x, y) => `<g transform="translate(${x + 30} ${y - 6})">
    <rect x="-16" y="-30" width="34" height="38" rx="3" fill="#2d2350" stroke="${INK}" stroke-width="2.5"/>
    <path d="M 1 -11 m 0 0 a 2 2 0 1 1 2 2 a 5 5 0 1 1 -6 -5 a 9 9 0 1 1 11 9" fill="none" stroke="#f2c14e" stroke-width="2"/>
    <path d="M -24 -30 l 2 4 l 4 1 l -4 1 l -2 4 l -2 -4 l -4 -1 l 4 -1 Z" fill="#f2c14e"/>
    <path d="M 26 -18 l 1.5 3 l 3 1 l -3 1 l -1.5 3 l -1.5 -3 l -3 -1 l 3 -1 Z" fill="#f2c14e"/>
  </g>${label(x + 32, y + 24, 'Hipnótico', 15)}`,

  colon: (x, y) => `<g transform="translate(${x + 16} ${y})">
    <rect x="-3" y="-34" width="6" height="30" fill="#e9e2d0" stroke="${INK}" stroke-width="1.8"/>
    <rect x="-7" y="-6" width="14" height="6" fill="#e9e2d0" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="0" cy="-38" r="4" fill="#b9c4cc" stroke="${INK}" stroke-width="1.5"/>
  </g>${label(x + 40, y - 8, 'Colón', 13)}`,

  cibeles: (x, y) => `<g transform="translate(${x - 4} ${y + 14})">
    <ellipse cx="0" cy="0" rx="26" ry="9" fill="#8fd0ec" stroke="${INK}" stroke-width="2.5"/>
    <path d="M -10 -4 L -10 -16 L 10 -16 L 12 -4 Z" fill="#c9cdb8" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="-14" cy="-6" r="5" fill="#d9b26a" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="16" cy="-6" r="5" fill="#d9b26a" stroke="${INK}" stroke-width="1.5"/>
    <path d="M -2 -16 L 2 -32 L 6 -16 Z" fill="#c9cdb8" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="2" cy="-34" r="3.5" fill="#c9cdb8" stroke="${INK}" stroke-width="1.5"/>
    <path d="M -22 -2 q -4 -8 2 -10 M 22 -2 q 4 -8 -2 -10" fill="none" stroke="#8fd0ec" stroke-width="2"/>
  </g>${label(x - 4, y + 42, 'Cibeles', 16)}`,

  puerta: (x, y) => `<g transform="translate(${x + 4} ${y + 16})">
    <rect x="-28" y="-20" width="56" height="22" fill="#efe3c6" stroke="${INK}" stroke-width="2.5"/>
    <path d="M -12 -30 L 0 -38 L 12 -30 L 12 -20 L -12 -20 Z" fill="#efe3c6" stroke="${INK}" stroke-width="2.2"/>
    <g fill="#5b4632">
      <path d="M -24 2 L -24 -9 a 4 4 0 0 1 8 0 L -16 2 Z"/>
      <path d="M -6 2 L -6 -11 a 6 6 0 0 1 12 0 L 6 2 Z"/>
      <path d="M 16 2 L 16 -9 a 4 4 0 0 1 8 0 L 24 2 Z"/>
    </g>
  </g>${label(x + 4, y + 40, 'Puerta de Alcalá', 15)}`,

  metropolis: (x, y) => `<g transform="translate(${x + 6} ${y - 8})">
    <rect x="-9" y="-20" width="18" height="26" fill="#fffaf0" stroke="${INK}" stroke-width="2"/>
    <path d="M -11 -20 a 11 10 0 0 1 22 0 Z" fill="#2f2f36" stroke="${INK}" stroke-width="2"/>
    <path d="M -4 -24 a 4 4 0 0 1 8 0" fill="none" stroke="#e8b04a" stroke-width="1.5"/>
    <path d="M 0 -30 L 0 -38 M -5 -35 L 0 -36 L 5 -35" stroke="#e8b04a" stroke-width="2" fill="none"/>
  </g>${label(x + 40, y - 24, 'Metrópolis', 12)}`,

  schweppes: (x, y) => `<g transform="translate(${x + 4} ${y - 18})">
    <path d="M -14 12 L -14 -34 Q 0 -42 14 -34 L 14 12 Z" fill="#f1e2c3" stroke="${INK}" stroke-width="2.5"/>
    <g fill="#8fb5c9" stroke="${INK}" stroke-width="0.8">
      <rect x="-9" y="-26" width="5" height="6"/><rect x="-1" y="-26" width="5" height="6"/><rect x="7" y="-26" width="4" height="6"/>
      <rect x="-9" y="-14" width="5" height="6"/><rect x="-1" y="-14" width="5" height="6"/><rect x="7" y="-14" width="4" height="6"/>
    </g>
    <rect x="-34" y="-56" width="68" height="15" rx="3" fill="#1c1b22" stroke="${INK}" stroke-width="2"/>
    <text x="0" y="-44.5" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="12" fill="#ffd23f" stroke="#ff8a00" stroke-width="0.6">Schweppes</text>
  </g>${label(x + 4, y + 22, 'Callao', 14)}`,

  teatro: (x, y) => `<g transform="translate(${x - 2} ${y - 22})">
    <rect x="-22" y="-14" width="44" height="30" fill="#f4d9b0" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-26" y="-26" width="52" height="13" rx="2" fill="#b3202f" stroke="${INK}" stroke-width="2"/>
    <text x="0" y="-16.5" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="8" fill="#ffe7a3">EL REY LEÓN</text>
    <circle cx="0" cy="4" r="9" fill="#e8913a" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="0" cy="5" r="5.5" fill="#f6c26b" stroke="${INK}" stroke-width="1"/>
    <circle cx="-2" cy="4" r="0.9" fill="${INK}"/><circle cx="2" cy="4" r="0.9" fill="${INK}"/>
  </g>${label(x - 44, y + 4, 'Lope de Vega', 12)}`,

  pespana: (x, y) => `<g transform="translate(${x - 18} ${y - 6})">
    <rect x="-14" y="-40" width="18" height="40" fill="#e7c9a2" stroke="${INK}" stroke-width="2.2"/>
    <rect x="6" y="-54" width="12" height="54" fill="#f3ead7" stroke="${INK}" stroke-width="2.2"/>
    <line x1="12" y1="-54" x2="12" y2="-62" stroke="${INK}" stroke-width="1.8"/>
    <g fill="#8fb5c9"><rect x="-10" y="-34" width="4" height="4"/><rect x="-3" y="-34" width="4" height="4"/><rect x="-10" y="-24" width="4" height="4"/><rect x="-3" y="-24" width="4" height="4"/>
    <rect x="9" y="-46" width="3" height="4"/><rect x="13" y="-46" width="3" height="4"/><rect x="9" y="-34" width="3" height="4"/><rect x="13" y="-34" width="3" height="4"/></g>
  </g>${label(x - 56, y - 14, 'Plaza de', 12)}${label(x - 56, y, 'España', 12)}`,

  debod: (x, y) => `<g transform="translate(${x} ${y - 6})">
    <rect x="-28" y="6" width="56" height="8" rx="2" fill="#8fd0ec" stroke="${INK}" stroke-width="1.8"/>
    <path d="M -24 4 L -20 -18 L -8 -18 L -6 4 Z" fill="#e6c48c" stroke="${INK}" stroke-width="2"/>
    <path d="M 6 4 L 8 -18 L 20 -18 L 24 4 Z" fill="#e6c48c" stroke="${INK}" stroke-width="2"/>
    <rect x="-6" y="-12" width="12" height="16" fill="#e6c48c" stroke="${INK}" stroke-width="2"/>
    <circle cx="0" cy="-32" r="6" fill="#f6a04d" stroke="${INK}" stroke-width="1.5"/>
  </g>${label(x - 6, y + 30, 'Templo de Debod', 14)}`,

  palacio: (x, y) => `<g transform="translate(${x - 30} ${y + 4})">
    <rect x="-34" y="-18" width="68" height="22" fill="#f6eedb" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-12" y="-26" width="24" height="8" fill="#f6eedb" stroke="${INK}" stroke-width="2"/>
    <path d="M -6 -26 a 6 6 0 0 1 12 0" fill="#9ab0bd" stroke="${INK}" stroke-width="1.8"/>
    <g fill="#8fb5c9" stroke="${INK}" stroke-width="0.6">
      <rect x="-30" y="-12" width="4" height="8"/><rect x="-22" y="-12" width="4" height="8"/><rect x="-14" y="-12" width="4" height="8"/>
      <rect x="10" y="-12" width="4" height="8"/><rect x="18" y="-12" width="4" height="8"/><rect x="26" y="-12" width="4" height="8"/>
    </g>
    <path d="M -4 4 L -4 -6 a 4 4 0 0 1 8 0 L 4 4 Z" fill="#5b4632"/>
  </g>${label(x - 30, y + 26, 'Palacio Real', 14)}`,

  almudena: (x, y) => `<g transform="translate(${x - 28} ${y + 4})">
    <rect x="-16" y="-14" width="32" height="18" fill="#f0e8d6" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -9 -14 a 9 9 0 0 1 18 0 Z" fill="#7f9aa8" stroke="${INK}" stroke-width="2"/>
    <line x1="0" y1="-23" x2="0" y2="-31" stroke="${INK}" stroke-width="2"/><line x1="-3" y1="-28" x2="3" y2="-28" stroke="${INK}" stroke-width="2"/>
  </g>${label(x - 28, y + 26, 'Almudena', 13)}`,

  plazaMayor: (x, y) => `<g transform="translate(${x + 26} ${y + 2})">
    <rect x="-18" y="-14" width="36" height="28" fill="#c9553b" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-11" y="-8" width="22" height="16" fill="#f5e3c0" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="3" fill="#5b4632"/>
  </g>${label(x + 26, y + 34, 'Plaza Mayor', 14)}`,

  sol: (x, y) => `<g transform="translate(${x + 26} ${y - 4})">
    <path d="M 0 -34 L 14 4 L -14 4 Z" fill="#3f8a4b" stroke="${INK}" stroke-width="2.2"/>
    <rect x="-3" y="4" width="6" height="6" fill="#8a5a36" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="0" cy="-35" r="3" fill="#ffd23f" stroke="${INK}" stroke-width="1"/>
    <g fill="#ffd23f"><circle cx="-4" cy="-16" r="1.8"/><circle cx="5" cy="-10" r="1.8"/><circle cx="-6" cy="-4" r="1.8"/><circle cx="7" cy="-1" r="1.8"/><circle cx="1" cy="-22" r="1.8"/></g>
    <g fill="#e05252"><circle cx="3" cy="-17" r="1.6"/><circle cx="-2" cy="-9" r="1.6"/><circle cx="1" cy="-2" r="1.6"/></g>
  </g>${label(x + 30, y + 26, 'Sol', 16)}`,

  atocha: (x, y) => `<g transform="translate(${x} ${y})">
    <path d="M -26 8 L -26 -6 Q 0 -26 26 -6 L 26 8 Z" fill="#cfe4ee" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -16 8 L -16 -13 M -6 8 L -6 -16 M 6 8 L 6 -16 M 16 8 L 16 -13" stroke="${INK}" stroke-width="1"/>
    <rect x="18" y="-24" width="8" height="18" fill="#e7c9a2" stroke="${INK}" stroke-width="1.8"/>
  </g>${label(x, y + 26, 'Atocha', 14)}`,

  retiro: (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="0" rx="36" ry="20" fill="#8fd0ec" stroke="${INK}" stroke-width="2.2"/>
    <path d="M -12 -2 q 6 6 12 0" fill="#fffaf0" stroke="${INK}" stroke-width="1.5"/>
    <rect x="-26" y="-36" width="52" height="12" fill="#efe3c6" stroke="${INK}" stroke-width="1.8"/>
    <rect x="-4" y="-48" width="8" height="12" fill="#efe3c6" stroke="${INK}" stroke-width="1.6"/>
    <path d="M 46 70 L 46 56 a 12 12 0 0 1 24 0 L 70 70 Z" fill="#d7eef7" stroke="${INK}" stroke-width="1.8"/>
  </g>${label(x + 10, y + 42, 'El Retiro', 18)}`,

  rivas: (x, y) => `<g transform="translate(${x - 4} ${y - 34})">
    <rect x="-3" y="0" width="6" height="40" fill="#8a5a36" stroke="${INK}" stroke-width="1.8"/>
    <path d="M -50 -14 L 28 -14 L 42 -4 L 28 6 L -50 6 Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.2"/>
    <text x="-12" y="-0.5" text-anchor="middle" font-family="${HAND}" font-size="13" fill="${INK}">Rivas Futura</text>
  </g>`,
};

const LANDMARK_SPOTS = [
  ['bernabeu', 790, 72], ['eci', 690, 118], ['mercadillo', 728, 142], ['hipnotico', 751, 233],
  ['colon', 731, 373], ['cibeles', 681, 518], ['puerta', 766, 501], ['metropolis', 615, 525],
  ['schweppes', 430, 493], ['teatro', 362, 444], ['pespana', 309, 416], ['debod', 200, 398],
  ['palacio', 268, 552], ['almudena', 262, 610], ['plazaMayor', 402, 615], ['sol', 478, 579],
  ['atocha', 712, 842], ['retiro', 848, 620], ['rivas', 950, 940],
];

function cloud(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="0.95">
    <path d="M -30 10 a 14 14 0 0 1 6 -24 a 18 18 0 0 1 32 -6 a 14 14 0 0 1 24 14 a 10 10 0 0 1 -2 16 Z"
      fill="#fffdf6" stroke="${INK}" stroke-width="2"/></g>`;
}

function compass(x, y) {
  return `<g transform="translate(${x} ${y})">
    <circle r="34" fill="#fffaf0" stroke="${INK}" stroke-width="2.2"/>
    <circle r="27" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>
    <path d="M 0 -30 L 7 0 L 0 30 L -7 0 Z" fill="#d7263d" stroke="${INK}" stroke-width="1.8"/>
    <path d="M -30 0 L 0 -6 L 30 0 L 0 6 Z" fill="#e8b04a" stroke="${INK}" stroke-width="1.8"/>
    <circle r="3.5" fill="${INK}"/>
    <text y="-40" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="15" fill="${INK}">N</text>
  </g>`;
}

function baseMapSvg() {
  const parts = [];
  parts.push(`<defs>
    <pattern id="paperDots" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1" fill="#e2d3ad"/><circle cx="10" cy="10" r="0.8" fill="#e8dbb8"/>
    </pattern>
    <pattern id="parkHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="10" stroke="#9cc98a" stroke-width="2"/>
    </pattern>
  </defs>`);

  parts.push(`<rect x="-700" y="-700" width="2400" height="2400" fill="#f7ecd0"/>`);
  parts.push(`<rect x="-700" y="-700" width="2400" height="2400" fill="url(#paperDots)"/>`);

  for (const [key, d] of Object.entries(PARKS)) {
    const fill = key === 'casaCampo' ? '#b8d99a' : '#c3e0a8';
    parts.push(`<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
    parts.push(`<path d="${d}" fill="url(#parkHatch)" opacity="0.35"/>`);
  }
  TREES.forEach(([x, y], i) => parts.push(tree(x, y, 8 + (i % 3) * 2)));

  parts.push(`<path d="${RIVER}" fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="round"/>`);
  parts.push(`<path id="rd-river" d="${RIVER}" fill="none" stroke="#86c8e6" stroke-width="22" stroke-linecap="round"/>`);
  parts.push(`<path d="${RIVER}" fill="none" stroke="#c3e6f5" stroke-width="3" stroke-dasharray="10 14" transform="translate(-4 0)"/>`);

  for (const r of ROADS) {
    parts.push(`<path d="${r.d}" fill="none" stroke="#b49670" stroke-width="${r.w + 5}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  for (const r of ROADS) {
    parts.push(`<path id="${r.id}" d="${r.d}" fill="none" stroke="#fffaf0" stroke-width="${r.w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  for (const r of ROADS) {
    for (const [text, offset] of r.labels) {
      parts.push(`<text font-family="${HAND}" font-size="${Math.max(11, r.w - 6)}" fill="#7a5c3c" dy="4">`
        + `<textPath href="#${r.id}" xlink:href="#${r.id}" startOffset="${offset}">${text}</textPath></text>`);
    }
  }
  parts.push(`<text font-family="${HAND}" font-size="14" fill="#2f6f8f" dy="5"><textPath href="#rd-river" xlink:href="#rd-river" startOffset="55%">Río Manzanares</textPath></text>`);

  const districts = [
    ['MALASAÑA', 440, 360], ['CHUECA', 600, 445], ['LA LATINA', 330, 760], ['LAVAPIÉS', 500, 790],
    ['SALAMANCA', 900, 300], ['CHAMBERÍ', 610, 200], ['CASA DE CAMPO', -10, 640],
  ];
  for (const [t, x, y] of districts) {
    parts.push(`<text x="${x}" y="${y}" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="15" letter-spacing="4" fill="#a88a64" opacity="0.8">${t}</text>`);
  }

  for (const [key, x, y] of LANDMARK_SPOTS) parts.push(LANDMARKS[key](x, y));

  parts.push(cloud(150, 70, 1.1), cloud(930, 200, 0.9), cloud(560, 930, 0.8), cloud(-120, 300, 1));
  parts.push(compass(260, 905));

  // Cartela del título, como en los mapas antiguos.
  parts.push(`<g transform="translate(310 40)">
    <path d="M -130 -6 L -150 14 L -130 34 L 130 34 L 150 14 L 130 -6 Z" fill="#d7263d" stroke="${INK}" stroke-width="2.5"/>
    <text x="0" y="24" text-anchor="middle" font-family="${SERIF}" font-weight="800" font-size="26" letter-spacing="10" fill="#fffaf0">MADRID</text>
  </g>`);

  // Copos de nieve sueltos.
  const flakes = [[350, 90], [880, 410], [430, 870], [620, 650], [160, 760], [960, 90], [80, 480]];
  for (const [x, y] of flakes) {
    parts.push(`<g transform="translate(${x} ${y})" stroke="#9fc4d8" stroke-width="2" stroke-linecap="round">
      <line x1="-6" y1="0" x2="6" y2="0"/><line x1="-3" y1="-5" x2="3" y2="5"/><line x1="-3" y1="5" x2="3" y2="-5"/></g>`);
  }
  return parts.join('\n');
}

// Punto donde el hilo se ata a la cabeza de la chincheta.
function headOf(p) {
  return { x: p.x + 8, y: p.y - 31 };
}

// El hilo cuelga un poco, como uno de verdad entre dos chinchetas.
function stringPath(a, b) {
  const h1 = headOf(a);
  const h2 = headOf(b);
  const dist = Math.hypot(h2.x - h1.x, h2.y - h1.y);
  const cx = (h1.x + h2.x) / 2;
  const cy = (h1.y + h2.y) / 2 + Math.min(70, dist * 0.16);
  return `M ${h1.x} ${h1.y} Q ${cx} ${cy} ${h2.x} ${h2.y}`;
}

function pinSvg(p, opts = {}) {
  const color = p.choice ? '#e3a33a' : '#d7263d';
  const cls = opts.drop ? 'pin drop' : 'pin';
  return `<g class="${cls}" data-k="${p.k}" transform="translate(${p.x} ${p.y})">
    <ellipse class="pin-shadow" cx="4" cy="1.5" rx="7" ry="2.6" fill="#000" opacity="0.28"/>
    <g class="pin-body">
      <line x1="0" y1="0" x2="8" y2="-30" stroke="#7d8893" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="8" cy="-31" r="12.5" fill="${color}" stroke="${INK}" stroke-width="2"/>
      <circle cx="3" cy="-37" r="3" fill="#fff" opacity="0.65"/>
      <text x="8" y="-26.5" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="12.5" fill="#fff">${p.n}</text>
    </g>
  </g>`;
}

// SVG completo y estático (todas las chinchetas, hilos terminados) para el PDF.
function staticMapSvg(points, size = 1000) {
  const strings = [];
  for (let i = 1; i < points.length; i++) {
    const d = stringPath(points[i - 1], points[i]);
    strings.push(`<path d="${d}" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="3" transform="translate(2 3)"/>`);
    strings.push(`<path d="${d}" fill="none" stroke="#c8102e" stroke-width="2.8" stroke-linecap="round"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1000" width="${size}" height="${size}">
    ${baseMapSvg()}
    <g>${strings.join('')}</g>
    <g>${points.map((p) => pinSvg(p)).join('')}</g>
  </svg>`;
}
