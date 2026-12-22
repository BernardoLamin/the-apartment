// Roda dentro da página: aperta as mesmas teclas e botões que uma pessoa apertaria.
window.robo = (() => {
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const vis = (s) => { const e = $(s); return !!e && e.getClientRects().length > 0; };
  const cena = () => window.__jogo.scene.getScene('jogo');
  const estado = () => window.__carrega({});
  const tecla = (k, solta) => window.dispatchEvent(new KeyboardEvent(solta ? 'keyup' : 'keydown', { key: k, bubbles: true, cancelable: true }));
  const pronta = () => { const c = cena(); return c.scene.isActive() && !c.saiu && !!c.jogador?.active; };

  async function ate(cond, oque, ms = 12000) {
    for (const t = Date.now(); Date.now() - t < ms; await espera(12)) if (cond()) return;
    throw new Error(`esperou demais: ${oque} | ${resumo()}`);
  }
  const resumo = () => {
    const e = estado();
    return `passo ${e.passo}, sala ${e.sala} (${e.x},${e.y}), fala "${$('#fala')?.textContent.slice(0, 60)}", painel ${$('#painel').hidden ? '-' : $('#painel').dataset.tipo}`;
  };

  /** Passa as falas. Usa `ops` nas escolhas, em ordem. Para quando tudo se cala ou quando abre um painel. */
  async function segue(...ops) {
    let calmo = 0;
    for (const t = Date.now(); Date.now() - t < 30000;) {
      if (vis('#escolha')) {
        const bs = [...document.querySelectorAll('#lista button')];
        if (!ops.length) throw new Error(`escolha inesperada: ${bs.map((b) => b.textContent).join(' / ')} | ${resumo()}`);
        const o = ops.shift();
        const b = typeof o === 'function' ? bs[o($('#fala').textContent)] : typeof o === 'number' ? bs[o] : bs.find((x) => x.textContent.includes(o));
        if (!b) throw new Error(`opção "${o}" não existe em: ${bs.map((x) => x.textContent).join(' / ')}`);
        b.click();
        calmo = 0;
      } else if (vis('#painel')) {
        return $('#painel').dataset.tipo;
      } else if (vis('#dialogo') || vis('#preto')) {
        calmo = 0;
        if (window.__foto && $('#cena').dataset.nome) await window.__foto(`cena-${$('#cena').dataset.nome.split('.')[0]}`, 1);
        tecla('e');
      } else if (!pronta() || window.__ocupado()) {
        calmo = 0;
      } else if (++calmo > 5) {
        if (ops.length) throw new Error(`sobrou escolha: ${ops} | ${resumo()}`);
        return 'livre';
      }
      await espera(10);
    }
    throw new Error(`travou em diálogo | ${resumo()}`);
  }

  /** Vai até o ponto livre mais próximo do alvo, olha para ele e aperta E. */
  async function age(id) {
    const acha = () => {
      const c = cena();
      return pronta() && (c.par?.quem === id ? c.par : c.npc(id) ?? c.alvos.find((a) => a.id === id));
    };
    await ate(acha, `alvo ${id}`);
    await espera(30);
    const c = cena();
    const alvo = acha();
    const j = c.jogador;
    let ok = false;
    busca: for (let r = 6; r < 64; r += 4) {
      for (const [dx, dy, d] of [[0, r, 'cima'], [-r - 8, 0, 'dir'], [r + 8, 0, 'esq'], [0, -r, 'baixo']]) {
        const [x, y] = [alvo.x + dx, alvo.y + dy];
        if ([...c.physics.world.staticBodies].some((b) => b.enable && x + 10 > b.x && x - 10 < b.right && y > b.y - 2 && y - 8 < b.bottom)) continue;
        j.body.reset(x, y);
        j.parado(d);
        if (c.alvo()?.id === id) { ok = true; break busca; }
      }
    }
    if (!ok) throw new Error(`não alcança ${id} | ${resumo()}`);
    tecla('e');
    await espera(20);
  }
  const vai = async (id, ...ops) => { await age(id); return segue(...ops); };
  const sala = async (s) => { await segue(); await ate(() => pronta() && estado().sala === s, `sala ${s}`); return segue(); };
  const passo = (p) => { if (estado().passo !== p) throw new Error(`devia estar em ${p} | ${resumo()}`); };
  const clica = async (s) => { await ate(() => vis(s), s); $(s).click(); await espera(15); };

  /** Segura uma direção até a condição valer. */
  async function anda(k, cond, oque) {
    tecla(k);
    try { await ate(cond, oque ?? `andar ${k}`, 9000); } finally { tecla(k, true); }
  }

  /** Quem vem atrás só sai da porta quando você anda: dá uns passos até ela aparecer. */
  async function comPar(k = 'a') {
    if (cena().par.alpha > 0.5) return;
    await anda(k, () => cena().par.alpha > 0.9, 'a Ashley aparecer');
  }

  /** Começa num capítulo pelo menu do título. */
  async function capitulo(n, rota) {
    await clica('[data-r="capitulos"]'); await clica(`[data-n="${n}"]`); await clica(`[data-k="${rota}"]`);
    await segue();
  }

  const jogos = {
    async mira() { while (vis('#m-bate')) { $('#m-bate').click(); await espera(15); } },
    async fios() {
      for (const b of document.querySelectorAll('[data-f]')) for (let i = Number(b.dataset.falta); i > 0; i--) b.click();
      await ate(() => !vis('.fios'), 'quadro de luz');
    },
    async radio(f) { const d = $('#r-dial'); d.value = f; d.dispatchEvent(new Event('input')); await ate(() => !vis('#r-dial'), 'rádio'); },
    async foto() {
      for (let i = 0; i < 9; i++) {
        const bs = [...document.querySelectorAll('[data-c]')];
        const onde = bs.findIndex((b) => b.dataset.p === String(i));
        if (onde !== i) { bs[onde].click(); bs[i].click(); }
      }
      await ate(() => !vis('.foto'), 'foto');
    },
    async mala(...itens) { for (const i of itens) $(`[data-m="${i}"]`).click(); await clica('#m-fecha'); },
    async cadeado(n) {
      for (const [i, d] of [...n].entries()) for (let k = 0; k < Number(d); k++) $(`[data-r="${i},1"]`).click();
      await clica('#abrir');
    },
  };
  return { capitulo, comPar, espera, vis, cena, estado, tecla, ate, segue, age, vai, sala, passo, clica, anda, jogos, resumo, $ };
})();
