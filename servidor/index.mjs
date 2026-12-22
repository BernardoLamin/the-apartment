/** Função do Neon: recebe o progresso anônimo das partidas e entrega os dados ao painel (painel.html). Sem dependências. */
import { createHash, timingSafeEqual } from 'node:crypto';

const ETAPAS = [
  'acordar', 'geladeira', 'procurar', 'batida', 'remedio', 'vizinho', 'dormir', 'sonho', 'fim',
  'c2_acordar', 'c2_corredor', 'c2_escada', 'c2_andar2', 'c2_irene', 'c2_terreo', 'c2_voltar', 'c2_ashley', 'c2_sonho', 'c2_revela', 'c2_fim',
  'c3_mala', 'c3_descer', 'c3_porao', 'c3_heitor', 'c3_valvulas', 'c3_esgoto', 'c3_saida', 'c3_pregar', 'c3_fim',
];
const ESCOLHAS = {
  lata: ['dividir', 'guardar', 'mentir'], vizinho: ['dividir_v', 'troca', 'roubar', 'ignorar'], pacto: ['aceitar', 'recusar'],
  corpo: ['cobrir', 'levar', 'usar'], policia: ['verdade', 'mentira', 'culpar'],
};
const FINAIS = ['enterro', 'amanhecer', 'apodrecer', 'caos'];
const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const CORS = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' };

/** Consulta por HTTP, o mesmo caminho do driver serverless do Neon. */
async function sql(query, params = []) {
  const banco = process.env.DATABASE_URL;
  const host = new URL(banco).hostname.replace(/^[^.]+\./, 'api.');
  const r = await fetch(`https://${host}/sql`, { method: 'POST', headers: { 'Neon-Connection-String': banco }, body: JSON.stringify({ query, params }) });
  if (!r.ok) throw new Error(`banco: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).rows;
}

const num = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v)) || 0));

/** Só passa o que está nas listas: qualquer um pode chamar este endereço. */
export function limpa(d) {
  if (!d || typeof d !== 'object' || !UUID.test(d.id) || !UUID.test(d.jogador)) return null;
  const etapa = ETAPAS.indexOf(d.passo);
  if (etapa < 0 || !/^[a-z0-9_]{1,24}$/.test(d.sala)) return null;
  const escolhas = {};
  for (const [k, vs] of Object.entries(ESCOLHAS)) if (vs.includes(d.escolhas?.[k])) escolhas[k] = d.escolhas[k];
  return [d.id, d.jogador, etapa, d.sala, num(d.segundos, 360000), num(d.fome, 100), num(d.sanidade, 100), num(d.confianca, 100),
    JSON.stringify(escolhas), num(d.lembrancas, 15), FINAIS.includes(d.final) ? `{${d.final}}` : '{}', d.celular === true, d.pulou === true,
    typeof d.nick === 'string' ? [...d.nick.replace(/\p{C}/gu, '').trim()].slice(0, 20).join('') : ''];
}

// o limite por hora impede que alguém encha o banco com partidas falsas
const GRAVA = `insert into partidas as p (id, jogador, etapa, sala, segundos, fome, sanidade, confianca, escolhas, lembrancas, finais, celular, pulou, nick)
  select $1::uuid, $2::uuid, $3::smallint, $4, $5::int, $6::smallint, $7::smallint, $8::smallint, $9::jsonb, $10::smallint, $11::text[], $12::boolean, $13::boolean, $14
  where exists (select 1 from partidas where id = $1::uuid) or (select count(*) from partidas where inicio > now() - interval '1 hour') < 500
  on conflict (id) do update set visto = now(), etapa = greatest(p.etapa, excluded.etapa), sala = excluded.sala,
    segundos = greatest(p.segundos, excluded.segundos), fome = excluded.fome, sanidade = excluded.sanidade, confianca = excluded.confianca,
    escolhas = excluded.escolhas, lembrancas = greatest(p.lembrancas, excluded.lembrancas), pulou = p.pulou or excluded.pulou, nick = excluded.nick,
    finais = array(select distinct unnest(p.finais || excluded.finais))
  where p.jogador = excluded.jogador`;

function autorizado(req) {
  const certo = Buffer.from(process.env.CHAVE_HASH ?? '', 'hex');
  const veio = createHash('sha256').update((req.headers.get('authorization') ?? '').replace(/^Bearer /, '')).digest();
  return certo.length === veio.length && timingSafeEqual(certo, veio);
}

async function atende(req) {
  const { pathname } = new URL(req.url);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'access-control-allow-headers': 'authorization', 'access-control-max-age': '86400' } });
  if (req.method === 'POST' && pathname === '/progresso') {
    const texto = await req.text();
    let d = null;
    try { d = texto.length < 4000 ? limpa(JSON.parse(texto)) : null; } catch { /* não é JSON */ }
    if (!d) return new Response('dados inválidos', { status: 400, headers: CORS });
    await sql(GRAVA, d);
    return new Response(null, { status: 204, headers: CORS });
  }
  if (req.method === 'GET' && pathname === '/dados') {
    if (!autorizado(req)) return new Response('chave errada', { status: 401, headers: CORS });
    const partidas = await sql(`select jogador, nick, extract(epoch from inicio)::int as inicio, extract(epoch from visto)::int as visto, etapa, sala, segundos,
      escolhas, lembrancas, array_to_json(finais) as finais, celular, pulou from partidas order by visto desc limit 5000`);
    return Response.json({ etapas: ETAPAS, partidas }, { headers: CORS });
  }
  return new Response('não existe', { status: 404, headers: CORS });
}

export default {
  async fetch(req) {
    try { return await atende(req); } catch (e) {
      console.error(e.message);
      return new Response('erro no servidor', { status: 500, headers: CORS });
    }
  },
};
