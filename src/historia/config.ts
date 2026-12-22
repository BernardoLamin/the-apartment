/** Ajustes rápidos da história. */

/** Dia mostrado na abertura. */
export const DIA = 60;

/** Combinação do baú: calendário da cozinha + recado do pai. */
export const SENHA_BAU = '1992';

/**
 * Troca nomes no jogo inteiro (falas, menus e tela final) sem mexer no roteiro.
 * Exemplo: { Andrew: 'Caio', Andy: 'Cai', Ashley: 'Lia', Ley: 'Li' }
 */
export const RENOMEAR: Record<string, string> = {};

/** Segundos para responder quando a opção "escolhas com tempo" está ligada. */
export const SEGUNDOS_ESCOLHA = 5;

export function renomear(texto: string): string {
  for (const [de, para] of Object.entries(RENOMEAR)) {
    texto = texto.replace(new RegExp(`\\b${de}\\b`, 'g'), para);
  }
  return texto;
}
