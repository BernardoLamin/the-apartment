/** Ilustrações de tela cheia (1200x720), montadas com as peças dos personagens. */
import { andrew } from './andrew.mjs';
import { ashley, laco } from './ashley.mjs';
import { heitor, mae, nunes, pai } from './elenco.mjs';
import { azulejos, barra, fone, listras, mala, panela, planta, quadro, tabua } from './fundos.mjs';
import { mao } from './maos.mjs';
import { mecha, tracos } from './pincel.mjs';
import { CREME, L, T } from './rosto.mjs';

export const W = 1200, H = 720;
// a caixa de fala cobre o terço de baixo: 'olha' desce a câmera para os rostos ficarem na parte livre
const HF = H + 200;
const PRETO = '#121015', MOL = '#6d6760';

/** Põe um personagem na cena: (x, y) é onde fica o queixo. */
const poe = (camadas, x, y, s, giro = 0, espelha = false) => camadas.map((c) => ({ ...c, svg: `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${espelha ? -s : s} ${s}) translate(-440 -660)">${c.svg}</g>` }));

/** Quadro de mangá: recorta as camadas num polígono; a borda creme sai sozinha do contorno. */
let n = 0;
const recorta = (pontos, fundo, camadas) => {
  const id = `q${n++}`;
  const poli = `<polygon points="${pontos}"/>`;
  const dentro = (s) => `<defs><clipPath id="${id}">${poli}</clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
  return [{ svg: dentro(fundo), halo: 11 }, ...camadas.map((c) => ({ ...c, recorte: 1, svg: dentro(c.svg) }))];
};
const sombra = (cor, op) => ({ svg: `<rect width="${W}" height="${HF}" fill="${cor}" opacity="${op}"/>`, halo: 0 });
const escurece = (x, y, r, op = 0.8, cor = '#050407') => ({ halo: 0, svg: `<defs><radialGradient id="v${n}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset=".45" stop-color="${cor}" stop-opacity="0"/><stop offset="1" stop-color="${cor}" stop-opacity="${op}"/></radialGradient></defs><rect width="${W}" height="${HF}" fill="url(#v${n++})"/>` });
const olhosVermelhos = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[-1, 1].map((k) => `<path transform="translate(${k * 92} 0) scale(${k} 1)" d="M-62 20C-36 -30 26 -40 66 -14C40 34 -26 40 -62 20Z" fill="#ff5a4a"/><path transform="translate(${k * 92} 0) scale(${k} 1)" d="M-46 16C-26 -16 20 -24 48 -8C28 24 -18 30 -46 16Z" fill="#ffd9c4"/><ellipse cx="${k * 94}" cy="2" rx="7" ry="22" fill="#1a0306"/>`).join('')}</g>`;

export const CENAS = {
  // ------------------------------------------------------------ capítulo 1
  ashley_perto: () => ({
    olha: 110,
    fundo: quadro(W, HF, { claro: '#5c5a52', escuro: '#15131a', x: 0.5, y: 0.1, r: 0.9 }, listras(W, HF, 170, '#0f0e12', 8)),
    camadas: [...poe(ashley('normal'), 600, 600, 1.06, -4), escurece(600, 390, 760, 0.75)],
  }),
  irmaos: () => ({
    olha: 70,
    fundo: quadro(W, HF, { x: 0.5, y: 0.25 }, listras(W, HF, 118, '#1f1d19', 7)),
    camadas: [
      ...poe(ashley('fechado', { mechaDireita: false }).slice(0, 1), 400, 530, 0.88, 13),
      ...poe(andrew('sufocado'), 730, 556, 0.94, 5, true),
      // o braço dela por cima do peito dele
      { svg: `<g ${L}><path d="M150 760C190 640 300 596 430 598C570 602 740 634 880 656L890 760C740 750 560 726 470 720C390 722 330 750 310 800Z" fill="${PRETO}"/></g>${tracos([[[250, 700], [330, 652], [430, 644]], [[570, 650], [690, 664], [790, 680]]], CREME, 6)}` },
      { svg: mao({ x: 932, y: 676, s: 0.74, giro: 58, manga: PRETO }) },
      ...poe(ashley('fechado', { mechaDireita: false }).slice(2), 400, 530, 0.88, 13),
    ],
  }),
  andrew_culpa: () => ({
    olha: 110,
    fundo: quadro(W, HF, { claro: '#565248', escuro: '#17151a', x: 0.35, y: 0.3 }, azulejos(W, HF, 120, '#201e22')),
    camadas: [
      ...poe(ashley('fixa'), 850, 440, 0.78, 6, true), sombra('#0c0a10', 0.42),
      ...poe(andrew('vazio'), 500, 480, 0.88, -3),
      { svg: mao({ x: 330, y: 640, s: 0.92, giro: -10, unha: null, manga: MOL }) }, { svg: mao({ x: 690, y: 646, s: 0.92, giro: 12, unha: null, manga: MOL, espelha: true }) },
      { svg: tracos([[[222, 470], [208, 500], [220, 528]], [[804, 474], [820, 502], [808, 532]], [[196, 480], [180, 506], [190, 532]], [[832, 484], [848, 508], [838, 536]]], CREME, 7), halo: 0 },
    ],
  }),
  ashley_sorrindo: () => ({
    olha: 190,
    fundo: quadro(W, HF, { claro: '#4d2024', escuro: '#0b070a', x: 0.5, y: 0.45, r: 0.75 }),
    camadas: [...poe(ashley('vazio'), 610, 690, 1.42, 3), escurece(600, 500, 700, 0.88)],
  }),

  // ------------------------------------------------------------ lembranças
  pais_saindo: () => ({
    olha: 50,
    fundo: quadro(W, HF, { claro: '#1d1a20', escuro: '#0c0a0f' }, `<path d="M330 -10H870V640H330Z" fill="#e2c88f"/><path d="M330 640H870L1090 940H110Z" fill="#8d7a55"/>${listras(330, H, 90, '#29252c', 6)}`),
    camadas: [
      { svg: `<g ${L}><path d="M318 -20V650M882 -20V650" fill="none" stroke="#3a2b22" stroke-width="30"/></g>` },
      ...poe(pai(), 700, 380, 0.62), ...poe(mae(), 500, 410, 0.6), { svg: mala(372, 520, 0.9, '#6b3a33') }, { svg: mala(842, 516, 1.02, '#3f4c45') },
    ],
  }),
  crianca_arroz: () => ({
    olha: 70,
    fundo: quadro(W, HF, { claro: '#a39470', escuro: '#4b4536', x: 0.45, y: 0.3 }, azulejos(W, HF, 104, '#6b6350')),
    camadas: [
      ...poe(andrew('sorrindo', { crianca: true }), 390, 440, 0.7, -2), ...poe(ashley('rindo', { crianca: true }), 806, 450, 0.68, 2, true),
      { svg: `<g ${L}><rect x="-20" y="566" width="1240" height="400" fill="#8a6a48"/></g>` }, { svg: panela(600, 540, 0.8) },
    ],
  }),
  crianca_medo: () => ({
    olha: 70,
    fundo: quadro(W, HF, { claro: '#4d4a52', escuro: '#121017', x: 0.5, y: 0.5, r: 0.6 }, listras(W, HF, 150, '#19171e', 7)),
    camadas: [
      ...poe(ashley('chorando', { crianca: true }), 420, 450, 0.76, 2), ...poe(andrew('triste', { crianca: true }), 770, 434, 0.82, 3, true),
      { svg: mao({ x: 600, y: 580, s: 0.56, giro: -34, unha: null, pele: '#efdcc1', manga: '#4b5a4c' }) }, { svg: mao({ x: 572, y: 604, s: 0.5, giro: 40, unha: null, espelha: true, manga: PRETO }) }, escurece(600, 420, 720, 0.75),
    ],
  }),
  foto_familia: () => ({
    W: 720, H: 720,
    fundo: quadro(720, 720, { claro: '#e8d3a0', escuro: '#b7975f', x: 0.5, y: 0.2 }, `<rect y="250" width="720" height="150" fill="#7fa3a0"/><rect y="390" width="720" height="340" fill="#d9bd87"/>${tracos([[[40, 300], [200, 292], [330, 302]], [[380, 340], [520, 332], [690, 344]]], '#f3ead7', 7)}<circle cx="600" cy="110" r="58" fill="#f3e2b0"/>`),
    camadas: [...poe(pai(), 210, 290, 0.44), ...poe(mae(), 500, 300, 0.42), ...poe(andrew('sorrindo', { crianca: true }), 245, 560, 0.52, -3), ...poe(ashley('rindo', { crianca: true }), 480, 570, 0.5, 3, true)],
  }),

  // ------------------------------------------------------------ capítulo 2
  irene: () => ({
    fundo: quadro(W, HF, { claro: '#8a7f62', escuro: '#1c1a1b', x: 0.62, y: 0.25, r: 0.7 }, `${listras(W, HF, 132, '#2b2824', 7)}<path d="M880 -10H1060V560H880Z" fill="#17151a"/>${tracos([[[880, -10], [880, 560]], [[1060, -10], [1060, 560]], [[-10, 562], [1210, 560]]], '#0e0d10', 12, { ini: 0.9, fim: 0.9 })}`),
    camadas: [
      { svg: `<g ${L}><circle cx="560" cy="142" r="54" fill="#cfc7ba"/><path d="M450 300C440 200 490 150 560 150C630 150 680 200 670 300C664 370 620 410 560 410C500 410 456 370 450 300Z" fill="#cfc7ba"/></g>${tracos([[[462, 330], [470, 230], [528, 172]], [[500, 384], [508, 270], [546, 184]], [[560, 396], [560, 290], [560, 190]], [[620, 384], [612, 270], [576, 184]], [[658, 330], [650, 230], [594, 172]], [[528, 128], [552, 108], [584, 112], [594, 140]]], '#7d766b', 7)}` },
      { svg: `<g ${L}><path d="M300 760C300 560 372 430 470 396H650C752 430 822 560 822 760Z" fill="#6b3a44"/><path d="M430 420C470 470 650 470 690 420L672 388H448Z" fill="#53303a"/></g>` },
      { svg: `<g ${L}><path d="M318 770C330 640 346 540 360 470H410C394 560 384 660 380 770ZM802 770C790 640 774 540 760 470H710C726 560 736 660 740 770Z" fill="#5a3f2a"/><path d="M340 440C440 396 680 396 780 440L770 520C680 484 440 484 350 520Z" fill="#6b4a30"/><path d="M344 640H776V694H344Z" fill="#6b4a30"/></g>${[450, 560, 670].map((x) => `<path d="M${x - 13} 494L${x - 10} 648H${x + 14}L${x + 13} 494Z" fill="#5a3f2a" ${L}/>`).join('')}` },
      escurece(580, 300, 800, 0.82),
    ],
  }),
  nunes_porta: () => ({
    olha: 60,
    fundo: quadro(W, HF, { claro: '#5a7385', escuro: '#0d1118', x: 0.5, y: 0.35, r: 0.7 }, tracos(Array.from({ length: 34 }, (_, i) => [[(i * 173) % 1240, ((i * 97) % 700) - 30], [(i * 173) % 1240 - 14, ((i * 97) % 700) + 30]]), '#a9bccb', 4)),
    camadas: [
      ...poe(nunes('normal'), 600, 434, 0.7),
      { halo: 0, svg: `<path d="M120 -10L420 -10L60 730H-60ZM760 -10H840L480 730H400Z" fill="#dfeaf0" opacity=".12"/>` },
      { svg: barra(180, -20, 940, 44) + barra(1020, -20, 940, 44) + `<rect x="150" y="462" width="900" height="40" fill="#3a3b3a" ${L}/>` },
      { svg: Array.from({ length: 13 }, (_, i) => `<ellipse cx="${216 + i * 64}" cy="${500 + Math.sin(i * 0.52) * 34}" rx="42" ry="${i % 2 ? 14 : 24}" fill="none" stroke="${T}" stroke-width="24"/><ellipse cx="${216 + i * 64}" cy="${500 + Math.sin(i * 0.52) * 34}" rx="42" ry="${i % 2 ? 14 : 24}" fill="none" stroke="#9a978c" stroke-width="12"/>`).join('') + `<g ${L}><path d="M566 512V476C566 438 634 438 634 476V512" fill="none" stroke="#9a978c" stroke-width="18"/><rect x="546" y="506" width="108" height="92" rx="12" fill="#b08d3d"/><circle cx="600" cy="544" r="12" fill="${T}"/><path d="M600 544V570" stroke-width="10"/></g>` },
    ],
  }),
  sonho_feliz: () => ({
    olha: 90,
    fundo: quadro(W, HF, { claro: '#fbe9b4', escuro: '#c79a58', x: 0.7, y: 0.3, r: 0.75 }, `<path d="M640 40H1110V470H640Z" fill="#fff4cf"/>${tracos([[[875, 40], [875, 470]], [[640, 250], [1110, 250]]], '#c79a58', 16, { ini: 0.9, fim: 0.9 })}`),
    camadas: [{ svg: planta(1030, 520, 1.15) }, { svg: planta(760, 540, 0.8) }, ...poe(ashley('rindo', { semLaco: true }), 440, 560, 1.02, -3), { halo: 0, svg: `<rect width="${W}" height="${HF}" fill="#ffdf8e" opacity=".2"/>` }],
  }),
  abraco_dele: () => ({
    olha: 80,
    fundo: quadro(W, HF, { claro: '#4f4c55', escuro: '#141219', x: 0.5, y: 0.3 }, listras(W, HF, 118, '#1a1820', 7)),
    camadas: [
      ...poe(andrew('chorando').slice(0, 2), 470, 540, 0.96, 9), ...poe(ashley('fixa', { mechaDireita: false }), 760, 520, 0.9, -5, true),
      { svg: `<g ${L}><path d="M250 780C300 650 420 610 540 620C650 628 760 652 850 676L846 780C740 760 620 742 540 744C450 748 420 770 400 800Z" fill="${MOL}"/></g>${tracos([[[340, 740], [430, 680], [540, 672]], [[620, 680], [710, 694], [780, 708]]], T, 12)}` },
      { svg: mao({ x: 900, y: 704, s: 0.8, giro: 62, manga: MOL, unha: null }) }, ...poe(andrew('chorando').slice(2), 470, 540, 0.96, 9),
    ],
  }),

  // ------------------------------------------------------------ capítulo 3
  heitor_fresta: () => ({
    olha: 110,
    fundo: quadro(W, HF, { claro: '#1b181c', escuro: '#070609' }),
    camadas: [...recorta('-20,210 1220,150 1220,520 -20,560', `<rect width="${W}" height="${H}" fill="#4a4138"/>`, poe(heitor('bravo'), 640, 700, 1.62, 2)),
      { svg: tabua(560, 110, 1400, 130, -3) + tabua(660, 588, 1400, 170, -2, '#4c3a2b') }, escurece(620, 340, 820, 0.7)],
  }),
  olhos_dois: () => ({
    fundo: `<rect width="${W}" height="${H}" fill="${T}"/>`,
    camadas: [
      ...recorta('16,16 1184,16 1184,222 16,246', quadro(W, HF, { claro: '#6d2a35', escuro: '#1d0d14', y: 0.2 }), poe(ashley('fixa'), 610, 446, 1.55, 0)),
      ...recorta('16,264 1184,240 1184,704 16,704', quadro(W, HF, { claro: '#3f5a49', escuro: '#101a15', y: 0.7 }), poe(andrew('triste'), 580, 686, 1.55, 0, true)),
    ],
  }),
  // o mesmo quadro em duas versões: a briga de verdade e a conversa de quem já desistiu
  ...Object.fromEntries([['confronto', 'bravo', 'chorando'], ['confronto_vazio', 'vazio', 'sorrindo']].map(([nome, dele, dela]) => [nome, () => ({
    fundo: `<rect width="${W}" height="${H}" fill="${T}"/>`,
    camadas: [
      ...recorta('24,24 690,24 486,696 24,696', quadro(W, HF, { claro: '#4d5f55', escuro: '#131a17', x: 0.25 }), poe(andrew(dele), 290, 470, 1, -2)),
      ...recorta('716,24 1176,24 1176,696 512,696', quadro(W, HF, { claro: '#702b36', escuro: '#1f0d14', x: 0.75 }), poe(ashley(dela), 890, 470, 0.97, 2, true)),
    ],
  })])),
  grade: () => ({
    olha: 70,
    fundo: quadro(W, HF, { claro: '#586058', escuro: '#101412', x: 0.7, y: 0.3 }, azulejos(W, HF, 90, '#1b211e')),
    camadas: [
      ...poe(andrew('chorando'), 380, 470, 0.92, 2), ...poe(ashley('chorando'), 850, 480, 0.88, -2, true),
      { svg: [40, 200, 384, 540, 690, 846, 1020, 1160].map((x) => barra(x, -20, 940, 28)).join('') + `<rect x="-20" y="588" width="1240" height="34" fill="#3a3b3a" ${L}/>` },
      { svg: mao({ x: 538, y: 584, s: 0.6, giro: 6, manga: MOL }) }, { svg: mao({ x: 692, y: 588, s: 0.54, giro: -6, manga: PRETO, espelha: true }) },
    ],
  }),
  favor: () => ({
    fundo: quadro(W, HF, { claro: '#5a1017', escuro: '#080307', x: 0.5, y: 0.25, r: 0.7 }),
    camadas: [
      { halo: 0, svg: `<path d="M600 -60C360 -60 250 120 270 380L200 740H1000L930 380C950 120 840 -60 600 -60Z" fill="#070306"/>${olhosVermelhos(600, 96, 1.6)}` },
      ...poe(andrew('assustado'), 410, 500, 0.56, 2), ...poe(ashley('fixa'), 770, 506, 0.54, -2, true), sombra('#2a0308', 0.26),
    ],
  }),

  // ------------------------------------------------------------ finais
  fim_enterro: () => ({
    olha: 60,
    fundo: quadro(W, HF, { claro: '#b3a177', escuro: '#4a4334', x: 0.62, y: 0.35, r: 0.75 }, listras(W, HF, 96, '#8f8260', 6)),
    camadas: [
      // a sombra na parede tem um laço
      { halo: 0, svg: `<g transform="translate(860 560) rotate(-4) scale(-.86 .86) translate(-440 -660)" opacity=".72"><g fill="#1d1a17" stroke="#1d1a17">${ashley('normal').slice(0, 2).map((c) => c.svg).join('').replace(/(fill|stroke)="#[0-9a-f]+"/g, '$1="#1d1a17"')}<path d="M434 80C260 66 144 180 156 340L200 700H680L714 340C722 180 606 66 434 80Z"/></g>${laco(238, 176, 1.1, -28).replace(/(fill|stroke)="#[0-9a-f]+"/g, '$1="#1d1a17"')}</g>` },
      ...poe(andrew('triste'), 430, 520, 1, -2), { svg: fone(196, 452, 0.92, 8) }, { svg: mao({ x: 196, y: 548, s: 0.8, giro: 6, manga: MOL }) },
    ],
  }),
  fim_amanhecer: () => ({
    olha: 40,
    fundo: quadro(W, HF, { claro: '#ffd9a0', escuro: '#a8656a', x: 0.5, y: 0.75, r: 0.8 }, `<circle cx="600" cy="560" r="150" fill="#fff0c4"/><path d="M-10 560H150V420H250V520H380V360H470V560H740V440H820V330H930V500H1030V400H1210V740H-10Z" fill="#7a4a55" opacity=".75"/>`),
    camadas: [...poe(andrew('sorrindo'), 370, 500, 0.9, -2), ...poe(ashley('aliviada', { semLaco: true }), 840, 510, 0.86, 2, true), { halo: 0, svg: `<rect width="${W}" height="${HF}" fill="#ffb46b" opacity=".14"/>` }],
  }),
  fim_apodrecer: () => ({
    olha: 40,
    fundo: quadro(W, HF, { claro: '#3b3734', escuro: '#0b0a0d', x: 0.5, y: 0.4 }),
    camadas: [
      ...poe(andrew('vazio'), 700, 500, 0.98, 4, true), ...poe(ashley('fixa', { mechaDireita: false }), 430, 500, 0.92, 10), escurece(560, 330, 640, 0.75),
      { svg: tabua(600, 60, 1500, 120, 3) + tabua(580, 560, 1500, 130, -4, '#4c3a2b') + tabua(640, 700, 1500, 110, 2) + tabua(130, 330, 900, 110, 84, '#503d2d') },
    ],
  }),
  fim_caos: () => ({
    fundo: quadro(W, HF, { claro: '#7a5a3a', escuro: '#1c120f', x: 0.5, y: 0.3 }, listras(W, HF, 140, '#2c1e16', 8)),
    camadas: [
      ...poe(andrew('dele', { iris: '#ff5a4a' }), 468, 430, 0.68, -3), ...poe(ashley('vazio', { iris: '#ff5a4a' }), 728, 434, 0.66, 3, true),
      // visto pelo olho mágico de outra porta
      { halo: 0, svg: `<defs><radialGradient id="om" gradientUnits="userSpaceOnUse" cx="600" cy="310" r="322"><stop offset=".72" stop-color="#050306" stop-opacity="0"/><stop offset=".9" stop-color="#050306" stop-opacity=".75"/><stop offset="1" stop-color="#050306"/></radialGradient></defs><rect width="${W}" height="${HF}" fill="url(#om)"/><circle cx="600" cy="310" r="292" fill="none" stroke="#6d5530" stroke-width="14"/><path d="M410 150C460 96 530 66 600 62" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".35"/>` },
    ],
  }),
};
