// Mapa ilustrado de Madrid en SVG. Todo va con atributos de presentación (no clases)
// para que el mismo marcado sirva también al exportarlo como imagen para el PDF.
const INK = '#3b2a1a';
const HAND = "'Gochi Hand', 'Comic Sans MS', cursive";
const SERIF = "'Fraunces', Georgia, serif";
const SANS = "'Figtree', Arial, sans-serif";

// Los monumentos van en tinta azul, como una ilustración de grabado.
const M = { line: '#1d3b70', light: '#d3e3f6', mid: '#99bbe6', deep: '#5d88c9', dark: '#22345a', gold: '#e3b04a' };
const st = (w = 2) => `stroke="${M.line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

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
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${family}" font-size="${size}" fill="${fill}"`
    + ` stroke="#f7ecd0" stroke-width="4" paint-order="stroke">${text}</text>`;
}

// León de la Cibeles, mirando a la izquierda.
function lion(dx, dy, body) {
  return `<g transform="translate(${dx} ${dy})">
    <path d="M -6 -2 Q -7 -9 0 -10 L 9 -10 Q 13 -9 13 -4 L 13 2 L 10 2 L 10 -3 L -1 -3 L -1 2 L -4 2 Z" fill="${body}" ${st(1.6)}/>
    <path d="M 13 -7 q 6 -1 5 -7" fill="none" ${st(1.4)}/>
    <circle cx="-6" cy="-11" r="6.5" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -12 -14 l -2 -1 M -12 -9 l -2 1 M -6 -18 l 0 -2 M -1 -16 l 1 -2" ${st(1)}/>
    <circle cx="-7" cy="-11" r="3.4" fill="${M.light}" ${st(1.2)}/>
    <circle cx="-8.2" cy="-12" r="0.7" fill="${M.line}"/>
  </g>`;
}

