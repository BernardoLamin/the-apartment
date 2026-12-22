/** O que os capítulos têm em comum. */
import { toca } from '../audio';
import type { Game } from '../scenes/Game';
import type { Direcao } from '../sprites/Personagem';
import { type Chave, estado, ganha, type Item, muda, type Passo, salvar } from '../state';
import { aviso, ITENS } from '../ui';

/** Onde está o outro irmão. Com `segue`, ele vem atrás do jogador. */
export interface Par { quem: 'ashley' | 'andrew' | 'ley'; sala: string; x?: number; y?: number; d?: Direcao; segue?: boolean }
export type Acao = (g: Game) => Promise<unknown>;

export interface Capitulo {
  objetivo(): string;
  par(): Par | null;
  /** true ou false decidem se o objeto aceita interação; undefined deixa a regra geral decidir */
  disponivel?(id: string): boolean | undefined;
  aoEntrar(g: Game): Promise<void>;
  acoes: Record<string, Acao>;
}

export const f = () => estado.flags;

export function avanca(p: Passo) {
  estado.passo = p;
  salvar('auto');
}

export function pega(i: Item, som = 'papel') {
  ganha(i);
  toca(som, 0.6);
  aviso(`Novo item: ${ITENS[i].nome}`);
}

/** Registra uma das cinco escolhas grandes e o peso dela. */
export function decide(chave: Chave, valor: string, rota: 'enterro' | 'apodrecer' | 'caos' | null, efeito: Parameters<typeof muda>[0] = {}) {
  estado.escolhas[chave] = valor;
  if (rota) estado.rota[rota]++;
  muda(efeito);
}
