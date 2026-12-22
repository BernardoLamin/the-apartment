import { cabeca, corpo, fio, inclina } from './busto.mjs';
import { mecha, tracos } from './pincel.mjs';
import { CINZA, CREME, L, T } from './rosto.mjs';

const PELE = '#f4e2c9', CAB = '#0b090d', VESTIDO = '#1b171f', VERM = '#c03a44', VERME = '#84242e', ROSA = '#ec6f90';

export const EXPR = {
  normal: { olho: { abre: 0.8, cai: -3, iy: 1 }, sob: { bravo: -0.3, alto: 0 }, boca: ['canto', -2] },
  assustado: { olho: { abre: 1.2, iris: 0.72, pesado: 0.1 }, sob: { bravo: -1.1, alto: 12 }, boca: ['aberta', 0], suor: 1 },
  sorrindo: { olho: { abre: 0.66, cai: -5, iy: 0 }, sob: { bravo: -0.2, alto: 4 }, boca: ['dentes', -4], rubor: 1 },
  bravo: { olho: { abre: 0.72, cai: -12, iris: 0.9 }, sob: { bravo: 1.6, alto: -14 }, boca: ['brava', 0] },
  triste: { olho: { abre: 0.82, cai: 8, iy: 7 }, sob: { bravo: -1.9, alto: 2 }, boca: ['triste', 0] },
  vergonha: { olho: { abre: 0.66, cai: 5, ix: -20, iy: 7 }, longe: { ix: 18 }, sob: { bravo: -1.3, alto: 2 }, boca: ['onda', 0], rubor: 1 },
  fechado: { olho: { feliz: true }, sob: { bravo: -0.3, alto: 8 }, boca: ['canto', -2], rubor: 1 },
  desvia: { olho: { abre: 0.6, cai: 0, ix: -24, iy: 0 }, longe: { ix: 22 }, sob: { bravo: -0.2, alto: 0 }, boca: ['reta', -3] },
  chorando: { olho: { abre: 0.72, cai: 12, iy: 6 }, sob: { bravo: -2.1, alto: 6 }, boca: ['triste', 0], lagrima: 1, rubor: 1 },
  vazio: { olho: { abre: 1.05, vazio: true, iris: 0.84, pesado: 0.5 }, sob: { bravo: 0, alto: 6 }, boca: ['larga', 0] },
};
/** Só nas ilustrações. */
export const EXTRA = {
  dormindo: { olho: { abre: 0 }, sob: { bravo: -0.4, alto: 0 }, boca: ['reta', 0] },
  fixa: { olho: { abre: 0.95, vazio: true, iris: 0.9, pesado: 0.5 }, sob: { bravo: 0, alto: 4 }, boca: ['canto', -2] },
  aliviada: { olho: { abre: 0.7, cai: 6, iy: 2 }, sob: { bravo: -1.6, alto: 4 }, boca: ['canto', -2], lagrima: 1, rubor: 1 },
  rindo: { olho: { feliz: true }, sob: { bravo: -0.4, alto: 10 }, boca: ['dentes', -4], rubor: 1 },
};

