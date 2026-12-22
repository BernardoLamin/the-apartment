/** Geometria do traço a tinta: pinceladas que afinam nas pontas, em SVG. */

/** Curva suave (Catmull-Rom) que passa por todos os pontos. */
export function curva(pts, n = 36) {
  if (pts.length === 2) return Array.from({ length: n + 1 }, (_, i) => pts[0].map((v, k) => v + ((pts[1][k] - v) * i) / n));
  const p = [pts[0], ...pts, pts.at(-1)];
  const out = [];
  const seg = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * seg;
    const s = Math.min(seg - 1, Math.floor(u));
    const t = u - s;
    const [a, b, c, d] = [p[s], p[s + 1], p[s + 2], p[s + 3]];
    out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
  }
  return out;
}

const f = (v) => v.toFixed(1);

/** Pincelada: largura w no meio; ini e fim (0 a 1) dizem quão grossas são as pontas; pico desloca o ponto mais grosso. */
export function traco(pts, w, { ini = 0, fim = 0, pico = 0.5, n = 36 } = {}) {
  const c = curva(pts, n);
  const perfil = (t) => {
    const u = t < pico ? t / pico : (1 - t) / (1 - pico);
    const base = t < pico ? ini : fim;
    return base + (1 - base) * Math.sin((u * Math.PI) / 2) ** 0.8;
  };
  const lado = (s) => c.map(([x, y], i) => {
    const [ax, ay] = c[Math.max(0, i - 1)];
    const [bx, by] = c[Math.min(c.length - 1, i + 1)];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const m = (w / 2) * perfil(i / n) * s;
    return [x - ((by - ay) / l) * m, y + ((bx - ax) / l) * m];
  });
  return 'M' + [...lado(1), ...lado(-1).reverse()].map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}

/** Várias pinceladas numa cor só. */
export const tracos = (lista, cor, w, op) => `<path d="${lista.map((p) => traco(p, w, op)).join('')}" fill="${cor}"/>`;

/**
 * Mecha de cabelo: folha pontuda de base larga. a e b são os dois lados da raiz, p é a ponta,
 * ca e cb puxam cada lado para fora (em pixels, perpendicular ao lado).
 */
export function mecha(a, b, p, ca = 20, cb = -20) {
  const meio = (u, v, k) => {
    const [dx, dy] = [v[0] - u[0], v[1] - u[1]];
    const l = Math.hypot(dx, dy) || 1;
    return [(u[0] + v[0]) / 2 - (dy / l) * k, (u[1] + v[1]) / 2 + (dx / l) * k];
  };
  const [m1, m2] = [meio(a, p, ca), meio(p, b, cb)];
  return `M${f(a[0])} ${f(a[1])}Q${f(m1[0])} ${f(m1[1])} ${f(p[0])} ${f(p[1])}Q${f(m2[0])} ${f(m2[1])} ${f(b[0])} ${f(b[1])}Z`;
}