// Monumentos dibujados. Cada uno se centra en su punto real del mapa.
const LANDMARKS = {
  bernabeu: (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="0" rx="47" ry="27" fill="#e3e9ef" ${st(2.4)}/>
    <path d="M -45 -7 Q 0 -24 45 -7 M -46 1 Q 0 -14 46 1 M -44 9 Q 0 -4 44 9 M -38 17 Q 0 6 38 17" fill="none" stroke="#9fb1c2" stroke-width="1.8"/>
    <ellipse cx="0" cy="-6" rx="25" ry="10" fill="${M.mid}" ${st(1.6)}/>
    <ellipse cx="0" cy="-6" rx="16" ry="5.5" fill="#7fbf63" ${st(1.2)}/>
    <line x1="0" y1="-11" x2="0" y2="-0.5" stroke="#fff" stroke-width="1.2"/>
  </g>${label(x, y + 44, 'Bernabéu', 17)}`,

  eci: (x, y) => `<g transform="translate(${x} ${y})">
    <rect x="-34" y="-44" width="58" height="38" rx="2" fill="${M.light}" ${st(2.2)}/>
    <rect x="-34" y="-44" width="58" height="9" fill="#4f9a4a" ${st(2)}/>
    <g fill="${M.mid}" ${st(1)}>
      <rect x="-28" y="-30" width="9" height="8"/><rect x="-15" y="-30" width="9" height="8"/><rect x="-2" y="-30" width="9" height="8"/><rect x="11" y="-30" width="9" height="8"/>
      <rect x="-28" y="-18" width="9" height="8"/><rect x="11" y="-18" width="9" height="8"/>
    </g>
    <rect x="-12" y="-18" width="14" height="12" fill="${M.deep}" ${st(1.2)}/>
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
    <rect x="-8" y="-6" width="16" height="6" fill="${M.light}" ${st(1.6)}/>
    <path d="M -3 -6 L -3 -36 L 3 -36 L 3 -6 Z" fill="${M.light}" ${st(1.6)}/>
    <path d="M -3 -14 L 3 -14 M -3 -22 L 3 -22 M -3 -30 L 3 -30" ${st(0.8)}/>
    <rect x="-5" y="-40" width="10" height="4" fill="${M.mid}" ${st(1.2)}/>
    <path d="M -2 -40 L -2 -46 Q 0 -49 2 -46 L 2 -40 Z M 2 -45 L 5 -48" fill="${M.mid}" ${st(1.2)}/>
  </g>${label(x + 42, y - 8, 'Colón', 13)}`,

  cibeles: (x, y) => `<g transform="translate(${x - 2} ${y + 16})">
    <path d="M -44 8 q 6 -4 12 0 q 6 4 12 0 q 6 -4 12 0 q 6 4 12 0 q 6 -4 12 0 q 6 4 12 0 q 6 -4 12 0" fill="none" stroke="${M.deep}" stroke-width="1.6"/>
    <path d="M -42 4 Q -46 -3 -36 -5 L 36 -5 Q 46 -3 42 4 Q 0 12 -42 4 Z" fill="${M.mid}" ${st(2.2)}/>
    <path d="M -36 -5 Q 0 -1 36 -5" fill="none" stroke="${M.light}" stroke-width="2"/>
    ${lion(-14, -6, M.mid)}
    ${lion(-27, -4, M.light)}
    <path d="M -14 -12 L 4 -15" fill="none" ${st(1.6)}/>
    <path d="M 2 -8 L 28 -8 Q 34 -16 28 -25 L 9 -23 Q 2 -17 2 -8 Z" fill="${M.light}" ${st(2)}/>
    <path d="M 8 -13 q 8 -6 16 -2 M 12 -19 q 5 -3 10 0" fill="none" ${st(1.1)}/>
    <circle cx="17" cy="-5" r="9.5" fill="${M.light}" ${st(2)}/>
    <path d="M 17 -14.5 L 17 4.5 M 7.5 -5 L 26.5 -5 M 10.3 -11.7 L 23.7 1.7 M 23.7 -11.7 L 10.3 1.7" ${st(1)}/>
    <circle cx="17" cy="-5" r="2.6" fill="${M.deep}" ${st(1.2)}/>
    <path d="M 13 -23 Q 10 -35 15 -41 L 21 -41 Q 26 -33 26 -23 Z" fill="${M.light}" ${st(2)}/>
    <path d="M 9 -23 Q 16 -18 27 -23 M 15 -33 Q 19 -30 23 -33" fill="none" ${st(1.2)}/>
    <circle cx="18" cy="-45" r="4.4" fill="${M.light}" ${st(1.8)}/>
    <path d="M 14 -48 L 14 -54 L 15.6 -54 L 15.6 -52 L 17.2 -52 L 17.2 -54 L 18.8 -54 L 18.8 -52 L 20.4 -52 L 20.4 -54 L 22 -54 L 22 -48 Z" fill="${M.mid}" ${st(1.1)}/>
    <path d="M 13 -33 L 8 -57" fill="none" ${st(1.8)}/>
    <circle cx="8" cy="-58" r="1.9" fill="${M.mid}" ${st(1)}/>
  </g>${label(x - 2, y + 44, 'Cibeles', 16)}`,

  puerta: (x, y) => `<g transform="translate(${x + 4} ${y + 16})">
    <rect x="-37" y="-24" width="74" height="24" fill="${M.light}" ${st(2.2)}/>
    <rect x="-39" y="-28" width="78" height="4" fill="${M.mid}" ${st(1.6)}/>
    <rect x="-15" y="-39" width="30" height="11" fill="${M.light}" ${st(1.8)}/>
    <ellipse cx="0" cy="-33.5" rx="4.2" ry="3.6" fill="${M.mid}" ${st(1.1)}/>
    <path d="M -22 -28 L -20 -37 L -18 -28 Z M 18 -28 L 20 -37 L 22 -28 Z" fill="${M.mid}" ${st(1.1)}/>
    <path d="M -36 -28 L -34 -33 L -32 -28 Z M 32 -28 L 34 -33 L 36 -28 Z" fill="${M.mid}" ${st(1.1)}/>
    <g fill="${M.dark}">
      <rect x="-33" y="-14" width="7" height="14"/><rect x="26" y="-14" width="7" height="14"/>
      <path d="M -21 0 L -21 -12 a 5 5 0 0 1 10 0 L -11 0 Z"/>
      <path d="M -6 0 L -6 -14 a 6 6 0 0 1 12 0 L 6 0 Z"/>
      <path d="M 11 0 L 11 -12 a 5 5 0 0 1 10 0 L 21 0 Z"/>
    </g>
    <path d="M -24 -24 L -24 0 M 24 -24 L 24 0 M -8.5 -24 L -8.5 -1 M 8.5 -24 L 8.5 -1" ${st(1)}/>
  </g>${label(x + 4, y + 40, 'Puerta de Alcalá', 15)}`,

  metropolis: (x, y) => `<g transform="translate(${x + 8} ${y - 4})">
    <path d="M -13 2 L -13 -30 Q 0 -35 13 -30 L 13 2 Z" fill="${M.light}" ${st(2)}/>
    <path d="M -6.5 2 L -6.5 -32 M 0 2 L 0 -33 M 6.5 2 L 6.5 -32" ${st(1)}/>
    <path d="M -13 -18 Q 0 -22 13 -18" fill="none" ${st(1)}/>
    <rect x="-10" y="-40" width="20" height="8" fill="${M.light}" ${st(1.6)}/>
    <path d="M -11 -40 Q 0 -60 11 -40 Z" fill="${M.dark}" ${st(1.8)}/>
    <path d="M -5 -43 Q 0 -54 5 -43 M 0 -40 L 0 -55" stroke="${M.gold}" stroke-width="1.2" fill="none"/>
    <path d="M 0 -56 L 0 -64" ${st(1.6)}/>
    <path d="M 0 -63 L -8 -70 L -2 -62 Z M 0 -63 L 8 -70 L 2 -62 Z" fill="${M.gold}" ${st(1)}/>
    <circle cx="0" cy="-67" r="1.9" fill="${M.gold}" ${st(0.8)}/>
  </g>${label(x + 8, y - 84, 'Metrópolis', 12)}`,

  schweppes: (x, y) => `<g transform="translate(${x + 4} ${y - 14})">
    <path d="M -18 12 L -18 -30 Q 0 -40 18 -30 L 18 12 Z" fill="${M.light}" ${st(2.2)}/>
    <path d="M -9 12 L -9 -34 M 0 12 L 0 -35.5 M 9 12 L 9 -34" ${st(1)}/>
    <path d="M -18 -20 Q 0 -27 18 -20 M -18 -10 Q 0 -17 18 -10 M -18 0 Q 0 -7 18 0" fill="none" ${st(0.8)}/>
    <path d="M -8 -35 L -8 -46 L -4 -46 L -4 -52 L 4 -52 L 4 -46 L 8 -46 L 8 -35" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -22 -57 L -6 -50 M 22 -57 L 6 -50" ${st(1.2)}/>
    <rect x="-36" y="-72" width="72" height="16" rx="3" fill="#1c1b22" ${st(2)}/>
    <text x="0" y="-59.5" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="12.5" fill="#ffd23f" stroke="#ff8a00" stroke-width="0.6">Schweppes</text>
  </g>${label(x + 4, y + 22, 'Callao', 14)}`,

  teatro: (x, y) => `<g transform="translate(${x - 2} ${y - 22})">
    <rect x="-22" y="-14" width="44" height="30" fill="${M.light}" ${st(2.2)}/>
    <path d="M -22 -6 L 22 -6" ${st(1)}/>
    <g fill="${M.mid}" ${st(0.8)}><rect x="-18" y="-12" width="6" height="5"/><rect x="12" y="-12" width="6" height="5"/></g>
    <rect x="-26" y="-27" width="52" height="13" rx="2" fill="#b3202f" ${st(2)}/>
    <text x="0" y="-17.5" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="8" fill="#ffe7a3">EL REY LEÓN</text>
    <circle cx="0" cy="5" r="9" fill="#e8913a" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="0" cy="6" r="5.5" fill="#f6c26b" stroke="${INK}" stroke-width="1"/>
    <circle cx="-2" cy="5" r="0.9" fill="${INK}"/><circle cx="2" cy="5" r="0.9" fill="${INK}"/>
  </g>${label(x - 44, y + 4, 'Lope de Vega', 12)}`,

  pespana: (x, y) => `<g transform="translate(${x - 18} ${y - 6})">
    <path d="M -16 0 L -16 -36 L -13 -36 L -13 -40 L -6 -40 L -6 -44 L 0 -44 L 0 -40 L 3 -40 L 3 0 Z" fill="${M.light}" ${st(2)}/>
    <path d="M 6 0 L 6 -52 L 8 -52 L 8 -56 L 16 -56 L 16 -52 L 18 -52 L 18 0 Z" fill="${M.light}" ${st(2)}/>
    <path d="M 12 -56 L 12 -66" ${st(1.6)}/>
    <g fill="${M.mid}">
      <rect x="-12" y="-32" width="4" height="4"/><rect x="-5" y="-32" width="4" height="4"/><rect x="-12" y="-22" width="4" height="4"/><rect x="-5" y="-22" width="4" height="4"/><rect x="-12" y="-12" width="4" height="4"/><rect x="-5" y="-12" width="4" height="4"/>
      <rect x="9" y="-46" width="2.5" height="4"/><rect x="13" y="-46" width="2.5" height="4"/><rect x="9" y="-34" width="2.5" height="4"/><rect x="13" y="-34" width="2.5" height="4"/><rect x="9" y="-22" width="2.5" height="4"/><rect x="13" y="-22" width="2.5" height="4"/>
    </g>
  </g>${label(x - 12, y - 92, 'Plaza de', 12)}${label(x - 12, y - 78, 'España', 12)}`,

  debod: (x, y) => `<g transform="translate(${x} ${y - 4})">
    <circle cx="26" cy="-32" r="6" fill="#f6a04d" stroke="${INK}" stroke-width="1.4"/>
    <rect x="-36" y="4" width="72" height="9" rx="3" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -33 4 L -32 -16 L -18 -16 L -17 4 L -21 4 L -21 -11 L -29 -11 L -29 4 Z" fill="${M.light}" ${st(1.6)}/>
    <rect x="-34" y="-19" width="18" height="3" fill="${M.mid}" ${st(1.2)}/>
    <path d="M -13 4 L -12 -16 L 2 -16 L 3 4 L -1 4 L -1 -11 L -9 -11 L -9 4 Z" fill="${M.light}" ${st(1.6)}/>
    <rect x="-14" y="-19" width="18" height="3" fill="${M.mid}" ${st(1.2)}/>
    <path d="M 8 4 L 10 -14 L 32 -14 L 34 4 Z" fill="${M.light}" ${st(1.8)}/>
    <path d="M 8 -14 Q 21 -22 34 -14 Z" fill="${M.mid}" ${st(1.4)}/>
    <rect x="18" y="-6" width="6" height="10" fill="${M.dark}"/>
  </g>${label(x - 6, y + 30, 'Templo de Debod', 14)}`,

  palacio: (x, y) => `<g transform="translate(${x - 30} ${y + 4})">
    <rect x="-40" y="-18" width="80" height="22" fill="${M.light}" ${st(2.2)}/>
    <rect x="-15" y="-27" width="30" height="9" fill="${M.light}" ${st(1.8)}/>
    <circle cx="0" cy="-22.5" r="2.6" fill="#fff" ${st(1)}/>
    <g fill="${M.line}">${[-36, -28, -20, -12, 12, 20, 28, 36].map((sx) => `<circle cx="${sx}" cy="-20" r="1.4"/>`).join('')}
      ${[-12, -4, 4, 12].map((sx) => `<circle cx="${sx}" cy="-29" r="1.3"/>`).join('')}</g>
    <path d="M -12 -18 L -12 4 M -6 -18 L -6 4 M 6 -18 L 6 4 M 12 -18 L 12 4" ${st(1)}/>
    <g fill="${M.mid}">${[-35, -29, -23, 18, 24, 30].map((sx) => `<rect x="${sx}" y="-12" width="3.5" height="6"/>`).join('')}</g>
    <path d="M -3 4 L -3 -5 a 3 3 0 0 1 6 0 L 3 4 Z" fill="${M.dark}"/>
  </g>${label(x - 104, y + 2, 'Palacio Real', 14)}`,

  almudena: (x, y) => `<g transform="translate(${x - 28} ${y + 4})">
    <rect x="-20" y="-14" width="40" height="18" fill="${M.light}" ${st(2)}/>
    <path d="M -11 -14 L 0 -20 L 11 -14 Z" fill="${M.mid}" ${st(1.4)}/>
    <rect x="-20" y="-24" width="7" height="10" fill="${M.light}" ${st(1.4)}/><path d="M -20 -24 Q -16.5 -30 -13 -24 Z" fill="${M.deep}" ${st(1.2)}/>
    <rect x="13" y="-24" width="7" height="10" fill="${M.light}" ${st(1.4)}/><path d="M 13 -24 Q 16.5 -30 20 -24 Z" fill="${M.deep}" ${st(1.2)}/>
    <rect x="-7" y="-28" width="14" height="8" fill="${M.light}" ${st(1.4)}/>
    <path d="M -8 -28 Q 0 -42 8 -28 Z" fill="${M.deep}" ${st(1.6)}/>
    <path d="M 0 -38 L 0 -45 M -2.5 -42.5 L 2.5 -42.5" ${st(1.4)}/>
    <path d="M -3 4 L -3 -4 a 3 3 0 0 1 6 0 L 3 4 Z" fill="${M.dark}"/>
  </g>${label(x - 28, y + 26, 'Almudena', 13)}`,

  plazaMayor: (x, y) => `<g transform="translate(${x + 26} ${y + 2})">
    <rect x="-24" y="-14" width="48" height="18" fill="${M.light}" ${st(2)}/>
    <g fill="${M.dark}">${[-20, -12, -4, 4, 12].map((sx) => `<path d="M ${sx} 4 L ${sx} -1 a 2.5 2.5 0 0 1 5 0 L ${sx + 5} 4 Z"/>`).join('')}</g>
    <g fill="${M.mid}">${[-18, -10, -2, 6, 14].map((sx) => `<rect x="${sx}" y="-11" width="3" height="5"/>`).join('')}</g>
    <rect x="-24" y="-24" width="9" height="10" fill="${M.light}" ${st(1.6)}/>
    <rect x="15" y="-24" width="9" height="10" fill="${M.light}" ${st(1.6)}/>
    <path d="M -24 -24 L -19.5 -36 L -15 -24 Z M 15 -24 L 19.5 -36 L 24 -24 Z" fill="${M.dark}" ${st(1.4)}/>
  </g>${label(x + 26, y + 34, 'Plaza Mayor', 14)}`,

  sol: (x, y) => `<g transform="translate(${x + 24} ${y - 2})">
    <rect x="-22" y="-10" width="30" height="14" fill="${M.light}" ${st(1.8)}/>
    <rect x="-11" y="-22" width="8" height="12" fill="${M.light}" ${st(1.6)}/>
    <circle cx="-7" cy="-16" r="2.6" fill="#fff" ${st(1)}/>
    <path d="M -11 -22 L -7 -27 L -3 -22 Z" fill="${M.deep}" ${st(1)}/>
    <g fill="${M.mid}"><rect x="-19" y="-6" width="3" height="5"/><rect x="-1" y="-6" width="3" height="5"/></g>
    <rect x="17" y="-14" width="3" height="18" fill="#8a5a36" ${st(1)}/>
    <circle cx="18.5" cy="-18" r="8" fill="#5e9c4f" ${st(1.6)}/>
    <g fill="#e04848"><circle cx="15" cy="-20" r="1.5"/><circle cx="21" cy="-16" r="1.5"/><circle cx="19" cy="-22" r="1.5"/></g>
    <ellipse cx="13" cy="-4" rx="3.6" ry="6" fill="#9a6a44" ${st(1.4)}/>
    <circle cx="12" cy="-11.5" r="3" fill="#9a6a44" ${st(1.2)}/>
    <path d="M 15 -7 L 17 -12" ${st(1.4)}/>
  </g>${label(x + 30, y + 26, 'Sol', 16)}`,

  atocha: (x, y) => `<g transform="translate(${x} ${y})">
    <path d="M -28 8 L -28 -6 Q 0 -28 28 -6 L 28 8 Z" fill="${M.light}" ${st(2.2)}/>
    <path d="M -18 8 L -18 -14 M -8 8 L -8 -18 M 4 8 L 4 -18 M 16 8 L 16 -14 M -28 -2 Q 0 -20 28 -2" fill="none" ${st(1)}/>
    <rect x="22" y="-26" width="9" height="20" fill="${M.mid}" ${st(1.6)}/>
    <circle cx="26.5" cy="-20" r="2.4" fill="#fff" ${st(1)}/>
  </g>${label(x, y + 26, 'Atocha', 14)}`,

  retiro: (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="4" rx="40" ry="19" fill="#9fd2ee" ${st(2.2)}/>
    <path d="M -14 6 q 7 6 14 0 Z" fill="#fffaf0" ${st(1.4)}/>
    <path d="M 10 12 q 6 5 12 0 Z" fill="#fffaf0" ${st(1.2)}/>
    <path d="M -34 -22 Q 0 -40 34 -22 L 34 -15 Q 0 -32 -34 -15 Z" fill="${M.light}" ${st(1.8)}/>
    <path d="M -26 -19 L -26 -26 M -16 -23 L -16 -31 M 16 -23 L 16 -31 M 26 -19 L 26 -26" ${st(1)}/>
    <rect x="-4" y="-50" width="8" height="30" fill="${M.light}" ${st(1.6)}/>
    <path d="M -6 -51 L -4 -58 L 5 -58 L 7 -54 L 4 -51 Z" fill="${M.mid}" ${st(1.2)}/>
    <circle cx="1" cy="-61" r="2" fill="${M.mid}" ${st(1)}/>
    <g transform="translate(58 64)">
      <path d="M -14 10 L -14 -2 L 14 -2 L 14 10 Z" fill="#e5f3fb" ${st(1.6)}/>
      <path d="M -8 -2 Q 0 -16 8 -2 Z" fill="#e5f3fb" ${st(1.6)}/>
      <path d="M -7 -2 L -7 10 M 0 -2 L 0 10 M 7 -2 L 7 10 M -14 4 L 14 4" ${st(0.8)}/>
    </g>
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
