// Joga o jogo inteiro num navegador e confere escolhas, minijogos e finais.
// Uso: npm run build && npm test [pasta-para-capturas] [parte...]   (partes: cap1 cap2 cap3 alcance celular; e inteiro, só quando pedido)
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

import { PARTES } from './partes.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const args = process.argv.slice(2);
const FOTOS = args.find((a) => a.includes('/') || a.startsWith('.'));
const SO = args.filter((a) => a !== FOTOS);
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const robo = readFileSync(fileURLToPath(new URL('./robo.js', import.meta.url)), 'utf8');

const servidor = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = `http://127.0.0.1:${servidor.httpServer.address().port}/`;

const vistas = new Set();
async function roda({ nome, tela, celular, lento, faz }) {
  // um navegador por teste: cada um com seu próprio processo gráfico
  const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const t = Date.now();
  const erros = [];
  let pag;
  try {
    pag = await nav.newPage(celular ? { ...devices[celular] } : { viewport: FOTOS ? { width: 1000, height: 600 } : tela ?? { width: 480, height: 288 } });
    pag.on('pageerror', (e) => erros.push(e.message));
    pag.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    // o servidor de teste devolve a página inicial no lugar de arquivo que não existe: imagem com cara de HTML é arquivo faltando
    pag.on('response', (r) => !r.url().includes('favicon') && (r.status() >= 400 || (/\/assets\//.test(r.url()) && (r.headers()['content-type'] ?? '').includes('html'))) && erros.push(`não achou ${r.url()}`));
    const foto = async (n, cena) => {
      if (!FOTOS || vistas.has(n)) return;
      vistas.add(n);
      await pag.waitForTimeout(cena ? 1300 : 450);
      await pag.screenshot({ path: `${FOTOS}/${n}.png` });
    };
    await pag.exposeFunction('__foto', foto);
    await pag.addInitScript(robo);
    await pag.goto(url);
    await pag.waitForSelector('[data-r="novo"]', { timeout: 40000 });
    if (!lento) await pag.evaluate(() => { window.__ritmo.fator = 0.02; });
    const r = await faz(pag, { foto, url });
    if (erros.length) throw new Error('erros no console: ' + [...new Set(erros)].join(' | '));
    return `ok   ${nome}${r ? `: ${r}` : ''} (${((Date.now() - t) / 1000).toFixed(0)} s)`;
  } catch (e) {
    if (FOTOS) await pag?.screenshot({ path: `${FOTOS}/falha-${nome.replace(/\W+/g, '-')}.png` }).catch(() => {});
    return `ERRO ${nome}: ${e.message.split('\n')[0]} ${[...new Set(erros)].join(' | ')}`;
  } finally {
    await nav.close();
  }
}

const inicio = Date.now();
const fila = PARTES.filter((p) => (SO.length ? SO.some((s) => p.nome.startsWith(s)) : !p.sobPedido));
const saida = [];
// quatro por vez: mais que isso só faz os navegadores disputarem o processador
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let p; (p = fila.shift());) {
    const l = await roda(p);
    saida.push(l);
    console.log(l);
  }
}));
console.log(`${Math.round((Date.now() - inicio) / 1000)} s`);
await servidor.close();
process.exit(saida.some((l) => l.startsWith('ERRO')) ? 1 : 0);
