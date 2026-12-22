/** Capítulo 3: a fuga e os quatro finais. As falas ficam em capitulo3.txt. */
import { ambiente, toca } from '../audio';
import { fazerMala, mira } from '../minijogos';
import { espera } from '../ritmo';
import type { Game } from '../scenes/Game';
import { carregar, estado, type Final, ganha, type Item, muda, PARA_IR_EMBORA, passou, perde, registraFinal, rotaAtual, salvar, tem } from '../state';
import { aviso, cartao, fala, POR_TOQUE, telaFinal, travado } from '../ui';
import { type Capitulo, avanca, f, type Par, pega } from './comum';
import { lembra } from './lembrancas';
import { ROTEIRO } from './roteiro';

const verdade = () => estado.escolhas.policia === 'verdade';
/** Quem contou a verdade à sargento desce sozinho: ela fugiu para o porão. */
const perdida = () => verdade() && !f().achou;
const OUTRA_MARGEM = 470;

function objetivo(): string {
  switch (estado.passo) {
    case 'c3_mala': return 'Fazer a mala';
    case 'c3_descer': return verdade() ? 'Achar a Ashley, no porão' : 'Descer até o porão';
    case 'c3_porao': return perdida() ? 'Falar com ela' : 'Chegar na escotilha do tanque';
    case 'c3_heitor': return estado.sala === 'esconderijo' ? 'Pegar a roda azul, na mesa do fundo' : 'Achar a roda do registro azul';
    case 'c3_valvulas': return f().registro_posto ? 'Abrir os registros na ordem certa' : 'Pôr a roda no registro azul';
    case 'c3_esgoto': return estado.sala === 'esgoto' ? 'Levar os dois até a grade' : 'Descer pela escotilha';
    case 'c3_saida': return 'Abrir o portão';
    case 'c3_pregar': return 'Fechar a porta';
    default: return '';
  }
}

function par(): Par | null {
  const { passo, sala } = estado;
  const vem: Par = { quem: 'ashley', sala, segue: true };
  if (sala === 'saida') return { quem: 'ashley', sala, x: 262, y: 206, d: 'cima' };
  if (sala === 'esgoto') return passo === 'c3_esgoto' ? { quem: estado.quem === 'andrew' ? 'ashley' : 'andrew', sala, x: 84, y: 156, d: 'dir' } : vem;
  if (passo === 'c3_pregar') return { quem: 'ashley', sala: 'sala', x: 222, y: 306, d: 'dir' };
  if (perdida()) return { quem: 'ashley', sala: 'subsolo', x: 236, y: 232, d: 'dir' };
  if (passo === 'c3_mala') return { quem: 'ashley', sala: 'quarto', x: 282, y: 214, d: 'esq' };
  // enquanto você entra no depósito, ela toma conta da água
  if (passo === 'c3_heitor') return { quem: 'ashley', sala: 'subsolo', x: 236, y: 262, d: 'dir' };
  return vem;
}

function disponivel(id: string): boolean | undefined {
  if (estado.sala === 'subsolo' && perdida()) return id === 'ashley' || id === 'subsolo:sobe';
  return undefined;
}

// ------------------------------------------------------- ao entrar numa sala

const PI = Math.PI;
/** Volta em torno das prateleiras: ele para perto da mesa (dá tempo de achar um armário), no vão do meio e em frente à porta. */
const RONDA = [
  { x: 510, y: 236, espera: 2600, olha: 0 }, { x: 436, y: 250 }, { x: 270, y: 256, espera: 900, olha: PI / 2 }, { x: 70, y: 256, espera: 1650, olha: PI / 2 },
  { x: 70, y: 158, espera: 400, olha: 0 }, { x: 270, y: 160, espera: 900, olha: PI / 2 }, { x: 450, y: 160 },
];

