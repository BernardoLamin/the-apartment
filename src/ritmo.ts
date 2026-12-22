/** Relógio da história: os testes aceleram as pausas por aqui, sem mudar nada do que acontece. */
export const ritmo = { fator: 1 };

export const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms * ritmo.fator));
