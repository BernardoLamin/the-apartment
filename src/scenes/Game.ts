import Phaser from 'phaser';

import { ambiente, coracao, toca } from '../audio';
import { ALTURA, CENA, LARGURA, PAREDE } from '../constants';
import * as historia from '../historia';
import type { Par } from '../historia/comum';
import { vale } from '../historia/condicao';
import { type Objeto, type Ponte, SALAS, type Sala } from '../historia/salas';
import { ritmo } from '../ritmo';
import { type Direcao, type Personagem, Player } from '../sprites/Personagem';
import { type Parada, Vigia } from '../sprites/Vigia';
import { estado, muda, recomecar, salvar, tem } from '../state';
import { comandos, diario, enquadra, filtro, folego, hud, inventario, menuPausa, ocupado, POR_TOQUE, segurando, sussurro, travado } from '../ui';
import { Escuridao } from './escuridao';

type Imagem = Phaser.GameObjects.Image;
type Caixa = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.StaticBody };
interface Alvo { id: string; x: number; y: number; img?: Imagem; objeto?: Objeto; bloco?: Caixa }
interface Movel { img: Imagem; bloco: Caixa; alvo?: Alvo }
interface Vao { ponte: Ponte; agua: Caixa; chao: Phaser.GameObjects.TileSprite; aberta: boolean }

const SUSSURROS = ['...andy...', 'tem comida na parede', 'ela está atrás de você', 'um, dois, três, quatro', 'abre a porta'];
const PASSO_MOVEL = 32;
const ANGULO: Record<Direcao, number> = { cima: -Math.PI / 2, baixo: Math.PI / 2, esq: Math.PI, dir: 0 };

export class Game extends Phaser.Scene {
  jogador!: Player;
  /** o outro irmão, quando está na sala */
  par: Player | null = null;
  sala!: Sala;
  vigia: Vigia | null = null;
  escondido: Alvo | null = null;
  /** cena montada à mão: ninguém anda nem muda de camada */
  posando = false;
  private npcs = new Map<string, Player>();
  private ox = 0;
  private oy = 0;
  private alvos: Alvo[] = [];
  private moveis: Movel[] = [];
  private vaos: Vao[] = [];
  private corredeiras: Phaser.GameObjects.TileSprite[] = [];
  private pisados = new Set<string>();
  private paredes!: Phaser.Physics.Arcade.StaticGroup;
  private marca!: Phaser.GameObjects.Text;
  private escuridao!: Escuridao;
  private chiado: Imagem | null = null;
  private olhos: Imagem | null = null;
  private sirene: Phaser.GameObjects.Rectangle | null = null;
  private rastro: { x: number; y: number }[] = [];
  private segue = false;
  private relogio = { fome: 0, corre: 0, susto: 0, coracao: 0, forca: 0, visto: 0, ouvido: 0, semAr: 0 };
  private ar = 100;
  private mira = 0;
  private saiu = false;
  private empurrando = false;

  constructor() {
    super(CENA.JOGO);
  }