async function aoEntrar(g: Game) {
  const primeira = !f()[`c3_${estado.sala}`];
  f()[`c3_${estado.sala}`] = true;
  if (estado.passo === 'c3_mala') {
    if (f().c3_comecou) return;
    f().c3_comecou = true;
    await travado(async () => {
      await cartao('c3_titulo');
      await fala('c3_inicio');
    });
  } else if (estado.sala === 'terreo' && primeira) {
    await espera(300);
    await fala('c3_terreo_chega');
  } else if (estado.sala === 'subsolo') {
    if (perdida()) {
      g.sentar(g.par!, 236, 232, 233, 9);
      g.par!.setTexture('ashley_semlaco_sit', 9);
    }
    if (primeira) await fala('c3_porao_chega');
    else if (f().pego1 && !f().pego1_dito) {
      f().pego1_dito = true;
      await fala('c3_pego_fora');
    }
  } else if (estado.sala === 'esconderijo' && !estado.escolhas.heitor) {
    g.porVigia('heitor', RONDA);
    if (estado.passo === 'c3_porao') avanca('c3_heitor');
    if (!primeira) return;
    await fala('c3_deposito_chega');
    aviso('Fique fora da luz dele. Correr faz barulho.');
  } else if (estado.sala === 'esgoto' && estado.passo === 'c3_esgoto') {
    // os dois sempre recomeçam juntos, do lado da escada
    g.leva(46, 132, 'dir');
    if (!primeira) return;
    await fala('c3_esgoto_chega');
    if (tem('coelho')) muda({ confianca: 12 });
    aviso(`Trocar de irmão: ${POR_TOQUE ? '' : 'tecla Q ou '}botão Trocar.`);
  } else if (estado.sala === 'saida' && primeira) {
    await espera(300);
    await fala('c3_saida_chega');
    if (tem('coleira')) {
      f().farofa = true;
      muda({ sanidade: 6 });
    }
    // daqui dá para voltar depois e ver outro final
    salvar('portao');
  } else if (estado.passo === 'c3_pregar' && estado.sala === 'sala' && !f().c3_pregar) {
    f().c3_pregar = true;
    await fala('c3_pregar_chega');
  }
}

// --------------------------------------------------------------------- a mala

async function mala(g: Game) {
  if (!estado.lembrancas.includes('fuga16')) await lembra(g, 'fuga16');
  await fala('c3_mala');
  const opcoes = ROTEIRO.c3_mala_textos.falas.map(({ texto }) => {
    const [item, t] = texto.split(' | ');
    return { item: item as Item, texto: t };
  });
  const leva = await fazerMala(opcoes);
  // o que não coube fica em casa
  for (const i of ['comida', 'latas', 'caderno'] as Item[]) perde(i);
  leva.forEach(ganha);
  await fala('c3_mala_fim');
  // o laço vai junto de qualquer jeito: ele vai precisar dele lá embaixo
  if (f().laco_na_cama) Object.assign(f(), { laco_na_cama: false, laco: true });
  muda({ confianca: tem('coelho') ? 8 : -4, sanidade: tem('foto') ? 6 : 0 });
  f().fazer_mala = false;
  avanca('c3_descer');
  g.remonta();
}

// ------------------------------------------------------------- 302: o adeus

async function porta302() {
  toca('batida', 0.5);
  await espera(600);
  if (estado.escolhas.policia === 'culpar' && !f().adeus_302) {
    f().adeus_302 = true;
    if (await fala('c3_302_culpado') === 1) return void await fala('c3_302_cala');
    estado.rota.enterro++;
    f().avisou_302 = true;
    muda({ sanidade: 10, confianca: -10 });
    return void await fala('c3_302_avisa');
  }
  if (!f().abriu_302) return void await fala('c3_302_porta');
  await fala(f().adeus_302 ? 'c3_302_amigo_depois' : 'c3_302_amigo');
  f().adeus_302 = true;
}

// ------------------------------------------------------------------ o Heitor

