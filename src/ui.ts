/** Interface em HTML por cima do canvas: diálogo, escolhas, inventário, cadeado, menus e toque. */
import { ajustarVolume, toca } from './audio';
import { PRESETS } from './historia/capitulos';
import { REGISTRA } from './telemetria';
import { vale } from './historia/condicao';
import { renomear, SEGUNDOS_ESCOLHA } from './historia/config';
import { LEMBRANCAS } from './historia/lembrancas-lista';
import { missoes } from './historia/missoes';
import { ROTEIRO, type Fala } from './historia/roteiro';
import { SALAS } from './historia/salas';
import { espera } from './ritmo';
import {
  type Capitulo, capituloDe, carregar, CHAVES, estado, type Final, finaisVistos, type Item, lerSave, opcoes, rotaAtual, salvar, salvarOpcoes, type Vaga, VAGAS,
} from './state';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const raiz = $('#ui');
export const POR_TOQUE = matchMedia('(hover: none) and (pointer: coarse)').matches;

export const ITENS: Record<Item, { nome: string; texto: string; usa?: string }> = {
  lata: { nome: 'Lata de comida', texto: 'Sem rótulo. A última.', usa: 'Comer' },
  lata_aberta: { nome: 'Lata vazia', texto: 'Você ainda raspa o fundo às vezes.' },
  calmante: { nome: 'Calmantes da mãe', texto: 'Quase cheio. O nome dela no rótulo.' },
  chave: { nome: 'Chave enferrujada', texto: 'Do quarto dos pais.' },
  bilhete: { nome: 'Bilhete da mãe', texto: '"Vocês já são adultos. Se virem."' },
  fita: { nome: 'Recado do pai', texto: '"A combinação é o ano em que a gente virou quatro."' },
  comida: { nome: 'Sacola de comida', texto: 'Arroz, feijão, o que deu para juntar.', usa: 'Comer' },
  lanterna: { nome: 'Lanterna', texto: 'Do 303. Acende sozinha onde é escuro.' },
  plano: { nome: 'Plano rasgado', texto: '"Dia 23, 4h. Escada, porão, esgoto. MOCHILAS: 3. Eu, o Andrew e..." O resto foi arrancado.' },
  metade: { nome: 'A outra metade', texto: '"...e a irmã dele."' },
  chaves: { nome: 'Chaves da síndica', texto: 'Um molho pesado. Tem uma etiqueta para cada andar.' },
  caderno: { nome: 'Caderno da Dona Irene', texto: 'Um dia por página. Falta uma: a do Dia 23.' },
  latas: { nome: 'Duas latas', texto: 'Pêssego. O bilhete dizia "para os meninos do 301".', usa: 'Comer' },
  mapa: { nome: 'Mapa do tesouro', texto: 'Giz de cera, de uma criança do 304. O tesouro fica no porão. "Primeiro o SOL, depois o MAR, depois o CARRO DE BOMBEIRO."' },
  pilhas: { nome: 'Pilhas', texto: 'De um robô de brinquedo. Ainda têm carga.' },
  carta: { nome: 'Carta do pai', texto: 'Postada no Dia 9. O envelope está fechado.', usa: 'Abrir' },
  carta_silva: { nome: 'Carta para o 302', texto: 'Remetente: Marina Silva. "Pai, atende o telefone."' },
  coleira: { nome: 'Coleira', texto: 'Uma plaquinha: "FAROFA, 304".' },
  corda: { nome: 'Corda', texto: 'Oito metros. O pai comprou para um acampamento que não teve.' },
  pe_cabra: { nome: 'Pé de cabra', texto: 'Abre o que não quer abrir.' },
  fosforos: { nome: 'Fósforos', texto: 'Seis palitos.' },
  foto: { nome: 'Foto da praia', texto: 'Colada com fita. Dois rostos inteiros.' },
  coelho: { nome: 'Coelho de pano', texto: 'Da Ley. Tem uma orelha costurada pelo Andy, torta.' },
  casaco: { nome: 'Capa amarela', texto: 'Um tamanho para duas pessoas, se ninguém se mexer muito.' },
  registro: { nome: 'Registro azul', texto: 'A roda de uma válvula. Gelada.' },
};

raiz.innerHTML = `
  <div id="hud" hidden>
    <strong id="hud-nome"></strong>
    <label class="barra fome"><span>Fome</span><i><b></b></i></label>
    <label class="barra sanidade"><span>Sanidade</span><i><b></b></i></label>
  </div>
  <p id="objetivo" hidden></p>
  <nav id="atalhos" hidden>
    <button id="bt-troca" type="button" hidden>Trocar</button><button id="bt-inv" type="button">Itens</button><button id="bt-diario" type="button">Diário</button><button id="bt-menu" type="button">Menu</button>
  </nav>
  <div id="folego" hidden><span>Fôlego</span><i><b></b></i><small></small></div>
  <p id="aviso" role="status" hidden></p>
  <p id="sussurro" aria-hidden="true" hidden></p>
  <figure id="cena" hidden><img alt="" /></figure>
  <section id="dialogo" hidden>
    <img id="rosto" alt="" /><div><h2 id="quem"></h2><p id="fala"></p><span id="seta" aria-hidden="true">▼</span></div>
  </section>
  <section id="escolha" hidden><div id="tempo"><b></b></div><div id="lista"></div></section>
  <section id="painel" hidden></section>
  <section id="preto" hidden></section>`;