  create() {
    this.sala = SALAS[estado.sala];
    this.ox = (LARGURA - this.sala.w) / 2;
    this.oy = (ALTURA - this.sala.h) / 2;
    this.alvos = [];
    this.moveis = [];
    this.vaos = [];
    this.corredeiras = [];
    this.pisados.clear();
    this.npcs.clear();
    this.par = this.vigia = this.escondido = this.chiado = this.olhos = null;
    this.saiu = this.posando = this.empurrando = this.segue = false;
    this.ar = 100;
    // os contadores recomeçam a cada sala: evita sustos em sequência logo na entrada
    for (const k in this.relogio) this.relogio[k as 'fome'] = 0;

    this.paredes = this.physics.add.staticGroup();
    this.montarSala();

    this.jogador = this.novo(estado.quem, estado.x, estado.y);
    this.mira = ANGULO.baixo;
    estado.flags.ashley_junto = false;
    const p = historia.par();
    if (p && p.sala === estado.sala) this.porPar(p);

    this.marca = this.add.text(0, 0, POR_TOQUE ? '!' : 'E', { font: '16px VT323', color: '#f1e9dc', backgroundColor: '#8f1d22', padding: { x: 5, y: 0 } })
      .setOrigin(0.5, 1).setDepth(2000).setVisible(false);
    this.escuridao = new Escuridao(this);
    this.sirene = vale(this.sala.sirene ?? 'nunca') ? this.add.rectangle(this.ox, this.oy, this.sala.w, this.sala.h, 0xffffff, 0.13).setOrigin(0).setDepth(1501) : null;

    comandos.interagir = () => this.interagir();
    comandos.inventario = () => void inventario((i) => void historia.usar(this, i));
    comandos.diario = () => void diario();
    comandos.trocar = () => this.trocar();
    comandos.menu = () => void this.pausa();
    comandos.jogadorBaixo = () => this.jogador.active && this.jogador.y > ALTURA * 0.68;

    filtro(this.sala.filtro ?? null);
    folego(null);
    this.somDaSala();
    this.cameras.main.fadeIn(350, 5, 4, 7);
    void historia.aoEntrar(this).catch((e) => console.error(e));
  }

  somDaSala() {
    ambiente(this.sala.som ?? { amb_apto: 0.5, mus_apto: 0.4 });
  }

  // -------------------------------------------------------------- montagem

  private bloco(x: number, y: number, w: number, h: number): Caixa {
    const r = this.add.rectangle(this.ox + x + w / 2, this.oy + y + h / 2, w, h) as Caixa;
    this.paredes.add(r);
    return r;
  }

  private montarSala() {
    const { sala, ox, oy } = this;
    this.add.tileSprite(ox, oy + PAREDE, sala.w, sala.h - PAREDE, sala.piso).setOrigin(0).setDepth(0);
    this.add.tileSprite(ox, oy, sala.w, PAREDE, sala.parede).setOrigin(0).setDepth(1);
    this.add.rectangle(ox, oy + PAREDE, sala.w, 8, 0x000000, 0.35).setOrigin(0).setDepth(2);

    this.bloco(0, 0, sala.w, PAREDE);
    this.bloco(-10, 0, 14, sala.h);
    this.bloco(sala.w - 4, 0, 14, sala.h);
    if (sala.saida) {
      const { x, id } = sala.saida;
      this.bloco(0, sala.h - 6, x - 26, 20);
      this.bloco(x + 26, sala.h - 6, sala.w - x - 26, 20);
      this.bloco(x - 26, sala.h + 14, 52, 8);
      this.add.rectangle(ox + x, oy + sala.h - 3, 52, 14, 0x3a2a28).setDepth(2);
      this.alvos.push({ id, x: ox + x, y: oy + sala.h });
    } else {
      this.bloco(0, sala.h - 6, sala.w, 20);
    }

    for (const [x, y, w, h] of sala.solidos ?? []) this.bloco(x, y, w, h);
    const pontes = sala.pontes ?? [];
    const corre = (x: number, y: number, w: number, h: number) => {
      this.corredeiras.push(this.add.tileSprite(ox + x, oy + y, w, h, 'agua').setOrigin(0).setDepth(1));
      // beirada de pedra, menos onde a água continua
      const borda = (bx: number, by: number, bw: number, bh: number) => this.add.rectangle(ox + bx, oy + by, bw, bh, 0x8d8a9c).setOrigin(0).setDepth(1);
      borda(x - 3, y, 3, h);
      borda(x + w, y, 3, h);
      if (y > PAREDE && !pontes.some((p) => p.y + p.h === y || p.y === y)) borda(x - 3, y - 3, w + 6, 3);
      if (y + h < sala.h && !pontes.some((p) => p.y === y + h || p.y === y)) borda(x - 3, y + h, w + 6, 3);
    };
    for (const { r: [x, y, w, h], se } of sala.agua ?? []) {
      if (!vale(se)) continue;
      corre(x, y, w, h);
      this.bloco(x, y, w, h);
    }
    for (const ponte of pontes) {
      const { x, y, w, h } = ponte;
      corre(x, y, w, h);
      const chao = this.add.tileSprite(ox + x, oy + y, w, h, 'ponte').setOrigin(0).setDepth(2).setVisible(false);
      this.vaos.push({ ponte, chao, agua: this.bloco(x, y, w, h), aberta: false });
    }
    for (const o of sala.objetos) if (vale(o.se)) this.porObjeto(o);
    for (const t of sala.textos ?? []) {
      if (vale(t.se)) this.add.text(ox + t.x, oy + t.y, t.t, { font: '16px VT323', color: t.cor ?? '#2b2633' }).setOrigin(0.5).setDepth(5);
    }
  }

