/** Estado da partida, barras, inventário e save/load (localStorage). */

export type Quem = 'andrew' | 'ashley' | 'andy';
export type Item =
  | 'lata' | 'lata_aberta' | 'calmante' | 'chave' | 'bilhete' | 'fita' | 'comida'
  | 'lanterna' | 'plano' | 'chaves' | 'caderno' | 'latas' | 'mapa' | 'pilhas' | 'carta' | 'carta_silva' | 'coleira' | 'metade'
  | 'corda' | 'pe_cabra' | 'fosforos' | 'foto' | 'coelho' | 'casaco' | 'registro';

/** Etapas da história, em ordem. O começo do nome diz o capítulo. */
export const PASSOS = [
  'acordar', 'geladeira', 'procurar', 'batida', 'remedio', 'vizinho', 'dormir', 'sonho', 'fim',
  'c2_acordar', 'c2_corredor', 'c2_escada', 'c2_andar2', 'c2_irene', 'c2_terreo', 'c2_voltar', 'c2_ashley', 'c2_sonho', 'c2_revela', 'c2_fim',
  'c3_mala', 'c3_descer', 'c3_porao', 'c3_heitor', 'c3_valvulas', 'c3_esgoto', 'c3_saida', 'c3_pregar', 'c3_fim',
] as const;
export type Passo = (typeof PASSOS)[number];

export type Capitulo = 1 | 2 | 3;
export type Final = 'enterro' | 'amanhecer' | 'apodrecer' | 'caos';
/** As cinco escolhas que decidem os finais, na ordem em que aparecem. */
export const CHAVES = ['lata', 'vizinho', 'pacto', 'corpo', 'policia'] as const;
export type Chave = (typeof CHAVES)[number];

export interface Estado {
  /** número aleatório da partida */
  id: string;
  passo: Passo;
  quem: Quem;
  sala: string;
  x: number;
  y: number;
  fome: number;
  sanidade: number;
  /** barra oculta: alta = Ashley ajuda; baixa = Ashley sabota */
  confianca: number;
  itens: Item[];
  flags: Record<string, boolean>;
  escolhas: Partial<Record<Chave | 'pagina' | 'heitor' | 'final', string>>;
  /** peso acumulado para cada final */
  rota: { enterro: number; apodrecer: number; caos: number };
  /** lembranças já vistas, na ordem */
  lembrancas: string[];
  /** onde a história para enquanto uma lembrança jogável acontece */
  volta: { sala: string; x: number; y: number } | null;
  segundos: number;
}

/** randomUUID não existe em página sem https */
const sorteia = () => crypto.randomUUID?.() ?? '';

const novo = (): Estado => ({
  id: sorteia(),
  passo: 'acordar', quem: 'andrew', sala: 'quarto', x: 100, y: 200, fome: 45, sanidade: 80, confianca: 50,
  itens: [], flags: {}, escolhas: {}, rota: { enterro: 0, apodrecer: 0, caos: 0 }, lembrancas: [], volta: null, segundos: 0,
});

export let estado: Estado = novo();

/** nick: null enquanto a pessoa não respondeu, '' se preferiu não dizer */
export const opcoes = { tempo: false, volume: 0.7, progresso: true, nick: null as string | null, ...ler<object>('apto:opcoes') };

export const recomecar = () => { estado = novo(); };

export const capituloDe = (p: Passo): Capitulo => (p.startsWith('c3_') ? 3 : p.startsWith('c2_') ? 2 : 1);

/** A história já chegou nesta etapa? */
export const passou = (p: Passo) => PASSOS.indexOf(estado.passo) >= PASSOS.indexOf(p);

const limita = (n: number) => Math.max(0, Math.min(100, n));

export function muda(d: { fome?: number; sanidade?: number; confianca?: number }) {
  estado.fome = limita(estado.fome + (d.fome ?? 0));
  estado.sanidade = limita(estado.sanidade + (d.sanidade ?? 0));
  estado.confianca = limita(estado.confianca + (d.confianca ?? 0));
}

export const tem = (i: Item) => estado.itens.includes(i);
export const ganha = (i: Item) => { if (!tem(i)) estado.itens.push(i); };
export const perde = (i: Item) => { estado.itens = estado.itens.filter((x) => x !== i); };

/** Rota dominante até aqui. Caos só vence se TODAS as escolhas grandes foram as mais cruéis. */
export function rotaAtual(): 'enterro' | 'apodrecer' | 'caos' {
  const { enterro, apodrecer, caos } = estado.rota;
  const feitas = CHAVES.filter((c) => estado.escolhas[c]).length;
  if (caos >= Math.max(3, feitas)) return 'caos';
  return enterro > apodrecer ? 'enterro' : 'apodrecer';
}

/** Quanto do Andrew ainda é dele: abaixo disso, a opção de ir embora se reescreve sozinha. */
export const PARA_IR_EMBORA = 3;

// ---------------------------------------------------------------- save / load

export const VAGAS = ['auto', '1', '2', '3'] as const;
export type Vaga = (typeof VAGAS)[number];
/** 'portao' é guardada pelo jogo antes da última escolha; não aparece no menu */
type Guarda = Vaga | 'portao';
export interface Save { em: number; estado: Estado }

function ler<T>(chave: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(chave) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: unknown): boolean {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export const salvarOpcoes = () => gravar('apto:opcoes', opcoes);
let aviso: (() => void) | null = null;
/** Chama `f` a cada save automático. */
export const aoSalvar = (f: () => void) => { aviso = f; };
export function salvar(v: Guarda): boolean {
  if (v === 'auto') aviso?.();
  return gravar(`apto:save:${v}`, { em: Date.now(), estado } satisfies Save);
}
export const lerSave = (v: Guarda) => ler<Save>(`apto:save:${v}`);

export function carregar(v: Guarda): boolean {
  const s = lerSave(v);
  if (!s) return false;
  // saves antigos não têm os campos novos: o que falta vem do começo de jogo
  estado = { ...novo(), ...s.estado };
  return true;
}

export const ultimoSave = (): Vaga | null =>
  VAGAS.filter((v) => lerSave(v)).sort((a, b) => lerSave(b)!.em - lerSave(a)!.em)[0] ?? null;

/** Finais já vistos neste navegador, em qualquer partida. */
export const finaisVistos = (): Final[] => ler<Final[]>('apto:finais') ?? [];
export function registraFinal(f: Final) {
  gravar('apto:finais', [...new Set([...finaisVistos(), f])]);
}
