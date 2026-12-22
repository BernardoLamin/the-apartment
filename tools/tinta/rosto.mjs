/** Peças do rosto em tinta: olhos, sobrancelhas, nariz e boca, em meio perfil virado para a direita. */
import { curva, mecha, traco } from './pincel.mjs';

export const T = '#070609';
export const CREME = '#ead9bd';
export const CINZA = '#8c867f';
export const L = `stroke="${T}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, cor, extra = '') => `<path d="${d}" fill="${cor}" ${extra}/>`;
let clip = 0;

/**
 * Um olho. Em coordenadas locais o canto de fora fica à esquerda; o olho de longe é espelhado e estreito.
 * o: abre (0 fechado, 1 normal, 1.3 arregalado), feliz (arco para cima), cai (canto de fora desce: triste; negativo: atrevido)
 */
export function olho({ x, y, s = 1, longe = false, cor, branco = '#f8eedb', cilios = 0, olheira = 1, grosso = 1 }, o) {
  const { abre = 1, feliz = false, cai = 0, ix = 0, iy = 0, iris = 1, vazio = false, pesado = 0.5 } = o;
  const ty = (px, py) => py + (-px / 60) * cai; // inclinação do olho inteiro
  const P = (pts) => pts.map(([a, b]) => [a, ty(a, b)]);
  let g = '';
  const cil = (lista) => lista.map(([a, b, c]) => p(mecha(...P([a, b, c]), 4, -10), T)).join('');
  if (feliz || abre <= 0.04) {
    const arco = feliz ? P([[-62, 22], [-34, -10], [4, -16], [56, 14]]) : P([[-62, 2], [-30, 23], [8, 27], [56, 12]]);
    g += p(traco(arco, 21 * grosso, { ini: 0.35, fim: 0.12, pico: 0.4 }), T);
    if (cilios) g += feliz ? cil([[[-58, 18], [-40, -4], [-84, -10]], [[-42, 0], [-18, -14], [-52, -42]], [[-14, -12], [12, -14], [-10, -46]]]) : cil([[[-60, 2], [-42, 18], [-86, 24]], [[-44, 14], [-22, 24], [-58, 52]], [[-18, 22], [6, 28], [-18, 58]]]);
    if (!feliz) g += p(traco(P([[-46, -16], [-8, -28], [38, -15]]), 6), T);
  } else {
    const sup = P([[-62, 6], [-40, -25 * abre], [-2, -36 * abre], [36, -20 * abre], [58, 16]]);
    const k = 0.5 + 0.5 * Math.min(1.15, abre);
    const inf = P([[58, 16], [32, 29 * k], [-4, 35 * k], [-40, 26 * k], [-62, 6]]);
    const caminho = (pts) => pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L');
    const borda = `M${caminho([...curva(sup, 24), ...curva(inf, 24)])}Z`;
    const id = `c${clip++}`;
    const [rx, ry] = [26 * iris, 33 * iris];
    // sombra pesada entre a pálpebra e o vinco
    const vinco = P([[-70, -6], [-44, -30 * abre - 17], [-4, -40 * abre - 17], [38, -24 * abre - 10], [58, 12]]);
    if (pesado) g += p(`M${caminho([...curva(vinco, 24), ...curva(sup, 24).reverse()])}Z`, T, `opacity="${pesado}"`);
    g += `<clipPath id="${id}"><path d="${borda}"/></clipPath>${p(borda, branco)}<g clip-path="url(#${id})">`;
    g += `<ellipse cx="${ix}" cy="${iy}" rx="${rx + 5}" ry="${ry + 5}" fill="${T}"/><ellipse cx="${ix}" cy="${iy}" rx="${rx}" ry="${ry}" fill="${cor}"/>`;
    g += `<path d="M${ix - rx} ${iy - ry}H${ix + rx}V${iy - ry * 0.2}Q${ix} ${iy - ry * 0.52} ${ix - rx} ${iy - ry * 0.2}Z" fill="${T}" opacity=".5"/>`;
    if (!vazio) g += `<ellipse cx="${ix}" cy="${iy + 1}" rx="${rx * 0.42}" ry="${ry * 0.46}" fill="${T}"/><path d="M${ix - rx * 0.62} ${iy + ry * 0.42}Q${ix} ${iy + ry * 1.02} ${ix + rx * 0.62} ${iy + ry * 0.42}Q${ix} ${iy + ry * 0.7} ${ix - rx * 0.62} ${iy + ry * 0.42}Z" fill="#fff" opacity=".42"/><ellipse cx="${ix - rx * 0.4}" cy="${iy - ry * 0.3}" rx="${rx * 0.3}" ry="${ry * 0.27}" fill="#fffaf0"/><circle cx="${ix + rx * 0.42}" cy="${iy + ry * 0.26}" r="${rx * 0.14}" fill="#fffaf0"/>`;
    else g += `<ellipse cx="${ix}" cy="${iy + 1}" rx="${rx * 0.5}" ry="${ry * 0.55}" fill="none" stroke="${T}" stroke-width="5"/>`;
    g += '</g>';
    g += p(traco(sup.map(([a, b]) => [a, b - 5]), 23 * grosso, { ini: 0.6, fim: 0.14, pico: 0.36 }), T);
    g += p(mecha(...P([[-64, 16], [-46, -16], [-92, -10]]), 6, -8), T);
    if (cilios) g += cil([[[-60, -4], [-36, -26 * abre - 4], [-88, -40]], [[-40, -22 * abre - 4], [-14, -36 * abre - 4], [-54, -62 - 10 * abre]], [[-14, -34 * abre - 4], [12, -34 * abre - 2], [-10, -58 - 14 * abre]]].slice(0, cilios));
    g += p(traco(P([[-60, 12], [-38, 29 * k], [-2, 39 * k], [30, 33 * k]]), 8, { ini: 0.8, pico: 0.3 }), T);
  }
  if (olheira) {
    const b = feliz || abre <= 0.04 ? 46 : 48 * (0.5 + 0.5 * abre);
    g += `<g opacity="${0.75 * olheira}">${p(traco([[-44, b + 2], [-8, b + 14], [30, b + 6]], 7), CINZA)}${p(traco([[-22, b + 20], [2, b + 25], [24, b + 19]], 5), CINZA)}</g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${(longe ? -0.76 : 1) * s} ${s})">${g}</g>`;
}

