/** O apartamento 301 e o corredor do terceiro andar. O resto do prédio está em predio.ts. */
import { porta, type Sala, tabuas, vao } from './moveis';
import { PREDIO } from './predio';

export type { Luz, Objeto, Ponte, Sala } from './moveis';

const CORREDOR = { amb_porao: 0.35, drone: 0.4 };

const CASA: Record<string, Sala> = {
  quarto: {
    nome: 'Quarto', w: 384, h: 288, parede: 'parede_quarto', piso: 'piso_quarto', passo: 'mad', escuro: 0.72,
    saida: { x: 192, id: 'sala:quarto' },
    objetos: [
      { s: 'janela', x: 192, y: 90, id: 'janela', solto: true, d: 3 }, ...tabuas(192, 40),
      { s: 'cama_a', x: 52, y: 186, id: 'cama_andrew' }, { s: 'cama_b', x: 332, y: 186, id: 'cama_ashley' },
      { s: 'andrew_idle#4', x: 52, y: 170, solto: true, d: 187, corta: 36, se: 'ele_dorme' },
      { s: 'laco', x: 332, y: 146, solto: true, d: 187, se: 'laco_na_cama' },
      { s: 'criado', x: 100, y: 124 }, { s: 'abajur', x: 100, y: 108, solto: true, d: 125 },
      { s: 'comoda_azul', x: 262, y: 128 }, { s: 'porta_retrato', x: 250, y: 104, solto: true, d: 129 },
      { s: 'cartaz2', x: 130, y: 66, solto: true, d: 3 }, { s: 'papeis2', x: 322, y: 204, id: 'desenhos', solto: true, d: 5 },
      { s: 'cobertor', x: 70, y: 222, solto: true, d: 5 }, { s: 'teia', x: 362, y: 122, solto: true, d: 5 },
      { s: 'caixa_alta', x: 356, y: 262 }, { s: 'mochila', x: 100, y: 206, id: 'mala', se: 'fazer_mala', solto: true, d: 207, escala: 1.3 },
    ],
    luzes: [{ x: 100, y: 96, r: 130 }, { x: 192, y: 70, r: 60 }],
  },
  sala: {
    nome: 'Sala', w: 640, h: 352, parede: 'parede_sala', piso: 'piso_sala', passo: 'mad', escuro: 0.7,
    saida: { x: 320, id: 'porta_frente' },
    objetos: [
      ...porta(64, 'quarto'), ...porta(168, 'banheiro'), ...porta(472, 'porta_pais', 'porta_escura'), ...porta(576, 'cozinha'),
      { s: 'comoda', x: 320, y: 130, id: 'tv' }, { s: 'tv', x: 320, y: 100, solto: true, d: 131 },
      { s: 'chiado0', x: 320, y: 98, solto: true, d: 132 },
      { s: 'estante', x: 240, y: 106, id: 'estante' }, { s: 'retrato', x: 400, y: 54, solto: true, d: 3 },
      { s: 'interfone', x: 524, y: 72, id: 'interfone', solto: true, d: 3, escala: 0.75 },
      { s: 'sofa_costas', x: 320, y: 214, id: 'sofa' }, { s: 'mesinha', x: 420, y: 176, id: 'telefone' },
      { s: 'telefone', x: 420, y: 156, solto: true, d: 177 },
      { s: 'mesa', x: 128, y: 250, id: 'bilhete' }, { s: 'papel', x: 118, y: 222, solto: true, d: 251 },
      { s: 'lata_vazia', x: 148, y: 224, solto: true, d: 251 }, { s: 'cadeira', x: 128, y: 206 },
      { s: 'abajur_chao', x: 528, y: 196 }, { s: 'saco_lixo', x: 596, y: 226, id: 'lixo' },
      { s: 'saco_lixo', x: 612, y: 246, id: 'lixo' }, { s: 'caixa_aberta', x: 576, y: 262 },
      { s: 'papeis', x: 220, y: 286, solto: true, d: 5 }, { s: 'cobertor2', x: 452, y: 268, solto: true, d: 5 },
      // o que ela deixou para trás depois daquela noite: na mesa, no chão ou no bolso do casaco
      { s: 'papeis2', x: 126, y: 236, id: 'papeis_dela', solto: true, d: 251, se: 'revela e pagina=deixar' },
      { s: 'papel', x: 210, y: 180, id: 'papeis_dela', solto: true, d: 5, escala: 0.8, se: 'revela e pagina=rasgar' }, { s: 'papel', x: 470, y: 150, solto: true, d: 5, escala: 0.6, rot: 40, se: 'revela e pagina=rasgar' },
      { s: 'papel', x: 548, y: 132, solto: true, d: 5, escala: 0.6, rot: -30, se: 'revela e pagina=rasgar' },
      { s: 'cobertor2', x: 130, y: 194, id: 'papeis_dela', solto: true, d: 207, escala: 0.75, tinta: 0xc04a5a, se: 'revela e pagina=guardar' },
      { s: 'ripas', x: 262, y: 300, id: 'ripas_sala', se: 'pregar', solto: true, d: 6 }, { s: 'martelo', x: 300, y: 296, solto: true, d: 7, se: 'pregar', escala: 1.4 },
      { s: 'teia', x: 618, y: 122, solto: true, d: 5 },
    ],
    luzes: [{ x: 320, y: 100, r: 120, pisca: 0.35 }, { x: 528, y: 150, r: 130 }, { x: 320, y: 340, r: 50 }],
  },
  cozinha: {
    nome: 'Cozinha', w: 352, h: 288, parede: 'parede_cozinha', piso: 'piso_cozinha', passo: 'con', escuro: 0.72,
    saida: { x: 176, id: 'sala:cozinha' },
    objetos: [
      { s: 'geladeira', x: 44, y: 124, id: 'geladeira' }, { s: 'fogao', x: 84, y: 122, id: 'fogao' },
      { s: 'balcao', x: 158, y: 124, id: 'armario_cozinha' }, { s: 'pia_cuba', x: 150, y: 96, solto: true, d: 125 },
      { s: 'pratos', x: 184, y: 96, solto: true, d: 125 }, { s: 'aereo', x: 134, y: 52, solto: true, d: 3 },
      { s: 'aereo', x: 166, y: 52, solto: true, d: 3 }, { s: 'panelas', x: 84, y: 56, solto: true, d: 3 },
      { s: 'cartaz_branco', x: 258, y: 64, id: 'calendario', solto: true, d: 3 },
      { s: 'mesa', x: 238, y: 218, id: 'mesa_cozinha' }, { s: 'garrafas', x: 226, y: 194, solto: true, d: 219 },
      { s: 'tigela', x: 262, y: 192, solto: true, d: 219 }, { s: 'cadeira', x: 216, y: 178, id: 'mesa_cozinha' },
      { s: 'cadeira', x: 260, y: 178, id: 'mesa_cozinha' }, { s: 'cadeira', x: 298, y: 222, id: 'mesa_cozinha' },
      { s: 'lixeira', x: 322, y: 126, id: 'lixo' }, { s: 'saco_lixo', x: 324, y: 150, id: 'lixo' },
      { s: 'saco', x: 28, y: 252 }, { s: 'luz_parede', x: 216, y: 56, solto: true, d: 3 },
    ],
    luzes: [{ x: 216, y: 46, r: 125, pisca: 0.12 }, { x: 50, y: 96, r: 62 }],
  },
  banheiro: {
    nome: 'Banheiro', w: 256, h: 256, parede: 'parede_banheiro', piso: 'piso_banheiro', passo: 'con', escuro: 0.76,
    saida: { x: 128, id: 'sala:banheiro' },
    objetos: [
      { s: 'privada', x: 48, y: 124, id: 'privada' }, { s: 'pia', x: 110, y: 122, id: 'pia' },
      { s: 'espelho', x: 110, y: 74, id: 'pia', solto: true, d: 3 }, { s: 'luz_parede', x: 146, y: 56, solto: true, d: 3 },
      { s: 'banheira_o', x: 184, y: 148, id: 'banheira' }, { s: 'banheira_l', x: 216, y: 148, id: 'banheira' },
      { s: 'cortina_banho', x: 226, y: 116, solto: true, d: 5 }, { s: 'balde', x: 36, y: 210 }, { s: 'teia', x: 238, y: 122, solto: true, d: 6 },
    ],
    luzes: [{ x: 146, y: 48, r: 105, pisca: 0.2 }],
  },
  pais: {
    nome: 'Quarto dos pais', w: 384, h: 288, parede: 'parede_pais', piso: 'piso_sala', passo: 'mad', escuro: 0.8,
    saida: { x: 192, id: 'sala:porta_pais' },
    objetos: [
      { s: 'cama_casal', x: 192, y: 176 }, { s: 'travesseiros', x: 192, y: 132, solto: true, d: 177 },
      { s: 'cama_casal_pe', x: 192, y: 180, solto: true, d: 178 },
      { s: 'criado', x: 138, y: 126 }, { s: 'criado', x: 246, y: 126 }, { s: 'abajur', x: 246, y: 110, solto: true, d: 127 },
      { s: 'armario', x: 36, y: 112, id: 'armario_pais' }, { s: 'armario2', x: 68, y: 112, id: 'armario_pais' },
      { s: 'comoda', x: 322, y: 124, id: 'foto_familia' }, { s: 'porta_retrato2', x: 322, y: 100, solto: true, d: 125 },
      { s: 'bau', x: 330, y: 214, id: 'bau' }, { s: 'papeis', x: 90, y: 214, solto: true, d: 5 },
      { s: 'caixa_aberta', x: 52, y: 232 }, { s: 'teia', x: 362, y: 122, solto: true, d: 5 },
    ],
    luzes: [{ x: 246, y: 98, r: 130 }],
  },
  corredor: {
    nome: 'Corredor do 3º andar', w: 640, h: 256, parede: 'parede_corredor', piso: 'piso_corredor', passo: 'con', escuro: 0.86, som: CORREDOR,
    objetos: [
      ...porta(150, 'porta_304'),
      ...porta(278, 'porta_303', 'porta', 'não c2'), ...tabuas(278, 60, 2, 0.6, 'não c2'),
      ...vao(278, 'porta_303', 'c2'), { s: 'tabuas_quebradas', x: 292, y: 122, id: 'ripas_303', se: 'c2', solto: true, d: 5 },
      { s: 'ripa', x: 246, y: 136, id: 'ripas_303', se: 'c2', solto: true, d: 5, rot: 20 },
      { s: 'martelo', x: 330, y: 142, id: 'martelo', se: 'c2', solto: true, d: 6, escala: 1.3 },
      ...porta(410, 'porta_302', 'porta_vermelha'), ...porta(538, 'sala:frente', 'porta_escura'),
      { s: 'luz_apagada', x: 214, y: 58, solto: true, d: 3 }, { s: 'luz_parede', x: 474, y: 58, solto: true, d: 3 },
      { s: 'cartaz_branco', x: 344, y: 70, id: 'aviso_governo', solto: true, d: 3 },
      { s: 'papel', x: 428, y: 124, id: 'papel_corredor', solto: true, d: 5 },
      { s: 'caixote', x: 36, y: 140, id: 'escada_corredor', se: 'não c2' }, { s: 'caixote2', x: 34, y: 172, id: 'escada_corredor', se: 'não c2' },
      { s: 'escada', x: 70, y: 104, id: 'escada_corredor', se: 'não c2' }, { s: 'barril', x: 72, y: 156, id: 'escada_corredor', se: 'não c2' },
      ...vao(60, 'escada_corredor', 'c2'), { s: 'caixote2', x: 26, y: 178, se: 'c2' },
      { s: 'saco_lixo', x: 196, y: 126, id: 'lixo' }, { s: 'caixa_alta', x: 606, y: 128 }, { s: 'entulho', x: 300, y: 188, solto: true, d: 5 },
      { s: 'cadeira', x: 598, y: 214 },
    ],
    textos: [{ t: '304', x: 150, y: 36 }, { t: '303', x: 278, y: 36 }, { t: '302', x: 410, y: 36 }, { t: '301', x: 538, y: 36 }],
    luzes: [{ x: 474, y: 48, r: 150, pisca: 0.55 }, { x: 410, y: 96, r: 46 }],
  },
  porao: {
    nome: '', w: 640, h: 352, parede: 'parede_porao', piso: 'piso_porao', passo: 'con', escuro: 0.9,
    filtro: 'sonho', som: { amb_porao: 0.5, mus_sonho: 0.55, respira: 0.25 },
    objetos: [
      { s: 'ralo', x: 140, y: 112, solto: true, d: 3 }, { s: 'ralo', x: 520, y: 112, solto: true, d: 3 },
      { s: 'escada', x: 600, y: 116, id: 'escada_porao' }, { s: 'estante_vazia', x: 50, y: 110 }, { s: 'estante_vazia', x: 82, y: 110 },
      { s: 'barris', x: 560, y: 268 }, { s: 'barril', x: 46, y: 230 }, { s: 'caixote', x: 60, y: 300 }, { s: 'caixote2', x: 92, y: 306 },
      { s: 'mesinha', x: 160, y: 196, id: 'vela1' }, { s: 'vela', x: 160, y: 172, solto: true, d: 197 },
      { s: 'mesinha', x: 480, y: 196, id: 'vela2' }, { s: 'vela', x: 480, y: 172, solto: true, d: 197 },
      { s: 'mesinha', x: 230, y: 316, id: 'vela3' }, { s: 'vela', x: 230, y: 292, solto: true, d: 317 },
      { s: 'bueiro', x: 320, y: 196, id: 'bueiro', solto: true, d: 5 }, { s: 'entulho', x: 380, y: 280, solto: true, d: 5 },
      { s: 'teia', x: 618, y: 122, solto: true, d: 5 },
    ],
    luzes: [
      { x: 160, y: 164, r: 80, pisca: 0.15, se: 'não velas_apagadas' }, { x: 480, y: 164, r: 80, pisca: 0.15, se: 'não velas_apagadas' },
      { x: 230, y: 284, r: 80, pisca: 0.15, se: 'não velas_apagadas' },
    ],
  },
};

export const SALAS: Record<string, Sala> = { ...CASA, ...PREDIO };
