/** Capítulo 2: o prédio. As falas ficam em capitulo2.txt. */
import { toca } from '../audio';
import { disjuntor, sintonia } from '../minijogos';
import { espera } from '../ritmo';
import type { Game } from '../scenes/Game';
import { estado, muda, passou, perde, salvar, tem } from '../state';
import { aviso, cartao, fala, telaFinal, travado } from '../ui';
import * as c1 from './capitulo1';
import { comecaCapitulo } from './capitulos';
import { type Capitulo, avanca, decide, f, type Par, pega } from './comum';
import { lembra } from './lembrancas';
import { ROTEIRO } from './roteiro';

const EM_CASA = ['quarto', 'sala', 'cozinha', 'banheiro', 'pais'];
const acertos = () => ['porta1', 'porta2'].filter((p) => f()[p]).length;

function objetivo(): string {
  switch (estado.passo) {
    case 'c2_corredor': return estado.sala === 'ap303' ? 'Procurar pistas no 303' : estado.sala === 'corredor' ? 'Entrar no 303' : 'Ver o que quebrou no corredor';
    case 'c2_escada': return 'Abrir caminho pela escada';
    case 'c2_andar2': return 'Achar o quadro de luz do segundo andar';
    case 'c2_irene': return f().viu_irene ? 'Ler o caderno dela' : 'Falar com a síndica, no 204';
    case 'c2_terreo': return 'Sair pela portaria';
    case 'c2_voltar': return EM_CASA.includes(estado.sala) ? 'Dormir' : 'Voltar para o 301';
    case 'c2_ashley': return estado.escolhas.pagina ? 'Voltar para perto dele' : 'Olhar debaixo da sua cama';
    case 'c2_sonho': return `Achar a porta certa (${acertos()} de 3)`;
    case 'c2_revela': return 'Ir atrás dela, na sala';
    default: return '';
  }
}

/** Ela vem atrás o capítulo inteiro. Em dois lugares, chegou antes de você. */
function par(): Par | null {
  if (!passou('c2_corredor') || passou('c2_ashley')) return estado.passo === 'c2_revela' ? { quem: 'ashley', sala: 'sala', x: 390, y: 268, d: 'baixo' } : null;
  if (estado.sala === 'ap303') return { quem: 'ashley', sala: 'ap303', x: 112, y: 128, d: 'cima' };
  if (estado.sala === 'ap204') return { quem: 'ashley', sala: 'ap204', x: 296, y: 128, d: 'cima' };
  return { quem: 'ashley', sala: estado.sala, segue: true };
}

// ------------------------------------------------------- ao entrar numa sala

/** O que se diz na primeira vez em cada lugar. */
const CHEGA: Record<string, string> = {
  corredor: 'c2_corredor_chega', ap303: 'c2_303_entra', escada: 'escada_chega', andar2: 'andar2_chega', ap204: 'ap204_chega', terreo: 'terreo_chega', ap304: 'ap304_chega',
};

async function aoEntrar(g: Game) {
  if (estado.sala === 'ap302') g.sentar(g.poe('silva', 98, 210, 'dir'), 98, 208, 311, 11);
  switch (estado.passo) {
    case 'c2_acordar': return acordar(g);
    case 'c2_ashley':
      if (f().ley_acordou) return;
      f().ley_acordou = true;
      await fala('ley_inicio');
      return aviso('Você agora é a Ashley.');
    case 'c2_sonho':
      embaralha();
      if (f().sonhou2) return;
      f().sonhou2 = true;
      return void await fala('sonho2_inicio');
    case 'c2_revela':
      if (f().revela) return;
      f().revela = true;
      return void await fala('acorda2');
  }
  const id = CHEGA[estado.sala];
  if (id && !f()[`chegou_${estado.sala}`]) {
    f()[`chegou_${estado.sala}`] = true;
    await espera(300);
    return void await fala(id);
  }
  if (estado.passo === 'c2_voltar' && estado.sala === 'sala' && !f().em_casa) {
    f().em_casa = true;
    await fala('c2_casa_chega');
    if (estado.escolhas.corpo === 'cobrir') pega('latas', 'lata');
    salvar('auto');
  }
}

