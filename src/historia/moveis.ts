/** Tipos dos cenários e peças prontas. Coordenadas em pixels, a partir do canto da sala; (x, y) é o centro da base do objeto. */

export interface Objeto {
  /** nome do desenho em props.json; vazio = só o ponto de interação; "folha#n" = quadro n de uma folha de personagem */
  s: string;
  x: number;
  y: number;
  /** nome usado nos capítulos para reagir ao botão de interagir */
  id?: string;
  /** só existe se a condição valer (ver condicao.ts) */
  se?: string;
  /** preso na parede ou pousado em algo: não bloqueia a passagem */
  solto?: boolean;
  /** dá para empurrar, 32 px por vez */
  empurra?: boolean;
  /** dá para se esconder aqui */
  esconde?: boolean;
  /** ordem de desenho forçada */
  d?: number;
  rot?: number;
  escala?: number;
  espelha?: boolean;
  tinta?: number;
  /** mostra só os primeiros n pixels de altura (gente debaixo da coberta) */
  corta?: number;
}

export interface Luz {
  x: number;
  y: number;
  r: number;
  pisca?: number;
  se?: string;
}

/** Passarela que só existe enquanto alguém segura uma das alavancas. */
export interface Ponte { x: number; y: number; w: number; h: number; por: string[] }

export interface Sala {
  nome: string;
  w: number;
  h: number;
  parede: string;
  piso: string;
  passo: 'mad' | 'con';
  escuro: number;
  /** escuridão quando a condição vale (luz acesa, por exemplo) */
  acesa?: { se: string; escuro: number };
  objetos: Objeto[];
  luzes: Luz[];
  /** abertura na parede de baixo */
  saida?: { x: number; id: string };
  textos?: { t: string; x: number; y: number; cor?: string; se?: string }[];
  filtro?: 'sonho' | 'lembranca';
  /** luz de viatura na sala inteira, quando a condição vale */
  sirene?: string;
  som?: Record<string, number>;
  /** blocos invisíveis: [x, y, largura, altura] */
  solidos?: [number, number, number, number][];
  agua?: { r: [number, number, number, number]; se?: string }[];
  pontes?: Ponte[];
  /** áreas que disparam uma cena quando o jogador pisa, uma vez só */
  gatilhos?: { r: [number, number, number, number]; id: string; se?: string }[];
}

export const porta = (x: number, id: string, s = 'porta', se?: string): Objeto[] => [
  { s, x, y: 95, id, solto: true, d: 3, se },
  { s: 'batente', x, y: 96, solto: true, d: 4, se },
];

/** Vão de porta arrombada ou aberta: só o batente, com o escuro atrás. */
export const vao = (x: number, id: string, se?: string): Objeto[] => [
  { s: 'porta_escura', x, y: 95, id, solto: true, d: 3, tinta: 0x15101a, se },
  { s: 'batente', x, y: 96, solto: true, d: 4, se },
];

export const tabuas = (x: number, y: number, n = 3, escala = 0.62, se?: string): Objeto[] =>
  Array.from({ length: n }, (_, i) => ({
    s: 'tabua', x, y: y + i * 20, solto: true, d: 6, rot: [-7, 5, -3][i % 3], escala, se,
  }));
