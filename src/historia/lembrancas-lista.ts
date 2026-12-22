/** Lembranças do diário, na ordem em que aparecem. O texto de cada uma é a cena lemb_<id>, em lembrancas.txt. */
export interface Lembranca { id: string; titulo: string; dica: string; cena?: string }

export const LEMBRANCAS: Lembranca[] = [
  { id: 'dia0', titulo: 'Dia 0: duas malas', dica: 'Alguém viu eles saírem. Pela janela do quarto.' },
  { id: 'arroz', titulo: '1999: arroz', dica: 'O fogão da cozinha. Antes do gás acabar.' },
  { id: 'dia15', titulo: 'Dia 15: o interfone', dica: 'Tem um interfone na sala.' },
  { id: 'dia30', titulo: 'Dia 30: pés sujos de terra', dica: 'A cama da Ashley está fria.' },
  { id: 'dia45', titulo: 'Dia 45: açúcar', dica: 'A porta da frente, antes de alguém bater nela de novo.' },
  { id: 'ley5', titulo: 'Cinco anos', dica: 'A Ashley lembra dormindo.', cena: 'vela1' },
  { id: 'ley8', titulo: 'Oito anos', dica: 'A Ashley lembra dormindo.', cena: 'vela2' },
  { id: 'ley14', titulo: 'Catorze anos', dica: 'A Ashley lembra dormindo.', cena: 'vela3' },
  { id: 'dia23', titulo: 'Dia 23: o martelo', dica: 'Um martelo no chão do corredor. Capítulo 2.' },
  { id: 'dia12', titulo: 'Dia 12: nove a três', dica: 'A ata na parede da portaria. Capítulo 2.' },
  { id: 'homem', titulo: '1997: o homem da casa', dica: 'Duas camas de criança no 304. Capítulo 2.' },
  { id: 'ley17', titulo: 'Dezessete anos', dica: 'O espelho, quando quem olha é ela. Capítulo 2.' },
  { id: 'fuga16', titulo: '2006: dois dias', dica: 'Uma mochila pronta demais. Capítulo 3.' },
  { id: 'heitor', titulo: 'O amigo do Andrew', dica: 'Quem mora no depósito do porão. Capítulo 3.' },
  { id: 'carta', titulo: 'A carta do pai', dica: 'Caixa de correio do 301. Capítulo 2.' },
];
