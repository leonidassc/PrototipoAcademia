/* Liga tudo: rotas, menu, eventos e modo lado a lado. */
(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, repo = A.dados.repositorio, { formatos: F, cores: C, mensalidades: M } = A.regras;
  const $ = (i) => document.getElementById(i);
  const NO_CELULAR = new URLSearchParams(location.search).has('celular'); // estamos dentro da moldura
  A.limpezas = [];
  const MENU = {
    aluno: [['aluno/inicio', 'Início', 'inicio'], ['aluno/treino', 'Treino', 'haltere'], ['aluno/evolucao', 'Evolução', 'grafico'], ['aluno/mensalidade', 'Mensalidade', 'carteira'], ['aluno/avisos', 'Avisos', 'sino']],
    dono: [['dono/inicio', 'Visão geral', 'grafico'], ['dono/alunos', 'Alunos', 'pessoas'], ['dono/treinos', 'Treinos', 'haltere'], ['dono/cobrancas', 'Cobranças', 'carteira'], ['dono/planos', 'Planos e avisos', 'plano'], ['dono/personalizar', 'Personalizar', 'pincel']],
  };

  A.rota = () => { const [p, t, arg, arg2] = location.hash.replace(/^#\/?/, '').split('/').map((x) => { try { return decodeURIComponent(x); } catch (_) { return ''; } }); const nome = `${p}/${t}`; return A.registro[nome] ? { nome, perfil: p, arg, arg2 } : { nome: 'abertura', perfil: null }; };
  A.ir = (r) => { const h = '#/' + r; if (location.hash === h) desenhar(true); else location.hash = h; };

  const aplicarMarca = () => {
    const ac = S.academia(), r = document.documentElement.style;
    r.setProperty('--marca', ac.cor); r.setProperty('--sobre-marca', C.sobre(ac.cor)); r.setProperty('--marca-texto', C.legivel(ac.cor, '#22262A'));
    return ac;
  };
  const contagem = (rota) => {
    const e = repo.estado();
    if (rota === 'aluno/avisos') { const id = S.alunoLogado().id; return e.avisos.filter((v) => !v.lidoPor.includes(id)).length; }
    if (rota === 'aluno/treino') { const id = S.alunoLogado().id; return e.treinos.filter((t) => t.alunoId === id && !t.visto).length; }
    if (rota === 'dono/cobrancas') return M.idsDevendo(e).size;
    return 0;
  };
  const moldura = (r, ac) => {
    document.body.dataset.perfil = r.perfil || ''; document.body.classList.toggle('no-celular', NO_CELULAR);
    const troca = NO_CELULAR || !r.perfil ? '' : `<div class="troca" role="group" aria-label="Trocar painel"><a href="#/aluno/inicio"${r.perfil === 'aluno' ? ' aria-current="true"' : ''}>Aluno</a><a href="#/dono/inicio"${r.perfil === 'dono' ? ' aria-current="true"' : ''}>Dono</a></div><button class="botao secundario botao-lado" data-acao="lado" aria-pressed="${A.ladoAtivo()}">${U.icone('lado')}Lado a lado</button>`;
    $('topo').innerHTML = r.perfil ? `<a class="marca" href="#/">${U.marca(ac)}<span>${U.esc(ac.nome)}</span></a>${troca}` : '';
    const atual = (A.registro[r.nome].menu) || r.nome;
    const itens = (MENU[r.perfil] || []).map(([h, n, ic], i) => { const q = contagem(h); return `<a href="#/${h}" class="${r.perfil === 'dono' && i > 3 ? 'so-largo' : ''}"${h === atual ? ' aria-current="page"' : ''}>${U.icone(ic)}<span>${n}</span>${q ? `<em aria-label="${q} pendentes">${q}</em>` : ''}</a>`; }).join('');
    $('menu').innerHTML = itens + (r.perfil === 'dono' ? `<button class="so-estreito" data-acao="menu-mais"${['dono/planos', 'dono/personalizar'].includes(atual) ? ' aria-current="page"' : ''}>${U.icone('menu')}<span>Mais</span></button>` : '');
  };

  let pendente = false;
  const chaveFoco = (el) => (el && el.dataset && el.dataset.acao ? JSON.stringify(el.dataset) : null);
  function desenhar(navegou) {
    const r = A.rota(), tela = A.registro[r.nome], ac = aplicarMarca(), main = $('tela'), foco = main.contains(document.activeElement) ? chaveFoco(document.activeElement) : null;
    const y = window.scrollY;
    A.limpezas.splice(0).forEach((f) => f()); pendente = false;
    moldura(r, ac);
    main.innerHTML = tela.html(repo.estado(), r);
    document.title = `${tela.titulo} | ${ac.nome}`;
    A.telas.graficos.montar(main);
    if (tela.montar) tela.montar(main);
    main.classList.toggle('entrou', !!navegou);
    if (navegou) { window.scrollTo(0, 0); main.querySelectorAll('.chips [aria-current], .chips [aria-pressed=true]').forEach((c) => { const p = c.parentElement; p.scrollLeft = c.offsetLeft - p.offsetLeft - 16; }); } else {
      window.scrollTo(0, y);
      if (foco) { const n = [...main.querySelectorAll('[data-acao]')].find((x) => chaveFoco(x) === foco); if (n) n.focus({ preventScroll: true }); }
    }
  }
  A.desenhar = () => desenhar(false);

  /* Modo lado a lado */
  const largo = matchMedia('(min-width: 1100px)');
  A.ladoAtivo = () => !NO_CELULAR && A.ui.lado && largo.matches;
  const montarLado = () => {
    const on = A.ladoAtivo(), f = $('fone');
    document.body.classList.toggle('lado', on);
    if (on && !f.firstChild) f.innerHTML = '<p>Tela do aluno</p><div class="aparelho"><iframe src="index.html?celular=1#/aluno/inicio" title="Painel do aluno no celular"></iframe></div>';
    if (!on) f.textContent = '';
  };
  A.acoes.lado = () => {
    A.ui.lado = !A.ladoAtivo();
    if (A.ui.lado) A.descanso.parar();
    montarLado();
    if (A.ladoAtivo() && A.rota().perfil === 'aluno') A.ir('dono/inicio'); else desenhar(false);
  };
  largo.addEventListener('change', () => { montarLado(); if (A.ui.lado) desenhar(false); });
  const janelaPar = () => { if (NO_CELULAR) return window.parent !== window ? window.parent : null; const i = document.querySelector('#fone iframe'); return i && i.contentWindow; };

  A.acoes['fechar-janela'] = () => U.fechar();
  A.acoes['menu-mais'] = () => U.janela('Mais', `<ul class="lista lista-links">${MENU.dono.slice(4).map(([h, n, ic]) => `<li><a href="#/${h}" data-acao="fechar-janela">${U.icone(ic)}<span class="li-txt"><b>${n}</b></span>${U.icone('seta')}</a></li>`).join('')}</ul>`);

  /* Eventos: um só lugar para cliques, campos e formulários */
  document.addEventListener('click', (ev) => {
    if (ev.target === $('janela')) return U.fechar();
    const el = ev.target.closest('[data-acao]');
    if (el && !el.disabled && A.acoes[el.dataset.acao]) A.acoes[el.dataset.acao](el, ev);
  });
  document.addEventListener('input', (ev) => { const n = ev.target.dataset.entrada; if (n) A.acoes['entrada:' + n](ev.target); });
  document.addEventListener('change', (ev) => { const n = ev.target.dataset.mudar; if (n) A.acoes['mudar:' + n](ev.target); });
  document.addEventListener('submit', (ev) => { ev.preventDefault(); const n = ev.target.dataset.form; if (n) A.acoes['form:' + n](ev.target); });
  document.addEventListener('focusout', () => setTimeout(() => { if (pendente && !digitando()) desenhar(false); }, 0));
  const digitando = () => { const a = document.activeElement; return a && $('tela').contains(a) && a.matches('input:not([type=color]):not([type=checkbox]), textarea'); };

  /* Avisa o aluno quando o dono muda algo */
  const novidades = (novo, antes) => {
    const id = novo.alunoLogadoId, ids = new Set(antes.avisos.map((v) => v.id)), revs = new Set(antes.treinos.map((t) => t.id + (t.rev || '')));
    if (novo.treinos.some((t) => t.alunoId === id && !t.visto && !revs.has(t.id + (t.rev || '')))) return U.toast('Você recebeu um novo treino', 'haltere');
    if (novo.avisos.some((v) => !ids.has(v.id) && !v.lidoPor.includes(id))) return U.toast('Novo aviso da academia', 'sino');
    const pagos = new Map(antes.cobrancas.map((c) => [c.id, c.pagoEm]));
    if (novo.cobrancas.some((c) => c.alunoId === id && c.pagoEm && pagos.get(c.id) === null)) U.toast('Pagamento confirmado pela academia', 'certo');
  };
  repo.ouvir((novo, antes, externo) => {
    if (externo && antes.alunoLogadoId && antes.alunoLogadoId !== novo.alunoLogadoId) { A.ui.itemAberto = null; A.ui.exGrafico = null; A.descanso.parar(); if (A.rota().perfil === 'aluno') return A.ir('aluno/inicio'); }
    if (externo && digitando()) { pendente = true; return; }
    desenhar(false);
    if (externo && A.rota().perfil === 'aluno') novidades(novo, antes);
  });

  window.addEventListener('hashchange', () => { U.fechar(); if (A.rota().perfil !== 'aluno') A.descanso.parar(); desenhar(true); });
  repo.iniciar();
  repo.conectar(janelaPar, NO_CELULAR);
  desenhar(true);
  const idade = F.diferencaDias(F.hoje(), repo.estado().criadoEm);
  if (idade > 0 && !NO_CELULAR) setTimeout(() => U.toast(`Dados de ${F.plural(idade, 'dia', 'dias')} atrás. Restaure em Personalizar.`, 'girar'), 900);
})(window.App);
