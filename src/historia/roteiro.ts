/** Lê todos os .txt desta pasta e devolve as cenas prontas para a caixa de diálogo. */
import { renomear } from './config';

export interface Fala {
  quem: string | null;
  rosto: string | null;
  texto: string;
  /** ilustração de tela cheia que fica atrás da caixa, se houver */
  imagem: string | null;
  /** som que toca junto com a fala */
  som?: string;
  /** só aparece se a condição valer (ver condicao.ts) */
  se?: string;
}
export interface Opcao { texto: string; se?: string }
export interface Cena {
  falas: Fala[];
  opcoes: Opcao[];
  arquivo: string;
}

const EXPRESSOES = ['normal', 'assustado', 'sorrindo', 'bravo', 'triste', 'vergonha', 'fechado', 'desvia', 'chorando', 'vazio'];
const CRIANCA = ['normal', 'sorrindo', 'triste', 'assustado', 'fechado', 'chorando'];
/** nome no roteiro -> prefixo do retrato em public/assets/faces, nome na tela e expressões desenhadas */
const ELENCO: Record<string, { rosto: string; nome?: string; expressoes?: string[] }> = {
  Andrew: { rosto: 'andrew' }, Ashley: { rosto: 'ashley', expressoes: [...EXPRESSOES, 'semlaco'] },
  Silva: { rosto: 'silva', nome: 'Sr. Silva' }, Nunes: { rosto: 'nunes', nome: 'Sargento Nunes' }, Heitor: { rosto: 'heitor' },
  Andy: { rosto: 'andy', expressoes: CRIANCA }, Ley: { rosto: 'ley', expressoes: CRIANCA },
  Mãe: { rosto: 'mae', expressoes: ['normal'] }, Pai: { rosto: 'pai', expressoes: ['normal'] },
  Entidade: { rosto: 'entidade', nome: '???', expressoes: ['normal', 'sorrindo', 'bravo', 'triste'] },
};

export function lerRoteiro(fontes: Record<string, string>): Record<string, Cena> {
  const cenas: Record<string, Cena> = {};
  for (const [caminho, fonte] of Object.entries(fontes)) {
    const arquivo = caminho.split('/').pop()!;
    let atual: Cena | null = null;
    let imagem: string | null = null;
    let som: string | undefined;
    let se: string | undefined;
    fonte.split(/\r?\n/).forEach((bruta, i) => {
      const linha = bruta.trim();
      const erro = (m: string) => new Error(`${arquivo}, linha ${i + 1}: ${m} → "${linha}"`);
      if (!linha || linha.startsWith('//')) return;
      const titulo = linha.match(/^==\s*(\S+)\s*==$/);
      if (titulo) {
        if (cenas[titulo[1]]) throw erro('cena repetida');
        if (se) throw erro('faltou [fim se] na cena anterior');
        atual = cenas[titulo[1]] = { falas: [], opcoes: [], arquivo };
        imagem = null;
        som = undefined;
        return;
      }
      if (!atual) throw erro('texto antes da primeira cena');
      const comando = linha.match(/^\[(imagem|som|se):\s*(.+?)\]$/);
      const diz = (f: Omit<Fala, 'imagem' | 'som' | 'se'>) => {
        atual!.falas.push({ ...f, imagem, ...(som && { som }), ...(se && { se }) });
        som = undefined;
      };
      if (linha === '[fim se]') {
        se = undefined;
      } else if (comando) {
        const [, tipo, valor] = comando;
        if (tipo === 'som') som = valor;
        else if (tipo === 'se') se = valor;
        else imagem = valor === 'fim' ? null : valor.includes('.') ? valor : `${valor}.webp`;
      } else if (linha.startsWith('* ')) {
        diz({ quem: null, rosto: null, texto: renomear(linha.slice(2)) });
      } else if (linha.startsWith('- ')) {
        atual.opcoes.push({ texto: renomear(linha.slice(2)), ...(se && { se }) });
      } else {
        const m = linha.match(/^([^:([]+?)\s*(?:\(([^)]+)\))?\s*:\s*(.+)$/);
        if (!m) throw erro('não entendi esta linha');
        const [, quem, expr = 'normal', fala] = m;
        const p = ELENCO[quem];
        if (!p) throw erro(`personagem desconhecido "${quem}"`);
        if (!(p.expressoes ?? EXPRESSOES).includes(expr)) throw erro(`expressão desconhecida "${expr}"`);
        diz({ quem: renomear(p.nome ?? quem), rosto: `${p.rosto}_${expr}`, texto: renomear(fala) });
      }
    });
    if (se) throw new Error(`${arquivo}: faltou [fim se] no fim do arquivo`);
  }
  return cenas;
}

export const ROTEIRO = lerRoteiro(import.meta.glob<string>('./*.txt', { query: '?raw', import: 'default', eager: true }));
