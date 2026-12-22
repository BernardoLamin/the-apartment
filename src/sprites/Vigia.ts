import Phaser from 'phaser';

import { Personagem } from './Personagem';

export interface Parada { x: number; y: number; espera?: number; olha?: number }

const ALCANCE = 172;
const ABRE = 0.42;

/** Alguém que faz ronda com um lampião: vê o que está no facho e escuta quem corre. */
export class Vigia extends Personagem {
  /** ângulo do olhar, em radianos */
  ang = Math.PI / 2;
  parado_ms = 0;
  private rota: Parada[];
  private i = 0;
  private cone: Phaser.GameObjects.Graphics;

  constructor(cena: Phaser.Scene, quem: string, rota: Parada[]) {
    super(cena, rota[0].x, rota[0].y, quem);
    this.rota = rota;
    this.cone = cena.add.graphics().setDepth(1501);
  }

  get luz() {
    return { x: this.x, y: this.y - 24, r: ALCANCE * 1.15, ang: this.ang, abre: ABRE, f: 0.85 };
  }

  /** Anda um pouco da ronda. Devolve true quando está vendo o alvo. */
  ronda(delta: number, alvo: { x: number; y: number; barulho: boolean } | null, solidos: Phaser.Geom.Rectangle[]): boolean {
    const p = this.rota[this.i];
    const [dx, dy] = [p.x - this.x, p.y - this.y];
    const falta = Math.hypot(dx, dy);
    let quer = this.ang;
    if (falta > 2) {
      const passo = Math.min(falta, (52 * delta) / 1000);
      this.x += (dx / falta) * passo;
      this.y += (dy / falta) * passo;
      this.anda(dx, dy);
      quer = Math.atan2(dy, dx);
      this.parado_ms = 0;
    } else {
      this.parado_ms += delta;
      // parado, ele varre o lugar com a luz: vai para um lado, volta e passa pelo outro
      quer = (p.olha ?? this.ang) + (p.olha === undefined ? 0 : Math.sin(this.parado_ms / 260) * 0.55);
      this.parado(Math.abs(Math.cos(quer)) > Math.abs(Math.sin(quer)) ? (Math.cos(quer) < 0 ? 'esq' : 'dir') : Math.sin(quer) < 0 ? 'cima' : 'baixo');
      if (this.parado_ms > (p.espera ?? 120)) {
        this.i = (this.i + 1) % this.rota.length;
        this.parado_ms = 0;
      }
    }
    const longe = alvo ? Math.hypot(alvo.x - this.x, alvo.y - this.y) : Infinity;
    if (alvo?.barulho && longe < 150) quer = Math.atan2(alvo.y - this.y, alvo.x - this.x);
    this.ang += Phaser.Math.Angle.Wrap(quer - this.ang) * Math.min(1, delta / 160);
    this.setDepth(this.y);
    this.cone.clear().fillStyle(0xffc878, 0.09).slice(this.x, this.y - 24, ALCANCE, this.ang - ABRE, this.ang + ABRE).fillPath();
    if (!alvo) return false;
    const a = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(alvo.y - this.y, alvo.x - this.x) - this.ang));
    if (longe > ALCANCE || (a > ABRE && longe > 22)) return false;
    const linha = new Phaser.Geom.Line(this.x, this.y - 4, alvo.x, alvo.y - 4);
    return !solidos.some((r) => Phaser.Geom.Intersects.LineToRectangle(linha, r));
  }

  override destroy(tudo?: boolean) {
    this.cone.destroy();
    super.destroy(tudo);
  }
}
