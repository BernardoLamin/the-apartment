/** O resto do elenco: Sr. Silva, a policial Nunes, Heitor do 303, a Entidade e os pais. */
import { EXPR as BASE } from './andrew.mjs';
import { cabeca, corpo, fio, inclina } from './busto.mjs';
import { mecha, tracos } from './pincel.mjs';
import { CINZA, CREME, L, T } from './rosto.mjs';

const semRubor = Object.fromEntries(Object.entries(BASE).map(([k, v]) => [k, { ...v, rubor: 0 }]));

export function silva(ex = 'normal') {
  const pele = '#e3c9a6', cinza = '#c3bbae', suéter = '#59664f';
  const e = semRubor[ex];
  const tufo = `<g fill="${cinza}" ${L}><path d="M262 470C226 452 196 410 200 352C190 320 204 280 236 262C262 250 290 262 296 290C300 330 290 380 286 420Z"/><path d="M600 430C628 410 640 376 632 338C638 308 624 282 600 276C590 300 588 340 592 380Z"/></g>${tracos([[[232, 290], [222, 340], [236, 400]], [[262, 280], [256, 330], [264, 390]], [[614, 300], [618, 340], [610, 380]]], T, 6)}`;
  return [
    { svg: corpo(0.92, `<g ${L}><path d="M350 560C358 660 344 712 292 752L430 910L598 752C544 712 512 680 508 600Z" fill="${pele}"/>
      <path d="M0 1240C-10 1010 80 860 220 790C250 764 276 752 304 752C340 830 390 860 442 862C500 860 550 830 582 752C614 752 640 764 668 790C806 860 896 1010 890 1240Z" fill="${suéter}"/>
      <path d="M300 740C262 750 240 770 232 792C280 880 356 922 442 922C528 922 604 880 652 792C644 770 622 750 582 740C552 812 500 842 442 842C384 842 330 812 300 740Z" fill="#46513f"/></g>
      ${tracos([[262, 790, 288, 846], [318, 828, 332, 890], [380, 858, 386, 914], [442, 866, 442, 920], [504, 858, 498, 914], [562, 830, 550, 890], [616, 792, 594, 848]].map(([a, b, c, d]) => [[a, b], [c, d]]), CREME, 6, { ini: 0.4, fim: 0.4 })}
      ${tracos([[[210, 860], [260, 940], [270, 1080]], [[680, 860], [630, 940], [620, 1080]], [[100, 960], [140, 1030], [146, 1160]], [[790, 960], [750, 1030], [744, 1160]]], T, 13)}`) },
    { svg: inclina(-2, `<g ${L}><path d="M250 420C226 200 312 112 434 112C556 112 630 196 602 420Z" fill="${pele}"/></g>`) },
    { svg: inclina(-2, tufo) },
    { svg: inclina(-2, `${cabeca(e, { pele, cor: '#b98d54', face: 'largo', s: 0.92, y: 462, olheira: 1.1, orelha: true, sob: 26, tom: '#8a8378', sombra: 0, sobEm: -6,
      antes: `<path d="M255 440C236 212 322 121 434 121C546 121 620 206 596 440Z" fill="${pele}"/>${tracos([[[350, 262], [430, 248], [530, 262]], [[366, 298], [440, 286], [516, 298]], [[384, 200], [440, 178], [470, 142]], [[430, 210], [500, 180], [520, 150]]], T, 5.5)}`,
      depois: `<g fill="${cinza}" ${L}><path d="M262 520C274 600 330 700 446 742C540 716 590 610 604 520C596 560 576 590 552 604C536 584 512 572 488 578C462 566 430 576 412 602C340 610 290 580 262 520Z"/></g><path d="M424 624C450 634 500 636 530 622C520 646 440 650 424 624Z" fill="${T}"/>
        ${tracos([[[300, 596], [330, 650], [376, 690]], [[400, 660], [420, 700], [446, 724]], [[560, 620], [540, 670], [500, 706]], [[430, 598], [462, 588], [486, 596]], [[492, 596], [516, 590], [544, 606]]], T, 6)}
        <g fill="none" stroke="${T}" stroke-width="9"><ellipse cx="360" cy="470" rx="78" ry="70"/><ellipse cx="548" cy="466" rx="60" ry="68"/><path d="M438 466Q464 446 488 464M282 460L244 446"/></g><path d="M316 430L342 414M514 428L534 414" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>` })}`), halo: 0 },
  ];
}

