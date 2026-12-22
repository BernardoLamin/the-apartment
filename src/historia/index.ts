/** Decide, pelo ponto da história, qual capítulo responde a cada coisa. */
import { toca } from '../audio';
import type { Game } from '../scenes/Game';
import { capituloDe, estado, ganha, type Item, muda, perde } from '../state';
import { aviso, fala } from '../ui';
import * as c1 from './capitulo1';
import { c2 } from './capitulo2';
import { c3 } from './capitulo3';
import type { Capitulo, Par } from './comum';
import { ACOES_99, aoEntrar99, lembra, objetivo99, par99, talvezLembre } from './lembrancas';
import { ROTEIRO } from './roteiro';

const CAPITULOS: Record<1 | 2 | 3, Capitulo> = { 1: c1, 2: c2, 3: c3 };
const atual = () => CAPITULOS[capituloDe(estado.passo)];
/** Dentro da cozinha de 1999. */
const no99 = () => estado.volta !== null;

export const objetivo = () => (no99() ? objetivo99() : atual().objetivo());
export const par = (): Par | null => (no99() ? par99() : atual().par());
export const podeTrocar = () => estado.passo === 'c3_esgoto' && estado.sala === 'esgoto';

/** Portas comuns: para onde levam e onde a pessoa aparece. */
const PORTAS: Record<string, [sala: string, x: number, y: number]> = {
  quarto: ['quarto', 192, 268], banheiro: ['banheiro', 128, 236], cozinha: ['cozinha', 176, 268],
  'sala:quarto': ['sala', 64, 118], 'sala:banheiro': ['sala', 168, 118], 'sala:cozinha': ['sala', 576, 118],
  'sala:porta_pais': ['sala', 472, 118], 'sala:frente': ['sala', 320, 330],
  'corredor:303': ['corredor', 278, 118], 'corredor:302': ['corredor', 410, 118], 'corredor:304': ['corredor', 150, 118],
  'escada:corredor': ['corredor', 60, 118], 'andar2:sobe': ['escada', 398, 270], 'andar2:desce': ['terreo', 48, 226], 'andar2:204': ['andar2', 150, 118],
  'terreo:sobe': ['andar2', 592, 214], 'subsolo:sobe': ['terreo', 564, 118], 'subsolo:esconderijo': ['subsolo', 60, 118],
  'esgoto:sobe': ['subsolo', 320, 262], 'esgoto:fundo': ['esgoto', 590, 122],
};
/** Som de alguns objetos ao serem examinados. */
const SOM: Record<string, string> = {
  porta_303: 'arranhao', calendario: 'papel', papel_corredor: 'papel', aviso_governo: 'papel', aviso2: 'papel', carta304: 'papel', plano303: 'papel',
  elevador: 'corrente', corrente: 'corrente', relogio204: 'relogio', caldeira: 'maquina', brinquedos304: 'madeira',
};

/** A cena de descrição de um objeto: a do capítulo atual primeiro, depois as anteriores. */
function cenaDe(id: string): string | null {
  const cap = capituloDe(estado.passo);
  const nomes = estado.passo === 'c2_ashley' ? [`ley_${id}`] : [...(cap === 3 ? [`c3_${id}`] : []), ...(cap >= 2 ? [`c2_${id}`] : []), id];
  return nomes.find((n) => ROTEIRO[n]) ?? null;
}

const acaoDe = (id: string) => (no99() ? ACOES_99[id] : atual().acoes[id] ?? (estado.quem === 'andrew' ? c1.acoes[id] : undefined));

/** Coisas que aceitam o botão de agir neste momento. */
export function disponivel(id: string): boolean {
  if (no99()) return id in ACOES_99;
  if (id.startsWith('armario_e')) return true;
  return atual().disponivel?.(id) ?? !!(acaoDe(id) || PORTAS[id] || cenaDe(id));
}

export async function aoEntrar(g: Game) {
  if (no99()) return aoEntrar99();
  await atual().aoEntrar(g);
}

export async function interagir(g: Game, id: string): Promise<void> {
  if (!no99() && await talvezLembre(g, id)) return;
  const acao = acaoDe(id);
  if (acao) return void await acao(g);
  if (PORTAS[id]) return g.irPara(...PORTAS[id]);
  const cena = cenaDe(id);
  if (!cena) return;
  if (SOM[id]) toca(SOM[id], 0.4);
  await fala(cena);
}

/** Usar um item do inventário. */
export async function usar(g: Game, i: Item) {
  if (i === 'lata') {
    perde('lata');
    ganha('lata_aberta');
    muda({ fome: 30, confianca: -8 });
    toca('lata');
    aviso('Você come a lata sozinho. Alguém vai notar.');
  } else if (i === 'comida') {
    perde('comida');
    muda({ fome: 45 });
    aviso('Arroz e feijão. Vocês comem sem falar.');
  } else if (i === 'latas') {
    perde('latas');
    muda({ fome: 40 });
    toca('lata');
    aviso('Pêssego em calda. É doce demais. Vocês comem até o fim.');
  } else if (i === 'carta' && !estado.lembrancas.includes('carta')) {
    await lembra(g, 'carta');
    muda({ sanidade: 5 });
    estado.rota.enterro++;
  }
}
