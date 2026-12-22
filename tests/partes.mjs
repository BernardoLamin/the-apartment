// As partes do teste. Cada `faz` recebe a página já aberta no título; `robo` (robo.js) existe dentro dela.
const igual = (a, b, oque) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${oque}: veio ${JSON.stringify(a)}, esperava ${JSON.stringify(b)}`); };

// -------------------------------------------------------------- capítulo 1

const CAP1 = {
  enterro: { lata: 0, silva: [0, 0, 0, 0], pacto: 1, escolhas: { lata: 'dividir', vizinho: 'dividir_v', pacto: 'recusar' }, caminho: 'Enterro' },
  apodrecer: { lata: 1, ashley: 0, silva: [1, 0, 1, 0], pacto: 0, escolhas: { lata: 'guardar', vizinho: 'troca', pacto: 'aceitar' }, caminho: 'Apodrecimento' },
  caos: { lata: 2, ashley: 0, silva: [0, 1, 0, 1], pacto: 0, escolhas: { lata: 'mentir', vizinho: 'roubar', pacto: 'aceitar' }, caminho: 'Caos' },
};
const cap1 = Object.entries(CAP1).map(([nome, r]) => ({
  nome: `cap1 ${nome}`,
  async faz(pag, { foto }) {
    await foto('01-titulo');
    await pag.evaluate(async (r) => {
      const { vai, age, sala, segue, clica, jogos, tecla, ate, espera, estado, cena, vis, passo, anda, $ } = window.robo;
      const foto = window.__foto;
      await clica('[data-r="novo"]');
      await segue();
      await foto('03-quarto');
      await vai('desenhos'); await vai('janela'); await vai('cama_ashley');
      await age('sala:quarto'); await sala('sala'); await foto('04-sala');
      await vai('interfone'); await vai('porta_frente'); await vai('porta_pais');
      await age('cozinha'); await sala('cozinha'); await foto('05-cozinha');
      await vai('mesa_cozinha');
      // 1999: empurrar a cadeira com as setas, de verdade
      await vai('fogao'); await sala('cozinha99'); await foto('05b-1999');
      await vai('ley'); await vai('bilhete99'); await vai('cadeira99');
      const c = cena();
      const cad = () => cena().onde('cadeira99').y;
      const antes = cad();
      c.leva(144, 262, 'cima');
      await anda('w', () => cad() < antes - 60, 'empurrar a cadeira');
      await ate(() => !cena().empurrando, 'cadeira parar');
      await vai('cadeira99'); await vai('arroz99');
      if (await vai('fogao99') !== 'jogo') throw new Error('faltou o minijogo do arroz');
      await foto('05c-mira');
      await jogos.mira(); await segue(); await sala('cozinha');
      if (estado().quem !== 'andrew' || estado().volta) throw new Error('não voltou de 1999');
      await vai('fogao');
      await vai('geladeira'); await vai('calendario');
      await age('sala:cozinha'); await sala('sala');
      await vai('bilhete'); await vai('telefone'); await vai('ashley'); await vai('sofa');
      tecla('Tab'); await ate(() => vis('#painel'), 'inventário'); $('[data-i="chave"]').click(); await foto('06-inventario'); tecla('Tab'); await espera(40);
      tecla('j'); await ate(() => vis('#painel'), 'diário'); await foto('06b-diario'); $('[data-aba="lembrancas"]').click(); await foto('06c-lembrancas');
      if (!$('#folha').textContent.includes('duas malas')) throw new Error('lembrança não está no diário');
      $('[data-l="dia15"]').click(); await espera(30); await segue();
      await vai('porta_pais'); await sala('pais'); await foto('07-pais');
      if (await vai('foto_familia') !== 'jogo') throw new Error('faltou a foto rasgada');
      await foto('07b-foto'); await jogos.foto(); await segue();
      await vai('bau'); await clica('#abrir'); await segue(); // senha errada primeiro
      await vai('bau'); await foto('08-cadeado'); await jogos.cadeado('1992');
      await segue(r.lata); passo('batida');
      await age('sala:porta_pais'); await sala('sala');
      await vai('porta_frente');
      await age('banheiro'); await sala('banheiro'); await foto('10-banheiro');
      await vai('pia');
      await age('sala:banheiro'); await sala('sala');
      if (r.ashley !== undefined) await vai('ashley', r.ashley);
      // salvar numa vaga, voltar ao título e continuar: o progresso tem que voltar igual
      const guardado = JSON.stringify([estado().passo, estado().itens, estado().lembrancas]);
      tecla('Escape'); await ate(() => vis('[data-s="1"]'), 'menu'); await foto('11-menu');
      $('[data-s="1"]').click(); $('#sair').click(); await clica('[data-r="continuar"]'); await sala('sala');
      if (JSON.stringify([estado().passo, estado().itens, estado().lembrancas]) !== guardado) throw new Error('o save voltou diferente');
      await age('porta_frente'); await sala('corredor'); await foto('12-corredor');
      await vai('papel_corredor');
      await vai('porta_302', ...r.silva); passo('dormir');
      await age('sala:frente'); await sala('sala');
      await ate(() => estado().flags.voltou, 'volta para casa');
      await age('quarto'); await sala('quarto');
      await vai('cama_andrew'); await sala('porao'); await foto('14-sonho');
      for (const v of ['vela1', 'vela2', 'vela3']) await vai(v);
      await age('bueiro');
      if (await segue(r.pacto) !== 'final') throw new Error('faltou o resumo do capítulo');
      await foto('16-final1');
      // 'Continuar' depois do fim reabre o resumo, que leva ao capítulo 2
      $('[data-fecha]').click(); await clica('[data-r="continuar"]'); await ate(() => vis('#painel[data-tipo="final"]'), 'resumo de novo');
    }, r);
    const e = await pag.evaluate(() => window.robo.estado());
    igual(e.escolhas, r.escolhas, 'escolhas');
    igual(e.lembrancas, ['dia0', 'dia30', 'dia15', 'dia45', 'arroz', 'ley5', 'ley8', 'ley14'], 'lembranças');
    const txt = await pag.locator('#painel').innerText();
    if (!txt.includes(`Caminho: ${r.caminho}`)) throw new Error(`caminho errado: ${txt}`);
    return `${r.caminho} (fome ${e.fome}, sanidade ${e.sanidade}, confiança ${e.confianca})`;
  },
}));

// -------------------------------------------------------------- capítulo 2

const CAP2 = {
  enterro: { corpo: 0, nunes: ['Eles votaram', 0, 0], pagina: 1, revela: 1, final: { corpo: 'cobrir', policia: 'verdade', pagina: 'deixar' }, caminho: 'Enterro' },
  apodrecer: { corpo: 1, nunes: ['O exército', 1, 1], pagina: 2, revela: 0, final: { corpo: 'levar', policia: 'mentira', pagina: 'guardar' }, caminho: 'Apodrecimento' },
  caos: { corpo: 2, nunes: ['Eu não sei', 0, 2], pagina: 0, revela: 0, final: { corpo: 'usar', policia: 'culpar', pagina: 'rasgar' }, caminho: 'Caos' },
};
const cap2 = Object.entries(CAP2).map(([nome, r]) => ({
  nome: `cap2 ${nome}`,
  async faz(pag, { continua }) {
    await pag.evaluate(async ({ nome, r, continua }) => {
      const { clica, capitulo, vai, age, sala, segue, jogos, ate, estado, cena, vis, passo, anda, tecla, espera, $ } = window.robo;
      const foto = window.__foto;
      const e = () => estado();
      if (continua) { await clica('#segue'); await segue(); } else await capitulo(2, nome);
      passo('c2_corredor');
      await foto('30-acorda2');
      if (!cena().par || e().flags.ashley_junto !== true) throw new Error('a Ashley não veio junto');
      await vai('cama_andrew'); await age('sala:quarto'); await sala('sala');
      await age('porta_frente'); await sala('corredor'); await foto('31-corredor');
      await vai('ripas_303'); await vai('escada_corredor'); await vai('porta_304');
      if (await vai('martelo') !== 'jogo') throw new Error('faltou o Dia 23');
      await jogos.mira(); await segue(); await vai('martelo');
      // ela sai da porta quando você anda, e vem pelo mesmo caminho
      const x0 = cena().jogador.x; await anda('a', () => cena().jogador.x < x0 - 90, 'andar com a Ashley atrás');
      await ate(() => cena().par.alpha === 1 && Math.abs(cena().par.x - cena().jogador.x) < 80, 'a Ashley alcançar');
      await vai('ashley'); await vai('ashley', 0); await vai('ashley', 1); await vai('ashley', 'Nada');
      if (nome !== 'enterro') { await vai('porta_302'); if (e().sala !== 'corredor') throw new Error('o 302 abriu cedo'); }
      await age('porta_303'); await sala('ap303'); await foto('32-ap303');
      for (const o of ['riscos303', 'latas303', 'colchao303', 'plano303']) await vai(o);
      passo('c2_corredor'); await vai('mochila303'); passo('c2_escada');
      await age('corredor:303'); await sala('corredor');
      await age('escada_corredor'); await sala('escada'); await foto('33-escada');
      await vai('monte'); await vai('vao_mesa'); await vai('cadeira_fita');
      const c = cena();
      if (nome === 'enterro') {
        // o quebra-cabeça inteiro no teclado
        const px = () => cena().jogador.x - cena().ox, py = () => cena().jogador.y - cena().oy;
        const movel = (i) => cena().moveis[i].img.x - cena().ox;
        const para = () => ate(() => !cena().empurrando, 'móvel parar');
        c.leva(48, 118); tecla('Shift');
        await anda('s', () => py() >= 147); await anda('d', () => movel(0) >= 208, 'empurrar o caixote'); await para();
        await anda('a', () => px() <= 177); await anda('s', () => py() >= 304, 'descer pelo vão');
        await foto('33b-escada-meio');
        await anda('d', () => movel(2) >= 336, 'empurrar a cadeira'); await para();
        await anda('a', () => px() <= 306); await anda('w', () => py() <= 248, 'subir do outro lado');
        await anda('d', () => e().flags.escada_livre, 'chegar à escada'); tecla('Shift', true);
      } else c.leva(360, 200);
      await ate(() => e().flags.escada_livre, 'passar da escada'); await segue(); passo('c2_andar2');
      await age('descer3'); await sala('andar2'); await foto('34-andar2-escuro');
      await vai('porta_204'); await vai('andar2:desce');
      cena().leva(168, 176, 'dir'); await ate(() => e().flags.pisou_vulto, 'vulto'); await segue();
      if (await vai('quadro_luz') !== 'jogo') throw new Error('faltou o quadro de luz');
      await foto('35-fios'); await jogos.fios(); await segue(); await sala('andar2'); passo('c2_irene');
      await vai('andar2:desce'); if (e().sala !== 'andar2') throw new Error('desceu sem as chaves');
      for (const o of ['aviso2', 'porta_201', 'porta_202', 'porta_203', 'lixo2', 'quadro_luz']) await vai(o);
      await foto('36-andar2');
      await age('porta_204'); await sala('ap204'); await foto('37-ap204');
      for (const o of ['caderno204', 'relogio204', 'janela204', 'comoda204', 'armario204', 'irene', 'irene', 'latas204']) await vai(o);
      await vai('caderno204', r.corpo); passo('c2_terreo');
      if (!e().itens.includes('chaves')) throw new Error('sem as chaves');
      if (nome !== 'caos') { await sala('ap204'); await foto('37b-ap204-depois'); await age('andar2:204'); await sala('andar2'); await age('andar2:desce'); }
      await sala('terreo'); await foto(`38-terreo-${nome}`);
      if (nome === 'enterro') await vai('ata');
      for (const o of ['correio', 'correio', 'porta_porao', 'interfone_portaria', 'elevador', 'balcao']) await vai(o);
      await vai('corrente', ...r.nunes); passo('c2_voltar');
      await age('terreo:sobe'); await sala('andar2'); await age('andar2:sobe'); await sala('escada'); await foto('39-escada-livre');
      await age('escada:corredor'); await sala('corredor');
      await age('porta_304'); await sala('ap304'); await foto('40-ap304');
      for (const o of ['camas304', 'mapa304', 'brinquedos304', 'brinquedos304', 'carta304', 'tigela304', 'presente304']) await vai(o);
      await age('corredor:304'); await sala('corredor');
      await age('porta_302');
      if (nome === 'caos') {
        await segue();
        if (e().sala !== 'corredor') throw new Error('o 302 abriu depois do roubo');
      } else {
        await sala('ap302'); await foto('41-ap302');
        await vai('silva'); if (e().itens.includes('carta_silva')) throw new Error('a carta não foi entregue');
        for (const o of ['silva', 'silva', 'silva', 'mesa302', 'estante302', 'retratos302']) await vai(o);
        if (await vai('radio302') !== 'jogo') throw new Error('faltou o rádio');
        const dial = $('#r-dial'); dial.value = 99.3; dial.dispatchEvent(new Event('input')); await espera(400);
        if (!vis('#r-dial')) throw new Error('a estação errada foi aceita');
        await foto('41b-radio'); await jogos.radio(102.7); await segue();
        if (!e().flags.radio || e().itens.includes('pilhas')) throw new Error('o rádio não contou');
        await vai('radio302'); await age('corredor:302'); await sala('corredor');
      }
      await age('sala:frente'); await sala('sala');
      if (!e().itens.includes('latas')) throw new Error('faltaram as latas');
      await age('quarto'); await sala('quarto'); await vai('cama_andrew');
      // de madrugada, a Ashley
      await sala('quarto'); passo('c2_ashley'); if (e().quem !== 'ashley') throw new Error('devia ser a Ashley');
      await foto('42-ley');
      await vai('cama_andrew'); passo('c2_ashley'); await vai('janela'); await vai('desenhos');
      await age('sala:quarto'); await sala('sala'); await foto('43-ley-sala');
      for (const o of ['tv', 'telefone', 'estante', 'bilhete', 'sofa', 'interfone', 'porta_frente', 'lixo']) await vai(o);
      await age('porta_pais'); await sala('pais'); for (const o of ['foto_familia', 'bau', 'armario_pais']) await vai(o);
      await age('sala:porta_pais'); await sala('sala');
      await age('cozinha'); await sala('cozinha'); for (const o of ['geladeira', 'mesa_cozinha', 'fogao', 'calendario', 'armario_cozinha']) await vai(o);
      await age('sala:cozinha'); await sala('sala');
      await age('banheiro'); await sala('banheiro'); await vai('pia'); await vai('pia'); await vai('banheira'); await vai('privada');
      if (!e().lembrancas.includes('ley17')) throw new Error('faltou a lembrança do espelho');
      await age('sala:banheiro'); await sala('sala'); await age('quarto'); await sala('quarto');
      await vai('cama_ashley', r.pagina); await vai('cama_ashley'); await vai('cama_andrew');
      // o sonho: escutar cada porta e abrir só a que ri; uma rota erra de propósito
      await sala('corredor_sonho'); await foto('44-sonho2');
      let erra = nome === 'caos';
      for (let n = 0; e().passo === 'c2_sonho'; n++) {
        if (n > 40) throw new Error('não acha a porta que ri');
        await vai(`sonho_${n % 3}`, (t) => {
          if (t.includes('rindo')) return 0;
          if (erra && t.includes('chorando')) { erra = false; return 0; }
          return 1;
        });
      }
      passo('c2_revela'); await sala('quarto');
      await age('sala:quarto'); await sala('sala'); await foto(`45-revela-${r.final.pagina}`);
      await vai('ashley'); await vai('porta_frente');
      if (await vai('papeis_dela', r.revela) !== 'final') throw new Error('faltou o resumo do capítulo 2');
      await foto('46-final2');
    }, { nome, r, continua });
    const est = await pag.evaluate(() => window.robo.estado());
    for (const [k, v] of Object.entries(r.final)) igual(est.escolhas[k], v, k);
    const txt = await pag.locator('#painel').innerText();
    if (!txt.includes(`Caminho: ${r.caminho}`)) throw new Error(`caminho errado: ${txt}`);
    // e o capítulo 3 começa dali
    await pag.evaluate(async () => { const { clica, ate, estado, segue } = window.robo; await clica('#segue'); await ate(() => estado().passo.startsWith('c3_'), 'capítulo 3'); await segue(); });
    return `${r.caminho} (fome ${est.fome}, sanidade ${est.sanidade}, confiança ${est.confianca}, peso ${JSON.stringify(est.rota)})`;
  },
}));

// -------------------------------------------------------------- capítulo 3

const CAP3 = {
  // conta a verdade, desce sozinho atrás dela e vê os dois finais em que ele vai embora
  enterro: { mala: ['corda', 'comida', 'fosforos', 'foto'], porta302: [], heitor: 'Pedir desculpa', fim: ['Ir embora', 'Continuar', 'Atender'], final: 'enterro' },
  // tenta ir embora, mas já disse sim vezes demais
  apodrecer: { mala: ['pe_cabra', 'coelho', 'casaco', 'caderno'], porta302: [], heitor: 'Pegar a roda', fim: ['Ir embora'], final: 'apodrecer' },
  caos: { mala: ['casaco', 'comida', 'foto', 'fosforos'], porta302: [1], heitor: 'resolve', fim: [0, 1, 2], final: 'caos' },
};
const cap3 = Object.entries(CAP3).map(([nome, r]) => ({
  nome: `cap3 ${nome}`,
  async faz(pag, { continua }) {
    await pag.evaluate(async ({ nome, r, continua }) => {
      const { capitulo, comPar, vai, age, sala, segue, jogos, ate, estado, cena, vis, passo, anda, tecla, $ } = window.robo;
      const foto = window.__foto;
      const e = () => estado();
      const exige = (sim, oque) => { if (!sim) throw new Error(oque); };
      const sozinho = nome === 'enterro';
      if (!continua) await capitulo(3, nome);
      passo('c3_mala');
      const coleira = e().itens.includes('coleira'); await foto(`50-quarto3-${nome}`);
      exige(!!cena().par === !sozinho, 'a Ashley devia estar no quarto só se a polícia não ficou sabendo');
      if (sozinho) { await vai('cama_ashley'); await vai('cama_ashley'); await sala('quarto'); exige(e().flags.laco && !e().flags.laco_na_cama, 'não guardou o laço'); }
      else await vai('ashley');
      await vai('cama_andrew');
      await age('sala:quarto'); await sala('sala'); for (const o of ['tv', 'interfone', 'interfone']) await vai(o);
      await vai('porta_frente'); exige(e().sala === 'sala', 'saiu sem a mala');
      await age('quarto'); await sala('quarto');
      exige(await vai('mala') === 'jogo', 'faltou a mala'); await foto('51-mala');
      await jogos.mala(...r.mala); await segue(); passo('c3_descer');
      exige(r.mala.every((i) => e().itens.includes(i)) && e().itens.includes('caderno') === r.mala.includes('caderno'), `mala errada: ${e().itens}`);
      await sala('quarto'); await age('sala:quarto'); await sala('sala'); await age('porta_frente'); await sala('corredor');
      await vai('porta_302', ...r.porta302); await vai('porta_302'); await vai('porta_304'); await vai('porta_303');
      await age('escada_corredor'); await sala('escada'); await age('descer3'); await sala('andar2'); await vai('porta_204'); await vai('quadro_luz');
      await age('andar2:desce'); await sala('terreo'); await foto(`52-terreo3-${nome}`);
      await vai('corrente');
      await age('porta_porao'); await sala('subsolo'); passo('c3_porao'); await foto(`53-porao-${nome}`);
      if (sozinho) {
        const c = cena(); c.leva(404, 112, 'cima');
        exige(!c.alvo(), 'dava para mexer nos registros antes de falar com ela');
        await vai('ashley'); exige(e().flags.achou && cena().par, 'a Ashley não voltou');
      }
      await comPar(); await vai('ashley'); await vai('subsolo:sobe'); exige(e().sala === 'subsolo', 'subiu do porão');
      for (const o of ['escotilha', 'caldeira', 'bancada', 'valvula_amarela']) await vai(o);
      await vai('toco1'); await sala('subsolo');
      exige(!!e().flags.velas_acesas === r.mala.includes('fosforos'), 'velas erradas');
      if (sozinho) { await vai('toco2'); await foto('54-porao-velas'); }
      await vai('valvula_azul'); passo('c3_heitor');

      // o depósito
      await age('porta_esconderijo'); await sala('esconderijo'); await foto('55-deposito');
      await vai('mapa_heitor'); await vai('cama_heitor'); await vai('mochila_heitor');
      exige(await vai('mesa_heitor') === 'jogo', 'faltou a briga'); await jogos.mira();
      await segue(r.heitor); await sala('subsolo'); passo('c3_valvulas');
      exige(e().itens.includes('registro') && !(r.heitor === 'Pedir desculpa' && e().itens.includes('comida')), 'itens errados depois do Heitor');
      await vai('porta_esconderijo'); if (e().sala === 'esconderijo') { await sala('esconderijo'); await vai('mesa_heitor'); await foto('55b-deposito-vazio'); await age('subsolo:esconderijo'); }
      await sala('subsolo');

      // os registros: uma ordem errada, depois a certa
      await comPar('d'); await vai('ashley'); await vai('valvula_vermelha'); await vai('valvula_azul'); await sala('subsolo'); await foto('56-registros');
      exige(e().flags.registro_posto && !e().itens.includes('registro'), 'a roda não foi para o lugar');
      await comPar('s'); await vai('ashley');
      for (const c of ['amarela', 'vermelha']) await vai(`valvula_${c}`);
      exige(!e().flags.reg_amarela, 'a ordem errada valeu');
      for (const c of ['amarela', 'azul', 'vermelha']) await vai(`valvula_${c}`);
      passo('c3_esgoto'); await sala('subsolo'); await foto('57-porao-seco');
      await age('escotilha'); await sala('esgoto'); await foto('58-esgoto');

      // o esgoto, andando de verdade: um segura, o outro passa, e troca
      const px = () => cena().jogador.x - cena().ox, py = () => cena().jogador.y - cena().oy;
      const troca = (q) => { tecla('q'); exige(e().quem === q, `devia ser a vez de ${q}`); };
      const larga = async () => { tecla('e'); await ate(() => !cena().jogador.preso, 'soltar a alavanca'); };
      const alinha = async (y) => { const s = py() < y ? 's' : 'w'; await anda(s, () => (s === 's' ? py() >= y : py() <= y), 'alinhar com a passarela'); };
      const atravessa = async (y, x) => { await alinha(y); await anda('d', () => px() >= x || vis('#dialogo'), 'atravessar'); await segue(); if (px() < x) await anda('d', () => px() >= x, 'terminar de atravessar'); };
      await vai('pinguim'); await vai('pinguim'); await vai('ashley'); await vai('esgoto:sobe');
      if (nome === 'caos') e().confianca = 20;
      const cabra = r.mala.includes('pe_cabra');
      await vai('alavanca_a', ...(cabra ? [1] : [])); exige(cena().jogador.preso === 'alavanca_a', 'não segurou a alavanca');
      troca('ashley'); await vai('andrew');
      cena().leva(150, 208, 'dir'); await atravessa(208, 300); await foto('59-esgoto-ponte');
      await vai('alavanca_b', ...(cabra ? [0] : []));
      if (cabra) exige(e().flags.travou_alavanca_b && !e().itens.includes('pe_cabra') && !cena().jogador.preso, 'o pé de cabra não travou');
      troca('andrew'); await larga();
      cena().leva(150, 208, 'dir'); await atravessa(208, 300); await atravessa(278, 510);
      exige(nome !== 'caos' || e().flags.soltou, 'com confiança baixa ela devia soltar');
      exige(e().flags.pisou_outro_lado, 'faltou o pensamento do outro lado');
      await vai('esgoto:frente'); exige(e().sala === 'esgoto', 'saiu sem ela');
      if (!cabra) { await vai('alavanca_c'); troca('ashley'); await larga(); } else { troca('ashley'); }
      cena().leva(340, 278, 'dir'); await atravessa(278, 510); await foto('60-esgoto-juntos');
      await age('esgoto:frente'); await sala('saida'); passo('c3_saida'); exige(e().quem === 'andrew', 'devia voltar a ser o Andrew');
      await foto(`61-saida-${nome}`); exige(!!e().flags.farofa === coleira, 'o Farofa só aparece para quem tem a coleira');
      await vai('ashley'); await vai('esgoto:fundo'); exige(e().sala === 'saida', 'voltou para o esgoto');

      // o portão
      let fim = await vai('portao', ...r.fim);
      if (nome === 'apodrecer') {
        await sala('sala'); passo('c3_pregar'); await foto('62-pregar'); await vai('ashley');
        exige(await vai('ripas_sala') === 'jogo', 'faltou pregar a porta'); await jogos.mira(); fim = await segue();
      }
      exige(fim === 'final' && e().escolhas.final === r.final, `final errado: ${fim} ${e().escolhas.final}`);
      await foto(`63-final-${r.final}`);
      if (nome !== 'enterro') return;
      // voltar à última escolha e ver o outro final sem jogar tudo de novo
      $('#segue').click(); await sala('saida'); passo('c3_saida');
      exige(await vai('portao', 'Ir embora', 'Voltar') === 'jogo', 'faltou empurrar o portão'); await jogos.mira();
      exige(await segue() === 'final' && e().escolhas.final === 'amanhecer', 'devia ser o Amanhecer');
      await foto('63-final-amanhecer');
      $('[data-fecha]').click(); await ate(() => vis('[data-r="continuar"]'), 'título');
    }, { nome, r, continua });
    const est = await pag.evaluate(() => ({ ...window.robo.estado(), finais: JSON.parse(localStorage.getItem('apto:finais')) }));
    igual(est.finais, nome === 'enterro' ? ['enterro', 'amanhecer'] : [r.final], 'finais vistos');
    return `${est.finais.join(' + ')} (lembranças ${est.lembrancas.length})`;
  },
}));

/** A ronda do depósito em tempo real, só com teclas. Uma parte é pega de todo jeito; a outra faz tudo certo. */
const ronda = ['pego', 'escondido'].map((qual) => ({
  nome: `cap3 ronda ${qual}`,
  async faz(pag) {
    return pag.evaluate(async ({ base, qual }) => {
      const { ate, age, anda, cena, espera, estado, sala, segue, tecla, vis, $ } = window.robo;
      const e = () => estado();
      const exige = (sim, oque) => { if (!sim) throw new Error(`${oque} | ${window.robo.resumo()}`); };
      $('[data-r="novo"]').click();
      await ate(() => cena().scene.isActive(), 'jogo'); await segue(); // a abertura do capítulo 1
      const entra = async (flags) => {
        window.__carrega({ ...structuredClone(base), passo: 'c3_heitor', escolhas: { policia: 'mentira' }, flags: { c2: true, fuga: true, viu_deposito: true, c3_subsolo: true, c3_esconderijo: true, ...flags }, sala: 'esconderijo', x: 80, y: 326 });
        cena().scene.restart(); await espera(150); await sala('esconderijo');
      };
      const px = () => cena().jogador.x - cena().ox, py = () => cena().jogador.y - cena().oy;
      const perto = () => Math.hypot(cena().vigia.x - cena().escondido.x, cena().vigia.y - cena().escondido.y);

      if (qual === 'pego') {
        // parado na frente da porta: ele vê, e você corre para fora
        await entra({});
        await ate(() => vis('#dialogo'), 'ser visto', 20000); await sala('subsolo');
        exige(e().flags.pego1 && e().passo === 'c3_heitor', 'a primeira vez devia ser só um susto');
        // no armário, respirando do lado dele: é achado
        await entra({ pego1: true, pego1_dito: true });
        await age('armario_e3'); exige(cena().escondido, 'não entrou no armário');
        await ate(() => perto() < 96, 'ele passar perto', 20000);
        await ate(() => vis('#dialogo'), 'ser ouvido', 3000);
        exige(await segue() === 'jogo', 'na segunda vez devia haver briga');
        return 'visto na porta, ouvido no armário, e a briga';
      }

      // do armário de baixo ao fundo: prende o ar enquanto ele passa, e só então vai até a mesa
      await entra({});
      await anda('w', () => py() <= 302); await anda('d', () => px() >= 318, 'chegar ao armário de baixo');
      await anda('s', () => cena().alvo()?.id === 'armario_e3', 'olhar para o armário'); tecla('e');
      exige(cena().escondido, 'não entrou no armário');
      let preso = false, passou = false, menorAr = 100;
      for (const t = Date.now(); !passou; await espera(15)) {
        exige(Date.now() - t < 25000, 'ele nunca passou pelo armário');
        exige(cena().escondido && cena().vigia, 'foi achado mesmo prendendo o ar');
        const p = perto() < 100;
        if (p !== preso) { tecla('Shift', !p); preso = p; passou = !p; }
        menorAr = Math.min(menorAr, cena().ar);
      }
      exige(menorAr > 8, `o ar não dá para uma passada (${menorAr.toFixed(0)})`);
      await ate(() => cena().vigia.x - cena().ox < 150, 'ele chegar à porta', 15000);
      tecla('e'); exige(!cena().escondido, 'não saiu do armário');
      await anda('w', () => py() <= 300); await anda('d', () => px() >= 530, 'ir para o fundo'); await anda('w', () => py() <= 205, 'subir até a mesa');
      await anda('d', () => px() >= 560); await anda('w', () => cena().alvo()?.id === 'mesa_heitor', 'olhar para a mesa');
      exige(!e().flags.pego1, 'foi visto no caminho limpo'); tecla('e');
      exige(await segue() === 'jogo' && !e().flags.pego1, 'devia chegar à mesa sem ser pego');
      return `andando, sem ser visto (sobrou ${menorAr.toFixed(0)}% de ar no armário)`;
    }, { base, qual });
  },
}));

/** A mesma partida do começo ao fim, sem pular capítulo. É demorado: só roda quando pedido (npm test inteiro). */
const inteiro = Object.keys(CAP3).map((nome, i) => ({
  nome: `inteiro ${nome}`, sobPedido: true,
  async faz(pag, u) {
    const r = [];
    for (const cap of [cap1, cap2, cap3]) r.push(await cap[i].faz(pag, { ...u, continua: r.length > 0 }));
    return r.join(' → ');
  },
}));

// ---------------------------------------------------- alcance e textos

/** Anda por inundação a partir da entrada: todo objeto interativo precisa ser alcançável a pé. */
const F = (...f) => ({ flags: Object.fromEntries(f.map((k) => [k, true])) });
const base = { passo: 'procurar', quem: 'andrew', fome: 50, sanidade: 80, confianca: 50, itens: [], flags: {}, escolhas: {}, rota: { enterro: 0, apodrecer: 0, caos: 0 }, lembrancas: [], volta: null, segundos: 0 };
/** sala, onde começa, e o estado em que tudo aparece */
const LUGARES = [
  ['quarto', 192, 260], ['sala', 320, 330], ['cozinha', 176, 260], ['banheiro', 128, 230], ['pais', 192, 260], ['corredor', 538, 118],
  ['porao', 320, 250, { passo: 'sonho', quem: 'ashley', ...F('sonhou') }],
  ['cozinha99', 176, 262, { volta: { sala: 'cozinha', x: 100, y: 200 }, quem: 'andy', ...F('viu99') }],
  ['corredor', 538, 118, { passo: 'c2_corredor', ...F('c2', 'chegou_corredor') }],
  ['ap303', 160, 268, { passo: 'c2_corredor', ...F('c2', 'chegou_ap303') }],
  ['escada', 48, 118, { passo: 'c2_voltar', ...F('c2', 'chegou_escada', 'escada_livre') }],
  ['andar2', 48, 214, { passo: 'c2_voltar', ...F('c2', 'chegou_andar2', 'luz2') }],
  ['ap204', 176, 268, { passo: 'c2_irene', ...F('c2', 'chegou_ap204', 'luz2') }],
  ['terreo', 48, 226, { passo: 'c2_voltar', ...F('c2', 'chegou_terreo'), escolhas: { corpo: 'usar' } }],
  ['ap302', 176, 268, { passo: 'c2_voltar', ...F('c2') }], ['ap304', 192, 268, { passo: 'c2_voltar', ...F('c2', 'chegou_ap304') }],
  ...['deixar', 'rasgar', 'guardar'].map((pagina) => ['sala', 320, 330, { passo: 'c2_revela', ...F('c2', 'revela'), escolhas: { pagina } }]),
  ['quarto', 192, 260, { passo: 'c2_ashley', quem: 'ashley', ...F('c2', 'ley_acordou', 'ele_dorme') }],
  ['corredor_sonho', 320, 214, { passo: 'c2_sonho', ...F('c2', 'sonhou2') }],
  ['quarto', 192, 260, { passo: 'c3_mala', ...F('c2', 'fuga', 'fazer_mala', 'c3_comecou') }],
  ['corredor', 538, 118, { passo: 'c3_descer', ...F('c2', 'fuga') }],
  ['terreo', 48, 226, { passo: 'c3_descer', ...F('c2', 'fuga', 'c3_terreo') }],
  ['subsolo', 584, 176, { passo: 'c3_porao', ...F('c2', 'c3_subsolo') }],
  ['subsolo', 60, 118, { passo: 'c3_esgoto', ...F('c2', 'c3_subsolo', 'registro_posto', 'drenado', 'velas_acesas') }],
  ['esconderijo', 80, 326, { passo: 'c3_valvulas', ...F('c2', 'c3_esconderijo', 'peguei_registro'), escolhas: { heitor: 'desculpa' } }],
  ['esgoto', 46, 132, { passo: 'c3_esgoto', ...F('c2', 'c3_esgoto', 'travou_alavanca_a', 'travou_alavanca_b') }],
  ['saida', 224, 262, { passo: 'c3_saida', ...F('c2', 'c3_saida') }],
  ['sala', 320, 290, { passo: 'c3_pregar', ...F('c2', 'c3_pregar', 'pregar') }],
];

const alcance = {
  nome: 'alcance',
  async faz(pag) {
    const ruins = await pag.evaluate(async ({ LUGARES, base }) => {
      const { espera, cena, ate, $ } = window.robo;
      const ruins = [];
      for (const i of window.__imagens) await i.decode().catch(() => ruins.push('imagem ' + i.src));
      localStorage.clear();
      $('[data-r="novo"]').click();
      await ate(() => cena().scene.isActive(), 'jogo');
      for (const [sala, x, y, est] of LUGARES) {
        const c = cena();
        window.__carrega({ ...structuredClone(base), ...est, sala, x, y });
        c.scene.restart();
        await espera(120);
        await ate(() => c.scene.isActive() && c.sala === window.__salas[sala] && c.jogador?.active, sala);
        await espera(40);
        const corpos = [...c.physics.world.staticBodies].filter((b) => b.enable);
        const livre = (px, py) => !corpos.some((b) => px + 10 > b.x && px - 10 < b.right && py + 1 > b.y && py - 9 < b.bottom);
        const ini = [Math.round((c.ox + x) / 4), Math.round((c.oy + y) / 4)];
        const visto = new Set([ini.join()]);
        const fila = [ini];
        const achou = new Set();
        while (fila.length) {
          const [i, j] = fila.pop();
          c.jogador.x = i * 4; c.jogador.y = j * 4;
          for (const d of ['cima', 'baixo', 'esq', 'dir']) { c.jogador.direcao = d; const a = c.alvo(); if (a) achou.add(a.id); }
          for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = [i + di, j + dj];
            if (!visto.has(n.join()) && livre(n[0] * 4, n[1] * 4) && n[0] > 0 && n[0] < 160 && n[1] > 0 && n[1] < 96) { visto.add(n.join()); fila.push(n); }
          }
        }
        for (const a of c.alvos) if (!achou.has(a.id)) ruins.push(`${sala}/${a.id}${est?.passo ? ` (${est.passo})` : ''}`);
      }
      return [...new Set(ruins)];
    }, { LUGARES, base });
    if (ruins.length) throw new Error(ruins.join(', '));
    return `${LUGARES.length} salas, todos os objetos alcançáveis a pé`;
  },
};

// ---------------------------------------------------------------- celular

const celular = {
  nome: 'celular', celular: 'iPhone 13',
  async faz(pag, { foto }) {
    const visivel = (s) => pag.locator(s).isVisible();
    const cdp = await pag.context().newCDPSession(pag);
    const dedo = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
    const pos = () => pag.evaluate(() => { const j = window.robo.cena().jogador; return { x: j.x, y: j.y }; });
    const ruins = [];
    await foto('20-celular-titulo');
    await pag.tap('[data-r="novo"]');
    await pag.waitForSelector('#dialogo:not([hidden])', { timeout: 15000 });
    if (await visivel('#toque .agir')) ruins.push('controles por cima da conversa');
    const { width: W, height: H } = pag.viewportSize();
    // qualquer toque na tela passa a fala
    for (let i = 0; i < 300 && !(await visivel('#toque .agir')); i++) { await pag.touchscreen.tap(W / 2, H * 0.3); await pag.waitForTimeout(20); }
    await foto('21-celular');
    const t = await pag.locator('#tela').boundingBox();
    if (t.width < W - 1 || t.height < H - 1) ruins.push(`jogo não ocupa a tela (${t.width}x${t.height})`);
    // direcional: nasce onde o dedo encosta, anda, e para ao soltar
    const [x, y] = [W * 0.3, H * 0.7];
    const a = await pos();
    await dedo('touchStart', [x, y]); await dedo('touchMove', [x + 40, y + 4]); await pag.waitForTimeout(500);
    await foto('22-celular-andando');
    const b = await pos();
    // correr com o outro dedo ao mesmo tempo
    const c = await pag.locator('#toque .correr').boundingBox();
    await dedo('touchStart', [x + 40, y + 4], [c.x + 20, c.y + 20, 1]); await pag.waitForTimeout(150);
    if (!(await pag.evaluate(() => window.robo.cena().jogador.correndo))) ruins.push('não corre com dois dedos');
    await dedo('touchEnd'); await pag.waitForTimeout(80);
    const d = await pos(); await pag.waitForTimeout(250); const e = await pos();
    if (b.x < a.x + 10) ruins.push(`não andou (${a.x} → ${b.x})`);
    if (Math.hypot(e.x - d.x, e.y - d.y) > 1) ruins.push('continuou andando depois de soltar');
    // diário e itens cabem na tela
    await pag.tap('#bt-diario'); await pag.waitForSelector('#painel[data-tipo="diario"]'); await foto('23-celular-diario');
    const p = await pag.locator('#painel').boundingBox();
    if (p.x < -1 || p.x + p.width > W + 1 || p.y < -1 || p.y + p.height > H + 1) ruins.push('diário passa da tela');
    await pag.tap('#painel [data-fecha]');
    if (ruins.length) throw new Error(ruins.join('; '));
    return 'direcional flutuante anda, corre e para; toque passa a fala; diário cabe';
  },
};

export const PARTES = [...inteiro, ...cap1, ...cap2, ...cap3, ...ronda, alcance, celular];
