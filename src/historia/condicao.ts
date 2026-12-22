/**
 * Condições escritas no roteiro, em [se: ...]:
 *   tem lanterna        o item está com o jogador
 *   corpo=cobrir        escolha feita (aceita várias: vizinho=troca|ignorar)
 *   confianca<40        barras e pesos: fome, sanidade, confianca, enterro, apodrecer, caos
 *   lembra dia15        lembrança já vista
 *   quem=andrew         quem está sendo jogado agora
 *   qualquer_marca      marca ligada pelo código (estado.flags)
 * "não" na frente inverte, e " e " junta: [se: não tem corda e confianca<40]
 */
import { type Chave, estado, type Item, tem } from '../state';

const NUMERO = /^(fome|sanidade|confianca|enterro|apodrecer|caos)\s*([<>])\s*(\d+)$/;

function uma(c: string): boolean {
  if (c.startsWith('não ')) return !uma(c.slice(4).trim());
  if (c.startsWith('tem ')) return tem(c.slice(4).trim() as Item);
  if (c.startsWith('lembra ')) return estado.lembrancas.includes(c.slice(7).trim());
  const n = c.match(NUMERO);
  if (n) {
    const k = n[1] as 'fome' | 'enterro';
    const v = k in estado.rota ? estado.rota[k as 'enterro'] : estado[k as 'fome'];
    return n[2] === '<' ? v < Number(n[3]) : v > Number(n[3]);
  }
  const [k, v] = c.split('=').map((s) => s.trim());
  if (v) return v.split('|').includes((k === 'quem' ? estado.quem : estado.escolhas[k as Chave]) ?? '');
  return !!estado.flags[c];
}

export const vale = (cond?: string) => !cond || cond.split(/\s+e\s+/).every((c) => uma(c.trim()));