/** Sobrancelha: alto (sobe), bravo (ponta de dentro desce; negativo: ponta de dentro sobe). */
export function sobrancelha({ x, y, s = 1, longe = false, grosso = 17, tom = T }, { alto = 0, bravo = 0 }) {
  const pts = [[52, -62 - alto + bravo * 20], [6, -82 - alto + bravo * 5 + (bravo < 0 ? 6 : 0)], [-70, -62 - alto - bravo * 9]];
  return `<g transform="translate(${x} ${y}) scale(${(longe ? -0.78 : 1) * s} ${s})">${p(traco(pts, grosso, { ini: 0.62, fim: 0, pico: 0.3 }), tom)}</g>`;
}

export const nariz = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-6 -30L22 10L-4 12Z', CINZA, 'opacity=".5"')}${p(traco([[-10, -30], [8, -10], [25, 10]], 8, { ini: 0.25, fim: 0.8, pico: 0.8 }), T)}${p(traco([[26, 9], [10, 13], [-8, 12]], 7, { ini: 0.9, fim: 0 }), T)}</g>`;

/** Bocas, centradas em (0,0), com ~120 px de largura. */
const LAB = '#a98a78';
export const BOCAS = {
  reta: () => p(traco([[-50, 4], [-16, -3], [18, 1], [48, 8]], 9, { ini: 0.2, fim: 0.1 }), T) + p(traco([[-14, 22], [2, 25], [18, 23]], 6), LAB),
  // meio sorriso torto
  canto: () => p(traco([[-50, 6], [-14, 12], [24, 2], [58, -20]], 9.5, { ini: 0.2, fim: 0.35 }), T) + p(traco([[52, -28], [60, -20], [60, -9]], 6.5), T) + p(traco([[-10, 28], [8, 29], [24, 22]], 6), LAB),
  // sorriso aberto de lado, dentes retos
  dentes: () => p('M-56 -4C-20 8 22 2 70 -32C74 4 48 36 10 40C-24 42 -48 24 -56 -4Z', T) + p('M-44 4C-14 13 24 8 60 -16C58 -6 54 0 48 6C22 18 -16 20 -36 13Z', '#f8eedb') + p('M-18 30C0 22 22 20 36 24C28 32 18 35 8 36C-4 36 -12 34 -18 30Z', '#7d1f29') + p(traco([[64, -42], [73, -32], [74, -18]], 7), T),
  grito: () => p('M-36 -20Q2 -36 36 -20Q48 14 28 42Q2 54 -24 42Q-46 14 -36 -20Z', T) + p('M-26 -14Q2 -26 27 -14Q29 -6 28 -2Q2 -8 -27 -2Z', '#f8eedb') + p('M-18 30Q2 16 24 30Q12 42 2 42Q-10 42 -18 30Z', '#7d1f29'),
  aberta: () => p('M-28 -8Q2 -20 30 -8Q32 13 17 21Q2 26 -13 21Q-30 13 -28 -8Z', T) + p('M-20 -4Q2 -12 22 -4L20 3Q2 -3 -19 3Z', '#f8eedb'),
  brava: () => p('M-50 8Q-10 -22 48 -10Q56 8 45 24Q0 13 -44 33Q-56 22 -50 8Z', T) + p('M-39 11Q-6 -9 41 -4Q43 6 38 13Q0 5 -37 22Q-43 17 -39 11Z', '#f8eedb') + `<path d="M-16 -1L-13 15M10 -5L11 9" stroke="${T}" stroke-width="4"/>`,
  triste: () => p(traco([[-46, 16], [-18, -2], [14, -3], [44, 13]], 9.5, { ini: 0.2, fim: 0.2 }), T) + p(traco([[-12, 22], [2, 19], [16, 21]], 6), LAB),
  onda: () => p(traco([[-48, 5], [-27, -6], [-6, 7], [16, -5], [44, 7]], 9.5, { ini: 0.2, fim: 0.2 }), T),
  // sorriso largo demais
  larga: () => p('M-82 -34C-40 -6 40 -8 92 -46C92 6 52 46 6 48C-42 48 -80 12 -82 -34Z', T) + p('M-70 -22C-34 0 40 -2 80 -30C76 -8 64 4 50 13C22 24 -26 24 -50 12C-62 2 -68 -10 -70 -22Z', '#f8eedb') + `<path d="M-40 -8L-34 16M-14 -3L-12 20M12 -3L12 21M38 -9L34 17M60 -18L52 9" stroke="${T}" stroke-width="4"/>` + p(traco([[86, -58], [95, -46], [95, -30]], 7), T) + p(traco([[-92, -44], [-85, -34], [-76, -30]], 7), T),
};
export const boca = (nome, x, y, s = 1, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})">${BOCAS[nome]()}</g>`;

export const rubor = (x, y, cor = '#b4545c') => `<g opacity=".85">${[0, 1, 2, 3].map((i) => p(traco([[x + i * 19 + 9, y - 15], [x + i * 19 - 9, y + 15]], 7), cor)).join('')}</g>`;
export const suor = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-11 -14V6C-11 20 11 20 11 6V-8" fill="none" stroke="${CINZA}" stroke-width="7" stroke-linecap="round"/>`;
export const lagrima = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0C-6 30 -14 60 -12 84C-9 100 13 100 13 82C12 60 8 30 6 0Z" fill="#f8f4ec" stroke="${CINZA}" stroke-width="4"/>`;