const el = {
  hud: $('#hud'), objetivo: $('#objetivo'), atalhos: $('#atalhos'), aviso: $('#aviso'), sussurro: $('#sussurro'),
  cena: $('#cena'), dialogo: $('#dialogo'), rosto: $<HTMLImageElement>('#rosto'), quem: $('#quem'), fala: $('#fala'),
  escolha: $('#escolha'), tempo: $('#tempo'), lista: $('#lista'), painel: $('#painel'), preto: $('#preto'),
};

/** Quantas janelas estão abertas; o jogador só anda quando é zero. */
let travas = 0;
export const ocupado = () => travas > 0;
export async function travado<T>(f: () => Promise<T>): Promise<T> {
  travas++;
  try {
    return await f();
  } finally {
    travas--;
  }
}

// ------------------------------------------------------------------- entrada

const TECLA: Record<string, string> = {
  w: 'cima', arrowup: 'cima', s: 'baixo', arrowdown: 'baixo', a: 'esq', arrowleft: 'esq', d: 'dir', arrowright: 'dir',
  shift: 'correr',
};
export const segurando = new Set<string>();
let acao: (() => void) | null = null;
/** Definido pela cena: o que E, TAB, J, Q e ESC fazem durante a exploração. */
export const comandos = { interagir: () => {}, inventario: () => {}, diario: () => {}, trocar: () => {}, menu: () => {}, jogadorBaixo: () => false };

export function botaoAcao() {
  if (acao) acao();
  else if (!ocupado()) comandos.interagir();
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  const emCampo = e.target instanceof HTMLInputElement;
  if (emCampo && (e.target as HTMLInputElement).type === 'text' && !/^(escape|arrowup|arrowdown)$/.test(k)) return; // digitando o nick
  if (TECLA[k]) {
    segurando.add(TECLA[k]);
    if (k.startsWith('arrow') && !emCampo) e.preventDefault();
    if (!el.escolha.hidden || !el.painel.hidden) focar(k);
    return;
  }
  if (e.repeat) {
    if (k === 'tab' || k === ' ') e.preventDefault();
    return;
  }
  if (k === 'e' || k === ' ' || k === 'enter') {
    const f = document.activeElement;
    if (f instanceof HTMLButtonElement && raiz.contains(f) && f.offsetParent) {
      if (k === 'e') f.click();
      return;
    }
    if (emCampo) return;
    e.preventDefault();
    botaoAcao();
  } else if ((k === 'tab' || k === 'i') && !el.hud.hidden && !$('#bt-inv').hidden && (!ocupado() || el.painel.dataset.tipo === 'inv')) {
    e.preventDefault();
    if (el.painel.dataset.tipo === 'inv') fecharPainel();
    else comandos.inventario();
  } else if (k === 'j' && !el.hud.hidden && (!ocupado() || el.painel.dataset.tipo === 'diario')) {
    if (el.painel.dataset.tipo === 'diario') fecharPainel();
    else comandos.diario();
  } else if (k === 'q' && !ocupado()) {
    comandos.trocar();
  } else if (k === 'escape') {
    if (el.painel.dataset.fecha) fecharPainel();
    else if (!ocupado() && !el.hud.hidden) comandos.menu();
  }
});
addEventListener('keyup', (e) => segurando.delete(TECLA[e.key.toLowerCase()]));
addEventListener('blur', () => segurando.clear());

function focar(k: string) {
  const bs = [...raiz.querySelectorAll<HTMLElement>('#escolha:not([hidden]) button, #painel:not([hidden]) :is(button, input)')];
  if (!bs.length || document.activeElement instanceof HTMLInputElement && /left|right/.test(k)) return;
  const i = bs.indexOf(document.activeElement as HTMLElement);
  const passo = TECLA[k] === 'cima' || TECLA[k] === 'esq' ? -1 : 1;
  bs[(i + passo + bs.length) % bs.length].focus();
}

el.dialogo.addEventListener('click', () => acao?.());
el.preto.addEventListener('click', () => acao?.());
$('#bt-inv').addEventListener('click', () => !ocupado() && comandos.inventario());
$('#bt-diario').addEventListener('click', () => !ocupado() && comandos.diario());
$('#bt-troca').addEventListener('click', () => !ocupado() && comandos.trocar());
$('#bt-menu').addEventListener('click', () => !ocupado() && comandos.menu());

// tocar em qualquer ponto do jogo também passa a fala (o Phaser engole o 'click' do toque; 'pointerup' chega)
$('#canvas').addEventListener('pointerup', () => acao?.());

// controles de toque, flutuando sobre o jogo: o direcional nasce onde o polegar encosta
const toque = $('#toque');
toque.innerHTML = `<div class="area" aria-label="Andar"></div><div class="direcional" aria-hidden="true"><i></i></div>
  <button type="button" class="correr" data-d="correr">Correr</button><button type="button" class="trocar" hidden>Trocar</button><button type="button" class="agir" data-acao>Agir</button>`;
const area = toque.querySelector<HTMLElement>('.area')!;
const direcional = toque.querySelector<HTMLElement>('.direcional')!;
const bolinha = direcional.querySelector('i')!;
const RAIO = 42;
let centro: { x: number; y: number; id: number } | null = null;