async function heitor(g: Game, comeco: 'c3_roda' | 'c3_pego_de_novo') {
  await travado(async () => {
    g.tiraVigia();
    g.sairDoArmario();
    await fala(comeco);
    const [x, y] = [estado.x, estado.y];
    const h = g.poe('heitor', x > 320 ? x - 56 : x + 56, y + 6, x > 320 ? 'dir' : 'esq');
    g.jogador.olhaPara(h);
    await fala('heitor_ataca');
    const n = await mira({
      titulo: 'Segura', texto: 'Ele é mais forte que você. Espere a hora.', botao: 'Segurar', som: 'pancada', rapidez: 1.25,
      vezes: ['O cano.', 'O braço.', 'O pulso.'],
    });
    g.cameras.main.shake(300, 0.01);
    if (n < 2) muda({ sanidade: -10 });
    await fala(n < 2 ? 'heitor_apanha' : 'heitor_segura');
    await fala('heitor_reconhece');
    await lembra(g, 'heitor');
    g.porPar({ quem: 'ashley', x: 92, y: 300, d: 'dir' });

    const e = await fala('heitor_fala');
    if (e < 2) {
      estado.escolhas.heitor = 'desculpa';
      estado.rota.enterro++;
      muda({ sanidade: tem('comida') ? 14 : 8, confianca: -8 });
      await fala('heitor_desculpa');
      perde('comida');
      await g.anda(h, 80, 326, 150);
      g.sai('heitor');
    } else if (e === 2) {
      estado.escolhas.heitor = 'trancar';
      estado.rota.apodrecer++;
      muda({ sanidade: -12, confianca: 8 });
      await fala('heitor_tranca');
    } else {
      estado.escolhas.heitor = 'resolve';
      estado.rota.caos++;
      muda({ sanidade: -30, confianca: 15 });
      g.cameras.main.fadeOut(500, 0, 0, 0);
      await fala('heitor_resolve');
    }
    f().peguei_registro = true;
    pega('registro', 'chave');
    avanca('c3_valvulas');
  });
  g.irPara('subsolo', 60, 118, 'porta_fecha');
}

// ------------------------------------------------------------- os registros

const ORDEM = ['amarela', 'azul', 'vermelha'];
const registro = (cor: string) => async (g: Game) => {
  if (!f().registro_posto) {
    if (cor !== 'azul') return fala('c3_valvula_travada');
    if (!tem('registro')) {
      if (estado.passo === 'c3_porao') avanca('c3_heitor');
      return fala('c3_valvula_falta');
    }
    toca('valvula', 0.5);
    await fala('c3_poe_roda');
    perde('registro');
    f().registro_posto = true;
    salvar('auto');
    return g.remonta();
  }
  if (f().drenado) return aviso('Aberto.');
  const abertos = ORDEM.filter((c) => f()[`reg_${c}`]);
  g.gira(`valvula_${cor}`);
  toca('valvula', 0.5);
  await espera(450);
  if (ORDEM[abertos.length] !== cor) {
    for (const c of ORDEM) f()[`reg_${c}`] = false;
    muda({ sanidade: -2 });
    return fala('c3_registro_errado');
  }
  f()[`reg_${cor}`] = true;
  if (abertos.length < 2) return aviso(['A água treme.', 'A água começa a girar.'][abertos.length]);
  await fala('c3_drena');
  f().drenado = true;
  avanca('c3_esgoto');
  g.remonta();
};

async function vela(g: Game) {
  if (f().velas_acesas) return fala('c3_vela_depois');
  if (!tem('fosforos')) return fala('c3_vela');
  await fala('c3_vela_acende');
  perde('fosforos');
  f().velas_acesas = true;
  muda({ sanidade: 5 });
  g.remonta();
}

// ----------------------------------------------------------------- o esgoto

const passaram = (g: Game) => !!g.par && g.xDe(g.par) > OUTRA_MARGEM;

const alavanca = (id: string) => async (g: Game) => {
  if (f()[`travou_${id}`]) return fala('c3_travada');
  if (tem('pe_cabra') && await fala('c3_trava') === 0) {
    perde('pe_cabra');
    f()[`travou_${id}`] = true;
    return fala('c3_travou');
  }
  g.jogador.preso = id;
  toca('alavanca', 0.6);
  if (f().viu_alavanca) return;
  f().viu_alavanca = true;
  await fala('c3_alavanca');
  aviso('Agir de novo solta a alavanca.');
};

