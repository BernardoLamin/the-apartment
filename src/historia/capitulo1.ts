/** Capítulo 1: o que cada objeto faz e como a história avança. As falas ficam em capitulo1.txt. */
import { toca } from '../audio';
import { fotoRasgada } from '../minijogos';
import { espera } from '../ritmo';
import type { Game } from '../scenes/Game';
import { estado, ganha, muda, perde, salvar, tem } from '../state';
import { aviso, cadeado, fala, POR_TOQUE, telaFinal, telaPreta, travado } from '../ui';
import { comecaCapitulo } from './capitulos';
import { type Acao, avanca, decide, f, type Par, pega } from './comum';
import { DIA, SENHA_BAU } from './config';
import { guarda } from './lembrancas';

/** Confiança baixa: a Ashley esconde o remédio antes de você chegar. */
const sabotada = () => estado.confianca < 40;

export function objetivo(): string {
  switch (estado.passo) {
    case 'geladeira': return 'Ver a geladeira, na cozinha';
    case 'procurar': return tem('chave') || f().pais_aberto ? 'Procurar comida no quarto dos pais' : 'Procurar comida no apartamento';
    case 'batida': return 'Ver quem está na porta da frente';
    case 'remedio': return f().sumiu ? 'Perguntar para Ashley sobre o remédio' : 'Achar os calmantes da mãe';
    case 'vizinho': return estado.sala === 'corredor' ? 'Bater no 302' : 'Sair e bater no 302';
    case 'dormir': return estado.sala === 'corredor' ? 'Voltar para casa, no 301' : 'Dormir';
    case 'sonho': return velas() < 3 ? `Lembrar (${velas()} de 3)` : 'Olhar para baixo';
    default: return '';
  }
}

const velas = () => ['vela1', 'vela2', 'vela3'].filter((v) => f()[v]).length;

export function par(): Par | null {
  const aqui = onde();
  return aqui && { quem: 'ashley', ...aqui };
}

function onde(): Omit<Par, 'quem'> | null {
  switch (estado.passo) {
    case 'acordar': return { sala: 'quarto', x: 136, y: 170, d: 'esq' };
    case 'geladeira': return { sala: 'cozinha', x: 116, y: 176, d: 'esq' };
    case 'procurar': return { sala: 'sala', x: 476, y: 236, d: 'esq' };
    case 'batida':
    case 'remedio': return { sala: 'sala', x: 390, y: 268, d: 'baixo' };
    case 'vizinho': return { sala: 'sala', x: 372, y: 292, d: 'baixo' };
    case 'dormir': return f().voltou ? { sala: 'quarto', x: 290, y: 214, d: 'esq' } : null;
    default: return null;
  }
}

/** No sonho, cada vela só pode ser lembrada uma vez. */
export const disponivel = (id: string) => (id.startsWith('vela') && f()[id] ? false : undefined);

// ------------------------------------------------------- ao entrar numa sala

export async function aoEntrar(g: Game) {
  if (estado.passo === 'acordar') {
    g.posando = true;
    const a = g.porPar({ quem: 'ashley', x: 74, y: 176 });
    g.sentar(g.jogador, 44, 150, 400);
    g.sentar(a, 74, 176, 401);
    await travado(async () => {
      await telaPreta([`DIA ${DIA} DE QUARENTENA.`, 'NINGUÉM VEIO.']);
      toca('rangido', 0.4);
      await espera(700);
      await fala('acordar');
    });
    avanca('geladeira');
    aviso(POR_TOQUE ? 'Arraste o polegar para andar.' : 'WASD ou setas para andar. E para agir.');
    g.posando = false;
    g.leva(100, 200);
    // ela vai na frente
    g.tiraPar();
    toca('porta_fecha', 0.4);
  } else if (estado.passo === 'dormir' && estado.sala === 'sala' && !f().voltou) {
    await voltarParaCasa(g);
  } else if (estado.passo === 'sonho' && !f().sonhou) {
    f().sonhou = true;
    await fala('sonho_inicio');
    aviso('Você agora é a Ashley.');
  }
}

async function voltarParaCasa(g: Game) {
  await travado(async () => {
    g.porPar({ quem: 'ashley', x: 320, y: 268, d: 'baixo' });
    g.jogador.parado('cima');
    await espera(500);
    toca('respira', 0.3);
    const v = estado.escolhas.vizinho;
    await fala(v === 'roubar' ? 'volta_roubo' : v === 'ignorar' ? 'volta_nada' : 'volta_comida');
    if (f().disse_morta) {
      toca('riso', 0.35, 0.85);
      await fala('volta_morta');
    }
    await fala('volta_fim');
    f().voltou = true;
    salvar('auto');
    g.tiraPar();
  });
}

// --------------------------------------------------------------- interações

