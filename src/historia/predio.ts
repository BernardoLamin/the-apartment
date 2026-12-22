/** O resto do prédio (capítulos 2 e 3), a cozinha de 1999 e o corredor do sonho. */
import { type Objeto, porta, type Sala, tabuas, vao } from './moveis';

const FRIO = { amb_porao: 0.35, drone: 0.4 };
const FUNDO = { amb_porao: 0.45, drone2: 0.4 };

/** Casa da grade de 32 px usada no quebra-cabeça da escada: coluna e linha -> base do objeto. */
const casa = (c: number, l: number) => ({ x: c * 32 + 16, y: 96 + (l + 1) * 32 });
/** Montes fixos da escada, em [coluna, linha]. Os três móveis soltos estão na lista de objetos. */
export const FIXOS_ESCADA: [number, number][] = [
  [4, 0], [5, 0], [8, 0], [3, 2], [4, 2], [6, 2], [7, 2], [8, 2], [4, 3], [8, 3], [4, 4], [8, 4],
  [4, 5], [6, 5], [7, 5], [8, 5], [10, 5], [4, 6],
];

/** Registros coloridos na parede do porão. */
const valvula = (x: number, cor: string, tinta: number, se?: string): Objeto => ({ s: 'tampa', x, y: 82, id: `valvula_${cor}`, solto: true, d: 5, tinta, se });
const canos = (de: number, ate: number, y: number): Objeto[] =>
  Array.from({ length: Math.round((ate - de) / 32) }, (_, i) => ({ s: 'cano', x: de + 16 + i * 32, y, solto: true, d: 3, tinta: 0x8a8478 }));
const alavanca = (x: number, y: number, id: string): Objeto => ({ s: 'alavanca', x, y, id });

