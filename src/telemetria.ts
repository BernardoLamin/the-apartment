/** Progresso da partida, com o nick que a pessoa escolher (Neon). Só existe na versão do site: sem VITE_PROGRESSO no build, nada é enviado. */
import { aoSalvar, estado, opcoes } from './state';

const URL_PROGRESSO: string = import.meta.env.VITE_PROGRESSO ?? '';
export const REGISTRA = URL_PROGRESSO !== '';

/** Número aleatório deste navegador: separa uma pessoa da outra sem dizer quem é. */
function jogador(): string {
  try {
    const id = localStorage.getItem('apto:jogador') ?? crypto.randomUUID();
    localStorage.setItem('apto:jogador', id);
    return id;
  } catch {
    return estado.id;
  }
}

let jogando = false;
/** Liga ao começar a partida, para contar também quem para na abertura; desliga na tela de título. */
export function partida(on: boolean) {
  jogando = on;
  if (on) envia(true);
}

let ultimo = 0;
let etapa = '';
export function envia(sempre = false) {
  if (!REGISTRA || !opcoes.progresso || !jogando) return;
  const agora = `${estado.id} ${estado.passo} ${estado.escolhas.final ?? ''}`;
  if (!sempre && agora === etapa && Date.now() - ultimo < 20000) return;
  etapa = agora;
  ultimo = Date.now();
  const { id, passo, sala, segundos, fome, sanidade, confianca, escolhas, lembrancas, flags } = estado;
  // texto simples: dispensa a consulta prévia do navegador e continua valendo com a aba fechando
  void fetch(`${URL_PROGRESSO}/progresso`, {
    method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    body: JSON.stringify({ id, jogador: jogador(), nick: opcoes.nick ?? '', passo, sala, segundos, fome, sanidade, confianca, escolhas, lembrancas: lembrancas.length, final: passo === 'c3_fim' ? escolhas.final : undefined, pulou: !!flags.pulou, celular: matchMedia('(pointer: coarse)').matches }),
  }).catch(() => { /* sem internet, o jogo segue igual */ });
}

if (REGISTRA) {
  aoSalvar(envia);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && envia(true));
  setInterval(() => document.visibilityState === 'visible' && envia(), 60000);
}