export const acoes: Record<string, Acao> = {
  async geladeira() {
    toca('porta_abre', 0.4, 0.8);
    if (estado.passo !== 'geladeira') return fala('geladeira_depois');
    await fala('geladeira');
    avanca('procurar');
  },
  async bilhete() {
    toca('papel', 0.5);
    await fala('bilhete_mae');
    if (!tem('bilhete')) pega('bilhete', 'papel');
  },
  async telefone() {
    toca('ok', 0.5, 0.7);
    await fala(tem('fita') ? 'telefone_depois' : 'telefone');
    ganha('fita');
  },
  async sofa() {
    if (tem('chave') || f().pais_aberto || estado.passo === 'geladeira') return fala('sofa_nada');
    await fala('sofa_chave');
    pega('chave', 'chave');
  },
  async porta_pais(g) {
    if (!f().pais_aberto) {
      if (!tem('chave')) {
        toca('trancada');
        return fala('porta_pais_trancada');
      }
      toca('destranca');
      await fala('porta_pais_abre');
      f().pais_aberto = true;
      perde('chave');
    }
    g.irPara('pais', 192, 268);
  },
  async bau(g) {
    if (estado.escolhas.lata) return fala('bau_vazio');
    await fala('bau');
    const senha = await cadeado();
    if (senha === null) return;
    if (senha !== SENHA_BAU) {
      toca('erro');
      return fala('bau_errado');
    }
    await abrirBau(g);
  },
  async pia() {
    if (estado.passo !== 'remedio' || tem('calmante')) return fala(Math.random() < 0.5 ? 'pia_nada' : 'espelho');
    toca('gaveta', 0.5);
    if (sabotada()) {
      f().sumiu = true;
      return fala('pia_sumiu');
    }
    await fala('pia_calmante');
    pega('calmante', 'chave');
    avanca('vizinho');
  },
  async porta_frente(g) {
    if (estado.passo === 'batida') {
      await fala('porta_silva');
      avanca('remedio');
    } else if (estado.passo === 'remedio') {
      await fala('porta_frente_sem_remedio');
    } else if (estado.passo === 'vizinho') {
      g.irPara('corredor', 538, 118);
    } else {
      toca('trancada', 0.5);
      await fala('porta_frente_fechada');
    }
  },
  async porta_302(g) {
    toca('batida');
    await espera(900);
    if (estado.passo !== 'vizinho') return fala('silva_volta');
    await silva(g);
  },
  async cama_andrew(g) {
    if (estado.passo !== 'dormir') return fala('cama_cedo');
    await fala('cama_dormir');
    f().dormiu = true;
    estado.passo = 'sonho';
    estado.quem = 'ashley';
    toca('impacto', 0.5);
    g.irPara('porao', 320, 250, 'rangido');
  },
  async foto_familia() {
    if (f().foto_colada) return fala('foto_depois');
    f().viu_foto = true;
    await fala('foto_familia');
    if (!await fotoRasgada('./assets/cenas/foto_familia.webp')) return;
    f().foto_colada = true;
    muda({ sanidade: 5 });
    await fala('foto_colada');
  },
  async desenhos() {
    toca('papel', 0.4);
    if (f().desenhos) return fala('desenhos_depois');
    f().desenhos = true;
    await fala('desenhos');
    muda({ sanidade: -5, confianca: -5 });
  },
  vela1: () => vela('vela1'),
  vela2: () => vela('vela2'),
  vela3: () => vela('vela3'),
  async bueiro(g) {
    if (velas() < 3) return fala('sonho_bueiro_cedo');
    await pacto(g);
  },
  async ashley() {
    const c = estado.confianca;
    switch (estado.passo) {
      case 'geladeira': return fala('ashley_geladeira');
      case 'procurar': return fala(!tem('fita') ? 'ashley_dica1' : f().pais_aberto ? 'ashley_dica3' : 'ashley_dica2');
      case 'batida': return fala('ashley_batida');
      case 'remedio':
        if (f().sumiu) return ashleyEscondeu();
        return fala(sabotada() ? 'ashley_fria' : 'ashley_remedio');
      case 'vizinho': return fala(c < 30 ? 'ashley_fria' : 'ashley_vai');
      default: return fala('ashley_dormir');
    }
  },
};

const DE_VELA: Record<string, string> = { vela1: 'ley5', vela2: 'ley8', vela3: 'ley14' };
async function vela(id: string) {
  toca('impacto2', 0.35, 1.2);
  await fala(id);
  f()[id] = true;
  guarda(DE_VELA[id]);
  toca('cordas', 0.4);
}

// ---------------------------------------------------- escolha 1: a última lata

