/** Começo de cada capítulo, inclusive para quem escolhe pular direto para ele. */
import { estado, type Final, ganha, type Item, recomecar, salvar } from '../state';

type Rota = Exclude<Final, 'amanhecer'>;
export const PRESETS: Record<Rota, { texto: string }> = {
  enterro: { texto: 'O Andrew ainda dizia não.' },
  apodrecer: { texto: 'Os dois foram se acostumando.' },
  caos: { texto: 'Fizeram o pior, e foi fácil.' },
};
const ESCOLHAS: Record<Rota, [object, object]> = {
  enterro: [{ lata: 'dividir', vizinho: 'dividir_v', pacto: 'recusar' }, { corpo: 'cobrir', policia: 'verdade', pagina: 'deixar' }],
  apodrecer: [{ lata: 'guardar', vizinho: 'troca', pacto: 'aceitar' }, { corpo: 'levar', policia: 'mentira', pagina: 'guardar' }],
  caos: [{ lata: 'mentir', vizinho: 'roubar', pacto: 'aceitar' }, { corpo: 'usar', policia: 'culpar', pagina: 'rasgar' }],
};

export function comecaCapitulo(n: 2 | 3) {
  Object.assign(estado, { quem: 'andrew', sala: 'quarto', x: 100, y: 200, volta: null, passo: n === 2 ? 'c2_acordar' : 'c3_mala' });
  estado.flags.c2 = true;
  estado.flags.fazer_mala = estado.flags.fuga = n === 3;
  estado.flags.laco_na_cama = n === 3 && estado.escolhas.policia === 'verdade';
  estado.fome = Math.max(estado.fome, 40);
  salvar('auto');
}

/** Partida que já começa no capítulo pedido, com as escolhas anteriores resumidas. */
export function pulaPara(n: 2 | 3, rota: Final) {
  recomecar();
  const r = rota as Rota;
  Object.assign(estado.escolhas, ESCOLHAS[r][0]);
  estado.rota = r === 'enterro' ? { enterro: 3, apodrecer: 0, caos: 0 } : r === 'caos' ? { enterro: 0, apodrecer: 1, caos: 3 } : { enterro: 0, apodrecer: 2, caos: 1 };
  Object.assign(estado, r === 'enterro' ? { confianca: 55, sanidade: 85 } : r === 'caos' ? { confianca: 45, sanidade: 40 } : { confianca: 60, sanidade: 65 });
  Object.assign(estado.flags, { pais_aberto: true, dormiu: true, sonhou: true, voltou: true, desenhos: true, pulou: true });
  const itens: Item[] = ['bilhete', 'fita', 'lata_aberta'];
  if (n === 3) {
    Object.assign(estado.escolhas, ESCOLHAS[r][1]);
    if (r === 'enterro') estado.rota.enterro += 2;
    else if (r === 'caos') estado.rota.caos += 2;
    else estado.rota.apodrecer += 2;
    Object.assign(estado.flags, { luz2: true, corpo_feito: true, pisou_vulto: true, viu_plano: true, escada_livre: true, viu_corrente: true, foto_colada: true });
    itens.push('lanterna', 'plano', 'chaves', 'caderno', 'metade');
    if (r !== 'caos') {
      Object.assign(estado.flags, { abriu_302: true, entregou_carta: r === 'enterro' });
      itens.push('mapa', 'coleira');
    }
  }
  itens.forEach(ganha);
  comecaCapitulo(n);
}