/** Confiança baixa e nenhuma corda: ela solta por um segundo. */
async function solta(g: Game) {
  if (!g.par?.preso) return;
  f().soltou = true;
  g.cameras.main.shake(420, 0.012);
  await fala('c3_solta');
  muda({ sanidade: -10 });
}

// ------------------------------------------------------------------ os finais

async function portao(g: Game) {
  await travado(async () => {
    g.leva(196, 120, 'cima');
    g.porPar({ quem: 'ashley', x: 252, y: 120, d: 'cima' });
    await fala('portao');
    if (rotaAtual() === 'caos' && estado.escolhas.heitor === 'resolve' && !f().avisou_302) return caos(g);
    toca('cordas', 0.4);
    await fala('confronto_1');
    toca('impacto', 0.6);
    ambiente({ mus_sonho: 0.4, drone2: 0.4 });
    await espera(600);
    toca('entidade', 0.6);
    await fala('entidade_portao');
    ambiente({ agua: 0.2, chuva: 0.2 });
    if (await fala('escolha_final') === 1) return ficar(g);
    if (estado.rota.enterro < PARA_IR_EMBORA) {
      await fala('final_nao_consegue');
      return ficar(g);
    }
    const volta = await fala('final_ir') === 1;
    ambiente({ mus_fim: 0.6 });
    if (volta) {
      await fala('final_volta');
      await mira({ titulo: 'O portão', texto: 'Os dois ao mesmo tempo.', botao: 'Empurrar', som: 'portao', rapidez: 0.8, vezes: ['Um.', 'Dois.', 'Juntos.'] });
      await fala('fim_amanhecer');
      return encerra(g, 'amanhecer');
    }
    await fala('enterro_vai');
    await cartao('enterro_depois');
    await fala(await fala('fim_enterro') === 0 ? 'enterro_atende' : 'enterro_toca');
    await encerra(g, 'enterro');
  });
}

async function caos(g: Game) {
  ambiente({ mus_sonho: 0.5, drone2: 0.5 });
  toca('entidade', 0.6);
  for (const id of ['caos_1', 'caos_2', 'caos_3']) await fala(id);
  await fala('fim_caos');
  toca('riso', 0.4, 0.7);
  await encerra(g, 'caos');
}

async function ficar(g: Game) {
  await fala('final_ficar');
  f().pregar = true;
  avanca('c3_pregar');
  g.irPara('sala', 320, 290, 'porta_fecha');
}

async function pregar(g: Game) {
  await travado(async () => {
    await fala('c3_pregar');
    await mira({ titulo: 'Prego', texto: 'Por dentro, desta vez.', botao: 'Bater', som: 'prego', vezes: ['Um.', 'Dois.', 'Três.', 'Quatro.'] });
    ambiente({ mus_apto: 0.4, amb_apto: 0.4 });
    await fala('fim_apodrecer');
    await encerra(g, 'apodrecer');
  });
}

async function encerra(g: Game, qual: Final) {
  estado.escolhas.final = qual;
  registraFinal(qual);
  avanca('c3_fim');
  if (await telaFinal(3) && carregar('portao')) return g.remonta();
  g.irTitulo();
}

// --------------------------------------------------------------- interações

const semTempo = () => fala('c3_sem_tempo');

