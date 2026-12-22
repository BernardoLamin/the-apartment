/**
 * Desenha todos os retratos e ilustrações do jogo, em vetor, e grava em public/assets.
 * Uso: node tools/tinta/gera.mjs [faces|cenas]      (precisa do Playwright)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { andrew, EXPR as EA } from './andrew.mjs';
import { ashley, EXPR as EL } from './ashley.mjs';
import { CENAS, H, W } from './cenas.mjs';
import { entidade, EXPR as E, heitor, mae, nunes, pai, silva } from './elenco.mjs';
import { compoe } from './render.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const SAIDA = new URL('../../public/assets/', import.meta.url).pathname;
const so = process.argv[2];
const CRIANCA = ['normal', 'sorrindo', 'triste', 'assustado', 'fechado', 'chorando'];
const faces = [
  ...Object.keys(EA).map((e) => [`andrew_${e}`, () => andrew(e)]), ...Object.keys(EL).map((e) => [`ashley_${e}`, () => ashley(e)]),
  ['ashley_semlaco', () => ashley('triste', { semLaco: true })],
  ...CRIANCA.map((e) => [`andy_${e}`, () => andrew(e, { crianca: true })]), ...CRIANCA.map((e) => [`ley_${e}`, () => ashley(e, { crianca: true })]),
  ...Object.entries({ silva, nunes, heitor }).flatMap(([n, f]) => Object.keys(E).map((e) => [`${n}_${e}`, () => f(e)])),
  ...['normal', 'sorrindo', 'bravo', 'triste'].map((e) => [`entidade_${e}`, () => entidade(e)]), ['mae_normal', mae], ['pai_normal', pai],
].map(([n, f]) => [`faces/${n}`, () => ({ camadas: f(), W: 560, H: 608, vb: [-20, 0, 920, 1000] })]);
const cenas = Object.entries(CENAS).map(([n, f]) => [`cenas/${n}`, () => { const c = f(); const [w, h] = [c.W ?? W, c.H ?? H]; return { ...c, W: w, H: h, vb: [0, c.olha ?? 0, w, h], grao: 0.09 }; }]);

const fila = [...(so === 'cenas' ? [] : faces), ...(so === 'faces' ? [] : cenas)];
const total = fila.length;
for (const d of ['faces', 'cenas']) mkdirSync(SAIDA + d, { recursive: true });
const nav = await chromium.launch();
await Promise.all(Array.from({ length: 4 }, async () => {
  const pag = await nav.newPage();
  await pag.addScriptTag({ content: `${compoe}` });
  for (let i; (i = fila.shift());) {
    const u = await pag.evaluate((d) => compoe(d), { creme: '#ead9bd', q: 0.86, ...i[1]() });
    writeFileSync(`${SAIDA}${i[0]}.webp`, Buffer.from(u.split(',')[1], 'base64'));
  }
}));
await nav.close();
console.log(`${total} imagens`);