  private porObjeto(o: Objeto) {
    const [x, y] = [this.ox + o.x, this.oy + o.y];
    if (!o.s) {
      this.alvos.push({ id: o.id!, x, y, objeto: o });
      return;
    }
    const [folha, quadro] = o.s.split('#');
    const img = (quadro ? this.add.image(x, y, folha, Number(quadro)) : this.add.image(x, y, 'props', o.s)).setOrigin(0.5, quadro ? 0.95 : 1)
      .setDepth(o.d ?? y).setScale(o.escala ?? 1).setAngle(o.rot ?? 0).setFlipX(o.espelha ?? false);
    if (o.tinta !== undefined) img.setTint(o.tinta);
    if (o.corta) img.setCrop(0, 0, img.width, o.corta);
    if (o.d !== undefined && o.d > 20) img.setDepth(this.oy + o.d);
    if (o.s.startsWith('chiado')) this.chiado = img;
    let bloco: Caixa | undefined;
    if (o.empurra) {
      bloco = this.bloco(o.x - 15, o.y - 31, 30, 30);
    } else if (!o.solto) {
      const [w, h] = [img.displayWidth, Math.min(img.displayHeight * 0.55, img.displayHeight > 80 ? 70 : 26)];
      bloco = this.bloco(o.x - w / 2 + 2, o.y - h, w - 4, h);
    }
    const alvo: Alvo | undefined = o.id ? { id: o.id, x: img.x, y: img.y - (o.solto ? 0 : 8), img, objeto: o, bloco } : undefined;
    if (alvo) this.alvos.push(alvo);
    if (o.empurra) this.moveis.push({ img, bloco: bloco!, alvo });
  }

  /** Some com um objeto (pegou, quebrou, abriu) sem recarregar a sala. */
  tira(id: string) {
    for (const a of this.alvos.filter((b) => b.id === id)) {
      a.img?.destroy();
      a.bloco?.destroy();
    }
    this.alvos = this.alvos.filter((a) => a.id !== id);
  }

  /** Recarrega a sala com o jogador onde está: usado quando uma marca muda o cenário. */
  remonta() {
    this.scene.restart();
  }

  objeto(id: string) {
    return this.alvos.find((a) => a.id === id)?.objeto;
  }

  /** Meia volta numa roda da parede. */
  gira(id: string) {
    for (const { img } of this.alvos.filter((a) => a.id === id)) {
      if (!img) continue;
      if (img.originY === 1) img.setOrigin(0.5).setY(img.y - img.displayHeight / 2);
      this.tweens.add({ targets: img, angle: '+=180', duration: 420, ease: 'Sine.inOut' });
    }
  }

  /** Posição de alguém em coordenadas da sala. */
  xDe(p: Personagem) {
    return p.x - this.ox;
  }

  onde(id: string) {
    const a = this.alvos.find((b) => b.id === id);
    return a && { x: a.x - this.ox, y: a.y - this.oy };
  }

  // --------------------------------------------------------------- pessoas

