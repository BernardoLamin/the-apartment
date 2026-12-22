import '@fontsource/vt323';
import '@fontsource/rock-salt/latin.css';
import './style.css';

import Phaser from 'phaser';

import { ROTEIRO } from './historia/roteiro';
import { SALAS } from './historia/salas';
import { ritmo } from './ritmo';
import { Boot, Game, Titulo } from './scenes';
import { estado, type Estado } from './state';
import { guardadas, ocupado } from './ui';

// Configuração herdada do modelo remarkablegames/phaser-rpg (MIT)
const jogo = new Phaser.Game({
  parent: 'canvas',
  width: 640,
  height: 384,
  title: 'The Apartment: No Way Out',
  scene: [Boot, Titulo, Game],
  physics: { default: 'arcade', arcade: { debug: false } },
  disableContextMenu: true,
  backgroundColor: '#050407',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  pixelArt: true,
  banner: false,
});

// ganchos usados por tests/jogar.mjs
Object.assign(window, { __jogo: jogo, __carrega: (e: Partial<Estado>) => Object.assign(estado, e), __imagens: guardadas, __ritmo: ritmo, __ocupado: ocupado, __roteiro: ROTEIRO, __salas: SALAS });