function solta() {
  centro = null;
  for (const d of ['cima', 'baixo', 'esq', 'dir']) segurando.delete(d);
  direcional.classList.remove('ativo');
  direcional.style.translate = bolinha.style.translate = '';
}
area.addEventListener('pointerdown', (e) => {
  if (centro) return;
  e.preventDefault();
  area.setPointerCapture(e.pointerId);
  centro = { x: e.clientX, y: e.clientY, id: e.pointerId };
  const r = direcional.getBoundingClientRect();
  direcional.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2}px`;
  direcional.classList.add('ativo');
});
area.addEventListener('pointermove', (e) => {
  if (e.pointerId !== centro?.id) return;
  const [dx, dy] = [e.clientX - centro.x, e.clientY - centro.y];
  const t = Math.hypot(dx, dy);
  const k = Math.min(1, RAIO / (t || 1));
  bolinha.style.translate = `${dx * k}px ${dy * k}px`;
  // oito direções; perto do centro, parado
  const liga = (d: string, sim: boolean) => (sim ? segurando.add(d) : segurando.delete(d));
  const vale = (v: number) => t > 10 && v / t > 0.38;
  liga('dir', vale(dx)); liga('esq', vale(-dx)); liga('baixo', vale(dy)); liga('cima', vale(-dy));
});
for (const fim of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
  area.addEventListener(fim, (e) => { if (e.pointerId === centro?.id) solta(); });
}
const correr = toque.querySelector<HTMLElement>('.correr')!;
correr.addEventListener('pointerdown', (e) => { e.preventDefault(); correr.setPointerCapture(e.pointerId); segurando.add('correr'); });
for (const fim of ['pointerup', 'pointercancel', 'lostpointercapture']) correr.addEventListener(fim, () => segurando.delete('correr'));
toque.querySelector('[data-acao]')!.addEventListener('click', () => botaoAcao());
const trocar = toque.querySelector<HTMLElement>('.trocar')!;
trocar.addEventListener('click', () => !ocupado() && comandos.trocar());
toque.addEventListener('contextmenu', (e) => e.preventDefault());

// celular em pé: o jogo é mais largo que a tela, então a câmera acompanha o personagem
const quadro = $('#canvas');
let larguras = { jogo: 0, tela: 0 };
new ResizeObserver(() => { larguras = { jogo: quadro.offsetWidth, tela: $('#tela').clientWidth }; }).observe(quadro);
/** Centraliza o ponto x do mundo (0 a 640) sem mostrar além das paredes da sala. */
export function enquadra(x: number, inicio = 0, fim = 640) {
  const sobra = larguras.jogo - larguras.tela;
  if (sobra <= 1) { quadro.style.translate = ''; return; }
  const visivel = (larguras.tela / larguras.jogo) * 640;
  const [a, b] = [Math.max(0, inicio - 8), Math.min(640, fim + 8) - visivel];
  const esq = b <= a ? (a + b) / 2 : Math.min(b, Math.max(a, x - visivel / 2));
  quadro.style.translate = `${-(esq / 640) * larguras.jogo}px`;
}

// ------------------------------------------------------------------- diálogo

const FANTASMAS = ['ela não está falando com você', 'fica', 'conta de novo quantos vocês são', 'ele já sabe', 'não acorda agora'];

function aguardaAcao(): Promise<void> {
  return new Promise((r) => {
    acao = () => { acao = null; r(); };
  });
}

async function digita(alvo: HTMLElement, texto: string) {
  // o texto inteiro já ocupa o espaço: nada pula de linha enquanto digita
  let pular = false;
  acao = () => { pular = true; };
  for (let i = 1; i <= texto.length && !pular; i++) {
    alvo.replaceChildren(texto.slice(0, i), Object.assign(document.createElement('span'), { className: 'oculto', textContent: texto.slice(i) }));
    await espera('.!?'.includes(texto[i - 1]) ? 130 : texto[i - 1] === ',' ? 70 : 20);
  }
  acao = null;
  alvo.textContent = texto;
}

// tudo que aparece nas falas já fica na memória: o retrato não pisca ao trocar de expressão
const arquivo = { rosto: (n: string) => `./assets/faces/${n}.webp`, imagem: (n: string) => `./assets/cenas/${n}` };
export const guardadas = [...new Set(Object.values(ROTEIRO).flatMap((c) => c.falas).flatMap((f) => [
  ...(f.rosto ? [arquivo.rosto(f.rosto)] : []), ...(f.imagem ? [arquivo.imagem(f.imagem)] : []),
]))].map((src) => Object.assign(new Image(), { src }));

/** Celular em pé: de onde até onde a câmera desliza (em % da largura). Quem não está aqui fica no centro. */
const VARRE: Record<string, [number, number]> = {
  irmaos: [14, 76], andrew_culpa: [30, 82], pais_saindo: [36, 64], crianca_arroz: [10, 90], crianca_medo: [12, 84], sonho_feliz: [18, 60],
  abraco_dele: [20, 84], confronto: [0, 100], confronto_vazio: [0, 100], grade: [12, 88], favor: [30, 70], fim_enterro: [14, 92], fim_amanhecer: [8, 92], fim_apodrecer: [26, 62], fim_caos: [40, 62],
};
let movimento = 0;
function mostraImagem(nome: string | null) {
  if ((el.cena.dataset.nome || null) === nome) return;
  const primeira = el.cena.hidden === true;
  el.cena.dataset.nome = nome ?? '';
  el.cena.hidden = !nome;
  if (!nome) return el.cena.replaceChildren();
  // a nova entra em fusão por cima da anterior; a primeira chega com um clarão
  const img = Object.assign(document.createElement('img'), { alt: '', src: arquivo.imagem(nome) });
  img.dataset.mov = String(movimento++ % 3);
  VARRE[nome.split('.')[0]]?.forEach((v, i) => img.style.setProperty(i ? '--ate' : '--de', `${v}%`));
  while (el.cena.childElementCount > 1) el.cena.firstElementChild!.remove();
  el.cena.append(img);
  el.cena.classList.toggle('flash', primeira);
}

async function mostraFala(f: Fala) {
  mostraImagem(f.imagem);
  if (f.som) toca(f.som, 0.6);
  // personagens na parte de baixo da tela: a caixa sobe para não cobrir ninguém
  $('#tela').classList.toggle('alto', !f.imagem && comandos.jogadorBaixo());
  el.dialogo.dataset.quem = f.rosto?.split('_')[0] ?? '';
  el.dialogo.hidden = false;
  el.dialogo.classList.toggle('narra', !f.quem);
  el.dialogo.classList.toggle('entidade', f.rosto?.startsWith('entidade') ?? false);
  el.dialogo.classList.remove('pronto');
  el.quem.textContent = f.quem ?? '';
  el.rosto.hidden = !f.rosto || !!f.imagem;
  if (f.rosto) {
    // quem começa a falar entra deslizando; trocar só a expressão não mexe o retrato
    if (el.rosto.dataset.q !== el.dialogo.dataset.quem) { el.rosto.style.animation = 'none'; void el.rosto.offsetWidth; el.rosto.style.animation = ''; }
    el.rosto.dataset.q = el.dialogo.dataset.quem;
    el.rosto.src = arquivo.rosto(f.rosto);
  }
  await digita(el.fala, f.texto);
  // sanidade no fim: outra voz se mete na conversa
  if (estado.sanidade < 25 && estado.quem === 'andrew' && Math.random() < 0.35) {
    const s = document.createElement('small');
    s.textContent = FANTASMAS[Math.floor(Math.random() * FANTASMAS.length)];
    el.fala.append(s);
  }
  el.dialogo.classList.add('pronto');
  await aguardaAcao();
}

/** Toca uma cena do roteiro. Se ela termina em opções, devolve o índice escolhido (senão, -1). */
export function fala(id: string): Promise<number> {
  const cena = ROTEIRO[id];
  if (!cena) throw new Error(`Cena "${id}" não existe em nenhum .txt de src/historia`);
  return travado(async () => {
    segurando.clear();
    for (const f of cena.falas) if (vale(f.se)) await mostraFala(f);
    // a posição devolvida é a do roteiro, mesmo com opções escondidas
    const ops = cena.opcoes.map((o, i) => ({ ...o, i })).filter((o) => vale(o.se));
    const r = ops.length ? ops[await escolhe(ops.map((o) => o.texto))].i : -1;
    el.dialogo.hidden = true;
    mostraImagem(null);
    return r;
  });
}

/** Cena só de narração, uma linha por vez em tela preta (títulos de capítulo, passagens de tempo). */
export const cartao = (id: string) => telaPreta(ROTEIRO[id].falas.filter((f) => vale(f.se)).map((f) => f.texto));

function escolhe(ops: string[]): Promise<number> {
  return new Promise((resolve) => {
    el.escolha.hidden = false;
    $('#tela').classList.add('tenso');
    let relogio = 0;
    const fim = (i: number) => {
      clearTimeout(relogio);
      el.escolha.hidden = true;
      $('#tela').classList.remove('tenso');
      toca('ok');
      resolve(i);
    };
    el.lista.replaceChildren(...ops.map((t, i) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t });
      b.addEventListener('click', () => fim(i));
      return b;
    }));
    el.lista.classList.toggle('curtas', ops.every((o) => o.length < 24));
    el.tempo.hidden = !opcoes.tempo;
    if (opcoes.tempo) {
      el.tempo.style.setProperty('--t', `${SEGUNDOS_ESCOLHA}s`);
      el.tempo.replaceChildren(document.createElement('b'));
      toca('relogio', 0.5);
      // quem não decide, deixa acontecer: cai na última opção
      relogio = window.setTimeout(() => fim(ops.length - 1), SEGUNDOS_ESCOLHA * 1000);
    }
    (el.lista.firstElementChild as HTMLElement).focus({ preventScroll: true });
  });
}

// ------------------------------------------------------------ telas e avisos

/** Texto em tela preta. */
export function telaPreta(linhas: string[]): Promise<void> {
  return travado(async () => {
    el.preto.hidden = false;
    for (const l of linhas) {
      const p = document.createElement('p');
      el.preto.replaceChildren(p);
      await digita(p, l);
      // passa sozinha, com tempo de ler: linhas longas ficam mais
      await Promise.race([aguardaAcao(), espera(1500 + l.length * 45)]);
      acao = null;
    }
    el.preto.hidden = true;
  });
}

let relogioAviso = 0;
export function aviso(texto: string) {
  el.aviso.textContent = renomear(texto);
  el.aviso.hidden = false;
  clearTimeout(relogioAviso);
  relogioAviso = window.setTimeout(() => { el.aviso.hidden = true; }, 2600);
}

export function sussurro(texto: string) {
  el.sussurro.textContent = texto;
  el.sussurro.style.left = `${10 + Math.random() * 50}%`;
  el.sussurro.style.top = `${25 + Math.random() * 40}%`;
  el.sussurro.hidden = false;
  setTimeout(() => { el.sussurro.hidden = true; }, 1800);
}

const NOMES = { andrew: 'Andrew', ashley: 'Ashley', andy: 'Andy' };
export function hud(objetivo: string | null, troca = false) {
  const mostra = objetivo !== null;
  for (const e of [el.hud, el.objetivo, el.atalhos]) e.hidden = !mostra;
  if (!mostra) return;
  $('#hud-nome').textContent = renomear(NOMES[estado.quem]);
  // sonho, lembrança e as partes da Ashley: só o nome dela, sem barras nem bolsos
  const corpo = estado.quem === 'andrew' && !SALAS[estado.sala].filtro;
  el.hud.classList.toggle('so-nome', !corpo);
  $('#bt-inv').hidden = !corpo && !troca;
  // no celular, trocar de irmão é um botão flutuante, perto do polegar
  $('#bt-troca').hidden = !troca || POR_TOQUE;
  trocar.hidden = !troca;
  for (const b of ['fome', 'sanidade'] as const) {
    const barra = $(`.barra.${b}`);
    barra.querySelector('b')!.style.width = `${estado[b]}%`;
    barra.classList.toggle('critica', estado[b] < 25);
  }
  if (el.objetivo.textContent !== objetivo) el.objetivo.textContent = objetivo;
  el.objetivo.hidden = !objetivo;
  $('#tela').classList.toggle('glitch', corpo && estado.sanidade < 25);
}

/** Cor da sala: sonho (vermelho) ou lembrança (amarelado, quente). */
export function filtro(nome: 'sonho' | 'lembranca' | null) {
  for (const f of ['sonho', 'lembranca']) $('#tela').classList.toggle(f, f === nome);
  if (!nome) $('#tela').classList.remove('glitch');
}

/** Barra de fôlego, dentro dos esconderijos. */
export function folego(v: number | null, perto = false, prende = false) {
  const b = $('#folego');
  b.hidden = v === null;
  if (v === null) return;
  b.querySelector('b')!.style.width = `${v}%`;
  b.classList.toggle('critica', perto && !prende);
  const dica = perto ? (prende ? 'Não solta.' : `Segura a respiração! (${POR_TOQUE ? 'botão Correr' : 'Shift'})`) : 'Ele está longe. Respira.';
  const t = b.querySelector('small')!;
  if (t.textContent !== dica) t.textContent = dica;
}

// -------------------------------------------------------------------- painéis

let aoFechar: (() => void) | null = null;
export function fecharPainel() {
  el.painel.hidden = true;
  delete el.painel.dataset.tipo;
  delete el.painel.dataset.fecha;
  toca('volta', 0.4);
  aoFechar?.();
  aoFechar = null;
}

export function abrirPainel(tipo: string, html: string, fecha = true): Promise<void> {
  segurando.clear();
  return travado(() => new Promise<void>((r) => {
    aoFechar = r;
    el.painel.dataset.tipo = tipo;
    if (fecha) el.painel.dataset.fecha = '1';
    el.painel.innerHTML = html;
    el.painel.hidden = false;
    el.painel.querySelectorAll('[data-fecha]').forEach((b) => b.addEventListener('click', fecharPainel));
    el.painel.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true });
  }));
}

export async function inventario(usar: (i: Item) => void) {
  toca('gaveta', 0.3);
  const vagas = Array.from({ length: Math.max(16, Math.ceil(estado.itens.length / 4) * 4) }, (_, i) => estado.itens[i]);
  const p = abrirPainel('inv', `<h2>Itens</h2><div class="grade">${vagas.map((i) =>
    `<button type="button" ${i ? `data-i="${i}" aria-label="${ITENS[i].nome}"` : 'disabled'}>${i ? `<img src="./assets/itens/${i}.png" alt="">` : ''}</button>`).join('')}</div>
    <p id="desc">${estado.itens.length ? 'Escolha um item.' : 'Bolsos vazios.'}</p><div class="linha"><button type="button" id="usar" hidden></button><button type="button" data-fecha>Fechar</button></div>`);
  const usa = $<HTMLButtonElement>('#usar');
  el.painel.querySelectorAll<HTMLElement>('[data-i]').forEach((b) => {
    const i = b.dataset.i as Item;
    const mostra = () => {
      $('#desc').textContent = renomear(`${ITENS[i].nome}. ${ITENS[i].texto}`);
      usa.hidden = !ITENS[i].usa;
      usa.textContent = ITENS[i].usa ?? '';
      usa.onclick = () => { fecharPainel(); usar(i); };
    };
    b.addEventListener('focus', mostra);
    b.addEventListener('click', mostra);
  });
  await p;
}

/** Cadeado de quatro números. Devolve o código tentado, ou null se desistir. */
export async function cadeado(): Promise<string | null> {
  const n = [0, 0, 0, 0];
  let tentou: string | null = null;
  const p = abrirPainel('cadeado', `<h2>Cadeado</h2><div class="discos">${n.map((_, i) =>
    `<div><button type="button" data-r="${i},1" aria-label="Disco ${i + 1}: aumentar">▲</button><output>0</output><button type="button" data-r="${i},-1" aria-label="Disco ${i + 1}: diminuir">▼</button></div>`).join('')}</div>
    <div class="linha"><button type="button" id="abrir">Puxar</button><button type="button" data-fecha>Deixar</button></div>`);
  el.painel.querySelectorAll<HTMLElement>('[data-r]').forEach((b) => b.addEventListener('click', () => {
    const [i, d] = b.dataset.r!.split(',').map(Number);
    n[i] = (n[i] + d + 10) % 10;
    b.parentElement!.querySelector('output')!.textContent = String(n[i]);
    toca('ok', 0.3, 1.6);
  }));
  $('#abrir').addEventListener('click', () => { tentou = n.join(''); fecharPainel(); });
  await p;
  return tentou;
}

/** Diário: o que falta fazer e o que eles já lembraram. */
export async function diario() {
  toca('pagina', 0.5);
  let rever: string | null = null;
  const p = abrirPainel('diario', `<h2>Diário</h2><div class="linha abas">
    <button type="button" data-aba="missoes">Missões</button><button type="button" data-aba="lembrancas">Lembranças ${estado.lembrancas.length}/${LEMBRANCAS.length}</button>
    </div><div class="rolagem" id="folha"></div><button type="button" data-fecha>Fechar</button>`);
  const folha = $('#folha');
  const abre = (aba: string) => {
    el.painel.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.aba === aba)));
    folha.scrollTop = 0;
    if (aba === 'missoes') {
      const { principais, extras } = missoes();
      const li = (m: { titulo: string; dica?: string; feita: boolean }) => `<li class="${m.feita ? 'feita' : ''}">${renomear(m.titulo)}${m.dica && !m.feita ? `<small>${renomear(m.dica)}</small>` : ''}</li>`;
      folha.innerHTML = `<ul class="missoes">${principais.map(li).join('')}</ul>${extras.length ? `<h3>Se der tempo</h3><ul class="missoes">${extras.map(li).join('')}</ul>` : ''}`;
      return;
    }
    folha.innerHTML = `<ul class="missoes">${LEMBRANCAS.map((l) => (estado.lembrancas.includes(l.id)
      ? `<li><button type="button" data-l="${l.id}">${renomear(l.titulo)}</button></li>` : `<li class="falta">???<small>${renomear(l.dica)}</small></li>`)).join('')}</ul>`;
    folha.querySelectorAll<HTMLElement>('[data-l]').forEach((b) => b.addEventListener('click', () => { rever = b.dataset.l!; fecharPainel(); }));
  };
  el.painel.querySelectorAll<HTMLElement>('[data-aba]').forEach((b) => b.addEventListener('click', () => { abre(b.dataset.aba!); toca('pagina', 0.3); }));
  abre('missoes');
  await p;
  if (rever) await fala(LEMBRANCAS.find((l) => l.id === rever)!.cena ?? `lemb_${rever}`);
}

function descreve(v: Vaga) {
  const s = lerSave(v);
  const nome = v === 'auto' ? 'Automático' : `Vaga ${v}`;
  if (!s) return `${nome}: vazia`;
  const m = Math.floor(s.estado.segundos / 60);
  const cap = capituloDe(s.estado.passo);
  return `${nome}: cap. ${cap}, ${s.estado.passo.endsWith('fim') ? 'concluído' : (SALAS[s.estado.sala]?.nome || '???').toLowerCase()}, ${m} min`;
}

const htmlOpcoes = () => `
  <label class="op"><input type="checkbox" id="op-tempo" ${opcoes.tempo ? 'checked' : ''}> Escolhas com tempo (${SEGUNDOS_ESCOLHA} segundos)</label>
  <label class="op">Volume <input type="range" id="op-vol" min="0" max="1" step="0.05" value="${opcoes.volume}"></label>${REGISTRA ? `
  <label class="op"><input type="checkbox" id="op-prog" ${opcoes.progresso ? 'checked' : ''}> Enviar meu progresso</label>
  <label class="op">Nick <input type="text" id="op-nick" maxlength="20" autocomplete="off" spellcheck="false"></label>` : ''}`;
function ligaOpcoes() {
  document.querySelector<HTMLInputElement>('#op-prog')?.addEventListener('change', (e) => {
    opcoes.progresso = (e.target as HTMLInputElement).checked;
    salvarOpcoes();
  });
  const nick = document.querySelector<HTMLInputElement>('#op-nick');
  if (nick) nick.value = opcoes.nick ?? '';
  nick?.addEventListener('input', () => {
    opcoes.nick = nick.value.trim();
    salvarOpcoes();
  });
  $<HTMLInputElement>('#op-tempo').addEventListener('change', (e) => {
    opcoes.tempo = (e.target as HTMLInputElement).checked;
    salvarOpcoes();
  });
  $<HTMLInputElement>('#op-vol').addEventListener('input', (e) => {
    opcoes.volume = Number((e.target as HTMLInputElement).value);
    ajustarVolume();
    salvarOpcoes();
  });
}

/** Menu de pausa, com salvar e carregar. Devolve o que a cena deve fazer. */
export async function menuPausa(): Promise<'nada' | 'carregou' | 'titulo'> {
  let r: 'nada' | 'carregou' | 'titulo' = 'nada';
  const p = abrirPainel('menu', `<h2>Pausa</h2><button type="button" data-fecha>Continuar</button>
    <div class="saves">${VAGAS.map((v) => `<div><span>${descreve(v)}</span>${v === 'auto' ? '' : `<button type="button" data-s="${v}">Salvar</button>`}<button type="button" data-c="${v}" ${lerSave(v) ? '' : 'disabled'}>Carregar</button></div>`).join('')}</div>
    ${htmlOpcoes()}<button type="button" id="sair">Voltar ao título</button>`);
  ligaOpcoes();
  el.painel.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.s as Vaga;
    const ok = salvar(v);
    aviso(ok ? 'Jogo salvo.' : 'Este navegador não deixou salvar.');
    b.parentElement!.querySelector('span')!.textContent = descreve(v);
    b.parentElement!.querySelector<HTMLButtonElement>('[data-c]')!.disabled = !ok;
  }));
  el.painel.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => b.addEventListener('click', () => {
    if (carregar(b.dataset.c as Vaga)) { r = 'carregou'; fecharPainel(); }
  }));
  $('#sair').addEventListener('click', () => { r = 'titulo'; fecharPainel(); });
  await p;
  return r;
}

/** Pergunta o nick uma vez, na versão do site que registra o progresso. */
export async function pedeNick() {
  if (!REGISTRA || !opcoes.progresso || opcoes.nick !== null) return;
  const p = abrirPainel('nick', `<h2>Como te chamamos?</h2><form><input type="text" id="nick" maxlength="20" autocomplete="off" spellcheck="false" aria-label="Seu nick" placeholder="Seu nick">
    <p class="nota">O autor do jogo vê este nick junto do seu progresso. Não use seu nome completo. Dá para desligar em Configurações.</p>
    <div class="linha"><button type="submit">Começar</button><button type="button" data-fecha>Jogar sem nick</button></div></form>`, false);
  el.painel.querySelector('form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    opcoes.nick = $<HTMLInputElement>('#nick').value.trim();
    fecharPainel();
  });
  await p;
  opcoes.nick ??= '';
  salvarOpcoes();
}

export type Inicio = 'novo' | 'continuar' | { cap: 2 | 3; rota: Final };

/** Tela inicial. */
export async function menuTitulo(temSave: boolean): Promise<Inicio> {
  for (;;) {
    let r = '';
    const p = abrirPainel('titulo', `<h1>The Apartment</h1><p class="sub">No way out</p>
      <button type="button" data-r="novo">Novo jogo</button><button type="button" data-r="continuar" ${temSave ? '' : 'disabled'}>Continuar</button>
      <button type="button" data-r="capitulos">Capítulos</button><button type="button" data-r="finais">Finais ${finaisVistos().length}/4</button>
      <button type="button" data-r="config">Configurações</button><button type="button" data-r="creditos">Créditos</button>
      <p class="nota">Terror psicológico: abandono, fome, manipulação, morte e ameaça de autolesão.</p>`, false);
    el.painel.querySelectorAll<HTMLElement>('[data-r]').forEach((b) => b.addEventListener('click', () => {
      r = b.dataset.r!;
      fecharPainel();
    }));
    await p;
    if (r === 'novo' || r === 'continuar') return r;
    if (r === 'capitulos') {
      const c = await menuCapitulos();
      if (c) return c;
    } else if (r === 'finais') {
      await menuFinais();
    } else if (r === 'config') {
      const c = abrirPainel('config', `<h2>Configurações</h2>${htmlOpcoes()}<p>${POR_TOQUE
        ? 'Andar: arraste o polegar no lado esquerdo. Empurrar móveis: ande contra eles. Correr: segure o botão (custa sanidade). Escondido, o mesmo botão prende a respiração.'
        : 'Andar: WASD ou setas. Agir: E ou espaço. Empurrar móveis: ande contra eles. Itens: TAB ou I. Diário: J. Trocar de irmão: Q. Correr ou prender a respiração: Shift. Menu: Esc.'}</p><button type="button" data-fecha>Voltar</button>`);
      ligaOpcoes();
      await c;
    } else {
      await abrirPainel('creditos', `<h2>Créditos</h2><div class="rolagem">
        <p>Base do código: phaser-rpg, de Menglin "Mark" Xu / remarkablegames (MIT). Motor: Phaser (MIT).</p>
        <p>Retratos e ilustrações: desenhados para este jogo, em vetor.</p>
        <p>Personagens no mapa: Liberated Pixel Cup, via Universal LPC Spritesheet Character Generator (OGA-BY 3.0 / CC-BY-SA 3.0 / GPL 3.0). bluecarrot16, JaidynReiman, Benjamin K. Smith (BenCreating), Evert, Eliza Wyatt, TheraHedwig, MuffinElZangano, Durrani, Johannes Sjölund (wulax), Stephen Challener (Redshrike), Pierre Vigier, Matthew Krohn (makrohn) e outros. A lista completa por arquivo acompanha o projeto.</p>
        <p>Cenário: LPC Revised, de Eliza Wyatt (DeathsDarling), Lanea Zimmerman (Sharm) e colaboradores (OGA-BY 3.0). github.com/ElizaWy/LPC</p>
        <p>Banheiro, porão, esgoto e objetos pequenos: UltimateCataclysm / Cataclysm: DDA (CC-BY-SA 3.0).</p>
        <p>Sons: Oculus Audio Pack 1, © 2015 Oculus VR, LLC (CC BY 4.0), convertidos para MP3 e editados. Piano: Meta Piano (CC0). Ícones de chave, carta, corda e comida: psy88620/game-assets (CC0).</p>
        </div><button type="button" data-fecha>Voltar</button>`);
    }
  }
}

const CAPITULOS = ['', 'O Apartamento', 'O Prédio', 'A Fuga'];
async function menuCapitulos(): Promise<Inicio | null> {
  const quer: { cap: number; inicio: Inicio | null } = { cap: 0, inicio: null };
  const p = abrirPainel('config', `<h2>Capítulos</h2>${[1, 2, 3].map((n) => `<button type="button" data-n="${n}">${n}. ${CAPITULOS[n]}</button>`).join('')}<button type="button" data-fecha>Voltar</button>`);
  el.painel.querySelectorAll<HTMLElement>('[data-n]').forEach((b) => b.addEventListener('click', () => { quer.cap = Number(b.dataset.n); fecharPainel(); }));
  await p;
  if (quer.cap === 1) return 'novo';
  if (!quer.cap) return null;
  const q = abrirPainel('config', `<h2>Como eles chegaram até aqui?</h2>${Object.entries(PRESETS).map(([k, v]) => `<button type="button" data-k="${k}">${renomear(v.texto)}</button>`).join('')}<button type="button" data-fecha>Voltar</button>`);
  el.painel.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => b.addEventListener('click', () => { quer.inicio = { cap: quer.cap as 2 | 3, rota: b.dataset.k as Final }; fecharPainel(); }));
  await q;
  return quer.inicio;
}

const FINAIS: Record<Final, { nome: string; texto: string; dica: string }> = {
  enterro: { nome: 'Enterro', texto: 'Ele saiu. Ela ficou na voz dele.', dica: 'Diga não vezes o bastante para lembrar como se faz. E não olhe para trás.' },
  amanhecer: { nome: 'Amanhecer', texto: 'Dois irmãos, do lado de fora, sem ninguém segurando ninguém.', dica: 'Chegue até o portão sendo você. Vá embora. Mude de ideia.' },
  apodrecer: { nome: 'Apodrecimento', texto: 'A porta está pregada por dentro. É quentinho aqui.', dica: 'Fique.' },
  caos: { nome: 'Caos', texto: '"Agora vocês são meus."', dica: 'Em cada escolha grande, a pior.' },
};
async function menuFinais() {
  const v = finaisVistos();
  await abrirPainel('finais', `<h2>Finais</h2><div class="finais">${(Object.keys(FINAIS) as Final[]).map((k) => (v.includes(k)
    ? `<figure><img alt="" src="${arquivo.imagem(`fim_${k}.webp`)}"><figcaption><strong>${FINAIS[k].nome}</strong>${FINAIS[k].texto}</figcaption></figure>`
    : `<figure class="falta"><figcaption><strong>?</strong>${FINAIS[k].dica}</figcaption></figure>`)).join('')}</div><button type="button" data-fecha>Voltar</button>`);
}

const TXT: Record<string, string> = {
  dividir: 'Dividiu a lata.', guardar: 'Guardou a lata.', mentir: 'Mentiu e comeu sozinho.',
  dividir_v: 'Dividiu com o vizinho.', troca: 'Fez a troca possível.', roubar: 'Roubou o vizinho.', ignorar: 'Foi embora do 302.',
  aceitar: 'Ashley aceitou o pacto.', recusar: 'Ashley recusou o pacto.',
  cobrir: 'Cobriu a Dona Irene.', levar: 'Levou tudo do 204.', usar: 'Usou a Dona Irene.',
  desculpa: 'Pediu desculpa ao Heitor.', trancar: 'Trancou o Heitor de novo.', resolve: 'Contou até cem.',
  verdade: 'Contou tudo à sargento.', mentira: 'Mentiu para a sargento.', culpar: 'Pôs a culpa no Sr. Silva.',
};
const ROTAS = {
  enterro: ['Enterro', 'Andrew ainda sabe dizer não. Por enquanto.'],
  apodrecer: ['Apodrecimento', 'Os dois estão ficando confortáveis aqui dentro.'],
  caos: ['Caos', 'Alguma coisa no escuro está muito satisfeita.'],
};
/** Resumo no fim de cada capítulo. Devolve true se o jogador quer seguir para o próximo (no 3, voltar à última escolha). */
export async function telaFinal(cap: Capitulo = 1): Promise<boolean> {
  const c = estado.confianca;
  const [nome, texto] = ROTAS[rotaAtual()];
  const f = FINAIS[estado.escolhas.final as Final];
  const feitas = [...CHAVES.slice(0, cap === 1 ? 3 : 5), ...(cap === 3 ? ['heitor' as const] : [])].map((k) => TXT[estado.escolhas[k] ?? '']).filter(Boolean);
  let segue = false;
  const p = abrirPainel('final', `<h2>${cap === 3 ? `Final: ${f?.nome ?? ''}` : `Fim do capítulo ${cap}`}</h2>
    <ul>${feitas.map((e) => `<li>${renomear(e)}</li>`).join('')}</ul>
    <div class="barra conf"><span>Confiança da ${renomear('Ashley')}</span><i><b style="width:${c}%"></b></i></div>
    ${cap === 3 ? `<p>${f?.texto ?? ''}</p><p>Lembranças: ${estado.lembrancas.length} de ${LEMBRANCAS.length}. Finais vistos: ${finaisVistos().length} de 4.</p>`
    : `<p>${c >= 60 ? 'Ela confia em você. Isso não é a mesma coisa que te amar.' : c < 35 ? 'Ela não acredita mais em você. Vai garantir que você fique.' : 'Ela está te medindo.'}</p>
    <p class="rota">Caminho: <strong>${nome}</strong><br>${renomear(texto)}</p>`}
    <div class="linha">${cap < 3 ? `<button type="button" id="segue">Capítulo ${cap + 1}: ${CAPITULOS[cap + 1]}</button>` : lerSave('portao') ? '<button type="button" id="segue">Voltar ao portão</button>' : ''}
    <button type="button" data-fecha>Voltar ao título</button></div>`, false);
  document.querySelector('#segue')?.addEventListener('click', () => { segue = true; fecharPainel(); });
  await p;
  return segue;
}
