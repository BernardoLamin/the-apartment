/** Fundos e objetos das ilustrações: cor chapada cinza-esverdeada, luz macia e poucos riscos. */
import { tracos } from './pincel.mjs';
import { CREME, L, T } from './rosto.mjs';

let n = 0;
export const quadro = (W, H, { claro = '#6b665a', escuro = '#26241f', x = 0.5, y = 0.35, r = 0.8 }, dentro = '') => {
  const id = `lz${n++}`;
  return `<defs><radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${escuro}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${dentro}`;
};

/** Parede de tábuas ou papel listrado, bem apagada. */
export const listras = (W, H, passo, cor, larg = 5) => tracos(Array.from({ length: Math.ceil(W / passo) + 1 }, (_, i) => [[i * passo + (i % 3) * 5, -20], [i * passo - 4 + (i % 2) * 7, H + 20]]), cor, larg, { ini: 0.8, fim: 0.8 });

/** Azulejos: linhas finas nos dois sentidos. */
export const azulejos = (W, H, p, cor) => tracos([...Array.from({ length: Math.ceil(W / p) }, (_, i) => [[i * p + 30, -10], [i * p + 30, H + 10]]), ...Array.from({ length: Math.ceil(H / p) }, (_, i) => [[-10, i * p + 24], [W + 10, i * p + 24]])], cor, 4, { ini: 0.9, fim: 0.9 });

/** Uma tábua pregada atravessando a cena. */
export const tabua = (x, y, w, h, giro, cor = '#5b4634') => `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${cor}" ${L}/>
  ${tracos([[[-w * 0.46, -h * 0.18], [-w * 0.1, -h * 0.1], [w * 0.4, -h * 0.2]], [[-w * 0.4, h * 0.2], [0, h * 0.12], [w * 0.46, h * 0.22]]], '#2c2118', 5)}
  ${[-0.44, 0.44].map((k) => `<circle cx="${w * k}" cy="0" r="8" fill="#bdb4a4" stroke="${T}" stroke-width="5"/>`).join('')}</g>`;

export const barra = (x, y0, y1, w = 30) => `<path d="M${x - w / 2} ${y0}H${x + w / 2}V${y1}H${x - w / 2}Z" fill="#3a3b3a" ${L}/>${tracos([[[x - w * 0.18, y0 + 20], [x - w * 0.2, y1 - 20]]], '#8f8f86', 5, { ini: 0.6, fim: 0.6 })}`;

export const mala = (x, y, s, cor) => `<g transform="translate(${x} ${y}) scale(${s})" ${L}><path d="M-30 -92V-124H30V-92" fill="none"/><rect x="-92" y="-92" width="184" height="124" rx="14" fill="${cor}"/><path d="M-50 -92V32M50 -92V32" fill="none" stroke-width="8"/><rect x="-14" y="-60" width="28" height="22" rx="4" fill="#bca46a" stroke-width="7"/></g>`;

export const panela = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" ${L}><path d="M-150 -10C-190 -14 -196 20 -150 24M150 -10C190 -14 196 20 150 24" fill="none" stroke-width="16"/><path d="M-140 -30H140L126 92C122 112 -122 112 -126 92Z" fill="#6f7472"/><ellipse cx="0" cy="-30" rx="140" ry="30" fill="#f3ead7"/><path d="M-90 -34C-60 -48 -30 -30 0 -40C30 -50 60 -30 92 -36" fill="none" stroke="#b79a6b" stroke-width="7"/></g>
  ${tracos([[[x - 50 * s, y - 80 * s], [x - 74 * s, y - 130 * s], [x - 40 * s, y - 176 * s], [x - 62 * s, y - 226 * s]], [[x + 40 * s, y - 80 * s], [x + 16 * s, y - 126 * s], [x + 50 * s, y - 170 * s], [x + 26 * s, y - 220 * s]]], CREME, 9, { ini: 0.2, fim: 0 })}`;

export const planta = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" ${L}>${[[-60, -150, -28], [-20, -190, -8], [30, -180, 12], [70, -140, 32]].map(([a, b, g]) => `<path transform="rotate(${g})" d="M0 0C${a * 0.3 - 26} -60 ${a * 0.3 - 24} -120 ${a * 0.1} ${b}C${a * 0.3 + 34} -120 ${a * 0.3 + 26} -60 0 0Z" fill="#6f9a5c"/>`).join('')}<path d="M-62 -6H62L46 96H-46Z" fill="#b5653c"/></g>`;

/** Telefone de fio na orelha: vai por cima do cabelo. */
export const fone = (x, y, s, giro) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})" ${L}><path d="M-34 -150C-64 -150 -70 -96 -44 -86C-10 -80 -10 80 -44 86C-70 96 -64 150 -34 150C30 146 58 80 58 0C58 -80 30 -146 -34 -150Z" fill="#a3262b"/>${tracos([[[20, -96], [38, -40], [36, 30]]], CREME, 7)}</g>`;