/** Laço fofo, desenhado em volta de (0,0). */
export const laco = (x, y, s = 1, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})" ${L}>
  <path d="M-10 14C-26 62 -62 104 -108 122L-98 88L-130 82C-88 58 -46 30 -18 -4Z" fill="${VERME}"/><path d="M10 14C20 64 44 108 86 138L88 102L120 104C94 70 54 34 18 -4Z" fill="${VERME}"/>
  <path d="M-6 0C-44 -84 -128 -104 -152 -66C-168 -34 -164 26 -138 46C-100 64 -40 36 -6 0Z" fill="${VERM}"/><path d="M6 0C44 -84 128 -104 152 -66C168 -34 164 26 138 46C100 64 40 36 6 0Z" fill="${VERM}"/>
  <path d="M-34 -10C-64 -34 -92 -44 -114 -40M-38 8C-68 20 -90 24 -110 22M34 -10C64 -34 92 -44 114 -40M38 8C68 20 90 24 110 22" fill="none" stroke-width="8"/>
  <rect x="-28" y="-30" width="56" height="58" rx="24" fill="${VERM}"/></g>`;

/** Camadas da Ashley, do fundo para a frente. crianca: a Ley de sete anos. semLaco: na visão do Andrew. */
export function ashley(ex = 'normal', { mechaDireita = true, crianca = false, semLaco = false, iris = ROSA } = {}) {
  const e = { ...EXPR, ...EXTRA }[ex];
  const lados = crianca
    ? `<path d="M206 400C186 500 184 590 176 670C170 720 156 756 128 786C196 790 250 760 268 700C278 640 262 560 250 470Z"/><path d="M668 400C690 500 692 590 700 666C706 716 722 750 750 778C682 786 628 758 610 700C598 640 612 560 616 480Z"/>`
    : `<path d="M206 400C184 520 196 640 176 752C160 836 138 900 100 944C142 946 172 930 196 904C196 950 190 990 176 1030C224 1010 256 962 272 906C300 810 288 714 274 620C262 560 252 520 250 470Z"/>${mechaDireita ? '<path d="M668 400C692 520 676 640 698 752C714 830 738 884 778 924C738 930 706 918 682 896C684 944 696 986 716 1024C666 1006 630 962 610 906C582 808 592 714 606 630C618 570 620 530 616 480Z"/>' : ''}`;
  const franja = `<g ${fio(CAB)}><path d="M206 470C130 210 250 72 436 72C626 72 736 206 676 470C680 530 664 580 632 616C642 540 632 460 608 398C600 424 592 440 578 452C576 382 548 306 500 240C504 336 488 412 440 476C450 410 440 354 416 308C394 352 362 384 316 404C324 382 324 362 316 340C304 432 288 530 246 596C230 552 212 510 206 470Z"/>${lados}</g>`;
  const atras = crianca
    ? `<path d="M434 80C260 66 144 180 156 340C156 470 140 590 112 700C140 760 240 800 440 800C640 800 740 760 766 700C730 590 716 470 714 340C722 180 606 66 434 80Z"/>`
    : `<path d="M434 80C260 66 144 180 156 340C156 490 126 620 92 740C64 850 70 960 40 1130H840C812 960 812 850 784 740C752 620 716 490 714 340C722 180 606 66 434 80Z"/>
      <path d="${mecha([112, 660], [86, 790], [22, 806], 26, -34)}${mecha([76, 830], [66, 950], [-8, 984], 28, -36)}${mecha([762, 660], [790, 790], [852, 800], -26, 34)}${mecha([800, 830], [812, 950], [884, 976], -28, 36)}"/>`;
  const roupa = crianca
    ? `<path d="M20 1900C10 1010 84 862 200 806C240 780 268 766 300 756C330 834 384 860 440 860C500 860 552 832 584 756C618 766 646 780 684 806C804 862 866 1010 858 1900Z" fill="${VESTIDO}"/>
      <path d="M300 748C240 764 196 800 184 846C190 900 250 936 330 934C384 930 424 908 440 874C458 908 498 930 552 934C632 936 690 900 696 846C684 800 644 764 584 748C552 812 500 838 440 838C384 838 330 812 300 748Z" fill="#fbf5ea"/></g>`
    : `<path d="M20 1240C10 1010 84 862 200 806C240 780 268 766 300 756C330 834 384 860 440 860C500 860 552 832 584 756C618 766 646 780 684 806C804 862 866 1010 858 1240Z" fill="${VESTIDO}"/>
      <path d="M300 752C268 760 244 772 228 786C262 896 350 950 440 950C528 950 618 896 654 786C638 772 616 760 584 752C552 822 500 850 440 850C384 850 330 822 300 752Z" fill="#2c2530"/></g>
      ${tracos([[266, 780, 286, 850], [312, 836, 322, 900], [364, 872, 368, 934], [418, 884, 418, 946], [472, 884, 474, 946], [526, 868, 520, 932], [576, 834, 564, 898], [620, 784, 600, 850]].map(([a, b, c, d]) => [[a, b], [c, d]]), CREME, 6, { ini: 0.4, fim: 0.4 })}
      <path d="M356 742C392 800 420 814 440 816C464 812 494 796 520 744" fill="none" stroke="#d8cfc0" stroke-width="4"/><g fill="none" stroke="#e8dfce" stroke-width="7"><circle cx="440" cy="830" r="12" fill="#2c2530"/><path d="M440 843V880M440 862H454M440 876H454"/></g>
      ${tracos([[[226, 940], [276, 1010], [300, 1130]], [[656, 940], [606, 1010], [580, 1130]], [[104, 960], [146, 1010], [160, 1130]], [[776, 960], [738, 1010], [724, 1130]]], CREME, 6.5)}`;
  return [
    { svg: inclina(6, `<g ${fio(CAB)}>${atras}</g>${crianca ? '' : tracos([[[166, 460], [150, 590], [118, 710]], [[108, 780], [92, 870], [80, 980]], [[716, 460], [736, 590], [766, 700]], [[790, 780], [800, 870], [806, 980]]], CREME, 6)}`) },
    { svg: corpo(crianca ? 0.58 : 0.8, `<g ${L}><path d="M352 560C360 676 344 716 262 742L262 880H630L630 742C544 716 512 684 508 590Z" fill="${PELE}"/>
      <path d="M354 600C400 656 470 672 508 622L508 676C496 740 400 750 352 664Z" fill="${CINZA}" stroke="none" opacity=".6"/>
      ${crianca ? '' : tracos([[[344, 716], [378, 746], [424, 756]], [[540, 718], [506, 748], [470, 756]]], T, 7)}${roupa}`) },
    { svg: inclina(6, franja), soHalo: true },
    { svg: inclina(6, cabeca(e, crianca
      ? { pele: PELE, cor: iris, face: 'crianca', y: 482, s: 1.34, olheira: 0, cilios: 1, grosso: 0.8, sob: 13, sombra: 0.35, nz: [496, 566, 0.5], bc: [482, 616, 0.68], corRubor: '#d9707c' }
      : { pele: PELE, cor: iris, face: 'suave', y: 458, s: 1.17, olheira: 0.45, cilios: 2, grosso: 0.85, sob: 15, sombra: 0.42, nz: [496, 546, 0.66], bc: [482, 616, 0.84], corRubor: '#d9707c', depois: `<circle cx="404" cy="566" r="5" fill="${T}"/>` })), halo: 0 },
    { svg: inclina(6, franja), halo: 0 },
    { svg: inclina(6, tracos([[[430, 98], [296, 204], [252, 410]], [[474, 108], [390, 210], [356, 330]], [[540, 114], [626, 224], [640, 410]], ...(crianca ? [] : [[[222, 540], [232, 700], [186, 860]], [[262, 660], [266, 780], [240, 900]], ...(mechaDireita ? [[[660, 540], [656, 700], [700, 840]], [[620, 670], [614, 790], [640, 900]]] : [])])], CREME, 6.5, { pico: 0.3 })), halo: 0 },
    ...(semLaco ? [] : [{ svg: inclina(6, laco(238, 176, crianca ? 1.16 : 1.02, -28)) }]),
  ];
}