  private novo(quem: string, x: number, y: number) {
    const p = new Player(this, this.ox + x, this.oy + y, quem);
    p.piso = this.sala.passo;
    p.setDepth(p.y);
    this.physics.add.collider(p, this.paredes);
    return p;
  }

  /** Põe o outro irmão na sala: parado num ponto, ou vindo atrás. */
  porPar(p: Omit<Par, 'sala'>) {
    this.tiraPar();
    estado.flags.ashley_junto = p.quem === 'ashley';
    this.par = this.novo(p.quem, p.x ?? this.jogador.x - this.ox, p.y ?? this.jogador.y - this.oy);
    this.segue = p.segue ?? false;
    this.rastro = [];
    if (this.segue) {
      // sem lugar marcado, sai da porta logo depois de você
      if (p.x === undefined) this.par.setAlpha(0);
      this.par.parado(p.d ?? this.jogador.direcao);
    } else {
      this.par.parado(p.d ?? 'baixo');
      if (!historia.podeTrocar()) {
        this.par.body.setImmovable(true);
        this.physics.add.collider(this.jogador, this.par);
      }
    }
    return this.par;
  }

  tiraPar() {
    estado.flags.ashley_junto = false;
    this.par?.destroy();
    this.par = null;
  }

  /** Qualquer outra pessoa. O id é o nome dela, para conversar. */
  poe(quem: string, x: number, y: number, d: Direcao = 'baixo') {
    this.sai(quem);
    const p = this.novo(quem, x, y);
    p.body.setImmovable(true);
    p.parado(d);
    this.physics.add.collider(this.jogador, p);
    this.npcs.set(quem, p);
    return p;
  }

  npc(quem: string) {
    return this.npcs.get(quem) ?? null;
  }

  sai(quem: string) {
    this.npcs.get(quem)?.destroy();
    this.npcs.delete(quem);
  }

  /** Senta alguém num ponto, na camada pedida (camas, poltronas). */
  sentar(p: Personagem, x: number, y: number, camada: number, quadro = 8) {
    p.body.reset(this.ox + x, this.oy + y);
    p.senta(quadro);
    p.setDepth(camada);
  }

  /** Reposiciona o jogador. */
  leva(x: number, y: number, d: Direcao = 'baixo') {
    this.jogador.body.reset(this.ox + x, this.oy + y);
    this.jogador.parado(d);
    this.rastro = [];
  }

  /** Caminhada de cena, em coordenadas da sala. */
  anda(p: Personagem, x: number, y: number, velocidade?: number) {
    return p.vaiAte(this.ox + x, this.oy + y, velocidade);
  }

  porVigia(quem: string, rota: Parada[]) {
    this.vigia?.destroy();
    this.vigia = new Vigia(this, quem, rota.map((p) => ({ ...p, x: this.ox + p.x, y: this.oy + p.y })));
    return this.vigia;
  }

  tiraVigia() {
    this.vigia?.destroy();
    this.vigia = null;
    folego(null);
  }

  /** Faz os olhos da Entidade aparecerem num ponto da sala. */
  abrirOlhos(x: number, y: number, escala = 2, some = false) {
    this.olhos?.destroy();
    const o = this.olhos = this.add.image(this.ox + x, this.oy + y, 'olhos').setScale(escala, 0).setDepth(1600);
    this.tweens.add({ targets: o, scaleY: escala, duration: some ? 120 : 900, yoyo: some, hold: 700, onComplete: () => some && o.destroy() });
  }

  fecharOlhos() {
    this.olhos?.destroy();
    this.olhos = null;
  }

  /** Passa o controle para o outro irmão. */
  trocar() {
    if (!this.par || !historia.podeTrocar() || ocupado()) return;
    [this.jogador, this.par] = [this.par, this.jogador];
    this.par.body.setVelocity(0);
    this.par.parado();
    estado.quem = this.jogador.quem as 'andrew';
    toca('clique', 0.5);
  }

