/** Cabeça padrão do elenco, em meio perfil. Cada personagem só diz o que muda. */
import { tracos } from './pincel.mjs';
import { boca, CINZA, L, lagrima, nariz, olho, rubor, sobrancelha, suor, T } from './rosto.mjs';

export const FACE = {
  suave: 'M254 300C240 388 242 470 276 544C306 610 376 668 444 688C468 693 490 686 506 670C558 628 592 568 602 504C608 472 604 442 594 414C601 350 592 290 566 240Z',
  adulto: 'M252 300C238 388 242 474 276 548C308 616 380 676 448 698C472 703 494 696 511 680C562 636 594 572 604 506C610 474 606 444 596 414C604 350 593 290 566 240Z',
  largo: 'M250 300C234 390 238 486 274 562L330 634C370 676 412 696 452 704C478 708 502 700 520 684L572 620C594 584 606 546 610 508C616 474 612 444 600 414C608 350 596 290 568 240Z',
  crianca: 'M250 300C230 390 230 486 268 562C304 628 374 668 444 676C470 678 494 672 512 658C570 620 606 566 614 506C620 474 616 444 602 416C610 350 594 290 566 240Z',
};

export const fio = (cor, w = 16) => `fill="${cor}" stroke="${cor}" stroke-width="${w}" stroke-linejoin="round"`;

export function cabeca(e, o) {
  const { pele, cor, face = 'adulto', x = [360, 546], y = 454, s = 1.1, cilios = 0, olheira = 0.8, grosso = 0.95, sob = 21, tom, corRubor = '#c97b70', orelha = false, sombra = 0.45, nz = [496, 544, 0.78], bc = [480, 620, 0.88], antes = '', depois = '', sobEm = 0, ysuor = 0 } = o;
  const perto = { x: x[0], y, s, cor, olheira, cilios, grosso };
  const longe = { x: x[1], y: y - 4, s: s * 0.97, longe: true, cor, olheira: olheira * 0.88, cilios, grosso };
  return `<g ${L}>${orelha ? `<path d="M270 452C228 412 198 446 212 502C222 546 254 566 284 548Z" fill="${pele}"/>` : ''}<path d="${FACE[face]}" fill="${pele}"/></g>
    ${orelha ? tracos([[[234, 466], [248, 490], [244, 526]]], T, 7) : ''}
    <path d="M254 430C250 510 278 586 344 640C302 618 278 588 264 550C246 504 242 464 254 430Z" fill="${CINZA}" opacity="${sombra}"/>
    ${sombra ? `<path d="M256 300C300 396 400 404 470 384C540 394 592 376 604 350L596 250H260Z" fill="${CINZA}" opacity="${sombra * 0.95}"/>` : ''}${antes}
    ${olho(perto, e.olho)}${olho(longe, { ...e.olho, ...e.longe })}
    ${sobrancelha({ ...perto, s: s * 0.96, y: y - 3 + sobEm, grosso: sob, tom }, e.sob)}${sobrancelha({ ...longe, s: s * 0.93, y: y - 7 + sobEm, grosso: sob * 0.95, tom }, e.sob)}
    ${e.rubor ? rubor(x[0] - 60, y + 94, corRubor) + rubor(x[1] - 5, y + 88, corRubor) : ''}${e.lagrima ? lagrima(x[0] - 38, y + 42) + lagrima(x[1] + 22, y + 36, 0.9) : ''}${e.suor ? suor(320, 556 + ysuor, 0.95) + suor(338, 606 + ysuor, 0.75) : ''}
    ${nariz(...nz)}${boca(e.boca[0], bc[0], bc[1], bc[2], e.boca[1])}${depois}`;
}

export const inclina = (g, s) => `<g transform="rotate(${g} 440 680)">${s}</g>`;
export const corpo = (k, s) => `<g transform="translate(440 690) scale(${k}) translate(-440 -690)">${s}</g>`;
