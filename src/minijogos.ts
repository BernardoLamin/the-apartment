/** Minijogos em HTML, dentro de uma janela. Nenhum trava a história: dá para errar e seguir. */
import { toca } from './audio';
import { espera, ritmo } from './ritmo';
import type { Item } from './state';
import { abrirPainel, fecharPainel, ITENS } from './ui';

const painel = () => document.querySelector<HTMLElement>('#painel')!;
const q = <T extends HTMLElement = HTMLElement>(s: string) => painel().querySelector<T>(s)!;

// ------------------------------------------------------------- hora certa

interface Mira { titulo: string; texto: string; botao: string; som: string; vezes: string[]; rapidez?: number }
/** Um ponteiro vai e volta; apertar na faixa clara vale. Devolve quantos acertos. */
export async function mira({ titulo, texto, botao, som, vezes, rapidez = 1 }: Mira): Promise<number> {
  let acertos = 0;
  let rodada = 0;
  const p = abrirPainel('jogo', `<h2>${titulo}</h2><p id="m-texto">${texto}</p><p id="m-vez">${vezes[0]}</p>
    <div class="mira"><i></i><b></b></div><button type="button" id="m-bate">${botao}</button>`, false);
  const [zona, ponteiro] = [q('.mira i'), q('.mira b')];
  const largura = 17;
  let inicio = 40;
  let pos = 0;
  let parado = false;
  const nova = () => {
    inicio = 12 + Math.random() * (76 - largura);
    zona.style.left = `${inicio}%`;
    zona.style.width = `${largura}%`;
  };
  nova();
  const t0 = performance.now();
  const anima = (t: number) => {
    if (!zona.isConnected) return;
    if (!parado) {
      const fase = (((t - t0) / 1500) * rapidez) % 2;
      pos = (fase < 1 ? fase : 2 - fase) * 100;
      ponteiro.style.left = `${pos}%`;
    }
    requestAnimationFrame(anima);
  };
  requestAnimationFrame(anima);
  q('#m-bate').addEventListener('click', () => void (async () => {
    if (parado) return;
    parado = true;
    const boa = pos >= inicio - 1.5 && pos <= inicio + largura + 1.5;
    acertos += Number(boa);
    toca(boa ? som : 'madeira', 0.6, boa ? 1 : 0.8);
    q('.mira').dataset.r = boa ? 'sim' : 'nao';
    await espera(520);
    if (++rodada >= vezes.length) return fecharPainel();
    q('#m-vez').textContent = vezes[rodada];
    delete q('.mira').dataset.r;
    nova();
    parado = false;
  })());
  await p;
  return acertos;
}

// ---------------------------------------------------------- quadro de luz

/** Saídas de cada peça na posição certa: cima, direita, baixo, esquerda. A força entra em cima, à esquerda, e sai embaixo, à direita. */
const FIOS = [
  '0011', '0110', '0011', '0101',
  '1010', '1010', '1100', '0011',
  '1100', '1001', '0111', '1100',
];
const [COLS, LINS] = [4, 3];