  // ------------------------------------------------------------- interação

  /** O alvo mais próximo do ponto à frente do jogador. */
  private alvo(): Alvo | null {
    const s = this.jogador.seletor;
    const lista = [...this.alvos];
    if (this.par && this.par.alpha > 0.5) lista.push({ id: this.par.quem, x: this.par.x, y: this.par.y });
    for (const [id, p] of this.npcs) lista.push({ id, x: p.x, y: p.y });
    let melhor: Alvo | null = null;
    let dist = 34;
    for (const a of lista) {
      const meia = (a.img?.displayWidth ?? 24) / 2 - 8;
      const dx = Math.max(0, Math.abs(a.x - s.x) - Math.max(0, meia));
      const d = Math.hypot(dx, a.y - s.y);
      if (d < dist && historia.disponivel(a.id)) {
        dist = d;
        melhor = a;
      }
    }
    return melhor;
  }

  private interagir() {
    if (this.saiu || this.empurrando) return;
    if (this.escondido) return this.sairDoArmario();
    if (this.jogador.preso) {
      this.jogador.preso = null;
      toca('alavanca', 0.4, 0.8);
      return;
    }
    const a = this.alvo();
    if (!a) return;
    if (a.objeto?.esconde) return this.entrarNoArmario(a);
    const p = a.id === this.par?.quem ? this.par : this.npcs.get(a.id);
    if (p && !p.texture.key.endsWith('_sit') && !p.preso) p.olhaPara(this.jogador);
    void historia.interagir(this, a.id).catch((e) => console.error(e));
  }

  irPara(sala: string, x: number, y: number, som = 'porta_abre') {
    if (this.saiu) return;
    this.saiu = true;
    if (som) toca(som, 0.6);
    void travado(() => new Promise<void>((pronto) => {
      const vai = () => {
        Object.assign(estado, { sala, x, y });
        if (!/acordar$|fim$/.test(estado.passo)) salvar('auto');
        pronto();
        this.scene.restart();
      };
      // a cena pode já ter escurecido a tela
      const { fadeEffect } = this.cameras.main;
      if (fadeEffect.direction && fadeEffect.isComplete) return vai();
      this.cameras.main.fadeOut(Math.max(1, 260 * ritmo.fator), 5, 4, 7);
      this.cameras.main.once('camerafadeoutcomplete', vai);
    }));
  }

  irTitulo() {
    recomecar();
    this.scene.start(CENA.TITULO);
  }

  private async pausa() {
    const r = await menuPausa();
    if (r === 'carregou') this.scene.restart();
    if (r === 'titulo') this.irTitulo();
  }

  // ------------------------------------------------------ armário e vigia

  private entrarNoArmario(a: Alvo) {
    this.escondido = a;
    toca('porta_fecha', 0.35, 1.3);
    this.jogador.setVisible(false);
    this.par?.setVisible(false);
    this.ar = 100;
    this.relogio.ouvido = this.relogio.visto = 0;
  }

  sairDoArmario() {
    if (!this.escondido) return;
    this.escondido = null;
    toca('porta_abre', 0.35, 1.3);
    this.jogador.setVisible(true);
    this.par?.setVisible(true);
    folego(null);
  }

  private vigiar(delta: number) {
    const v = this.vigia!;
    const r = this.relogio;
    const j = this.jogador;
    const solidos = (this.paredes.getChildren() as Caixa[]).map((c) => c.getBounds());
    const ve = v.ronda(delta, this.escondido ? null : { x: j.x, y: j.y, barulho: j.correndo }, solidos);
    r.visto = ve ? r.visto + delta : Math.max(0, r.visto - delta / 2);
    if (this.escondido) {
      // dentro do armário: ele passa perto e escuta quem respira
      const perto = Math.hypot(v.x - this.escondido.x, v.y - this.escondido.y);
      const prende = segurando.has('correr') && r.semAr <= 0;
      this.ar = Phaser.Math.Clamp(this.ar + (prende ? -delta / 42 : delta / 20), 0, 100);
      if (this.ar <= 0) r.semAr = 900;
      r.semAr = Math.max(0, r.semAr - delta);
      r.ouvido = perto < 96 && !prende ? r.ouvido + delta : Math.max(0, r.ouvido - delta);
      folego(this.ar, perto < 130, prende);
    }
    if (r.visto > 420 || r.ouvido > 900) {
      r.visto = r.ouvido = 0;
      this.sairDoArmario();
      void historia.interagir(this, 'pego').catch((e) => console.error(e));
    }
  }

