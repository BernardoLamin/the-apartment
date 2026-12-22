import type Phaser from 'phaser';

import { ALTURA, LARGURA } from '../constants';

export interface Furo { x: number; y: number; r: number; f: number }
export interface Cone extends Furo { ang: number; abre: number }

/** Escuridão desenhada em baixa resolução, com buracos e fachos de luz recortados. */
export class Escuridao {
  private tela: Phaser.Textures.CanvasTexture;
  private w = LARGURA / 4;
  private h = ALTURA / 4;

  constructor(cena: Phaser.Scene) {
    if (cena.textures.exists('escuro')) cena.textures.remove('escuro');
    this.tela = cena.textures.createCanvas('escuro', this.w, this.h)!;
    cena.add.image(0, 0, 'escuro').setOrigin(0).setScale(4).setDepth(1500);
  }

  desenha(fundo: number, furos: Furo[], cones: Cone[]) {
    const { context: c } = this.tela;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, this.w, this.h);
    c.fillStyle = `rgba(6,4,12,${fundo})`;
    c.fillRect(0, 0, this.w, this.h);
    c.globalCompositeOperation = 'destination-out';
    const luz = ({ x, y, r, f }: Furo) => {
      const g = c.createRadialGradient(x / 4, y / 4, 0, x / 4, y / 4, r / 4);
      g.addColorStop(0, `rgba(0,0,0,${f})`);
      g.addColorStop(0.55, `rgba(0,0,0,${f * 0.6})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      return g;
    };
    for (const p of furos) {
      c.fillStyle = luz(p);
      c.fillRect((p.x - p.r) / 4, (p.y - p.r) / 4, p.r / 2, p.r / 2);
    }
    for (const p of cones) {
      c.fillStyle = luz(p);
      c.beginPath();
      c.moveTo(p.x / 4, p.y / 4);
      c.arc(p.x / 4, p.y / 4, p.r / 4, p.ang - p.abre, p.ang + p.abre);
      c.closePath();
      c.fill();
    }
    this.tela.refresh();
  }
}