export function nunes(ex = 'normal') {
  const pele = '#b57f59', cab = '#17100f', farda = '#3b4452', fardaE = '#262d38', ouro = '#d1a650';
  const e = semRubor[ex];
  const cabelo = `<g ${fio(cab)}><path d="M212 330C210 420 224 480 250 540C258 500 262 450 262 400L286 330ZM664 330C668 410 652 470 628 520C626 470 616 420 602 380L590 330Z"/></g>`;
  const quepe = `<g ${L}><path d="M194 330C168 200 250 92 438 88C626 90 712 200 686 326C560 372 330 376 194 330Z" fill="${farda}"/>
    <path d="M200 318C330 372 560 368 682 314L690 366C560 422 324 426 204 374Z" fill="${fardaE}"/>
    <path d="M330 402C440 420 580 408 688 362C722 392 716 424 690 440C580 452 420 446 330 402Z" fill="#12100f"/>
    <path d="M470 178L494 206L532 210L510 240L516 280L470 266L426 282L430 240L408 212L446 206Z" fill="${ouro}"/></g>
    ${tracos([[[250, 190], [300, 140], [380, 118]], [[380, 420], [500, 430], [620, 412]]], CREME, 6.5)}<circle cx="470" cy="234" r="15" fill="none" stroke="${T}" stroke-width="7"/>`;
  return [
    { svg: inclina(2, `<g ${fio(cab)}><path d="M436 120C270 110 186 220 200 380C204 470 230 560 280 620H560C640 560 672 470 676 380C690 220 600 116 436 120Z"/><path d="M170 560C130 560 104 600 118 646C134 690 200 700 236 660C262 622 240 560 170 560Z"/></g>${tracos([[[140, 600], [160, 640], [206, 660]]], CREME, 6)}`) },
    { svg: corpo(0.9, `<g ${L}><path d="M350 560C358 660 344 712 292 752L430 910L598 752C544 712 512 680 508 600Z" fill="${pele}"/><path d="M352 604C400 662 470 676 509 628L509 676C498 744 398 760 350 670Z" fill="${T}" stroke="none" opacity=".35"/>
      <path d="M-10 1240C-16 1000 70 850 210 786C246 758 280 742 316 740L440 900L568 740C604 742 640 758 672 786C814 850 896 1000 892 1240Z" fill="${farda}"/>
      <path d="M314 730C276 742 252 764 244 792L350 900L440 846Z" fill="${fardaE}"/><path d="M572 730C610 742 634 764 640 792L536 900L440 846Z" fill="${fardaE}"/>
      <path d="M416 872L464 872L480 1240H400Z" fill="#17161b"/><path d="M606 960L632 990L670 994L648 1022L652 1060L614 1046L576 1062L580 1022L558 996L594 990Z" fill="${ouro}" stroke-width="9"/>
      <path d="M180 900H262V1040H180Z" fill="#17161b"/><path d="M200 900V820" stroke-width="16"/></g>
      ${tracos([[[214, 800], [120, 860], [66, 960]], [[668, 800], [764, 860], [818, 960]], [[204, 930], [236, 930]], [[204, 954], [236, 954]]], CREME, 6.5)}`) },
    { svg: inclina(2, cabelo + quepe), soHalo: true },
    { svg: inclina(2, cabeca(e, { pele, cor: '#e0a03f', face: 'suave', y: 474, s: 1.02, olheira: 0.7, cilios: 2, sob: 22, orelha: true, sombra: 0.5, nz: [496, 556, 0.78], bc: [482, 624, 0.9], depois: tracos([[[404, 392], [392, 414], [396, 436]], [[528, 590], [540, 604], [544, 622]]], '#8a5638', 8) })), halo: 0 },
    { svg: inclina(2, cabelo + quepe + tracos([[[232, 400], [238, 450], [250, 500]], [[648, 410], [644, 450], [632, 486]]], CREME, 5.5)), halo: 0 },
  ];
}

