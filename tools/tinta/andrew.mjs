import { cabeca, corpo, fio, inclina } from './busto.mjs';
import { mecha, tracos } from './pincel.mjs';
import { CINZA, CREME, L, T } from './rosto.mjs';

const PELE = '#efdcc1', CAB = '#1a0f0c', MOL = '#6d6760', MOLE = '#443f3b', CAMISA = '#141116', VERDE = '#6cc983';

export const EXPR = {
  normal: { olho: { abre: 0.7, cai: 4, iy: 0 }, sob: { bravo: -0.5, alto: -8 }, boca: ['reta', 0] },
  assustado: { olho: { abre: 1.2, iris: 0.74, cai: 2, iy: 2, pesado: 0.1 }, sob: { bravo: -1.1, alto: 10 }, boca: ['aberta', 0], suor: 1 },
  sorrindo: { olho: { abre: 0.66, cai: 5, iy: 0 }, sob: { bravo: -0.7, alto: 0 }, boca: ['canto', 2], rubor: 1 },
  bravo: { olho: { abre: 0.72, cai: -8, iris: 0.92 }, sob: { bravo: 1.5, alto: -18 }, boca: ['brava', 0] },
  triste: { olho: { abre: 0.7, cai: 11, iy: 8 }, sob: { bravo: -1.7, alto: -4 }, boca: ['triste', 0] },
  vergonha: { olho: { abre: 0.62, cai: 7, ix: 16, iy: 6 }, sob: { bravo: -1.3, alto: -2 }, boca: ['onda', 0], rubor: 1, suor: 1 },
  fechado: { olho: { abre: 0, cai: 3 }, sob: { bravo: -0.4, alto: -10 }, boca: ['reta', 0] },
  desvia: { olho: { abre: 0.6, cai: 4, ix: -24, iy: 2 }, longe: { ix: 22 }, sob: { bravo: -0.5, alto: -8 }, boca: ['reta', -4] },
  chorando: { olho: { abre: 0.6, cai: 13, iy: 6 }, sob: { bravo: -2, alto: 0 }, boca: ['triste', 0], lagrima: 1, rubor: 1 },
  vazio: { olho: { abre: 0.8, cai: 3, vazio: true, iris: 0.92 }, sob: { bravo: 0, alto: -8 }, boca: ['reta', 0] },
};
/** Só nas ilustrações. */
export const EXTRA = {
  sufocado: { olho: { abre: 0.72, cai: 6, ix: 14, iy: 4 }, sob: { bravo: -1.4, alto: 0 }, boca: ['onda', 0], suor: 1 },
  dele: { olho: { abre: 0.95, vazio: true, iris: 0.84, pesado: 0.5 }, sob: { bravo: 0, alto: 2 }, boca: ['larga', 0] },
};

