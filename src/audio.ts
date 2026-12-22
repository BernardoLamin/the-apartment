/** Música, ambiente e efeitos. Os arquivos vêm do Meta Open Sound (ver CREDITOS.md). */
import type Phaser from 'phaser';

import { opcoes } from './state';

export const SONS = [
  'amb_apto', 'amb_porao', 'drone', 'batida', 'porta_abre', 'porta_fecha', 'trancada', 'destranca', 'passo_mad1',
  'passo_mad2', 'passo_mad3', 'passo_con1', 'passo_con2', 'passo_con3', 'lata', 'chave', 'papel', 'gaveta', 'relogio',
  'rangido', 'impacto', 'impacto2', 'respira', 'entidade', 'riso', 'ok', 'volta', 'erro', 'pancada', 'dor', 'arranhao',
  'cordas', 'fim', 'mus_apto', 'mus_sonho',
  // capítulos 2 e 3
  'agua', 'alavanca', 'arrasta', 'cachorro', 'caixa_luz', 'carro', 'chiado', 'chuva', 'clique', 'cordas2', 'corrente', 'drone2',
  'escotilha', 'madeira', 'maquina', 'mochila', 'mus_fim', 'mus_lembranca', 'pagina', 'pano', 'passaros', 'porta_carro', 'portao',
  'prego', 'rasga', 'respira_h', 'sussurros', 'valvula', 'vidro',
];

let gerente: Phaser.Sound.BaseSoundManager | null = null;
const loops = new Map<string, Phaser.Sound.BaseSound>();

export function iniciarAudio(som: Phaser.Sound.BaseSoundManager) {
  gerente = som;
  ajustarVolume();
}

export function ajustarVolume() {
  if (gerente) gerente.volume = opcoes.volume;
}

export function toca(nome: string, volume = 0.6, rate = 1) {
  if (gerente?.game.cache.audio.exists(nome)) gerente.play(nome, { volume, rate });
}

/** Deixa tocando só os loops pedidos. */
export function ambiente(quero: Record<string, number>) {
  if (!gerente) return;
  for (const [nome, som] of loops) {
    if (!(nome in quero)) {
      som.stop();
      som.destroy();
      loops.delete(nome);
    }
  }
  for (const [nome, volume] of Object.entries(quero)) {
    if (loops.has(nome) || !gerente.game.cache.audio.exists(nome)) continue;
    const som = gerente.add(nome, { loop: true, volume });
    som.play();
    loops.set(nome, som);
  }
}

/** Batida do coração quando a sanidade está baixa: o impacto grave, tocado duas vezes e abafado. */
export function coracao() {
  toca('pancada', 0.16, 0.45);
  setTimeout(() => toca('pancada', 0.1, 0.4), 230);
}
