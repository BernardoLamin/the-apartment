/** Junta as camadas no navegador: cada uma ganha contorno creme; no fim, luz de ambiente e grão de papel. */
export async function compoe({ camadas, W, H, vb, creme, fundo, luz, grao: forca = 0.07, cinza = 0, tipo = 'image/webp', q = 0.88 }) {
  const tela = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
  const k = W / vb[2];
  const carrega = async (s) => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${W}" height="${H}">${s}</svg>`); await i.decode(); return i; };
  const [c, g] = tela();
  if (fundo) g.drawImage(await carrega(fundo), 0, 0);
  for (const { svg, halo = 9, alfa = 1, soHalo = false } of camadas) {
    const im = await carrega(svg);
    g.globalAlpha = alfa;
    if (halo) {
      const [cs, s] = tela();
      const [ct, t] = tela();
      t.drawImage(im, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = creme; t.fillRect(0, 0, W, H);
      for (const r of halo * k > 9 ? [halo, halo * 0.55] : [halo]) for (let a = 0; a < 40; a++) s.drawImage(ct, Math.cos((a * Math.PI) / 20) * r * k, Math.sin((a * Math.PI) / 20) * r * k);
      g.drawImage(cs, 0, 0);
    }
    if (!soHalo) g.drawImage(im, 0, 0);
    g.globalAlpha = 1;
  }
  // luz colorida só onde já existe desenho
  if (luz) { g.globalCompositeOperation = fundo ? 'multiply' : 'source-atop'; const [cl, l] = tela(); l.drawImage(c, 0, 0); l.globalCompositeOperation = 'multiply'; l.drawImage(await carrega(luz), 0, 0); l.globalCompositeOperation = 'destination-in'; l.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(cl, 0, 0); }
  if (cinza) { const [cz, z] = tela(); z.filter = `grayscale(${cinza}) contrast(1.08)`; z.drawImage(c, 0, 0); g.drawImage(cz, 0, 0); }
  // grão de papel: ruído fixo, um pouco esticado na horizontal como fibra
  const d = g.getImageData(0, 0, W, H);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let linha = [];
  for (let y = 0; y < H; y++) {
    if (y % 3 === 0) linha = Array.from({ length: Math.ceil(W / 9) + 1 }, r);
    for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, f = 1 - forca * (linha[(x / 9) | 0] * 0.6 + r() * 0.4); for (let j = 0; j < 3; j++) d.data[i + j] *= f; }
  }
  g.putImageData(d, 0, 0);
  return c.toDataURL(tipo, q);
}