async function abrirBau(g: Game) {
  await travado(async () => {
    toca('destranca');
    await espera(500);
    toca('lata');
    g.porPar({ quem: 'ashley', x: 192, y: 262, d: 'dir' });
    g.jogador.olhaPara({ x: 0, y: g.jogador.y });
    const e = await fala('bau_abre');
    if (e === 0) {
      decide('lata', 'dividir', 'enterro', { fome: 20, confianca: 12, sanidade: 3 });
      ganha('lata_aberta');
      await fala('lata_dividir');
    } else if (e === 1) {
      decide('lata', 'guardar', 'apodrecer', { confianca: -15 });
      ganha('lata');
      await fala('lata_guardar');
    } else {
      decide('lata', 'mentir', 'caos', { fome: 35, sanidade: -20, confianca: -25 });
      ganha('lata_aberta');
      await fala('lata_mentir');
    }
    g.tiraPar();
    await espera(900);
    toca('batida', 0.9);
    await espera(1300);
    await fala('batida');
    avanca('batida');
  });
}

async function ashleyEscondeu() {
  const e = await fala('ashley_escondeu');
  if (e === 0) {
    muda({ confianca: 15, sanidade: -5 });
    estado.rota.apodrecer++;
    await fala('ashley_promete');
  } else {
    muda({ confianca: -10, sanidade: 5 });
    estado.rota.enterro++;
    await fala('ashley_exige');
  }
  pega('calmante', 'chave');
  avanca('vizinho');
}

// ------------------------------------------- escolha 2: o vizinho (enigma de fala)

/** Ele já sabe parte das respostas: o aviso no corredor e o frasco balançando são as pistas. */
async function silva(g: Game) {
  await travado(async () => {
    toca('destranca', 0.5);
    let pegou = 0;

    const pais = await fala('silva_inicio');
    await fala(pais === 0 ? 'silva_pais_verdade' : 'silva_pais_mentira');
    if (pais === 1) pegou++;

    const irma = await fala('silva_ashley');
    if (irma === 1) {
      f().disse_morta = true;
      muda({ sanidade: -15, confianca: -5 });
    }
    await fala(irma === 0 ? 'silva_ashley_verdade' : 'silva_ashley_mentira');

    const frasco = await fala('silva_frasco');
    await fala(frasco === 0 ? 'silva_frasco_verdade' : 'silva_frasco_mentira');
    if (frasco === 1) pegou++;

    const aberta = pegou < 2;
    if (aberta) {
      toca('porta_abre');
      g.poe('silva', 410, 112);
      g.leva(410, 146, 'cima');
    }
    const e = await fala(aberta ? 'silva_aberta' : 'silva_fechada');
    if (e === 0) {
      if (aberta) decide('vizinho', 'dividir_v', 'enterro', { sanidade: 8 });
      else decide('vizinho', 'troca', null);
      perde('calmante');
      ganha('comida');
      await fala(aberta ? 'silva_dividir' : 'silva_troca_pouca');
    } else if (e === 1) {
      decide('vizinho', 'roubar', 'caos', { sanidade: -30, confianca: 10 });
      perde('calmante');
      ganha('comida');
      toca('pancada', 0.8);
      toca('dor', 0.6);
      g.cameras.main.shake(350, 0.012);
      if (aberta) g.npc('silva')?.senta(6);
      await espera(700);
      await fala(aberta ? 'silva_roubar' : 'silva_puxar');
    } else {
      decide('vizinho', 'ignorar', null, { sanidade: 5, confianca: -10 });
      await fala('silva_ignorar');
    }
    toca('porta_fecha');
    g.sai('silva');
    avanca('dormir');
  });
}

// ---------------------------------------------------------- escolha 3: o pacto

async function pacto(g: Game) {
  await travado(async () => {
    f().velas_apagadas = true;
    toca('impacto', 0.8);
    await espera(1200);
    g.abrirOlhos(320, 70, 5);
    toca('entidade', 0.6);
    g.jogador.parado('cima');
    await espera(1200);
    const e = await fala('entidade');
    const aceitou = e === 0;
    estado.escolhas.pacto = aceitou ? 'aceitar' : 'recusar';
    if (aceitou) {
      estado.rota.apodrecer++;
      estado.rota.caos++;
    } else {
      estado.rota.enterro++;
    }
    await fala(aceitou ? 'entidade_aceitar' : 'entidade_recusar');
    toca('impacto2', 0.8);
    g.cameras.main.fadeOut(900, 0, 0, 0);
    await espera(1100);
    estado.quem = 'andrew';
    await telaPreta(['...']);
    toca('fim', 0.6);
    document.querySelector('#tela')!.classList.remove('sonho');
    await fala(aceitou ? 'final_aceitou' : 'final_recusou');
    avanca('fim');
    if (!await telaFinal(1)) return g.irTitulo();
    comecaCapitulo(2);
    g.remonta();
  });
}