async function acordar(g: Game) {
  g.posando = true;
  const a = g.porPar({ quem: 'ashley', x: 74, y: 176 });
  g.sentar(g.jogador, 44, 150, 400);
  g.sentar(a, 74, 176, 401);
  await travado(async () => {
    await cartao('c2_titulo');
    g.cameras.main.shake(260, 0.006);
    await fala('c2_acordar');
  });
  avanca('c2_corredor');
  g.posando = false;
  g.leva(100, 200);
  g.porPar({ quem: 'ashley', x: 132, y: 200, d: 'esq', segue: true });
}

// ----------------------------------------------------------- o que ela diz

const ASSUNTOS = ['t_heitor', 't_pai', 't_voz'];
async function conversa() {
  const daqui = `ash_${estado.sala}`;
  const luz = estado.sala === 'andar2' && f().luz2 ? '_luz' : '';
  if (ROTEIRO[daqui] && !f()[daqui + luz]) {
    f()[daqui + luz] = true;
    return void await fala(daqui);
  }
  if (ASSUNTOS.every((t) => f()[t])) return void await fala('ash_quieta');
  const e = await fala('ash_conversa');
  if (e === 3) return void await fala('ash_nada');
  f()[ASSUNTOS[e]] = true;
  await fala(['ash_heitor', 'ash_pai', 'ash_voz'][e]);
  muda({ confianca: 3 });
}

// ------------------------------------------------------------ 303: as pistas

async function pistas303() {
  if (estado.passo !== 'c2_corredor' || !tem('plano') || !tem('lanterna')) return;
  await espera(400);
  await fala('c2_303_fim');
  avanca('c2_escada');
}

// ---------------------------------------------------- escolha 4: a Dona Irene

async function corpo(g: Game) {
  await travado(async () => {
    const e = await fala('corpo');
    if (e === 0) {
      decide('corpo', 'cobrir', 'enterro', { sanidade: 6, confianca: -6 });
      await fala('corpo_cobrir');
    } else if (e === 1) {
      decide('corpo', 'levar', 'apodrecer', { sanidade: -8, confianca: 8 });
      await fala('corpo_levar');
      pega('latas', 'lata');
    } else {
      decide('corpo', 'usar', 'caos', { sanidade: -25, confianca: 12 });
      g.cameras.main.fadeOut(500, 0, 0, 0);
      await fala('corpo_usar');
      pega('latas', 'lata');
    }
    f().corpo_feito = true;
    pega('chaves', 'chave');
    await fala('corpo_segue');
    avanca('c2_terreo');
  });
  // a poltrona agora está lá embaixo, virada para a rua
  if (estado.escolhas.corpo === 'usar') g.irPara('terreo', 250, 200, 'arrasta');
  else g.remonta();
}

// ------------------------------------------------------ escolha 5: a sargento

