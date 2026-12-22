/** Lista de missões do diário. As principais seguem a história; as extras só aparecem depois de descobertas. */
import { capituloDe, estado, passou, type Passo, tem } from '../state';

interface Missao { titulo: string; dica?: string; feita: boolean }

const ate = (titulo: string, p: Passo, dica?: string) => ({ titulo, dica, p });
const PRINCIPAIS = {
  1: [
    ate('Ver se sobrou alguma coisa na geladeira', 'procurar', 'Cozinha.'),
    ate('Achar comida no apartamento', 'batida', 'O telefone da sala, o sofá, o quarto dos pais. A Ashley dá dicas.'),
    ate('Achar os calmantes da mãe', 'vizinho', 'Banheiro. Ou perto de quem não quer que você saia.'),
    ate('Conseguir comida no 302', 'dormir', 'O Sr. Silva não abre para mentiroso.'),
    ate('Dormir', 'sonho', 'A sua cama.'),
    ate('Lembrar', 'fim', 'Três velas. Depois, olhar para baixo.'),
  ],
  2: [
    ate('Descobrir quem quebrou a porta do 303', 'c2_escada', 'No corredor, do lado de vocês.'),
    ate('Abrir caminho na escada', 'c2_andar2', 'Ande contra os móveis soltos para empurrar. Travou? Saia e entre de novo.'),
    ate('Acender a luz do segundo andar', 'c2_irene', 'O quadro de luz fica no fim do corredor.'),
    ate('Falar com a síndica', 'c2_terreo', 'Apartamento 204.'),
    ate('Sair pela portaria', 'c2_voltar', 'Escada do fim do corredor, para baixo.'),
    ate('Voltar para casa', 'c2_ashley', '301. Dormir, se der.'),
    ate('Ver o que você guardou', 'c2_sonho', 'Debaixo da sua cama, Ley.'),
    ate('Achar a porta certa', 'c2_revela', 'Você sempre escolhe a que chora.'),
    ate('Acordar', 'c2_fim', 'Fala com ela.'),
  ],
  3: [
    ate('Fazer a mala', 'c3_descer', 'Só cabem quatro coisas.'),
    ate('Descer até o porão', 'c3_porao', 'A porta fica na portaria. A chave da síndica abre.'),
    ate('Achar o registro que falta', 'c3_valvulas', 'O depósito, ao lado do porão. Se esconda nos armários.'),
    ate('Secar a escotilha', 'c3_esgoto', 'Três registros, uma ordem. O mapa do 304 sabe. A Ashley também.'),
    ate('Atravessar o esgoto', 'c3_saida', 'Um segura a alavanca, o outro passa. Troque de irmão com Q ou com o botão Trocar.'),
    ate('Sair', 'c3_fim', 'O portão.'),
  ],
} as const;

export function missoes(): { principais: Missao[]; extras: Missao[] } {
  const cap = capituloDe(estado.passo);
  const { flags: f, lembrancas: l } = estado;
  const todas: Missao[] = PRINCIPAIS[cap].map(({ titulo, dica, p }) => ({ titulo, dica, feita: passou(p) }));
  const agora = todas.findIndex((m) => !m.feita);
  const extras: (Missao & { aparece: boolean })[] = [
    { titulo: 'Juntar a foto rasgada', dica: 'Na cômoda do quarto dos pais.', aparece: !!f.viu_foto, feita: !!f.foto_colada },
    { titulo: 'Achar pilhas para o rádio do Sr. Silva', dica: 'Quem tem criança em casa tem pilha. O 304 tinha duas.', aparece: !!f.pediu_pilhas, feita: !!f.radio },
    { titulo: 'Entregar a carta do 302', dica: 'O Sr. Silva espera por ela há dois meses.', aparece: tem('carta_silva') || !!f.entregou_carta, feita: !!f.entregou_carta },
    { titulo: 'Ler a carta do pai', dica: 'Está nos seus itens. Se você tiver coragem.', aparece: tem('carta') || l.includes('carta'), feita: l.includes('carta') },
    { titulo: 'Descobrir o que aconteceu com o Farofa', dica: 'O cachorro do 304 parou de latir no Dia 22.', aparece: tem('coleira') || !!f.farofa, feita: !!f.farofa },
  ];
  return { principais: agora < 0 ? todas : todas.slice(0, agora + 1), extras: extras.filter((e) => e.aparece) };
}