  // ---------------------------------------------------- móveis e alavancas

  /** Andar contra um móvel solto por um instante faz ele deslizar uma casa. */
  private empurrar(delta: number) {
    const j = this.jogador;
    const v = j.body.velocity;
    const r = this.relogio;
    if (!this.moveis.length || !!v.x === !!v.y) { r.forca = 0; return; }
    const [dx, dy] = [Math.sign(v.x), Math.sign(v.y)];
    const c = j.body;
    const m = this.moveis.find(({ bloco: { body: b } }) => (dx
      ? c.bottom > b.y + 3 && c.y < b.bottom - 3 && Math.abs(dx > 0 ? b.x - c.right : c.x - b.right) < 3
      : c.right > b.x + 3 && c.x < b.right - 3 && Math.abs(dy > 0 ? b.y - c.bottom : c.y - b.bottom) < 3));
    if (!m) { r.forca = 0; return; }
    if ((r.forca += delta) < 170) return;
    r.forca = -350;
    const b = m.bloco.body;
    const novo = new Phaser.Geom.Rectangle(b.x + dx * PASSO_MOVEL + 3, b.y + dy * PASSO_MOVEL + 3, b.width - 6, b.height - 6);
    const preso = (this.paredes.getChildren() as Caixa[]).some((o) => o !== m.bloco && Phaser.Geom.Rectangle.Overlaps(novo, new Phaser.Geom.Rectangle(o.body.x, o.body.y, o.body.width, o.body.height)));
    if (preso) return toca('madeira', 0.25, 0.8);
    r.forca = 0;
    this.empurrando = true;
    toca('arrasta', 0.5, Phaser.Math.FloatBetween(0.9, 1.1));
    m.bloco.setPosition(m.bloco.x + dx * PASSO_MOVEL, m.bloco.y + dy * PASSO_MOVEL);
    b.updateFromGameObject();
    j.body.setVelocity(0);
    j.anda(dx, dy);
    this.tweens.add({
      targets: [m.img, j, ...(m.alvo ? [m.alvo] : [])], x: `+=${dx * PASSO_MOVEL}`, y: `+=${dy * PASSO_MOVEL}`, duration: 240,
      onUpdate: () => m.img.setDepth(m.img.y),
      onComplete: () => { this.empurrando = false; },
    });
  }

  private moverPontes() {
    const segura = [this.jogador.preso, this.par?.preso];
    const baixa = (a: string) => segura.includes(a) || !!estado.flags[`travou_${a}`];
    for (const a of this.alvos) if (a.id.startsWith('alavanca')) a.img?.setFlipX(baixa(a.id));
    for (const v of this.vaos) {
      const { x, y, w, h } = v.ponte;
      const area = new Phaser.Geom.Rectangle(this.ox + x - 6, this.oy + y - 4, w + 12, h + 12);
      const emCima = [this.jogador, this.par].some((p) => p && v.aberta && area.contains(p.x, p.y));
      const quer = emCima || v.ponte.por.some(baixa);
      if (quer === v.aberta) continue;
      v.aberta = quer;
      v.agua.body.enable = !quer;
      v.chao.setVisible(quer);
      toca('portao', 0.35, quer ? 1.15 : 0.9);
    }
  }