export const c3: Capitulo = {
  objetivo,
  par,
  disponivel,
  aoEntrar,
  acoes: {
    // em casa
    mala,
    ripas_sala: pregar,
    async porta_frente(g) {
      if (estado.passo === 'c3_mala') return fala('c3_porta_sem_mala');
      if (estado.passo === 'c3_pregar') return pregar(g);
      g.irPara('corredor', 538, 118);
    },
    cama_andrew: () => fala('c3_cama_andrew'),
    async cama_ashley(g) {
      await fala('c3_cama_ashley');
      if (!f().laco_na_cama) return;
      f().laco_na_cama = false;
      f().laco = true;
      g.remonta();
    },
    async ashley(g) {
      const { passo, sala } = estado;
      if (sala === 'saida') return fala('c3_ash_saida');
      if (sala === 'esgoto') return fala('c3_esgoto_par');
      if (passo === 'c3_pregar') return fala('c3_ash_pregar');
      if (passo === 'c3_mala') return fala('c3_ashley_mala');
      if (perdida()) {
        await fala('c3_porao_achou');
        f().achou = true;
        f().laco = false;
        muda({ confianca: 10 });
        salvar('auto');
        g.porPar({ quem: 'ashley', x: 236, y: 232, d: 'dir', segue: true });
        return;
      }
      await fala(sala === 'subsolo' && passou('c3_heitor') ? 'c3_ash_registros' : 'c3_ash_descer');
    },
    andrew: () => fala('c3_esgoto_andrew'),

    // o caminho até lá embaixo
    porta_302: porta302, porta_303: semTempo, porta_304: semTempo, porta_204: semTempo,
    martelo: () => fala('martelo'),
    async escada_corredor(g) { g.irPara('escada', 48, 118, 'rangido'); },
    async descer3(g) { g.irPara('andar2', 48, 214, 'rangido'); },
    quadro_luz: () => fala('quadro_luz_depois'),
    corrente: () => fala('c3_corrente'),
    correio: () => fala('correio_depois'),
    async porta_porao(g) {
      if (estado.passo === 'c3_descer') {
        await fala('c3_porta_porao');
        avanca('c3_porao');
      }
      g.irPara('subsolo', 584, 176, 'escotilha');
    },

    // porão
    'subsolo:sobe': () => fala('c3_nao_sobe'),
    valvula_amarela: registro('amarela'), valvula_azul: registro('azul'), valvula_vermelha: registro('vermelha'),
    toco1: vela, toco2: vela, toco3: vela,
    async porta_esconderijo(g) {
      const h = estado.escolhas.heitor;
      if (h === 'trancar') return fala('c3_trancado');
      if (h === 'resolve') return fala('c3_silencio');
      if (!f().viu_deposito) {
        f().viu_deposito = true;
        await fala('c3_deposito_porta');
      }
      g.irPara('esconderijo', 80, 326, 'rangido');
    },
    async escotilha(g) {
      if (!f().drenado) return fala('c3_escotilha_agua');
      g.irPara('esgoto', 46, 132, 'escotilha');
    },

    // depósito
    async pego(g) {
      if (f().pego1) return heitor(g, 'c3_pego_de_novo');
      f().pego1 = true;
      await travado(async () => {
        g.tiraVigia();
        g.cameras.main.shake(350, 0.012);
        await fala('c3_pego');
        muda({ sanidade: -10 });
      });
      g.irPara('subsolo', 60, 118, 'porta_fecha');
    },
    mesa_heitor: (g) => (estado.escolhas.heitor ? fala('mesa_heitor') : heitor(g, 'c3_roda')),

    // esgoto
    alavanca_a: alavanca('alavanca_a'), alavanca_b: alavanca('alavanca_b'), alavanca_c: alavanca('alavanca_c'),
    ponte_ab: solta, ponte_bc: solta,
    async outro_lado(g) {
      f().pisou_outro_lado = true;
      if (!passaram(g)) await fala(`c3_outro_${estado.quem}`);
    },
    async 'esgoto:frente'(g) {
      if (estado.passo === 'c3_esgoto') {
        if (!passaram(g)) return fala(`c3_sozinho_${estado.quem}`);
        estado.quem = 'andrew';
        avanca('c3_saida');
      }
      g.irPara('saida', 224, 262, 'portao');
    },
    'esgoto:sobe': () => fala('c3_nao_volta'),
    'esgoto:fundo': () => fala('c3_nao_volta'),
    async pinguim() {
      if (f().pinguim) return fala('pinguim_depois');
      await fala('pinguim');
      f().pinguim = true;
      muda({ sanidade: 5 });
    },
    portao,
  },
};
