import { Scene } from 'phaser';

import { iniciarAudio, SONS } from '../audio';
import { CENA } from '../constants';
import { SALAS } from '../historia/salas';
import { ANDAM, criarAnimacoes, SENTAM } from '../sprites/Personagem';

export class Boot extends Scene {
  constructor() {
    super(CENA.BOOT);
  }

  preload() {
    const barra = this.add.rectangle(320, 192, 1, 4, 0x8f1d22);
    this.load.on('progress', (p: number) => barra.setSize(Math.max(1, 260 * p), 4));
    this.load.setPath('./assets/');
    this.load.atlas('props', 'props.png', 'props.json');
    this.load.image('olhos', 'chars/olhos.png');
    const folha = (n: string) => this.load.spritesheet(n, `chars/${n}.png`, { frameWidth: 64, frameHeight: 64 });
    for (const q of ANDAM) { folha(`${q}_walk`); folha(`${q}_idle`); }
    for (const q of SENTAM) folha(`${q}_sit`);
    const tex = new Set(['agua', 'ponte', ...Object.values(SALAS).flatMap((s) => [s.parede, s.piso])]);
    for (const t of tex) this.load.image(t, `tex/${t}.png`);
    for (const s of SONS) this.load.audio(s, `som/${s}.mp3`);
  }

  create() {
    criarAnimacoes(this);
    iniciarAudio(this.sound);
    this.scene.start(CENA.TITULO);
  }
}