/** Gire as peças até a corrente atravessar o quadro. Devolve false se desistir. */
export async function disjuntor(): Promise<boolean> {
  const giros = FIOS.map((_, i) => (i * 7 + 1 + Math.floor(Math.random() * 3)) % 4);
  let ok = false;
  const gira = (s: string, n: number) => s.slice(4 - n) + s.slice(0, 4 - n);
  const desenho = (s: string) => `<svg viewBox="0 0 40 40" aria-hidden="true">${[...s].map((v, d) => (v === '1' ? `<path d="M20 20 ${['V0', 'H40', 'V40', 'H0'][d]}"/>` : '')).join('')}<circle cx="20" cy="20" r="5"/></svg>`;
  const p = abrirPainel('jogo', `<h2>Quadro de luz</h2><p>Gire os fios até a força chegar na lâmpada.</p>
    <div class="fios"><span class="ponta liga" aria-hidden="true"></span>${FIOS.map((s, i) => `<button type="button" data-f="${i}" aria-label="Girar peça ${i + 1}">${desenho(s)}</button>`).join('')}<span class="ponta lamp" aria-hidden="true"></span></div>
    <button type="button" data-fecha>Deixar</button>`);
  const bs = [...painel().querySelectorAll<HTMLElement>('[data-f]')];
  const mostra = () => {
    const abertas = FIOS.map((s, i) => gira(s, giros[i] % 4));
    // a corrente entra pela esquerda da primeira peça
    const vivas = new Set<number>();
    const fila = abertas[0][3] === '1' ? [0] : [];
    while (fila.length) {
      const i = fila.pop()!;
      if (vivas.has(i)) continue;
      vivas.add(i);
      const [c, l] = [i % COLS, Math.floor(i / COLS)];
      for (const [d, dc, dl] of [[0, 0, -1], [1, 1, 0], [2, 0, 1], [3, -1, 0]]) {
        const [nc, nl] = [c + dc, l + dl];
        const n = nl * COLS + nc;
        if (abertas[i][d] === '1' && nc >= 0 && nc < COLS && nl >= 0 && nl < LINS && abertas[n][(d + 2) % 4] === '1') fila.push(n);
      }
    }
    bs.forEach((b, i) => {
      b.style.setProperty('--g', `${giros[i] * 90}deg`);
      b.classList.toggle('viva', vivas.has(i));
      b.dataset.falta = String((4 - (giros[i] % 4)) % 4);
    });
    const fim = COLS * LINS - 1;
    return vivas.has(fim) && abertas[fim][1] === '1';
  };
  mostra();
  bs.forEach((b, i) => b.addEventListener('click', () => void (async () => {
    if (ok) return;
    giros[i]++;
    toca('clique', 0.35, 1.2);
    if (!mostra()) return;
    ok = true;
    q('.lamp').classList.add('acesa');
    toca('caixa_luz', 0.8);
    await espera(900);
    fecharPainel();
  })()));
  await p;
  return ok;
}

// ----------------------------------------------------------------- rádio

const RUIDO = '▒░~#/\\|-_. ';
/** Procure a estação. Cada uma tem um texto; a certa encerra. Devolve false se desistir. */
export async function sintonia(estacoes: { em: number; texto: string; certa?: boolean }[]): Promise<boolean> {
  let ok = false;
  const p = abrirPainel('jogo', `<h2>Rádio</h2><p id="r-fala" class="radio"></p>
    <label class="op"><output id="r-freq">88.0</output> <input type="range" id="r-dial" min="88" max="108" step="0.1" value="88"></label>
    <div class="linha"><button type="button" data-d="-0.1" aria-label="Um pouco para trás">◀</button><button type="button" data-d="0.1" aria-label="Um pouco para frente">▶</button><button type="button" data-fecha>Desligar</button></div>`);
  const dial = q<HTMLInputElement>('#r-dial');
  let parado = 0;
  const mostra = () => {
    const v = Number(dial.value);
    q('#r-freq').textContent = v.toFixed(1);
    const perto = estacoes.map((e) => ({ ...e, d: Math.abs(e.em - v) })).sort((a, b) => a.d - b.d)[0];
    // longe, só chiado; chegando perto, as letras vão assentando
    const suja = Math.min(1, perto.d / 1.6);
    q('#r-fala').textContent = [...perto.texto].map((c) => (c !== ' ' && Math.random() < suja ? RUIDO[Math.floor(Math.random() * RUIDO.length)] : c)).join('');
    return perto;
  };
  const relogio = setInterval(() => {
    const perto = mostra();
    parado = perto.certa && perto.d < 0.16 ? parado + 120 : 0;
    if (parado > 1400 * ritmo.fator && !ok) {
      ok = true;
      setTimeout(fecharPainel, 1600 * ritmo.fator);
    }
  }, 120);
  dial.addEventListener('input', () => { toca('clique', 0.08, 1.8); mostra(); });
  painel().querySelectorAll<HTMLElement>('[data-d]').forEach((b) => b.addEventListener('click', () => {
    dial.value = String(Number(dial.value) + Number(b.dataset.d));
    dial.dispatchEvent(new Event('input'));
  }));
  await p;
  clearInterval(relogio);
  return ok;
}

