/** Lembranças: o que dispara cada uma e as duas que se jogam (o arroz de 1999 e os pregos do Dia 23). */
import { ambiente, toca } from '../audio';
import { mira } from '../minijogos';
import type { Game } from '../scenes/Game';
import { estado, muda } from '../state';
import { aviso, fala, travado } from '../ui';
import { type Acao, f, type Par } from './comum';

const cedo = () => ['geladeira', 'procurar'].includes(estado.passo);
const GATILHOS: Record<string, { id: string; pode?: () => boolean }> = {
  janela: { id: 'dia0' },
  fogao: { id: 'arroz' },
  interfone: { id: 'dia15' },
  cama_ashley: { id: 'dia30' },
  porta_frente: { id: 'dia45', pode: cedo },
  martelo: { id: 'dia23' },
  ata: { id: 'dia12' },
  camas304: { id: 'homem' },
};

/** Guarda no diário. Na primeira vez, avisa. */
export function guarda(id: string) {
  if (estado.lembrancas.includes(id)) return;
  estado.lembrancas.push(id);
  aviso('Nova lembrança no diário.');
}

/** Toca a cena da lembrança com a música dela e guarda. */
export async function lembra(g: Game, id: string) {
  await travado(async () => {
    ambiente({ mus_lembranca: 0.55 });
    toca('cordas2', 0.3);
    await fala(`lemb_${id}`);
    guarda(id);
    g.somDaSala();
  });
}

/** Se o objeto guarda uma lembrança ainda não vista, ela vem antes de qualquer outra coisa. */
export async function talvezLembre(g: Game, id: string): Promise<boolean> {
  const t = GATILHOS[id];
  if (!t || estado.quem !== 'andrew' || estado.lembrancas.includes(t.id) || !(t.pode?.() ?? true)) return false;
  if (t.id === 'arroz') await voltaPara1999(g);
  else if (t.id === 'dia23') await pregos(g);
  else await lembra(g, t.id);
  return true;
}

// ------------------------------------------------------------- 1999: o arroz

async function voltaPara1999(g: Game) {
  await fala('arroz_inicio');
  estado.volta = { sala: estado.sala, x: estado.x, y: estado.y };
  estado.quem = 'andy';
  g.irPara('cozinha99', 176, 262, 'cordas2');
}

export const objetivo99 = () => (!f().panela99 ? 'Alcançar a panela, no armário de cima' : !f().arroz99 ? 'Pegar o arroz' : 'Fazer o arroz');
export const par99 = (): Par => ({ quem: 'ley', sala: 'cozinha99', x: 214, y: 236, d: 'esq' });
export async function aoEntrar99() {
  if (f().viu99) return;
  f().viu99 = true;
  await fala('arroz_chega');
  aviso('Ande contra a cadeira para empurrar.');
}

export const ACOES_99: Record<string, Acao> = {
  ley: () => fala(f().panela99 ? 'arroz_ley2' : 'arroz_ley'),
  bilhete99: () => { toca('papel', 0.4); return fala('arroz_bilhete'); },
  geladeira99: () => fala('arroz_geladeira'),
  armario99: () => fala(f().panela99 ? 'arroz_panela_foi' : 'arroz_alto'),
  async cadeira99(g) {
    if (f().panela99) return fala('arroz_cadeira_depois');
    if (g.onde('cadeira99')!.y > 175) return fala('arroz_cadeira_longe');
    toca('madeira', 0.5);
    await fala('arroz_panela');
    f().panela99 = true;
  },
  async arroz99() {
    if (f().arroz99) return;
    toca('pano', 0.5);
    await fala('arroz_saco');
    f().arroz99 = true;
  },
  async fogao99(g) {
    if (!f().panela99 || !f().arroz99) return fala('arroz_falta');
    await travado(async () => {
      const n = await mira({
        titulo: 'Arroz', texto: 'Aperte quando o ponteiro passar pela parte clara.', botao: 'Agora',
        vezes: ['Pôr a água.', 'Pôr o sal.', 'Apagar o fogo.'], som: 'ok',
      });
      f().arroz_bom = n === 3;
      toca('cordas2', 0.3);
      await fala('lemb_arroz');
      const v = estado.volta!;
      estado.volta = null;
      estado.quem = 'andrew';
      muda({ sanidade: 6 });
      estado.lembrancas.push('arroz');
      g.irPara(v.sala, v.x, v.y, 'cordas2');
    });
  },
};

// ------------------------------------------------------------ Dia 23: pregos

async function pregos(g: Game) {
  await travado(async () => {
    await fala('pregos_inicio');
    ambiente({ respira: 0.5, drone2: 0.5 });
    await mira({
      titulo: 'Prego', texto: 'A sua mão sabe a hora.', botao: 'Bater', som: 'prego', rapidez: 1.35,
      vezes: ['Um.', 'Dois.', 'Três.', 'Quatro.'],
    });
    toca('arranhao', 0.5);
    await fala('lemb_dia23');
    muda({ sanidade: -8 });
    guarda('dia23');
    g.somDaSala();
  });
}