async function nunes(g: Game) {
  await travado(async () => {
    await fala('corrente_ve');
    f().viu_corrente = true;
    await espera(500);
    g.cameras.main.flash(700, 190, 205, 225);
    g.leva(304, 122, 'cima');
    g.porPar({ quem: 'ashley', x: 338, y: 124, d: 'cima' });

    let mentiras = 0;
    const quem = await fala('nunes_chega');
    if (quem === 2) mentiras++;
    await fala(['nunes_corrente_verdade', 'nunes_corrente_nao_sei', 'nunes_corrente_mentira'][quem]);
    if (estado.escolhas.corpo === 'usar') {
      mentiras++;
      await fala('nunes_irene');
    }
    const quantos = await fala('nunes_quantos');
    if (quantos === 1) mentiras++;
    await fala(quantos === 0 ? 'nunes_quantos_verdade' : 'nunes_quantos_mentira');
    f().mentiras = mentiras > 0;

    const e = await fala('policia');
    if (e === 0) {
      decide('policia', 'verdade', 'enterro', { sanidade: 8, confianca: -18 });
      await fala('policia_verdade');
    } else if (e === 1) {
      decide('policia', 'mentira', 'apodrecer', { sanidade: -5, confianca: 10 });
      await fala('policia_mentira');
    } else {
      decide('policia', 'culpar', 'caos', { sanidade: -15, confianca: 12 });
      await fala('policia_culpar');
    }
    await espera(700);
    await fala('c2_voltar_fala');
    avanca('c2_voltar');
    g.porPar({ quem: 'ashley', x: 338, y: 124, d: 'esq', segue: true });
  });
}

// ------------------------------------------------------------- 302: o rádio

async function porta302(g: Game) {
  toca('batida');
  await espera(700);
  const v = estado.escolhas.vizinho;
  if (v === 'roubar') return void await fala('c2_302_roubado');
  if (!f().abriu_302) {
    if (v === 'dividir_v') await fala('c2_302_amigo');
    else if (tem('pilhas')) await fala('c2_302_pilhas');
    else {
      await fala(f().pediu_pilhas ? 'c2_302_espera' : 'c2_302_frio');
      f().pediu_pilhas = true;
      return;
    }
    f().abriu_302 = true;
  }
  g.irPara('ap302', 176, 268);
}

async function radio(g: Game) {
  if (f().radio) return void await fala('radio302_depois');
  if (!tem('pilhas')) return void await fala('radio302_sem');
  const estacoes = ROTEIRO.radio_estacoes.falas.map(({ texto }, i, todas) => {
    const [em, t] = texto.split(' | ');
    return { em: Number(em), texto: t, certa: i === todas.length - 1 };
  });
  toca('chiado', 0.4);
  if (!await sintonia(estacoes)) return void await fala('radio302_desiste');
  await travado(async () => {
    await fala('radio_ouve');
    f().radio = true;
    perde('pilhas');
    muda({ fome: 40, sanidade: 8 });
    estado.rota.enterro++;
    g.somDaSala();
  });
}

async function silva() {
  if (tem('carta_silva')) {
    await fala('silva_carta');
    perde('carta_silva');
    f().entregou_carta = true;
    return muda({ sanidade: 8 });
  }
  if (!f().pediu_pilhas && !tem('pilhas') && !f().radio) {
    f().pediu_pilhas = true;
    return void await fala('silva302_pede');
  }
  const n = ['silva_1', 'silva_2'].filter((s) => f()[s]).length + 1;
  f()[`silva_${n}`] = true;
  await fala(`silva302_${n}`);
}

// -------------------------------------------------- o sonho: a que não chora

let portas = ['choro', 'nome', 'risada'];
/** Três portas vermelhas, três sons. Trocam de lugar a cada tentativa. */
function embaralha() {
  const antes = portas.join();
  do portas = [...portas].sort(() => Math.random() - 0.5); while (portas.join() === antes);
}

async function portaDoSonho(g: Game, i: number) {
  if (await fala(`sonho_${portas[i]}`) === 1) return;
  await travado(async () => {
    toca('porta_abre', 0.5, 0.7);
    g.cameras.main.flash(350, portas[i] === 'risada' ? 255 : 60, portas[i] === 'risada' ? 236 : 0, portas[i] === 'risada' ? 190 : 0);
    if (portas[i] !== 'risada') {
      muda({ sanidade: -4 });
      await fala('sonho_errou');
      return embaralha();
    }
    const n = acertos() + 1;
    if (n < 3) {
      await fala(`sonho_acertou${n}`);
      f()[`porta${n}`] = true;
      return embaralha();
    }
    toca('riso', 0.4, 1.1);
    await fala('sonho_feliz');
    toca('impacto', 0.7);
    avanca('c2_revela');
    g.irPara('quarto', 100, 200, '');
  });
}