// ---------------------------------------------------------- foto rasgada

/** Nove pedaços fora do lugar: toque em dois para trocar. Devolve false se desistir. */
export async function fotoRasgada(src: string): Promise<boolean> {
  const ordem = [4, 7, 2, 0, 8, 5, 6, 1, 3];
  let mao = -1;
  let ok = false;
  const p = abrirPainel('jogo', `<h2>A foto rasgada</h2><p>Toque em dois pedaços para trocar de lugar.</p>
    <div class="foto">${ordem.map((_, i) => `<button type="button" data-c="${i}" aria-label="Pedaço ${i + 1}"></button>`).join('')}</div>
    <button type="button" data-fecha>Deixar</button>`);
  const bs = [...painel().querySelectorAll<HTMLElement>('[data-c]')];
  for (const b of bs) b.style.backgroundImage = `url('${src}')`;
  const mostra = () => bs.forEach((b, i) => {
    b.dataset.p = String(ordem[i]);
    b.style.backgroundPosition = `${(ordem[i] % 3) * 50}% ${Math.floor(ordem[i] / 3) * 50}%`;
    b.classList.toggle('mao', i === mao);
  });
  mostra();
  bs.forEach((b, i) => b.addEventListener('click', () => void (async () => {
    if (ok) return;
    toca('papel', 0.3, 1.3);
    if (mao < 0) mao = i;
    else {
      [ordem[mao], ordem[i]] = [ordem[i], ordem[mao]];
      mao = -1;
    }
    mostra();
    if (!ordem.every((v, k) => v === k)) return;
    ok = true;
    q('.foto').classList.add('pronta');
    toca('cordas2', 0.4);
    await espera(1100);
    fecharPainel();
  })()));
  await p;
  return ok;
}

// ------------------------------------------------------------------ mala

/** Escolha exatamente `cabem` coisas. */
export async function fazerMala(opcoes: { item: Item; texto: string }[], cabem = 4): Promise<Item[]> {
  const leva = new Set<Item>();
  const p = abrirPainel('jogo', `<h2>A mala</h2><p>Só cabem ${cabem} coisas.</p><div class="mala">${opcoes.map(({ item }) =>
    `<button type="button" data-m="${item}" aria-pressed="false"><img alt="" src="./assets/itens/${item}.png"><span>${ITENS[item].nome}</span></button>`).join('')}</div>
    <p id="m-desc"></p><button type="button" id="m-fecha" disabled>Fechar a mala</button>`, false);
  const pronto = q<HTMLButtonElement>('#m-fecha');
  painel().querySelectorAll<HTMLElement>('[data-m]').forEach((b, i) => {
    const descreve = () => { q('#m-desc').textContent = opcoes[i].texto; };
    b.addEventListener('focus', descreve);
    b.addEventListener('click', () => {
      descreve();
      const { item } = opcoes[i];
      if (leva.has(item)) leva.delete(item);
      else if (leva.size < cabem) leva.add(item);
      else return toca('erro', 0.4);
      toca('pano', 0.35);
      b.setAttribute('aria-pressed', String(leva.has(item)));
      pronto.disabled = leva.size !== cabem;
      pronto.textContent = leva.size === cabem ? 'Fechar a mala' : `Fechar a mala (${leva.size}/${cabem})`;
    });
  });
  q('#m-desc').textContent = opcoes[0].texto;
  pronto.textContent = `Fechar a mala (0/${cabem})`;
  pronto.addEventListener('click', fecharPainel);
  await p;
  toca('mochila', 0.7);
  return [...leva];
}