  /** O outro irmão refaz o seu caminho, mais perto ou mais longe conforme a confiança. */
  private seguir(delta: number) {
    const p = this.par!;
    const j = this.jogador;
    const r = this.rastro;
    const u = r[r.length - 1] ?? p;
    if (Math.hypot(j.x - u.x, j.y - u.y) > 3) r.push({ x: j.x, y: j.y });
    if (p.alpha === 0 && r.length > 4) this.tweens.add({ targets: p, alpha: 1, duration: 200 });
    let falta = 0;
    let de: { x: number; y: number } = p;
    for (const q of r) { falta += Math.hypot(q.x - de.x, q.y - de.y); de = q; }
    const longe = estado.confianca >= 60 ? 26 : estado.confianca >= 35 ? 40 : 58;
    let passo = Math.min(falta - longe, ((falta > longe + 50 ? 190 : 125) * delta) / 1000);
    if (passo <= 0.2) {
      if (p.anims.currentAnim?.key.includes('_anda_')) p.olhaPara(j);
      p.setDepth(p.y);
      return;
    }
    const antes = { x: p.x, y: p.y };
    while (passo > 0 && r.length) {
      const d = Math.hypot(r[0].x - p.x, r[0].y - p.y);
      if (d <= passo) {
        p.setPosition(r[0].x, r[0].y);
        r.shift();
        passo -= d;
      } else {
        p.setPosition(p.x + ((r[0].x - p.x) / d) * passo, p.y + ((r[0].y - p.y) / d) * passo);
        passo = 0;
      }
    }
    p.anda(p.x - antes.x, p.y - antes.y, falta > longe + 50);
    p.setDepth(p.y);
  }

  // ---------------------------------------------------------------- quadro

  update(agora: number, delta: number) {
    if (this.saiu) return;
    const livre = !ocupado() && !this.empurrando;
    const j = this.jogador;
    if (!this.posando && !this.empurrando) {
      j.move(livre && !this.escondido, agora);
      if (livre) this.empurrar(delta);
    }
    if (!this.posando) {
      j.setDepth(j.y);
      if (this.par && this.segue && !this.escondido) this.seguir(delta);
      else this.par?.setDepth(this.par.y);
    }
    enquadra(j.x, this.ox, this.ox + this.sala.w);
    estado.x = Math.round(j.x - this.ox);
    estado.y = Math.round(j.y - this.oy);

    this.marcar(livre, agora);
    if (this.vaos.length) this.moverPontes();
    for (const c of this.corredeiras) c.tilePositionY -= delta * 0.012;
    if (livre && this.vigia) this.vigiar(delta);
    if (livre) this.pisar();

    // andar para fora da sala pela abertura de baixo
    const s = this.sala.saida;
    if (livre && s && estado.y > this.sala.h - 1) {
      j.y -= 10;
      j.parado('cima');
      void historia.interagir(this, s.id).catch((e) => console.error(e));
    }

    if (livre) this.corpo(delta);
    if (this.chiado) this.chiado.setFrame(`chiado${Math.floor(agora / 90) % 3}`);
    this.iluminar(agora, delta);
    hud(/acordar$|fim$/.test(estado.passo) ? null : historia.objetivo(), historia.podeTrocar());
  }

  private marcar(livre: boolean, agora: number) {
    const j = this.jogador;
    const a = !livre ? null : this.escondido ?? (j.preso ? null : this.alvo());
    this.marca.setVisible(!!a);
    if (!a) return;
    const alto = !a.img ? 52 : 14;
    this.marca.setPosition(a.x, Math.min(a.y - alto, j.y - 54) + Math.sin(agora / 250) * 2);
  }

  private pisar() {
    for (const { r: [x, y, w, h], id, se } of this.sala.gatilhos ?? []) {
      if (this.pisados.has(id) || estado.flags[`pisou_${id}`] || estado.x < x || estado.x > x + w || estado.y < y || estado.y > y + h || !vale(se)) continue;
      this.pisados.add(id);
      void historia.interagir(this, id).catch((e) => console.error(e));
      return;
    }
  }