// --------------------------------------------------------------- a revelação

async function revela(g: Game) {
  await travado(async () => {
    await fala('revela_papel');
    pega('metade');
    g.porPar({ quem: 'ashley', x: 200, y: 262, d: 'esq' });
    g.jogador.olhaPara(g.par!);
    const e = await fala('revela');
    if (e === 0) {
      estado.rota.apodrecer++;
      muda({ confianca: 15, sanidade: -8 });
      await fala('revela_consola');
    } else {
      estado.rota.enterro++;
      muda({ confianca: -15, sanidade: 8 });
      await fala('revela_confronta');
    }
    await espera(500);
    await fala('c2_final');
    f().revela = false;
    avanca('c2_fim');
    toca('fim', 0.6);
    if (!await telaFinal(2)) return g.irTitulo();
    comecaCapitulo(3);
    g.remonta();
  });
}

// --------------------------------------------------------------- interações

/** Cena da primeira vez e das outras, com o item que vem junto. */
const umaVez = (id: string, item: Parameters<typeof pega>[0] | null, som?: string) => async () => {
  if (f()[`viu_${id}`]) return void await fala(`${id}_depois`);
  f()[`viu_${id}`] = true;
  await fala(id);
  if (item) pega(item, som);
};

export const c2: Capitulo = {
  objetivo,
  par,
  aoEntrar,
  acoes: {
    // em casa
    async porta_frente(g) {
      if (estado.passo === 'c2_ashley') return fala('ley_porta_frente');
      if (estado.passo === 'c2_revela') return fala('c2_porta_revela');
      g.irPara('corredor', 538, 118);
    },
    async cama_andrew(g) {
      if (estado.passo === 'c2_ashley') return voltaPraPerto(g);
      if (estado.passo !== 'c2_voltar') return fala('c2_cama_andrew');
      await fala('c2_dormir');
      Object.assign(f(), { ele_dorme: true });
      estado.quem = 'ashley';
      avanca('c2_ashley');
      g.irPara('quarto', 100, 214, 'pano');
    },
    async cama_ashley() {
      if (estado.passo !== 'c2_ashley') return fala('cama_ashley');
      if (estado.escolhas.pagina) return fala('ley_cama_depois');
      const e = await fala('ley_cama_ashley');
      const v = ['rasgar', 'deixar', 'guardar'][e];
      estado.escolhas.pagina = v;
      if (v === 'rasgar') estado.rota.apodrecer++;
      if (v === 'deixar') estado.rota.enterro++;
      await fala(`ley_${v}`);
      salvar('auto');
    },
    async pia(g) {
      if (estado.passo !== 'c2_ashley') return c1.acoes.pia(g);
      if (estado.lembrancas.includes('ley17')) return fala('ley_pia');
      await lembra(g, 'ley17');
    },
    async porta_pais(g) {
      if (estado.passo !== 'c2_ashley') return c1.acoes.porta_pais(g);
      if (!f().ley_perfume) {
        f().ley_perfume = true;
        await fala('ley_porta_pais');
      }
      g.irPara('pais', 192, 268);
    },
    papeis_dela: revela,
    async ashley() {
      if (estado.passo === 'c2_revela') return fala('c2_ashley_quarto');
      await conversa();
    },

    // 3º andar
    async porta_303(g) { g.irPara('ap303', 160, 268, 'rangido'); },
    async escada_corredor(g) {
      if (estado.passo === 'c2_corredor') return fala('c2_escada_cedo');
      g.irPara('escada', 48, 118, 'rangido');
    },
    porta_302: porta302,
    async porta_304(g) {
      if (!tem('chaves')) {
        toca('trancada', 0.5);
        return fala('c2_porta_304');
      }
      g.irPara('ap304', 192, 268, 'destranca');
    },
    async plano303(g) {
      if (f().viu_plano) return fala('plano303_depois');
      toca('papel', 0.5);
      await fala('plano303');
      f().viu_plano = true;
      pega('plano');
      g.tira('plano303');
      await pistas303();
    },
    async mochila303() {
      if (tem('lanterna')) return fala('mochila303_depois');
      toca('mochila', 0.6);
      await fala('mochila303');
      pega('lanterna', 'clique');
      await pistas303();
    },

    // escada e 2º andar
    async escada_passou() {
      f().escada_livre = true;
      await fala('escada_passou');
      if (estado.passo === 'c2_escada') avanca('c2_andar2');
    },
    async descer3(g) { g.irPara('andar2', 48, 214, 'rangido'); },
    async vulto(g) {
      f().pisou_vulto = true;
      await travado(async () => {
        g.jogador.parado('dir');
        const h = g.poe('heitor', estado.x + 190, 176, 'esq');
        toca('impacto2', 0.4);
        await espera(500);
        await fala('vulto_1');
        toca('passo_con1', 0.6, 1.2);
        await g.anda(h, 612, 186, 250);
        g.sai('heitor');
        toca('porta_fecha', 0.5, 0.6);
        await fala('vulto_2');
      });
    },
    async quadro_luz(g) {
      if (f().luz2) return fala('quadro_luz_depois');
      await fala('quadro_luz');
      if (!await disjuntor()) return fala('quadro_luz_deixa');
      f().luz2 = true;
      await fala('luz_acende');
      avanca('c2_irene');
      g.remonta();
    },
    async porta_204(g) {
      if (!f().luz2) return fala('porta_204_escuro');
      g.irPara('ap204', 176, 268, 'rangido');
    },
    async 'andar2:desce'(g) {
      if (!f().luz2) return fala('desce_escuro');
      if (!f().corpo_feito) return fala('desce_cedo');
      g.irPara('terreo', 48, 226, 'rangido');
    },

    // 204
    async irene() {
      if (f().viu_irene) return fala('irene_depois');
      await fala('irene');
      f().viu_irene = true;
      muda({ sanidade: -10 });
    },
    async caderno204(g) {
      if (f().corpo_feito) return;
      if (!f().viu_irene) return fala('caderno_cedo');
      await fala('caderno204');
      pega('caderno', 'pagina');
      await corpo(g);
    },
    latas204: () => fala(f().corpo_feito ? 'latas204_depois' : 'latas204'),

    // portaria
    async corrente(g) {
      if (estado.passo === 'c2_terreo') return nunes(g);
      toca('corrente', 0.4);
      await fala('corrente');
    },
    async correio() {
      if (f().viu_correio) return fala('correio_depois');
      await fala('correio');
      f().viu_correio = true;
      pega('carta');
      pega('carta_silva');
    },

    // 302 e 304
    silva,
    mesa302: () => fala('mesa302'),
    radio302: radio,
    brinquedos304: umaVez('brinquedos304', 'pilhas', 'madeira'),
    carta304: umaVez('carta304', null),
    tigela304: umaVez('tigela304', 'coleira', 'corrente'),
    async mapa304() {
      await fala('mapa304');
      if (!tem('mapa')) pega('mapa');
    },

    // sonho
    sonho_0: (g) => portaDoSonho(g, 0),
    sonho_1: (g) => portaDoSonho(g, 1),
    sonho_2: (g) => portaDoSonho(g, 2),
  },
};

/** Fim da noite dela: volta a sentar do lado dele, e ele sonha. */
async function voltaPraPerto(g: Game) {
  if (!estado.escolhas.pagina) return fala('ley_andrew');
  await fala('ley_senta');
  f().ele_dorme = false;
  estado.quem = 'andrew';
  avanca('c2_sonho');
  toca('impacto', 0.5);
  g.irPara('corredor_sonho', 320, 214, 'sussurros');
}