export const PREDIO: Record<string, Sala> = {
  // ---------------------------------------------------------- lembrança jogável
  cozinha99: {
    nome: 'Cozinha, 1999', w: 352, h: 288, parede: 'parede_cozinha', piso: 'piso_cozinha', passo: 'con', escuro: 0.3, filtro: 'lembranca',
    som: { mus_lembranca: 0.6 },
    objetos: [
      { s: 'geladeira', x: 44, y: 124, id: 'geladeira99' }, { s: 'fogao', x: 84, y: 122, id: 'fogao99' },
      { s: 'balcao', x: 158, y: 124, id: 'armario99' }, { s: 'pia_cuba', x: 150, y: 96, solto: true, d: 125 },
      { s: 'pratos', x: 184, y: 96, solto: true, d: 125 }, { s: 'aereo', x: 134, y: 52, solto: true, d: 3 }, { s: 'aereo', x: 166, y: 52, solto: true, d: 3 },
      { s: 'panelas', x: 84, y: 56, solto: true, d: 3 }, { s: 'quadro_mar', x: 226, y: 62, solto: true, d: 3 },
      { s: 'cartaz_branco', x: 270, y: 64, id: 'bilhete99', solto: true, d: 3 },
      { s: 'mesa', x: 250, y: 226 }, { s: 'vaso', x: 250, y: 198, solto: true, d: 227 }, { s: 'cadeira', x: 232, y: 184 }, { s: 'cadeira', x: 272, y: 184 },
      { s: 'cadeira', x: 144, y: 220, id: 'cadeira99', empurra: true },
      { s: 'saco', x: 30, y: 250, id: 'arroz99' }, { s: 'planta', x: 326, y: 142 }, { s: 'coelho', x: 312, y: 262, solto: true, d: 6 },
    ],
    luzes: [{ x: 176, y: 40, r: 230 }],
  },

  // --------------------------------------------------------------- 3º andar
  escada: {
    nome: 'Escada do 3º andar', w: 416, h: 326, parede: 'parede_escada', piso: 'piso_escada', passo: 'con', escuro: 0.8, som: FRIO,
    solidos: FIXOS_ESCADA.map(([c, l]) => [c * 32, 96 + l * 32, 32, 32]),
    objetos: [
      ...vao(48, 'escada:corredor'),
      { s: 'armario', ...casa(4, 0), solto: true, d: 128 }, { s: 'armario2', ...casa(5, 0), solto: true, d: 128 }, { s: 'estante_vazia', ...casa(8, 0), solto: true, d: 128 },
      { s: 'comoda', x: 128, y: 190, solto: true, d: 192, id: 'monte' }, { s: 'sofa', x: 240, y: 190, solto: true, d: 192, id: 'monte' },
      { s: 'estante_vazia', ...casa(4, 4), solto: true, d: 256 }, { s: 'geladeira', ...casa(8, 4), solto: true, d: 256 },
      { s: 'barril', ...casa(4, 5), solto: true, d: 288 }, { s: 'caixote', ...casa(4, 6), solto: true, d: 320 },
      { s: 'mesa', x: 240, y: 286, solto: true, d: 288, id: 'vao_mesa' }, { s: 'barril', ...casa(10, 5), solto: true, d: 288 },
      { s: 'caixote', ...casa(3, 1), empurra: true, se: 'não escada_livre' }, { s: 'caixote2', ...casa(6, 4), empurra: true, se: 'não escada_livre' },
      { s: 'cadeira', ...casa(6, 6), empurra: true, id: 'cadeira_fita', se: 'não escada_livre' },
      // depois de resolvido, tudo fica onde não atrapalha
      { s: 'caixote', ...casa(6, 1), se: 'escada_livre' }, { s: 'caixote2', ...casa(6, 4), se: 'escada_livre' }, { s: 'cadeira', ...casa(10, 6), id: 'cadeira_fita', se: 'escada_livre' },
      { s: 'degraus', x: 398, y: 250, id: 'descer3', solto: true, d: 4 }, { s: 'teia', x: 392, y: 122, solto: true, d: 5 },
    ],
    luzes: [{ x: 48, y: 80, r: 90 }, { x: 398, y: 214, r: 90, pisca: 0.2 }],
    gatilhos: [{ r: [340, 96, 76, 224], id: 'escada_passou', se: 'não escada_livre' }],
  },
  ap303: {
    nome: '303', w: 320, h: 288, parede: 'parede_303', piso: 'piso_303', passo: 'mad', escuro: 0.88, som: FRIO,
    saida: { x: 160, id: 'corredor:303' },
    objetos: [
      { s: 'colchao', x: 48, y: 160, id: 'colchao303', escala: 1.4 }, { s: 'lencol', x: 50, y: 158, solto: true, d: 161 },
      { s: '', x: 200, y: 84, id: 'riscos303', solto: true }, { s: 'cartaz_branco', x: 112, y: 70, id: 'plano303', solto: true, d: 3, se: 'não viu_plano' }, { s: '', x: 112, y: 84, id: 'plano303', se: 'viu_plano' },
      { s: 'cartaz', x: 60, y: 66, solto: true, d: 3 }, { s: 'estante_vazia', x: 292, y: 122 }, { s: 'mesa', x: 236, y: 196, id: 'latas303' },
      { s: 'lata_vazia', x: 214, y: 172, solto: true, d: 197 }, { s: 'lata_vazia', x: 230, y: 168, solto: true, d: 197 }, { s: 'lata_vazia', x: 252, y: 173, solto: true, d: 197 },
      { s: 'mochila', x: 90, y: 236, id: 'mochila303', solto: true, d: 237, escala: 1.3 }, { s: 'mochila', x: 116, y: 244, id: 'mochila303', solto: true, d: 245, escala: 1.3 },
      { s: 'bolsa', x: 66, y: 250, solto: true, d: 251 }, { s: 'balde', x: 290, y: 236 }, { s: 'tabuas_quebradas2', x: 196, y: 262, solto: true, d: 5 },
      { s: 'escombro', x: 262, y: 262, solto: true, d: 5 }, { s: 'teia', x: 300, y: 122, solto: true, d: 5 },
    ],
    textos: [
      { t: '||||| ||||| ||||| |||||', x: 204, y: 48, cor: '#5d4640' }, { t: '||||| ||||| ||||| |||', x: 199, y: 66, cor: '#5d4640' },
    ],
    luzes: [{ x: 160, y: 280, r: 90 }],
  },
  ap302: {
    nome: '302', w: 352, h: 288, parede: 'parede_302', piso: 'piso_302', passo: 'mad', escuro: 0.6,
    saida: { x: 176, id: 'corredor:302' },
    objetos: [
      { s: 'estante', x: 44, y: 120, id: 'estante302' }, { s: 'retrato', x: 110, y: 56, solto: true, d: 3, id: 'retratos302' }, { s: 'retrato', x: 136, y: 60, solto: true, d: 3, id: 'retratos302' },
      { s: 'quadro_mar', x: 196, y: 62, solto: true, d: 3 }, { s: 'cama_azul', x: 308, y: 150 }, { s: 'criado', x: 268, y: 124 }, { s: 'abajur', x: 268, y: 108, solto: true, d: 125 },
      { s: 'mesa', x: 150, y: 208, id: 'mesa302' }, { s: 'pratos', x: 130, y: 182, solto: true, d: 209 }, { s: 'tigela', x: 170, y: 180, solto: true, d: 209 },
      { s: 'cadeira', x: 96, y: 214 }, { s: 'mesinha', x: 250, y: 222, id: 'radio302' }, { s: 'radio', x: 250, y: 198, solto: true, d: 223, escala: 1.5 },
      { s: 'planta', x: 326, y: 262 }, { s: 'tapete_azul', x: 176, y: 272, solto: true, d: 1 },
    ],
    luzes: [{ x: 268, y: 96, r: 170 }, { x: 150, y: 180, r: 110 }],
  },
  ap304: {
    nome: '304', w: 384, h: 288, parede: 'parede_304', piso: 'piso_304', passo: 'mad', escuro: 0.84, som: FRIO,
    saida: { x: 192, id: 'corredor:304' },
    objetos: [
      { s: 'cama_azul', x: 48, y: 156, id: 'camas304' }, { s: 'cama_azul', x: 116, y: 156, id: 'camas304' }, { s: 'ursinho', x: 48, y: 118, solto: true, d: 157 },
      { s: 'desenho', x: 192, y: 66, id: 'mapa304', solto: true, d: 3, escala: 1.8 },
      { s: 'cartaz2', x: 160, y: 66, solto: true, d: 3 }, { s: 'comoda_azul', x: 270, y: 124, id: 'carta304' }, { s: 'porta_retrato', x: 282, y: 100, solto: true, d: 125 },
      { s: 'bau', x: 340, y: 134, id: 'brinquedos304' }, { s: 'tapete_azul', x: 210, y: 240, solto: true, d: 1 }, { s: 'presente', x: 214, y: 214, id: 'presente304', solto: true, d: 215 },
      { s: 'tigela', x: 338, y: 224, id: 'tigela304', solto: true, d: 5 }, { s: 'coleira', x: 316, y: 230, id: 'tigela304', solto: true, d: 5 },
      { s: 'caixa_aberta', x: 40, y: 254 }, { s: 'teia', x: 362, y: 122, solto: true, d: 5 },
    ],
    luzes: [{ x: 192, y: 280, r: 80 }],
  },

  // ---------------------------------------------------------------- 2º andar
  andar2: {
    nome: 'Corredor do 2º andar', w: 640, h: 256, parede: 'parede_corredor', piso: 'piso_corredor', passo: 'con', escuro: 0.985, som: FUNDO,
    acesa: { se: 'luz2', escuro: 0.72 },
    objetos: [
      { s: 'degraus', x: 22, y: 206, id: 'andar2:sobe', solto: true, d: 4 }, { s: 'degraus', x: 618, y: 206, id: 'andar2:desce', solto: true, d: 4 },
      ...porta(150, 'porta_204', 'porta_vermelha', 'não luz2'), ...vao(150, 'porta_204', 'luz2'), ...porta(278, 'porta_203'), ...porta(400, 'porta_202'), ...tabuas(400, 60, 2, 0.6),
      ...porta(516, 'porta_201', 'porta_escura'),
      { s: 'quadro_luz', x: 580, y: 78, id: 'quadro_luz', solto: true, d: 3 },
      { s: 'luz_apagada', x: 214, y: 58, solto: true, d: 3, se: 'não luz2' }, { s: 'luz_apagada', x: 460, y: 58, solto: true, d: 3, se: 'não luz2' },
      { s: 'luz_parede', x: 214, y: 58, solto: true, d: 3, se: 'luz2' }, { s: 'luz_parede', x: 460, y: 58, solto: true, d: 3, se: 'luz2' },
      { s: 'cartaz_branco', x: 338, y: 70, id: 'aviso2', solto: true, d: 3 }, { s: 'entulho', x: 330, y: 200, solto: true, d: 5 }, { s: 'barril', x: 232, y: 216 },
      { s: 'caixote', x: 456, y: 148 }, { s: 'caixote2', x: 474, y: 214 }, { s: 'saco_lixo', x: 116, y: 124, id: 'lixo2' }, { s: 'poltrona', x: 372, y: 232 },
    ],
    textos: [{ t: '204', x: 150, y: 36 }, { t: '203', x: 278, y: 36 }, { t: '202', x: 400, y: 36 }, { t: '201', x: 516, y: 36 }],
    luzes: [
      { x: 214, y: 48, r: 170, pisca: 0.4, se: 'luz2' }, { x: 460, y: 48, r: 170, pisca: 0.3, se: 'luz2' }, { x: 22, y: 180, r: 60 }, { x: 150, y: 92, r: 60, se: 'luz2' },
    ],
    gatilhos: [{ r: [150, 96, 40, 160], id: 'vulto', se: 'não luz2' }],
  },
  ap204: {
    nome: '204', w: 352, h: 288, parede: 'parede_204', piso: 'piso_204', passo: 'mad', escuro: 0.7, som: { amb_porao: 0.2, relogio: 0.35 },
    saida: { x: 176, id: 'andar2:204' },
    objetos: [
      { s: 'relogio', x: 40, y: 118, id: 'relogio204' }, { s: 'armario', x: 96, y: 118, id: 'armario204' }, { s: 'quadro', x: 200, y: 56, solto: true, d: 3 },
      { s: 'cortina', x: 296, y: 96, solto: true, d: 3, id: 'janela204' }, { s: 'planta', x: 330, y: 148 }, { s: 'tapete', x: 180, y: 242, solto: true, d: 1 },
      { s: 'irene_sit#2', x: 180, y: 190, solto: true, d: 195, se: 'não corpo=usar' }, { s: 'poltrona_costas', x: 180, y: 196, id: 'irene', escala: 1.5, se: 'não corpo=usar' }, { s: 'mesinha', x: 244, y: 200, id: 'caderno204' },
      { s: 'lencol', x: 180, y: 178, solto: true, d: 198, escala: 1.5, se: 'corpo=cobrir' },
      { s: 'papel', x: 244, y: 178, solto: true, d: 201, escala: 1.4, se: 'não corpo_feito' }, { s: 'vaso', x: 256, y: 176, solto: true, d: 201 },
      { s: 'mesa', x: 72, y: 220, id: 'latas204' }, { s: 'lata_vazia', x: 62, y: 192, solto: true, d: 221, se: 'não corpo_feito' }, { s: 'lata_vazia', x: 80, y: 192, solto: true, d: 221, se: 'não corpo_feito' },
      { s: 'cesto', x: 316, y: 232 }, { s: 'flores', x: 200, y: 98, solto: true, d: 125 }, { s: 'comoda', x: 208, y: 122, id: 'comoda204' },
    ],
    luzes: [{ x: 244, y: 170, r: 110 }, { x: 296, y: 90, r: 90 }, { x: 176, y: 280, r: 60 }],
  },

  // ----------------------------------------------------------------- térreo
  terreo: {
    nome: 'Portaria', w: 640, h: 320, parede: 'parede_terreo', piso: 'piso_terreo', passo: 'con', escuro: 0.78, som: { chuva: 0.5, drone2: 0.3 },
    objetos: [
      { s: 'degraus', x: 22, y: 214, id: 'terreo:sobe', solto: true, d: 4 },
      { s: 'janela_acesa', x: 304, y: 96, solto: true, d: 3, tinta: 0x8fa6c8, id: 'corrente' }, { s: 'janela_acesa', x: 336, y: 96, solto: true, d: 3, tinta: 0x8fa6c8, id: 'corrente' },
      { s: 'corrente', x: 320, y: 82, solto: true, d: 4 }, { s: 'tapete', x: 320, y: 124, solto: true, d: 1, escala: 0.45 },
      { s: 'correio', x: 170, y: 82, id: 'correio', solto: true, d: 3 }, { s: 'cartaz_branco', x: 226, y: 70, id: 'ata', solto: true, d: 3 },
      { s: 'interfone', x: 392, y: 74, id: 'interfone_portaria', solto: true, d: 3, escala: 0.75 }, { s: 'planta', x: 262, y: 134 }, { s: 'planta', x: 378, y: 134 },
      ...porta(468, 'elevador', 'grade_porta'), ...porta(564, 'porta_porao', 'porta_escura'),
      { s: 'balcao', x: 104, y: 250, id: 'balcao' }, { s: 'sofa', x: 480, y: 260, id: 'sofa_portaria' }, { s: 'cadeira_rodas', x: 590, y: 270, id: 'cadeira_rodas' },
      { s: 'carrinho', x: 230, y: 276 }, { s: 'entulho', x: 360, y: 240, solto: true, d: 5 }, { s: 'papeis', x: 190, y: 160, solto: true, d: 5 },
      { s: 'irene_sit#2', x: 320, y: 152, solto: true, d: 157, se: 'corpo=usar' }, { s: 'poltrona_costas', x: 320, y: 158, id: 'irene_portaria', escala: 1.5, se: 'corpo=usar' },
    ],
    luzes: [{ x: 320, y: 90, r: 170, pisca: 0.1 }, { x: 22, y: 190, r: 60 }, { x: 170, y: 80, r: 50 }],
    sirene: 'fuga',
  },

  // ------------------------------------------------------------------ sonho
  corredor_sonho: {
    nome: '', w: 640, h: 256, parede: 'parede_porao', piso: 'piso_porao', passo: 'con', escuro: 0.9, filtro: 'sonho', som: { mus_sonho: 0.5, sussurros: 0.35, amb_porao: 0.3 },
    objetos: [
      ...porta(140, 'sonho_0', 'porta_vermelha'), ...porta(320, 'sonho_1', 'porta_vermelha'), ...porta(500, 'sonho_2', 'porta_vermelha'),
      { s: 'criado', x: 230, y: 124 }, { s: 'vela', x: 230, y: 108, solto: true, d: 125 }, { s: 'criado', x: 410, y: 124 }, { s: 'vela', x: 410, y: 108, solto: true, d: 125 },
      { s: 'retrato', x: 62, y: 60, solto: true, d: 3, id: 'retrato_sonho' }, { s: 'retrato', x: 580, y: 60, solto: true, d: 3, id: 'retrato_sonho' },
    ],
    luzes: [{ x: 230, y: 100, r: 90, pisca: 0.2 }, { x: 410, y: 100, r: 90, pisca: 0.2 }, { x: 140, y: 74, r: 64 }, { x: 320, y: 74, r: 64 }, { x: 500, y: 74, r: 64 }],
  },

  // ----------------------------------------------------------------- subsolo
  subsolo: {
    nome: 'Porão', w: 640, h: 352, parede: 'parede_porao', piso: 'piso_porao', passo: 'con', escuro: 0.92, som: { amb_porao: 0.5, maquina: 0.25, drone2: 0.25 },
    agua: [{ r: [262, 156, 116, 84], se: 'não drenado' }],
    objetos: [
      ...canos(130, 514, 60), { s: 'ralo', x: 150, y: 112, solto: true, d: 3 }, { s: 'ralo', x: 520, y: 112, solto: true, d: 3 },
      { s: 'degraus', x: 600, y: 160, id: 'subsolo:sobe', solto: true, d: 4 },
      ...vao(60, 'porta_esconderijo'),
      valvula(236, 'vermelha', 0xd05050), valvula(320, 'amarela', 0xe8c848), valvula(404, 'azul', 0x5a8ce0, 'registro_posto'), { s: 'cano', x: 404, y: 84, id: 'valvula_azul', solto: true, d: 4, escala: 0.4, tinta: 0x5a8ce0, se: 'não registro_posto' },
      { s: 'caldeira', x: 470, y: 150, id: 'caldeira' }, { s: 'aquecedor', x: 546, y: 130 }, { s: 'barris', x: 560, y: 268 }, { s: 'barril', x: 46, y: 230 },
      { s: 'caixote', x: 60, y: 300 }, { s: 'caixote2', x: 92, y: 306 }, { s: 'bancada', x: 120, y: 170, id: 'bancada' },
      { s: 'mesinha', x: 190, y: 224, id: 'toco1' }, { s: 'vela', x: 190, y: 200, solto: true, d: 225, tinta: 0x6a6068, se: 'não velas_acesas' }, { s: 'vela', x: 190, y: 200, solto: true, d: 225, se: 'velas_acesas' },
      { s: 'mesinha', x: 480, y: 226, id: 'toco2' }, { s: 'vela', x: 480, y: 202, solto: true, d: 227, tinta: 0x6a6068, se: 'não velas_acesas' }, { s: 'vela', x: 480, y: 202, solto: true, d: 227, se: 'velas_acesas' },
      { s: 'mesinha', x: 230, y: 316, id: 'toco3' }, { s: 'vela', x: 230, y: 292, solto: true, d: 317, tinta: 0x6a6068, se: 'não velas_acesas' }, { s: 'vela', x: 230, y: 292, solto: true, d: 317, se: 'velas_acesas' },
      { s: 'bueiro', x: 320, y: 208, id: 'escotilha', solto: true, d: 5, se: 'não drenado' }, { s: 'escotilha', x: 320, y: 212, id: 'escotilha', solto: true, d: 5, se: 'drenado' },
      { s: 'entulho', x: 400, y: 290, solto: true, d: 5 }, { s: 'teia', x: 618, y: 122, solto: true, d: 5 },
    ],
    textos: [{ t: 'sol, mar, bombeiro', x: 320, y: 104, cor: '#b98a3c', se: 'velas_acesas' }],
    luzes: [
      { x: 600, y: 120, r: 80 }, { x: 470, y: 130, r: 60, pisca: 0.3 }, { x: 320, y: 74, r: 100, pisca: 0.1 }, { x: 60, y: 90, r: 50 },
      { x: 320, y: 196, r: 86, pisca: 0.12 }, { x: 236, y: 206, r: 60, se: 'policia=verdade e não achou' },
      { x: 190, y: 190, r: 100, pisca: 0.15, se: 'velas_acesas' }, { x: 480, y: 192, r: 100, pisca: 0.15, se: 'velas_acesas' }, { x: 230, y: 284, r: 100, pisca: 0.15, se: 'velas_acesas' },
    ],
  },
  esconderijo: {
    nome: 'Depósito', w: 640, h: 352, parede: 'parede_esconderijo', piso: 'piso_porao', passo: 'con', escuro: 0.9, som: FUNDO,
    saida: { x: 80, id: 'subsolo:esconderijo' },
    objetos: [
      { s: 'armario_metal', x: 178, y: 128, id: 'armario_e1', esconde: true, escala: 1.25 }, { s: 'armario_metal', x: 372, y: 128, id: 'armario_e2', esconde: true, escala: 1.25 },
      { s: 'armario_metal', x: 322, y: 336, id: 'armario_e3', esconde: true, escala: 1.25 },
      { s: 'estante_vazia', x: 120, y: 214 }, { s: 'estante_vazia', x: 152, y: 214 }, { s: 'estante', x: 200, y: 214 },
      { s: 'caixote', x: 322, y: 214 }, { s: 'caixote', x: 354, y: 214 }, { s: 'barris', x: 398, y: 216 },
      { s: 'barril', x: 470, y: 330 }, { s: 'caixote2', x: 446, y: 338 }, { s: 'gerador', x: 500, y: 128 }, { s: 'carrinho', x: 240, y: 330 }, { s: 'secadora', x: 40, y: 124 },
      { s: 'mesa', x: 580, y: 188, id: 'mesa_heitor' }, { s: 'tampa', x: 566, y: 170, solto: true, d: 189, tinta: 0x5a8ce0, escala: 0.7, se: 'não peguei_registro' },
      { s: 'lampiao', x: 598, y: 164, solto: true, d: 189 }, { s: 'lata_vazia', x: 586, y: 162, solto: true, d: 189 },
      { s: 'colchao', x: 590, y: 280, id: 'cama_heitor', escala: 1.4 }, { s: 'bolsa', x: 552, y: 262, id: 'mochila_heitor', solto: true, d: 263, escala: 1.3 },
      { s: 'cartaz_branco', x: 580, y: 70, id: 'mapa_heitor', solto: true, d: 3 }, { s: 'ferramentas', x: 270, y: 74, solto: true, d: 3 },
    ],
    luzes: [{ x: 598, y: 158, r: 130, pisca: 0.15 }, { x: 80, y: 346, r: 60 }, { x: 178, y: 100, r: 46 }, { x: 372, y: 100, r: 46 }, { x: 322, y: 308, r: 46 }],
  },
  esgoto: {
    nome: 'Esgoto', w: 640, h: 384, parede: 'parede_esgoto', piso: 'piso_esgoto', passo: 'con', escuro: 0.78, som: { agua: 0.5, amb_porao: 0.4, drone2: 0.2 },
    agua: [{ r: [180, 96, 84, 94] }, { r: [180, 226, 84, 158] }, { r: [386, 96, 84, 164] }, { r: [386, 296, 84, 88] }],
    pontes: [{ x: 180, y: 190, w: 84, h: 36, por: ['alavanca_a', 'alavanca_b'] }, { x: 386, y: 260, w: 84, h: 36, por: ['alavanca_b', 'alavanca_c'] }],
    objetos: [
      { s: 'escada', x: 40, y: 108, solto: true, d: 97, id: 'esgoto:sobe' }, ...canos(0, 640, 60),
      alavanca(110, 300, 'alavanca_a'), alavanca(324, 160, 'alavanca_b'), alavanca(530, 330, 'alavanca_c'),
      { s: 'caixote', x: 40, y: 340 }, { s: 'barril', x: 300, y: 350 }, { s: 'entulho', x: 350, y: 330, solto: true, d: 5 }, { s: 'pinguim', x: 142, y: 180, id: 'pinguim', solto: true, d: 5 },
      { s: 'grade_porta', x: 590, y: 98, id: 'esgoto:frente', solto: true, d: 3, escala: 1.3 },
    ],
    luzes: [{ x: 40, y: 90, r: 90 }, { x: 110, y: 290, r: 70, pisca: 0.2 }, { x: 324, y: 150, r: 80, pisca: 0.2 }, { x: 530, y: 320, r: 70, pisca: 0.2 }, { x: 590, y: 90, r: 110 }],
    gatilhos: [
      { r: [500, 100, 140, 260], id: 'outro_lado' },
      ...[['ponte_ab', 180, 190], ['ponte_bc', 386, 260]].map(([id, x, y]) => ({
        r: [Number(x) + 20, Number(y) - 6, 44, 48] as [number, number, number, number], id: String(id), se: 'quem=andrew e confianca<35 e não tem corda e não soltou',
      })),
    ],
  },
  saida: {
    nome: 'Saída', w: 448, h: 288, parede: 'parede_esgoto', piso: 'piso_esgoto', passo: 'con', escuro: 0.7, som: { agua: 0.25, chuva: 0.3 },
    saida: { x: 224, id: 'esgoto:fundo' },
    objetos: [
      { s: 'ceu', x: 224, y: 95, solto: true, d: 4 }, { s: 'grade', x: 192, y: 97, id: 'portao', solto: true, d: 5 }, { s: 'grade', x: 256, y: 97, id: 'portao', solto: true, d: 5 },
      { s: 'escombro', x: 90, y: 128 }, { s: 'escombro', x: 370, y: 140 }, { s: 'barril', x: 40, y: 130 }, { s: 'caixa_aberta', x: 400, y: 236 }, { s: 'ripas', x: 70, y: 240, solto: true, d: 5 },
    ],
    luzes: [{ x: 224, y: 70, r: 230 }, { x: 224, y: 80, r: 110 }],
  },
};