  /** Fome, cansaço e o que acontece quando eles acabam. */
  private corpo(delta: number) {
    const r = this.relogio;
    estado.segundos += delta / 1000;
    if (estado.quem !== 'andrew' || this.sala.filtro) return;
    if ((r.fome += delta) > (estado.flags.c2 ? 15000 : 9000)) {
      r.fome = 0;
      muda({ fome: -1, sanidade: estado.fome === 0 ? -1 : 0 });
    }
    if (this.jogador.correndo && (r.corre += delta) > 1500) {
      r.corre = 0;
      muda({ sanidade: -1 });
    }
    const mal = estado.fome < 10 || estado.sanidade < 35;
    if (mal && (r.susto += delta) > 14000) {
      r.susto = Phaser.Math.Between(0, 5000);
      sussurro(Phaser.Utils.Array.GetRandom(SUSSURROS));
      this.abrirOlhos(Phaser.Math.Between(50, this.sala.w - 50), PAREDE - 30, 1.5, true);
      toca('entidade', 0.18);
    }
    if (estado.sanidade < 30 && (r.coracao += delta) > 1300) {
      r.coracao = 0;
      coracao();
    }
  }

  private iluminar(agora: number, delta: number) {
    const { sala, ox, oy, jogador: j } = this;
    const pavor = estado.quem === 'andrew' && !sala.filtro ? (100 - estado.sanidade) / 700 : 0;
    const fundo = sala.acesa && vale(sala.acesa.se) ? sala.acesa.escuro : sala.escuro;
    const furos = sala.luzes.filter((l) => vale(l.se)).map((l) => {
      const p = l.pisca ?? 0;
      // tremor contínuo + apagões curtos nas lâmpadas ruins
      const falha = p > 0.3 && Math.sin(agora / 700 + l.x) > 0.93 ? 0.3 : 1;
      return { x: ox + l.x, y: oy + l.y, r: l.r * 1.25, f: (0.95 - p * 0.4 * (0.5 + 0.5 * Math.sin(agora / 90 + l.x))) * falha };
    });
    if (sala.saida) furos.push({ x: ox + sala.saida.x, y: oy + sala.h - 4, r: 56, f: 0.6 });
    const cones = [];
    if (this.escondido) {
      // só a fresta do armário
      furos.push({ x: this.escondido.x, y: this.escondido.y - 8, r: 74, f: 0.55 });
    } else {
      const lanterna = tem('lanterna') && estado.quem === 'andrew' && fundo > 0.79 && !sala.filtro;
      this.mira += Phaser.Math.Angle.Wrap(ANGULO[j.direcao] - this.mira) * Math.min(1, delta / 90);
      furos.push({ x: j.x, y: j.y - 22, r: fundo > 0.96 ? 58 : 92, f: 0.72 });
      if (lanterna) cones.push({ x: j.x, y: j.y - 18, r: 230, f: 0.95, ang: this.mira, abre: 0.5 });
      if (this.par && historia.podeTrocar()) {
        furos.push({ x: this.par.x, y: this.par.y - 22, r: 70, f: 0.6 });
        if (tem('lanterna') && this.par.quem === 'andrew') cones.push({ x: this.par.x, y: this.par.y - 18, r: 230, f: 0.95, ang: ANGULO[this.par.direcao], abre: 0.5 });
      }
    }
    if (this.vigia) {
      const { luz } = this.vigia;
      cones.push(luz);
      furos.push({ x: luz.x, y: luz.y, r: 60, f: 0.7 });
    }
    this.sirene?.setFillStyle(Math.sin(agora / 170) > 0 ? 0xff2a3a : 0x2a5aff, 0.07 + 0.08 * Math.abs(Math.sin(agora / 170)));
    this.escuridao.desenha(Math.min(this.escondido ? 0.97 : 0.985, fundo + pavor), furos, cones);
  }
}
