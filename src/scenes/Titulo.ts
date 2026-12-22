import Phaser, { Scene } from 'phaser';

import { ambiente } from '../audio';
import { CENA } from '../constants';
import { comecaCapitulo, pulaPara } from '../historia/capitulos';
import { capituloDe, carregar, estado, recomecar, ultimoSave } from '../state';
import { partida } from '../telemetria';
import { enquadra, filtro, folego, hud, menuTitulo, pedeNick, telaFinal } from '../ui';

/** Fachada do prédio à noite: uma janela acesa, com alguém nela. */
export class Titulo extends Scene {
  constructor() {
    super(CENA.TITULO);
  }

  create() {
    partida(false);
    hud(null);
    filtro(null);
    folego(null);
    this.add.tileSprite(0, 0, 640, 384, 'parede_porao').setOrigin(0).setTint(0x7a7488);
    for (let l = 0; l < 4; l++) {
      for (let c = 0; c < 8; c++) {
        const x = 44 + c * 79;
        const y = 14 + l * 100;
        const acesa = l === 1 && c === 5;
        const j = this.add.image(x, y, 'props', acesa ? 'janela_acesa' : 'janela').setOrigin(0.5, 0);
        if (!acesa) {
          j.setTint((l * 3 + c * 5) % 7 === 0 ? 0x9a8f8a : 0x6c6880);
          if ((l + c * 3) % 4 === 0) {
            for (const [dy, r] of [[26, -8], [48, 6]]) this.add.image(x, y + dy, 'props', 'tabua').setScale(0.5).setAngle(r).setTint(0x7d7078);
          }
          continue;
        }
        const brilho = this.add.container(x, y + 44, [88, 72, 56, 42, 30].map((r) => this.add.circle(0, 0, r, 0xffd777, 0.035)));
        this.add.image(x, y + 80, 'ashley_idle', 4).setOrigin(0.5, 0.8).setScale(0.62).setTint(0x120d14).setTintMode(Phaser.TintModes.FILL);
        this.tweens.add({ targets: [brilho, j], alpha: { from: 1, to: 0.72 }, duration: 90, yoyo: true, repeat: -1, repeatDelay: 2300 });
      }
    }
    ambiente({ amb_apto: 0.35, mus_apto: 0.5 });
    void this.menu();
  }

  update() {
    enquadra(439); // a janela acesa
  }

  private async menu() {
    const save = ultimoSave();
    const r = await menuTitulo(save !== null);
    await pedeNick();
    if (typeof r === 'object') pulaPara(r.cap, r.rota);
    else if (r === 'novo' || !save || !carregar(save)) recomecar();
    // capítulo terminado: mostra o resumo e deixa seguir para o próximo
    if (estado.passo.endsWith('fim')) {
      const cap = capituloDe(estado.passo);
      const segue = await telaFinal(cap);
      if (!segue || (cap === 3 && !carregar('portao'))) {
        recomecar();
        this.scene.restart();
        return;
      }
      if (cap < 3) comecaCapitulo((cap + 1) as 2 | 3);
    }
    partida(true);
    this.scene.start(CENA.JOGO);
  }
}