/** Camadas do Andrew, do fundo para a frente. crianca: o Andy de nove anos. */
export function andrew(ex = 'normal', { crianca = false, iris = VERDE } = {}) {
  const e = { ...EXPR, ...EXTRA }[ex];
  const franja = `<g ${fio(CAB)}><path d="M196 420C140 210 256 84 426 84C600 84 706 206 672 392C676 452 660 500 622 556C632 488 626 430 606 382C598 408 588 426 570 440C570 402 556 360 528 322C522 398 492 456 432 514C446 446 442 388 418 338C402 376 376 402 338 420C344 396 342 372 330 350C320 396 306 424 284 446C280 428 274 414 264 406C264 448 258 486 246 520C234 480 224 448 218 430C210 430 202 426 196 420Z"/>
    <path d="${mecha([410, 96], [520, 100], [588, 40], 40, -30)}${mecha([560, 122], [652, 214], [736, 154], 46, -52)}${mecha([250, 156], [190, 300], [106, 232], -48, 42)}${mecha([192, 300], [206, 420], [96, 416], 50, -54)}${mecha([636, 250], [664, 404], [766, 366], 50, -64)}"/></g>`;
  const roupa = crianca
    ? `<path d="M262 740C240 756 216 772 204 786C80 850 10 1000 6 1900H874C870 1000 800 850 676 786C664 772 640 756 618 740C580 800 520 830 440 830C360 830 300 800 262 740Z" fill="#4b5a4c"/></g>
      ${tracos([870, 960, 1050, 1140, 1230, 1320, 1410].map((y) => [[Math.max(44, 110 - (y - 870) * 0.2), y + 30], [300, y + 52], [600, y + 52], [Math.min(836, 776 + (y - 870) * 0.2), y + 30]]), '#d9cbb0', 34, { ini: 0.9, fim: 0.9 })}`
    : `<path d="M284 780C360 842 510 844 594 778L660 1240H220Z" fill="${CAMISA}"/>
      <path d="M-20 1240C-30 1000 56 846 204 772C240 728 268 708 304 710C310 850 360 1040 398 1240Z" fill="${MOL}"/>
      <path d="M896 1240C904 1000 822 846 674 772C642 728 614 708 582 710C576 850 530 1040 500 1240Z" fill="${MOL}"/></g>
      ${tracos([[[208, 782], [252, 852], [262, 980]], [[670, 782], [632, 852], [626, 980]], [[90, 980], [132, 1040], [138, 1160]], [[796, 980], [756, 1040], [750, 1160]]], T, 15)}
      <path d="M334 792C326 850 338 900 328 966M550 792C560 850 548 900 560 960" fill="none" stroke="${CREME}" stroke-width="13" stroke-linecap="round"/>`;
  return [
    { svg: inclina(-4, `<g ${fio(CAB)}><path d="M430 102C300 76 170 160 166 310C160 420 184 520 236 604C300 660 530 660 588 604C672 500 712 370 654 220C594 118 500 98 430 102Z"/>
      <path d="${mecha([176, 440], [258, 600], [92, 620], 66, -80)}${crianca ? '' : mecha([226, 540], [350, 650], [170, 716], 54, -58)}${mecha([662, 400], [570, 580], [756, 594], -66, 78)}${crianca ? '' : mecha([622, 520], [510, 640], [690, 696], -50, 60)}"/></g>
      ${tracos([[[188, 490], [156, 558], [122, 602]], [[672, 470], [698, 536], [732, 578]], ...(crianca ? [] : [[[240, 596], [222, 656], [188, 698]], [[606, 604], [632, 650], [668, 680]]])], CREME, 6)}`) },
    { svg: corpo(crianca ? 0.62 : 0.92, `<g ${L}>${crianca ? '' : `<path d="M196 780C140 700 206 636 330 630C420 656 520 656 592 630C684 644 742 712 688 784Z" fill="${MOLE}"/>`}
      <path d="M350 560C358 660 344 712 292 752L430 910L598 752C544 712 512 680 508 600Z" fill="${PELE}"/>
      <path d="M352 604C400 662 470 676 509 628L509 676C498 744 398 760 350 670Z" fill="${CINZA}" stroke="none" opacity=".7"/>
      ${crianca ? '' : tracos([[[348, 722], [380, 750], [424, 762]], [[546, 724], [508, 752], [470, 762]]], T, 8)}${roupa}`) },
    { svg: inclina(-4, franja), soHalo: true },
    { svg: inclina(-4, cabeca(e, crianca
      ? { pele: PELE, cor: iris, face: 'crianca', y: 478, s: 1.3, olheira: 0, orelha: true, sob: 18, nz: [496, 562, 0.56], bc: [482, 616, 0.72], grosso: 0.85, sombra: 0.35 }
      : { pele: PELE, cor: iris, orelha: true, depois: '<circle cx="230" cy="566" r="11" fill="none" stroke="#d8cfc0" stroke-width="6"/>' })), halo: 0 },
    { svg: inclina(-4, `${franja}${tracos([[[306, 160], [240, 250], [232, 370]], [[384, 124], [306, 224], [306, 340]], [[480, 134], [524, 210], [514, 306]], [[546, 142], [612, 236], [626, 356]], [[536, 86], [564, 70], [582, 50]], [[176, 398], [146, 412], [112, 414]], [[690, 366], [726, 378], [752, 370]], [[690, 200], [712, 186], [726, 166]]], CREME, 6.5, { pico: 0.3 })}`), halo: 0 },
  ];
}
