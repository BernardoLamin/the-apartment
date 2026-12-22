import Phaser from 'phaser';

import { toca } from '../audio';
import { segurando } from '../ui';

/** Ordem das linhas nas folhas LPC. */
const DIRECOES = ['cima', 'esq', 'baixo', 'dir'] as const;
export type Direcao = (typeof DIRECOES)[number];
/** Quem tem folha de andar em public/assets/chars. */
export const ANDAM = ['andrew', 'ashley', 'silva', 'nunes', 'heitor', 'andy', 'ley'] as const;
export const SENTAM = ['andrew', 'ashley', 'ashley_semlaco', 'silva', 'nunes', 'heitor', 'irene'] as const;

export function criarAnimacoes(cena: Phaser.Scene) {
  for (const q of ANDAM) {
    DIRECOES.forEach((d, l) => {
      cena.anims.create({
        key: `${q}_anda_${d}`, frameRate: 11, repeat: -1,
        frames: cena.anims.generateFrameNumbers(`${q}_walk`, { start: l * 9 + 1, end: l * 9 + 8 }),
      });
      cena.anims.create({
        key: `${q}_para_${d}`, frameRate: 1.4, repeat: -1,
        frames: cena.anims.generateFrameNumbers(`${q}_idle`, { start: l * 2, end: l * 2 + 1 }),
      });
    });
  }
}

const direcaoDe = (dx: number, dy: number): Direcao => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'esq' : 'dir') : dy < 0 ? 'cima' : 'baixo');

export class Personagem extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  direcao: Direcao = 'baixo';
  quem: string;

  constructor(cena: Phaser.Scene, x: number, y: number, quem: string) {
    super(cena, x, y, `${quem}_idle`, 4);
    this.quem = quem;
    cena.add.existing(this);
    cena.physics.world.enable(this);
    // a base dos pés é o que colide
    this.setOrigin(0.5, 0.95).setSize(20, 10).setOffset(22, 51);
    this.parado();
  }

  parado(d: Direcao = this.direcao) {
    this.direcao = d;
    this.anims.timeScale = 1;
    this.anims.play(`${this.quem}_para_${d}`, true);
  }

  anda(dx: number, dy: number, rapido = false) {
    this.direcao = direcaoDe(dx, dy);
    this.anims.play(`${this.quem}_anda_${this.direcao}`, true);
    this.anims.timeScale = rapido ? 1.5 : 1;
  }

  senta(quadro = 8) {
    this.anims.stop();
    this.setTexture(`${this.quem}_sit`, quadro);
  }

  olhaPara(alvo: { x: number; y: number }) {
    this.parado(direcaoDe(alvo.x - this.x, alvo.y - this.y));
  }

  /** Caminhada de cena: vai até o ponto, sem desviar de nada. */
  vaiAte(x: number, y: number, velocidade = 100): Promise<void> {
    const t = Math.hypot(x - this.x, y - this.y);
    if (t < 2) return Promise.resolve();
    this.anda(x - this.x, y - this.y, velocidade > 130);
    return new Promise((pronto) => {
      this.scene.tweens.add({
        targets: this, x, y, duration: (t / velocidade) * 1000,
        onUpdate: () => this.setDepth(this.y),
        onComplete: () => { this.parado(); pronto(); },
      });
    });
  }
}

/** Adaptado do Player do modelo phaser-rpg: mesmo movimento normalizado e o "seletor" à frente do corpo. */
export class Player extends Personagem {
  piso: 'mad' | 'con' = 'mad';
  correndo = false;
  /** segurando uma alavanca: não sai do lugar até soltar */
  preso: string | null = null;
  private proximoPasso = 0;

  constructor(cena: Phaser.Scene, x: number, y: number, quem: string) {
    super(cena, x, y, quem);
  }

  get seletor() {
    const d = { cima: [0, -24], baixo: [0, 16], esq: [-24, -4], dir: [24, -4] }[this.direcao];
    return { x: this.x + d[0], y: this.y + d[1] };
  }

  move(livre: boolean, agora: number) {
    const { body } = this;
    body.setVelocity(0);
    const vai = livre && !this.preso;
    const vx = vai ? Number(segurando.has('dir')) - Number(segurando.has('esq')) : 0;
    const vy = vai ? Number(segurando.has('baixo')) - Number(segurando.has('cima')) : 0;
    this.correndo = false;
    if (!vx && !vy) return this.parado();

    this.correndo = segurando.has('correr');
    body.setVelocity(vx, vy);
    body.velocity.normalize().scale(this.correndo ? 165 : 100);
    this.anda(vx ? vx * 2 : 0, vy, this.correndo);
    if (agora > this.proximoPasso) {
      this.proximoPasso = agora + (this.correndo ? 230 : 360);
      toca(`passo_${this.piso}${Phaser.Math.Between(1, 3)}`, 0.22);
    }
  }
}
