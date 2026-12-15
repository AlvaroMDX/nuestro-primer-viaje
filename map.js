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

const range = (a, b, step) => { const r = []; for (let v = a; v <= b + 1e-9; v += step) r.push(+v.toFixed(2)); return r; };
// Sombra suave en el suelo bajo cada monumento.
const ground = (rx, cy = 2) => `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${Math.max(3, rx * 0.09).toFixed(1)}" fill="${M.line}" opacity=".13"/>`;
// Hueco con arco de medio punto, apoyado en y.
const archWin = (x, y, w, h, fill = M.dark) => `<path d="M ${x} ${y} L ${x} ${y - h + w / 2} a ${w / 2} ${w / 2} 0 0 1 ${w} 0 L ${x + w} ${y} Z" fill="${fill}" ${st(0.9)}/>`;
const winRow = (xs, y, w, h, fill = M.mid) => xs.map((x) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${st(0.7)}/>`).join('');
// Figurita de remate para balaustradas.
const statue = (x, y, s = 1) => `<path d="M ${x - 1.4 * s} ${y} L ${x - 1.1 * s} ${y - 4 * s} Q ${x} ${y - 5 * s} ${x + 1.1 * s} ${y - 4 * s} L ${x + 1.4 * s} ${y} Z" fill="${M.mid}" ${st(0.6)}/><circle cx="${x}" cy="${y - 5.3 * s}" r="${1.1 * s}" fill="${M.mid}" ${st(0.6)}/>`;

// León de la Cibeles, mirando a la izquierda, con melena rizada.
function lion(dx, dy, body) {
  const mane = range(0, 330, 30).map((a) => {
    const r = a * Math.PI / 180;
    return `<circle cx="${(-6 + Math.cos(r) * 5.6).toFixed(1)}" cy="${(-12 + Math.sin(r) * 5.6).toFixed(1)}" r="2.5"/>`;
  }).join('');
  return `<g transform="translate(${dx} ${dy})">
    <path d="M 14 -8 q 7 -1 6 -8 q 0 -3 3 -2" fill="none" ${st(1.3)}/>
    <path d="M -4 0 L -4 -6 Q -4 -11 2 -11 L 11 -11 Q 15 -10 15 -5 L 15 0 L 12 0 L 12 -5 L 1 -5 L 1 0 Z" fill="${body}" ${st(1.5)}/>
    <path d="M -1.5 0 L -1.5 -4 M 13.5 0 L 13.5 -4 M 4 -8.5 q 4 2 8 0" fill="none" ${st(0.8)}/>
    <g fill="${M.deep}" ${st(0.9)}>${mane}</g>
    <circle cx="-6" cy="-12" r="5" fill="${M.mid}" ${st(1.3)}/>
    <circle cx="-7" cy="-11.6" r="3.2" fill="${M.light}" ${st(1)}/>
    <circle cx="-8.1" cy="-12.6" r="0.75" fill="${M.line}"/>
    <path d="M -10.2 -10.6 l 1.2 0.5 M -9.4 -9.6 q 1.5 1 3 0" fill="none" ${st(0.8)}/>
  </g>`;
}

// Monumentos dibujados. Cada uno se centra en su punto real del mapa.
const LANDMARKS = {
  bernabeu: (x, y) => `<g transform="translate(${x} ${y})">
    ${ground(50, 22)}
    <ellipse cx="0" cy="0" rx="47" ry="27" fill="#e3e9ef" ${st(2.4)}/>
    <ellipse cx="0" cy="1" rx="44" ry="24" fill="none" stroke="#9fb1c2" stroke-width="5" stroke-dasharray="1.2 2.6"/>
    <path d="M -45 -7 Q 0 -24 45 -7 M -44 9 Q 0 -4 44 9" fill="none" stroke="#9fb1c2" stroke-width="1.4"/>
    <ellipse cx="0" cy="-5" rx="28" ry="12" fill="#c6d3e0" ${st(1.4)}/>
    <ellipse cx="0" cy="-6" rx="24" ry="9.5" fill="${M.mid}" ${st(1.4)}/>
    <ellipse cx="0" cy="-6" rx="16" ry="5.5" fill="#7fbf63" ${st(1.2)}/>
    <path d="M -16 -6 L 16 -6 M 0 -11.5 L 0 -0.5" stroke="#fff" stroke-width="1"/>
    <ellipse cx="0" cy="-6" rx="3" ry="1.4" fill="none" stroke="#fff" stroke-width="0.9"/>
    <path d="M 30 18 L 30 26 M 34 17 L 34 25" ${st(1)}/>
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
    ${ground(13, 1)}
    <rect x="-10" y="-4" width="20" height="5" fill="${M.mid}" ${st(1.5)}/>
    <rect x="-7" y="-15" width="14" height="11" fill="${M.light}" ${st(1.6)}/>
    ${archWin(-2.5, -5, 5, 8)}
    <path d="M -3 -15 L -3 -40 L 3 -40 L 3 -15 Z" fill="${M.light}" ${st(1.6)}/>
    <path d="M 1 -15 L 1 -40 L 3 -40 L 3 -15 Z" fill="${M.mid}" opacity=".6"/>
    <path d="${range(-36, -18, 4.5).map((v) => `M -3 ${v} L 0 ${v - 2.2} L 3 ${v}`).join(' ')}" fill="none" ${st(0.7)}/>
    <rect x="-6" y="-44" width="12" height="4" fill="${M.mid}" ${st(1.2)}/>
    <path d="M -6 -44 L -5 -48 L -4 -44 Z M 4 -44 L 5 -48 L 6 -44 Z" fill="${M.deep}" ${st(0.8)}/>
    <path d="M -2.2 -44 L -2 -51 Q 0 -53 2 -51 L 2.2 -44 Z" fill="${M.mid}" ${st(1)}/>
    <circle cx="0" cy="-54.5" r="1.8" fill="${M.mid}" ${st(0.9)}/>
    <path d="M 1.6 -50 L 6.5 -54" ${st(1.1)}/>
  </g>${label(x + 42, y - 8, 'Colón', 13)}`,

  cibeles: (x, y) => `<g transform="translate(${x - 2} ${y + 14})">
    ${ground(52, 10)}
    <ellipse cx="0" cy="4" rx="48" ry="9" fill="${M.mid}" ${st(2.2)}/>
    <ellipse cx="0" cy="2.6" rx="42" ry="5.4" fill="#bcd8f4" ${st(1.1)}/>
    <path d="M -36 3.5 q 5 -2 10 0 M -10 5.5 q 5 -2 10 0 M 16 4.5 q 5 -2 10 0" fill="none" stroke="${M.deep}" stroke-width="1"/>
    <path d="M -38 1 q -6 -12 -12 -3 M 38 1 q 6 -12 12 -3 M -20 2 q -3 -9 -8 -4 M 34 2 q 2 -8 7 -5" fill="none" stroke="${M.deep}" stroke-width="1.2" stroke-dasharray="2 2"/>
    <path d="M -34 1.5 Q -36 -5 -28 -7 L 32 -8 Q 40 -5 36 1.5 Q 0 5.5 -34 1.5 Z" fill="${M.light}" ${st(1.8)}/>
    <path d="M -24 -2 l 6 -2 M -4 -1 l 7 -2 M 14 -3 l 8 1 M 27 0 l 4 -3" stroke="${M.deep}" stroke-width="1"/>
    <g transform="translate(0 -3)">
      ${lion(-14, -6, M.mid)}
      ${lion(-27, -4, M.light)}
      <path d="M -13 -13 L 4 -15 M -13 -11 L 4 -13" fill="none" ${st(1.2)}/>
      <path d="M 2 -8 L 28 -8 Q 34 -16 28 -25 L 9 -23 Q 2 -17 2 -8 Z" fill="${M.light}" ${st(2)}/>
      <path d="M 24 -8 L 28 -8 Q 34 -16 28 -25 L 25 -24.6 Q 29 -16 24 -8 Z" fill="${M.mid}" opacity=".7"/>
      <path d="M 7 -13 q 4 -6 9 -3 q 3 2 0 4 M 13 -19 q 5 -3 10 0 q 2 2 -1 3" fill="none" ${st(1)}/>
      <circle cx="17" cy="-5" r="10" fill="${M.light}" ${st(2)}/>
      <circle cx="17" cy="-5" r="7.6" fill="none" ${st(0.9)}/>
      <path d="M 17 -12.6 L 17 2.6 M 9.4 -5 L 24.6 -5 M 11.6 -10.4 L 22.4 0.4 M 22.4 -10.4 L 11.6 0.4" ${st(0.9)}/>
      <circle cx="17" cy="-5" r="2.6" fill="${M.deep}" ${st(1.1)}/>
      <path d="M 12 -23 Q 9 -36 14.5 -42 L 21.5 -42 Q 27 -34 27 -23 Z" fill="${M.light}" ${st(2)}/>
      <path d="M 22 -41 Q 27 -33 27 -23 L 23 -23 Q 24 -33 21 -40 Z" fill="${M.mid}" opacity=".6"/>
      <path d="M 9 -23 Q 17 -18 28 -23 M 14 -34 Q 18 -31 23 -34 M 15 -40 Q 14 -31 16 -24 M 20 -40 Q 22 -31 21 -24" fill="none" ${st(1)}/>
      <circle cx="18" cy="-46" r="4.4" fill="${M.light}" ${st(1.8)}/>
      <path d="M 16.6 -46.5 l 0 0.1 M 19.4 -46.5 l 0 0.1" ${st(1.3)}/>
      <path d="M 14 -49 L 14 -55 L 15.6 -55 L 15.6 -53 L 17.2 -53 L 17.2 -55 L 18.8 -55 L 18.8 -53 L 20.4 -53 L 20.4 -55 L 22 -55 L 22 -49 Z" fill="${M.mid}" ${st(1.1)}/>
      <path d="M 14 -52 L 22 -52" ${st(0.7)}/>
      <path d="M 13 -34 L 8 -59" fill="none" ${st(1.8)}/>
      <circle cx="7.8" cy="-60" r="2" fill="${M.gold}" ${st(1)}/>
      <path d="M 25 -33 L 32 -31" ${st(1.5)}/>
      <circle cx="33.6" cy="-30.6" r="1.7" fill="none" ${st(1)}/>
      <path d="M 30 -31.5 l 0 2.5 M 31.5 -31 l 0 2" ${st(0.9)}/>
    </g>
  </g>${label(x - 2, y + 44, 'Cibeles', 16)}`,

  puerta: (x, y) => `<g transform="translate(${x + 4} ${y + 16})">
    ${ground(50, 4)}
    <rect x="-45" y="-2" width="90" height="5" fill="${M.mid}" ${st(1.6)}/>
    <rect x="-42" y="-30" width="84" height="28" fill="${M.light}" ${st(2.2)}/>
    <rect x="30" y="-30" width="12" height="28" fill="${M.mid}" opacity=".45"/>
    <path d="${range(-25, -6, 5).map((v) => `M -42 ${v} L 42 ${v}`).join(' ')}" stroke="${M.line}" stroke-width="0.5" opacity=".3"/>
    <g fill="${M.dark}" ${st(1)}><rect x="-38" y="-19" width="8" height="17"/><rect x="30" y="-19" width="8" height="17"/></g>
    ${archWin(-24, -2, 11, 20)}${archWin(-6.5, -2, 13, 24)}${archWin(13, -2, 11, 20)}
    <g fill="${M.light}" ${st(0.8)}><rect x="-20" y="-24" width="3" height="3"/><rect x="-1.5" y="-28" width="3" height="3"/><rect x="16.5" y="-24" width="3" height="3"/></g>
    <g fill="${M.light}" ${st(1)}>${[-27.5, -10, 10, 27.5].map((cx) => `<rect x="${cx - 1.6}" y="-28" width="3.2" height="26"/><rect x="${cx - 2.6}" y="-30.5" width="5.2" height="2.5"/>`).join('')}</g>
    <rect x="-45" y="-35" width="90" height="4.5" fill="${M.mid}" ${st(1.6)}/>
    <path d="${range(-43, 43, 3).map((v) => `M ${v} -30.5 l 0 1.5`).join(' ')}" ${st(0.6)}/>
    <rect x="-17" y="-48" width="34" height="13" fill="${M.light}" ${st(1.8)}/>
    <rect x="-19" y="-50.5" width="38" height="2.5" fill="${M.mid}" ${st(1.2)}/>
    <path d="M -4.5 -46 L 4.5 -46 L 4.5 -41 Q 0 -36.5 -4.5 -41 Z" fill="${M.mid}" ${st(1)}/>
    <path d="M 0 -46 L 0 -38.6 M -4.5 -42.5 L 4.5 -42.5" ${st(0.6)}/>
    <path d="M -4 -50.5 L -3.2 -54 L -1.4 -52 L 0 -55.5 L 1.4 -52 L 3.2 -54 L 4 -50.5 Z" fill="${M.gold}" ${st(0.8)}/>
    ${statue(-12, -50.5, 1.1)}${statue(12, -50.5, 1.1)}
    <g fill="${M.mid}" ${st(0.9)}>${[-38, -27.5, 27.5, 38].map((v) => `<path d="M ${v - 2.6} -35 L ${v - 2} -39 Q ${v} -43.5 ${v + 2} -39 L ${v + 2.6} -35 Z"/>`).join('')}</g>
  </g>${label(x + 4, y + 40, 'Puerta de Alcalá', 15)}`,

  metropolis: (x, y) => `<g transform="translate(${x + 8} ${y - 4})">
    ${ground(25, 2)}
    <path d="M -23 2 L -23 -21 L -13 -24 L -13 2 Z" fill="${M.light}" ${st(1.6)}/>
    <path d="M 13 2 L 13 -24 L 23 -21 L 23 2 Z" fill="${M.mid}" ${st(1.6)}/>
    ${winRow([-21, -17], -18, 2.2, 3.4)}${winRow([-21, -17], -11, 2.2, 3.4)}${winRow([-21, -17], -4, 2.2, 3.4)}
    ${winRow([15, 19], -18, 2.2, 3.4, M.deep)}${winRow([15, 19], -11, 2.2, 3.4, M.deep)}${winRow([15, 19], -4, 2.2, 3.4, M.deep)}
    <path d="M -13 2 L -13 -30 Q 0 -35 13 -30 L 13 2 Z" fill="${M.light}" ${st(2)}/>
    <path d="M 7 2 L 7 -33.2 Q 10.5 -32 13 -30 L 13 2 Z" fill="${M.mid}" opacity=".5"/>
    <path d="M -13 -8 Q 0 -12 13 -8 M -13 -14 Q 0 -18 13 -14 M -13 -28 Q 0 -32 13 -28" fill="none" ${st(1)}/>
    <path d="${[-9, -4.5, 0, 4.5, 9].map((v) => `M ${v} -15.5 L ${v} -28.5`).join(' ')}" ${st(1.1)}/>
    <g fill="${M.dark}">${[-7, -2.5, 2, 6.5].map((v) => `<rect x="${v}" y="-25" width="1.6" height="7"/>`).join('')}</g>
    ${archWin(-11, 2, 5, 8)}${archWin(-2.5, 2, 5, 8)}${archWin(6, 2, 5, 8)}
    <rect x="-10" y="-40" width="20" height="8" fill="${M.light}" ${st(1.6)}/>
    <path d="M -6 -40 L -6 -32 M -2 -40 L -2 -32 M 2 -40 L 2 -32 M 6 -40 L 6 -32" ${st(0.8)}/>
    <path d="M -11 -40 Q 0 -62 11 -40 Z" fill="${M.dark}" ${st(1.8)}/>
    <path d="M -5.5 -41 Q -3 -54 0 -56 M 5.5 -41 Q 3 -54 0 -56 M 0 -40 L 0 -56 M -9.5 -43 Q 0 -46 9.5 -43" stroke="${M.gold}" stroke-width="1.1" fill="none"/>
    <rect x="-2" y="-59" width="4" height="3.5" fill="${M.gold}" ${st(0.8)}/>
    <path d="M 0 -59 L 0 -64" ${st(1.4)}/>
    <path d="M 0 -64 L -9 -72 L -6 -67 L -10 -66 L -2 -62.5 Z M 0 -64 L 9 -72 L 6 -67 L 10 -66 L 2 -62.5 Z" fill="${M.gold}" ${st(0.8)}/>
    <path d="M -1.6 -60 L 0 -66 L 1.6 -60 Z" fill="${M.gold}" ${st(0.7)}/>
    <circle cx="0" cy="-67.8" r="1.8" fill="${M.gold}" ${st(0.8)}/>
  </g>${label(x + 8, y - 84, 'Metrópolis', 12)}`,

  schweppes: (x, y) => `<g transform="translate(${x + 4} ${y - 14})">
    ${ground(27, 13)}
    <path d="M -27 12 L -27 -19 L -18 -23 L -18 12 Z" fill="${M.light}" ${st(1.6)}/>
    <path d="M 18 12 L 18 -23 L 27 -19 L 27 12 Z" fill="${M.mid}" ${st(1.6)}/>
    ${[-15, -8, -1, 6].map((v) => winRow([-25, -21.5], v, 2, 3.4)).join('')}
    ${[-15, -8, -1, 6].map((v) => winRow([20, 23.5], v, 2, 3.4, M.deep)).join('')}
    <path d="M -18 12 L -18 -30 Q 0 -40 18 -30 L 18 12 Z" fill="${M.light}" ${st(2.2)}/>
    <path d="M 9 12 L 9 -34.5 Q 14 -33 18 -30 L 18 12 Z" fill="${M.mid}" opacity=".5"/>
    <g fill="${M.deep}">${[-27, -20, -13, -6, 1].map((v) => range(-15, 12, 5.4).map((h) => `<rect x="${h}" y="${v + (Math.abs(h + 1.5) / 18) * 3}" width="3" height="4"/>`).join('')).join('')}</g>
    <rect x="-18" y="7" width="36" height="5" fill="${M.dark}" ${st(1)}/>
    <path d="M -8 -35 L -8 -46 L -4 -46 L -4 -52 L 4 -52 L 4 -46 L 8 -46 L 8 -35" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -6 -42 L 6 -42 M -2 -49 L 2 -49" ${st(0.8)}/>
    <path d="M -22 -57 L -6 -50 M 22 -57 L 6 -50 M -14 -56 L -8 -50 M 14 -56 L 8 -50" ${st(1.1)}/>
    <rect x="-40" y="-76" width="80" height="24" rx="8" fill="#ffd23f" opacity=".22"/>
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
    ${ground(22, 1)}
    <path d="M -18 0 L -18 -36 L -14 -36 L -14 -40 L -7 -40 L -7 -44 L 0 -44 L 0 -40 L 4 -40 L 4 0 Z" fill="${M.light}" ${st(2)}/>
    <path d="M -1 0 L -1 -40 L 4 -40 L 4 0 Z" fill="${M.mid}" opacity=".5"/>
    <g fill="${M.deep}">${[-32, -26, -20, -14, -8].map((v) => [-15.5, -11.5, -7.5, -3.5].map((h) => `<rect x="${h}" y="${v}" width="2.4" height="3.4"/>`).join('')).join('')}</g>
    ${archWin(-9.5, 0, 5, 6)}
    <path d="M 6 0 L 6 -54 L 8 -54 L 8 -58 L 16 -58 L 16 -54 L 18 -54 L 18 0 Z" fill="${M.light}" ${st(2)}/>
    <path d="M 14 0 L 14 -54 L 16 -54 L 16 -58 L 18 -54 L 18 0 Z" fill="${M.mid}" opacity=".5"/>
    <path d="M 12 -58 L 12 -68" ${st(1.5)}/>
    <g fill="${M.deep}">${range(-50, -4, 5).map((v) => `<rect x="8.5" y="${v}" width="2" height="3"/><rect x="12" y="${v}" width="2" height="3"/>`).join('')}</g>
  </g>${label(x - 12, y - 92, 'Plaza de', 12)}${label(x - 12, y - 78, 'España', 12)}`,

  debod: (x, y) => `<g transform="translate(${x} ${y - 4})">
    <circle cx="27" cy="-33" r="6" fill="#f6a04d" stroke="${INK}" stroke-width="1.4"/>
    <path d="M 18 -33 l -4 0 M 27 -42 l 0 -4 M 34 -39 l 3 -3" stroke="#f6a04d" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="-38" y="12" width="76" height="7" rx="3.5" fill="#bcd8f4" ${st(1.3)}/>
    <path d="M -28 15.5 l 10 0 M 6 15.5 l 14 0" stroke="#fff" stroke-width="1.1"/>
    <rect x="-36" y="4" width="72" height="8" rx="2" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -33 4 L -32 -16 L -18 -16 L -17 4 L -21 4 L -21 -11 L -29 -11 L -29 4 Z" fill="${M.light}" ${st(1.6)}/>
    <rect x="-34" y="-19" width="18" height="3" fill="${M.mid}" ${st(1.2)}/>
    <path d="M -13 4 L -12 -16 L 2 -16 L 3 4 L -1 4 L -1 -11 L -9 -11 L -9 4 Z" fill="${M.light}" ${st(1.6)}/>
    <rect x="-14" y="-19" width="18" height="3" fill="${M.mid}" ${st(1.2)}/>
    <path d="M 8 4 L 10 -14 L 32 -14 L 34 4 Z" fill="${M.light}" ${st(1.8)}/>
    <path d="M 27 4 L 28 -14 L 32 -14 L 34 4 Z" fill="${M.mid}" opacity=".5"/>
    <path d="M 8 -14 Q 21 -22 34 -14 Z" fill="${M.mid}" ${st(1.4)}/>
    <path d="M 11 -9 L 31 -9" ${st(0.7)}/>
    <path d="M 12 -4 l 0 3 M 14 -4 l 2 0 M 26 -4 l 0 3 M 28 -3 l 2 0" ${st(0.6)}/>
    <rect x="18" y="-6" width="6" height="10" fill="${M.dark}"/>
  </g>${label(x - 6, y + 34, 'Templo de Debod', 14)}`,

  palacio: (x, y) => `<g transform="translate(${x - 30} ${y + 4})">
    ${ground(48, 5)}
    <rect x="-44" y="-8" width="88" height="12" fill="${M.mid}" ${st(2)}/>
    <path d="M -44 -4 L 44 -4 M -44 0 L 44 0" stroke="${M.line}" stroke-width="0.6" opacity=".5"/>
    <g fill="${M.dark}">${[-40, -33, -26, -19, 16, 23, 30, 37].map((v) => `<path d="M ${v} 4 L ${v} -2 a 1.6 1.6 0 0 1 3.2 0 L ${v + 3.2} 4 Z"/>`).join('')}</g>
    <rect x="-42" y="-29" width="84" height="21" fill="${M.light}" ${st(2)}/>
    <rect x="32" y="-29" width="10" height="21" fill="${M.mid}" opacity=".45"/>
    <g fill="${M.mid}" ${st(0.7)}>${[-39, -33, -27, -21, 18.5, 24.5, 30.5, 36.5].map((v) => `<rect x="${v}" y="-25" width="2.8" height="4.6"/><rect x="${v}" y="-16.5" width="2.8" height="4.6"/>`).join('')}</g>
    <path d="${[-36, -30, -24, 22, 28, 34].map((v) => `M ${v} -28 L ${v} -9`).join(' ')}" ${st(0.6)} opacity=".6"/>
    <rect x="-44" y="-32" width="88" height="3" fill="${M.mid}" ${st(1.4)}/>
    <rect x="-42" y="-36" width="84" height="4" fill="${M.light}" ${st(1.1)}/>
    <path d="${range(-40, 40, 2.5).map((v) => `M ${v} -35.4 l 0 2.8`).join(' ')}" ${st(0.5)}/>
    ${[-38, -30, -22, 22, 30, 38].map((v) => statue(v, -36, 0.9)).join('')}
    <rect x="-15" y="-34" width="30" height="30" fill="${M.light}" ${st(1.8)}/>
    <path d="M -12 -34 L -12 -4 M -7 -34 L -7 -4 M 7 -34 L 7 -4 M 12 -34 L 12 -4" ${st(1)}/>
    <g fill="${M.mid}" ${st(0.7)}><rect x="-4" y="-30" width="3" height="5"/><rect x="1" y="-30" width="3" height="5"/><rect x="-4" y="-20" width="3" height="5"/><rect x="1" y="-20" width="3" height="5"/></g>
    <rect x="-17" y="-37" width="34" height="3" fill="${M.mid}" ${st(1.2)}/>
    <rect x="-9" y="-44" width="18" height="7" fill="${M.light}" ${st(1.3)}/>
    <circle cx="0" cy="-40.5" r="2.5" fill="#fff" ${st(0.9)}/>
    <path d="M 0 -40.5 L 0 -42 M 0 -40.5 L 1.2 -40.5" ${st(0.6)}/>
    ${statue(-13, -37, 1)}${statue(13, -37, 1)}
    <path d="M -3 4 L -3 -6 a 3 3 0 0 1 6 0 L 3 4 Z" fill="${M.dark}"/>
  </g>${label(x - 104, y + 2, 'Palacio Real', 14)}`,

  almudena: (x, y) => `<g transform="translate(${x - 28} ${y + 4})">
    ${ground(28, 4)}
    <rect x="-8" y="-34" width="16" height="9" fill="${M.light}" ${st(1.4)}/>
    <path d="M -5 -34 L -5 -26 M 0 -34 L 0 -26 M 5 -34 L 5 -26" ${st(0.7)}/>
    <path d="M -10 -34 Q 0 -54 10 -34 Z" fill="${M.deep}" ${st(1.6)}/>
    <path d="M -4.5 -35 Q -2 -46 0 -49 M 4.5 -35 Q 2 -46 0 -49" stroke="${M.light}" stroke-width="0.9" fill="none"/>
    <rect x="-2" y="-53" width="4" height="5" fill="${M.light}" ${st(1)}/>
    <path d="M 0 -53 L 0 -59 M -2.2 -56.5 L 2.2 -56.5" ${st(1.2)}/>
    <rect x="-22" y="-18" width="44" height="22" fill="${M.light}" ${st(2)}/>
    <rect x="-25" y="-30" width="10" height="34" fill="${M.light}" ${st(1.6)}/>
    <rect x="15" y="-30" width="10" height="34" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -25 -30 Q -20 -40 -15 -30 Z M 15 -30 Q 20 -40 25 -30 Z" fill="${M.deep}" ${st(1.2)}/>
    <path d="M -20 -37 L -20 -41 M 20 -37 L 20 -41" ${st(1)}/>
    ${archWin(-21.5, -16, 3, 7)}${archWin(18.5, -16, 3, 7)}${archWin(-21.5, -4, 3, 6)}${archWin(18.5, -4, 3, 6)}
    <path d="M -13 -16 L 0 -24 L 13 -16 Z" fill="${M.mid}" ${st(1.4)}/>
    <circle cx="0" cy="-19" r="1.6" fill="${M.light}" ${st(0.7)}/>
    <path d="M -10 -16 L -10 2 M -5 -16 L -5 2 M 5 -16 L 5 2 M 10 -16 L 10 2" ${st(1.1)}/>
    <path d="M -2.5 4 L -2.5 -4 a 2.5 2.5 0 0 1 5 0 L 2.5 4 Z" fill="${M.dark}"/>
  </g>${label(x - 28, y + 26, 'Almudena', 13)}`,

  plazaMayor: (x, y) => `<g transform="translate(${x + 26} ${y + 2})">
    ${ground(30, 5)}
    <rect x="-26" y="-17" width="52" height="21" fill="${M.light}" ${st(2)}/>
    <path d="M -15 -9 q 3 -5 6 0 M 9 -9 q 3 -5 6 0 M -4 -14 q 4 -3 8 0" fill="none" stroke="${M.deep}" stroke-width="0.8" opacity=".7"/>
    <ellipse cx="-12" cy="-11" rx="4" ry="2.4" fill="${M.mid}" opacity=".45"/><ellipse cx="12" cy="-11" rx="4" ry="2.4" fill="${M.mid}" opacity=".45"/>
    <g fill="${M.dark}">${range(-24, 19, 5.4).map((v) => `<path d="M ${v} 4 L ${v} 0 a 2.2 2.2 0 0 1 4.4 0 L ${v + 4.4} 4 Z"/>`).join('')}</g>
    <path d="M -26 -2.5 L 26 -2.5" ${st(0.9)}/>
    <g fill="${M.mid}" ${st(0.6)}>${range(-22, 20, 6).map((v) => `<rect x="${v}" y="-15" width="2.6" height="3.6"/><rect x="${v}" y="-8.5" width="2.6" height="3.6"/>`).join('')}</g>
    <path d="${range(-22, 20, 6).map((v) => `M ${v - 0.6} -4.4 l 3.8 0`).join(' ')}" ${st(0.8)}/>
    <rect x="-4" y="-9.5" width="8" height="1.6" fill="${M.deep}"/>
    <rect x="-27" y="-28" width="9" height="11" fill="${M.light}" ${st(1.6)}/>
    <rect x="18" y="-28" width="9" height="11" fill="${M.mid}" ${st(1.6)}/>
    <path d="M -27 -28 L -22.5 -43 L -18 -28 Z M 18 -28 L 22.5 -43 L 27 -28 Z" fill="${M.dark}" ${st(1.4)}/>
    <path d="M -22.5 -43 L -22.5 -47 M 22.5 -43 L 22.5 -47" ${st(1)}/>
    <circle cx="-22.5" cy="-47.5" r="1.1" fill="${M.gold}"/><circle cx="22.5" cy="-47.5" r="1.1" fill="${M.gold}"/>
    <rect x="-23.8" y="-34" width="2.6" height="3" fill="${M.light}"/><rect x="21.2" y="-34" width="2.6" height="3" fill="${M.light}"/>
    <rect x="-24" y="-25" width="3" height="4" fill="${M.mid}" ${st(0.6)}/><rect x="21" y="-25" width="3" height="4" fill="${M.deep}" ${st(0.6)}/>
    <path d="M -18 -17 L -18 -20 L 18 -20 L 18 -17" fill="${M.mid}" ${st(1)}/>
  </g>${label(x + 26, y + 34, 'Plaza Mayor', 14)}`,

  sol: (x, y) => `<g transform="translate(${x + 24} ${y - 2})">
    ${ground(26, 4)}
    <rect x="-25" y="-12" width="34" height="16" fill="${M.light}" ${st(1.8)}/>
    <path d="${range(-24, 8, 2.5).map((v) => `M ${v} -12.6 l 0 -1.6`).join(' ')} M -25 -14.2 L 9 -14.2" ${st(0.6)}/>
    ${winRow([-22, -17.5, -2.5, 2], -9, 2.4, 3.4)}${winRow([-22, -17.5, -2.5, 2], -3.5, 2.4, 3.4)}
    ${archWin(-10, 4, 6, 8)}
    <rect x="-12" y="-25" width="10" height="13" fill="${M.light}" ${st(1.6)}/>
    <circle cx="-7" cy="-19" r="3.2" fill="#fff" ${st(1)}/>
    <path d="M -7 -19 L -7 -21.2 M -7 -19 L -5.4 -18.2" ${st(0.7)}/>
    <path d="M -12.5 -25 L -12.5 -28 Q -7 -33 -1.5 -28 L -1.5 -25 Z" fill="${M.mid}" ${st(1.1)}/>
    <path d="M -7 -31 L -7 -37" ${st(0.9)}/>
    <circle cx="-7" cy="-35.5" r="1.7" fill="${M.gold}" ${st(0.7)}/>
    <rect x="14" y="-1" width="10" height="5" fill="${M.mid}" ${st(1.2)}/>
    <rect x="18.2" y="-14" width="2.6" height="13" fill="#8a5a36" ${st(1)}/>
    <g fill="#5e9c4f" ${st(1.3)}><circle cx="15" cy="-17" r="5"/><circle cx="23" cy="-17" r="5"/><circle cx="19" cy="-22" r="6"/></g>
    <g fill="#e04848"><circle cx="14" cy="-18" r="1.3"/><circle cx="22" cy="-15" r="1.3"/><circle cx="19" cy="-24" r="1.3"/><circle cx="24" cy="-20" r="1.3"/><circle cx="16.5" cy="-22" r="1.3"/></g>
    <path d="M 13 -1 Q 11.5 -5 12.5 -9 Q 13.5 -12 15.6 -12 Q 17 -10 16.5 -6 L 16 -1 Z" fill="#9a6a44" ${st(1.2)}/>
    <circle cx="14" cy="-13.4" r="2.6" fill="#9a6a44" ${st(1.1)}/>
    <circle cx="12.6" cy="-15.6" r="0.9" fill="#9a6a44" ${st(0.6)}/>
    <path d="M 11.5 -13 l -1.3 0.6" ${st(0.9)}/>
    <path d="M 16 -9 L 18.5 -13" ${st(1.3)}/>
  </g>${label(x + 30, y + 26, 'Sol', 16)}`,

  atocha: (x, y) => `<g transform="translate(${x} ${y})">
    ${ground(34, 9)}
    <path d="M -30 8 L -30 -6 Q 0 -30 30 -6 L 30 8 Z" fill="#e1edf9" ${st(2.2)}/>
    <path d="M -24 -4 Q 0 -24 24 -4 M -16 -2 Q 0 -17 16 -2" fill="none" ${st(0.8)}/>
    <path d="${[-20, -10, 0, 10, 20].map((v) => `M ${v} 2 L ${v} ${(-6 - 12 * (1 - (v / 30) ** 2)).toFixed(1)}`).join(' ')}" ${st(0.9)}/>
    <rect x="-30" y="2" width="60" height="6" fill="${M.mid}" ${st(1.4)}/>
    ${archWin(-25, 8, 5, 5.5)}${archWin(-12, 8, 5, 5.5)}${archWin(7, 8, 5, 5.5)}
    <rect x="23" y="-28" width="10" height="36" fill="${M.mid}" ${st(1.6)}/>
    <path d="M 22 -28 L 28 -37 L 34 -28 Z" fill="${M.dark}" ${st(1.2)}/>
    <circle cx="28" cy="-21" r="2.8" fill="#fff" ${st(1)}/>
    <path d="M 28 -21 L 28 -22.8 M 28 -21 L 29.3 -21" ${st(0.6)}/>
    ${winRow([26.6], -13, 2.8, 4, M.light)}${winRow([26.6], -5, 2.8, 4, M.light)}
  </g>${label(x, y + 26, 'Atocha', 14)}`,

  retiro: (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="4" rx="40" ry="19" fill="#9fd2ee" ${st(2.2)}/>
    <path d="M -28 2 q 4 -2 8 0 M 14 -2 q 4 -2 8 0 M -6 14 q 4 -2 8 0" fill="none" stroke="#fff" stroke-width="1.1"/>
    <path d="M -14 6 q 7 6 14 0 Z" fill="#fffaf0" ${st(1.4)}/>
    <path d="M -10 7 l -4 4 M -4 7 l 4 4" ${st(0.8)}/>
    <path d="M 10 12 q 6 5 12 0 Z" fill="#fffaf0" ${st(1.2)}/>
    <path d="M 13 13 l -3 3" ${st(0.8)}/>
    <path d="M -34 -22 Q 0 -40 34 -22 L 34 -14 Q 0 -32 -34 -14 Z" fill="${M.light}" ${st(1.8)}/>
    <path d="${range(-30, 30, 4).map((v) => `M ${v} ${(-22 - 9 * (1 - (v / 34) ** 2) + 1.2).toFixed(1)} L ${v} ${(-14 - 9 * (1 - (v / 34) ** 2) - 0.6).toFixed(1)}`).join(' ')}" ${st(0.9)}/>
    <rect x="-38" y="-28" width="7" height="15" fill="${M.light}" ${st(1.4)}/>
    <rect x="31" y="-28" width="7" height="15" fill="${M.mid}" ${st(1.4)}/>
    ${statue(-34.5, -28, 1)}${statue(34.5, -28, 1)}
    <path d="M -9 -16 L 9 -16 L 7 -20 L -7 -20 Z" fill="${M.mid}" ${st(1.2)}/>
    <rect x="-5" y="-44" width="10" height="24" fill="${M.light}" ${st(1.6)}/>
    <rect x="1.5" y="-44" width="3.5" height="24" fill="${M.mid}" opacity=".6"/>
    <rect x="-6.5" y="-46" width="13" height="2.5" fill="${M.mid}" ${st(1)}/>
    ${statue(-8.5, -20, 1)}${statue(8.5, -20, 1)}
    <g transform="translate(0 -46)">
      <path d="M -4.5 0 L -4.8 -4.5 M -2 0 L -2 -4.5 M 3.4 0 L 3.8 -4.5 M 6 0 L 5.4 -4.5" ${st(1.2)}/>
      <path d="M -6.5 -6.5 q -3.5 1 -2.6 5.5" fill="none" ${st(1.2)}/>
      <ellipse cx="0.5" cy="-6.2" rx="6.8" ry="3.3" fill="${M.mid}" ${st(1.2)}/>
      <path d="M 4.6 -8.4 L 7.4 -13.6 L 10.6 -12.9 L 10.2 -11.2 L 8 -11.3 L 6.8 -7.2 Z" fill="${M.mid}" ${st(1.1)}/>
      <path d="M 7.6 -13.6 l 0.4 -1.8" ${st(1)}/>
      <path d="M 0 -8.5 L 0.6 -14" ${st(1.8)}/>
      <path d="M 0.4 -12.5 L 3.6 -11" ${st(1.1)}/>
      <circle cx="0.7" cy="-15.8" r="1.6" fill="${M.mid}" ${st(0.9)}/>
    </g>
    <g transform="translate(58 64)">
      <path d="M -16 10 L -16 -2 L 16 -2 L 16 10 Z" fill="#e5f3fb" ${st(1.6)}/>
      <path d="M -9 -2 Q 0 -18 9 -2 Z" fill="#e5f3fb" ${st(1.6)}/>
      <path d="M -4.5 -2 Q -2 -12 0 -13.5 M 4.5 -2 Q 2 -12 0 -13.5 M 0 -13.5 L 0 -17" fill="none" ${st(0.8)}/>
      <path d="M -11 -2 L -11 10 M -5.5 -2 L -5.5 10 M 0 -2 L 0 10 M 5.5 -2 L 5.5 10 M 11 -2 L 11 10 M -16 4 L 16 4" ${st(0.7)}/>
      <path d="M -6 10 L -6 3 Q 0 -2 6 3 L 6 10" fill="#cfe7f6" ${st(1)}/>
      <rect x="-18" y="10" width="36" height="2.5" fill="${M.mid}" ${st(1)}/>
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
