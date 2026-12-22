/** Mãos e mangas em tinta. */
import { tracos } from './pincel.mjs';
import { CINZA, CREME, T } from './rosto.mjs';

/** Um dedo: cápsula arredondada com unha, da base (0,0) para cima. */
const dedo = (x, y, w, h, giro, pele, unha) => `<g transform="translate(${x} ${y}) rotate(${giro})">
  <path d="M${-w / 2} 8V${-h + w / 2}C${-w / 2} ${-h - w * 0.12} ${w / 2} ${-h - w * 0.12} ${w / 2} ${-h + w / 2}V8Z" fill="${pele}" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>
  ${unha ? `<path d="M${-w * 0.24} ${-h + w * 0.62}V${-h + w * 0.34}C${-w * 0.24} ${-h + w * 0.04} ${w * 0.24} ${-h + w * 0.04} ${w * 0.24} ${-h + w * 0.34}V${-h + w * 0.62}Z" fill="${unha}" stroke="${T}" stroke-width="5"/>` : ''}
  <path d="M${-w * 0.2} ${-h * 0.42}Q0 ${-h * 0.38} ${w * 0.2} ${-h * 0.42}" fill="none" stroke="${CINZA}" stroke-width="5" stroke-linecap="round"/></g>`;

/**
 * Mão que segura algo: dedos para cima a partir de (0,0), punho embaixo.
 * unha null = vista da palma ou pequena demais para unha.
 */
export function mao({ x, y, s = 1, giro = 0, espelha = false, pele = '#f1e0c6', unha = '#fbf3e6', manga = '#121015', punho = 1, abre = 1, polegar = true }) {
  const d = [[-54, 0, 40, 104, -13], [-17, -8, 43, 128, -4], [22, -7, 42, 122, 4], [58, 5, 37, 98, 13]];
  return `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${espelha ? -s : s} ${s})">
    ${manga ? `<path d="M-66 96C-74 160 -86 240 -96 400H110C98 240 86 160 72 96Z" fill="${manga}" stroke="${T}" stroke-width="10"/>` : ''}
    <path d="M-76 -6C-84 40 -76 84 -62 112H68C82 84 86 44 78 0Z" fill="${pele}" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>
    ${polegar ? `<path d="M-72 62C-104 44 -122 14 -124 -18C-122 -40 -98 -42 -90 -24C-84 -4 -74 10 -56 22Z" fill="${pele}" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>` : ''}
    ${d.map(([a, b, w, h, g]) => dedo(a, b, w, h, g * abre, pele, unha)).join('')}
    <path d="M-66 -2H70V24H-66Z" fill="${pele}"/>${tracos([[[-36, 4], [-34, 18]], [[3, 0], [4, 16]], [[42, 4], [41, 18]]], T, 8, { ini: 0.6 })}
    ${punho ? `<path d="M-78 92C-30 108 34 108 82 92L88 150C36 166 -34 166 -86 150Z" fill="${manga}" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>${tracos([-58, -30, -2, 26, 54].map((i) => [[i, 112], [i - 2, 146]]), CREME, 6, { ini: 0.5, fim: 0.5 })}` : ''}</g>`;
}