export function heitor(ex = 'normal') {
  const pele = '#dcb68e', cab = '#3a2618', casaco = '#4a5140', pelo = '#d8cbb4';
  const e = { ...semRubor[ex] };
  const franja = `<g ${fio(cab)}><path d="M200 420C150 220 260 92 430 92C604 92 706 214 668 396C660 440 640 470 612 486C616 430 604 380 578 340C520 330 470 300 440 256C410 320 350 368 288 384C268 430 262 480 250 540C224 510 206 466 200 420Z"/>
    <path d="${mecha([430, 240], [520, 250], [470, 470], 36, -20)}${mecha([300, 330], [360, 320], [300, 460], 22, -14)}${mecha([420, 110], [540, 116], [486, 30], 26, -40)}${mecha([470, 104], [590, 140], [596, 50], 30, -40)}"/></g>`;
  // gola de pelo: contorno em ondas, por fora e por dentro
  const onda = (cx, cy, rx, ry, n, alt, de, ate) => Array.from({ length: n + 1 }, (_, i) => { const a = de + (ate - de) * (i / n); return [cx - Math.cos(a) * rx, cy + Math.sin(a) * ry]; })
    .map(([x, y], i, l) => { if (!i) return `${x.toFixed(1)} ${y.toFixed(1)}`; const [px, py] = l[i - 1]; const [mx, my] = [(x + px) / 2, (y + py) / 2]; const d = Math.hypot(mx - cx, my - cy) || 1; return `Q${(mx + ((mx - cx) / d) * alt).toFixed(1)} ${(my + ((my - cy) / d) * alt).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
  const gola = `M${onda(440, 690, 312, 190, 11, 46, -0.35, Math.PI + 0.35)}C680 596 610 600 578 656C530 762 486 800 440 804C394 800 350 762 302 656C270 600 200 596 146 625Z`;
  const barba = Array.from({ length: 46 }, (_, i) => { const t = i / 45; const x = 296 + t * 286; const y = 598 + Math.sin(t * Math.PI) * 78 - (i % 3) * 16; return [[x, y], [x + 4, y + 13]]; });
  return [
    { svg: inclina(3, `<g ${fio(cab)}><path d="M430 110C290 96 180 180 180 330C176 440 196 540 250 610H590C660 530 700 420 676 300C650 160 560 104 430 110Z"/><path d="${mecha([190, 430], [262, 600], [120, 640], 56, -66)}${mecha([662, 420], [580, 590], [744, 622], -56, 66)}"/></g>`) },
    { svg: corpo(1, `<g ${L}><path d="M350 560C358 660 344 712 292 752L430 910L598 752C544 712 512 680 508 600Z" fill="${pele}"/><path d="M352 610C400 668 470 682 509 634L509 690C498 756 398 772 350 680Z" fill="${CINZA}" stroke="none" opacity=".7"/>
      <path d="M-40 1240C-50 1000 40 850 200 770L440 940L680 770C846 850 930 1000 924 1240Z" fill="${casaco}"/><path d="M380 880L440 940L500 880L520 1240H360Z" fill="#1c1a19"/></g>
      ${tracos([[[190, 900], [250, 980], [258, 1100]], [[694, 900], [634, 980], [626, 1100]]], T, 14)}<g fill="none" stroke="#d8cfc0" stroke-width="5"><path d="M372 760C400 830 430 860 442 862C460 856 486 826 512 760"/><rect x="424" y="862" width="36" height="54" rx="10" fill="#b9b1a3" stroke="${T}" stroke-width="6"/></g>`) },
    { svg: corpo(1, `<path d="${gola}" fill="${pelo}" stroke="${T}" stroke-width="11" stroke-linejoin="round"/>${tracos([[[176, 700], [214, 742], [262, 770]], [[704, 700], [666, 742], [618, 770]], [[262, 660], [300, 730], [352, 786]], [[618, 660], [580, 730], [528, 786]], [[392, 826], [416, 846], [440, 850]], [[300, 816], [330, 846], [362, 862]], [[580, 816], [550, 846], [518, 862]]], T, 8)}`) },
    { svg: inclina(3, franja), soHalo: true },
    { svg: inclina(3, cabeca(e, { pele, cor: '#d38b34', face: 'largo', y: 462, s: 1.0, olheira: 1.3, sob: 26, orelha: true, sombra: 0.5, nz: [496, 550, 0.92], bc: [482, 632, 0.96],
      depois: `${tracos(barba, '#5b3f2a', 5.5, { ini: 0.5 })}<g transform="translate(352 566) rotate(-14)"><rect x="-44" y="-18" width="88" height="36" rx="10" fill="#efe4d0" stroke="${T}" stroke-width="7"/><path d="M-16 -16V16M16 -16V16" stroke="${CINZA}" stroke-width="4"/></g>${tracos([[[566, 372], [578, 402], [574, 434]]], '#a8623f', 8)}` })), halo: 0 },
    { svg: inclina(3, `${franja}${tracos([[[320, 170], [250, 260], [236, 390]], [[400, 130], [340, 220], [310, 330]], [[520, 140], [600, 230], [636, 360]], [[470, 280], [480, 350], [474, 420]]], CREME, 6, { pico: 0.3 })}`), halo: 0 },
  ];
}

/** Olhos no escuro. Nunca mais do que isso. */
export function entidade(ex = 'normal') {
  const [abre, cai] = { normal: [0.72, -16], sorrindo: [0.42, -20], bravo: [1.15, -10], triste: [0.6, 10] }[ex] ?? [0.72, -16];
  const um = (x, esp) => `<g transform="translate(${x} 470) scale(${esp ? -1.75 : 1.75} 1.75)"><path d="M-66 ${6 - cai}C-40 ${-34 * abre} 20 ${-44 * abre} 62 ${18 + cai}C30 ${34 * abre + 8} -30 ${36 * abre + 8} -66 ${6 - cai}Z" fill="#ff5a4a"/><path d="M-50 ${6 - cai * 0.8}C-30 ${-20 * abre} 14 ${-28 * abre} 46 ${14 + cai * 0.8}C20 ${22 * abre + 6} -24 ${24 * abre + 6} -50 ${6 - cai * 0.8}Z" fill="#ffd9c4"/><ellipse cx="-2" cy="4" rx="8" ry="${Math.max(9, 24 * abre)}" fill="#1a0306"/></g>`;
  const fumo = Array.from({ length: 11 }, (_, i) => mecha([20 + i * 84, 1100], [120 + i * 84, 1100], [60 + i * 84 + (i % 2 ? 40 : -30), 620 - ((i * 137) % 260)], i % 2 ? 60 : -60, i % 2 ? 30 : -30)).join('');
  return [{ halo: 0, svg: `<defs><radialGradient id="e" cx=".5" cy=".43" r=".62"><stop offset="0" stop-color="#4a0d12"/><stop offset=".6" stop-color="#17060a"/><stop offset="1" stop-color="#050306"/></radialGradient></defs><rect x="-100" y="-50" width="1100" height="1200" fill="url(#e)"/><path d="${fumo}" fill="#050306"/><path d="M440 110C250 110 170 260 180 440C190 640 280 760 440 780C600 760 690 640 700 440C710 260 630 110 440 110Z" fill="#050306"/><g opacity=".35" transform="translate(440 470) scale(1.12) translate(-440 -470)">${um(296)}${um(584, 1)}</g>${um(296)}${um(584, 1)}` }];
}

/** Os pais só existem em lembrança: silhueta com o rosto riscado. */
const riscado = (corpoSvg) => [{ svg: corpoSvg }, { halo: 0, svg: `<g fill="none" stroke="${CREME}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M320 380L560 330L306 430L580 396L300 484L584 456L316 540L570 516L340 594L540 574L380 640"/><path d="M330 330L420 640M470 310L390 650M560 350L450 660" stroke-width="7"/></g>` }];
export const mae = () => riscado(`<g ${fio('#17131a')}><path d="M440 110C290 104 206 210 214 360C216 470 200 560 176 640C240 690 330 690 380 670L370 740C250 770 110 830 80 1130H800C770 830 640 770 512 740L504 668C560 690 640 690 704 640C680 560 664 470 664 360C672 210 590 104 440 110Z"/></g>`);
export const pai = () => riscado(`<g ${fio('#17131a')}><path d="M440 120C310 114 236 200 240 330C230 420 250 540 330 640L340 730C180 760 20 840 -10 1130H890C860 840 700 760 546 730L550 640C630 540 650 420 640 330C644 200 570 114 440 120Z"/></g>`);
export const EXPR = { ...semRubor };
