(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, D = A.dados, { formatos: F, treinos: T } = A.regras;
  const est = () => D.repositorio.estado();
  const kgTxt = (kg) => (kg > 0 ? `${F.numero(kg)} kg` : 'Peso do corpo');

  /* Todos os treinos do aluno, só para consulta */
  const meusTreinos = (lista, hojeId) => `<section class="cartao" style="margin-top:28px"><h2>Meus treinos</h2><ul class="lista lista-links">${lista.map((x) => `<li><a href="#/aluno/ver-treino/${encodeURIComponent(x.id)}"><span class="letra">${x.letra}</span><span class="li-txt"><b>${U.esc(x.nome)}</b><small>${F.plural(x.itens.length, 'exercício', 'exercícios')}</small></span>${x.id === hojeId ? '<span class="novo">Hoje</span>' : ''}${U.icone('seta')}</a></li>`).join('')}</ul></section>`;

  A.tela('aluno/treino', {
    titulo: 'Treino',
    html: (e) => {
      const a = S.alunoLogado(), lista = T.doAluno(e, a.id), t = T.doDia(e, a);
      if (!t) return `<h1>Treino</h1><div class="cartao">${U.vazio('Você ainda não tem treino', 'O professor está montando o seu. Ele aparece aqui assim que for enviado.')}</div>`;
      const ss = T.sessaoHoje(e, a.id), s = ss && ss.treinoId === t.id ? ss : null, p = T.progresso(t, s), fim = s && s.concluidaEm;
      const falta = t.itens.find((i) => !T.feitasDoItem(s, i).every(Boolean));
      const valido = A.ui.itemAberto && t.itens.some((i) => i.id === A.ui.itemAberto);
      const aberto = valido ? A.ui.itemAberto : A.ui.itemAberto === '' ? '' : (falta || t.itens[0]).id;
      const vence = T.diasParaVencer(t);

      const itens = t.itens.map((it) => {
        const ex = D.exercicio(it.exercicioId), f = T.feitasDoItem(s, it), n = f.filter(Boolean).length, ok = n === f.length, kg = T.carga(s, it), ult = T.ultimaCarga(a, it.exercicioId), ab = it.id === aberto;
        return `<li class="exercicio${ok ? ' ok' : ''}${ab ? ' aberto' : ''}">
          <button class="ex-topo" data-acao="abrir-item" data-item="${it.id}" aria-expanded="${ab}">
            <span class="ex-marca">${ok ? U.icone('certo') : `${n}/${f.length}`}</span>
            <span class="ex-nome"><b>${U.esc(ex.nome)}</b><small>${it.series} x ${U.esc(it.reps)}, ${kgTxt(kg)}</small></span>${U.icone(ab ? 'cima' : 'baixo')}
          </button>
          ${ab ? `<div class="ex-corpo">
            <div class="series">${f.map((ft, i) => `<button class="serie${ft ? ' feita' : ''}" data-acao="serie" data-item="${it.id}" data-n="${i}" aria-pressed="${ft}" aria-label="Série ${i + 1}, ${U.esc(it.reps)} repetições"${fim ? ' disabled' : ''}><small>Série ${i + 1}</small><b>${ft ? U.icone('certo') : U.esc(it.reps)}</b></button>`).join('')}</div>
            <div class="ex-ajuste">
              ${ex.carga ? `<div class="carga"><button class="redondo" data-acao="carga" data-item="${it.id}" data-d="-2" aria-label="Diminuir 2 kg"${fim ? ' disabled' : ''}>${U.icone('menos')}</button><output><b>${F.numero(kg)}</b> kg</output><button class="redondo" data-acao="carga" data-item="${it.id}" data-d="2" aria-label="Aumentar 2 kg"${fim ? ' disabled' : ''}>${U.icone('mais')}</button></div>` : ''}
              <p>${ult ? `Última vez: <b>${F.numero(ult.kg)} kg</b>, ${F.relativa(ult.data)}` : ex.carga ? 'Primeira vez com este exercício' : 'Sem carga externa'}<br>Descanso: ${it.descanso} s</p>
            </div>
            <p class="dica-ex">${U.esc(ex.dica)}</p>
          </div>` : ''}</li>`;
      }).join('');

      return `
        <header class="treino-capa"><img src="${A.fotoTreino(t.letra)}" alt=""><div>
          <h1><span class="letra">${t.letra}</span>${U.esc(t.nome)}</h1>
          <p>${fim ? `Concluído às ${s.concluidaEm}` : `${p.feitas} de ${p.total} séries`}</p>${A.telas.barra(t, s, A.ui.ultimoItem)}</div></header>
        ${lista.length > 1 && !fim ? `<div class="chips" role="group" aria-label="Escolher treino">${lista.map((x) => `<button class="chip" data-acao="trocar-treino" data-id="${x.id}" aria-pressed="${x.id === t.id}">${x.letra}: ${U.esc(x.nome)}</button>`).join('')}</div>` : ''}
        ${vence <= 10 ? `<p class="faixa-aviso">${vence < 0 ? 'Este treino venceu. Peça uma atualização ao professor.' : `Este treino vence ${F.relativa(t.validade)}. O professor já pode preparar o próximo.`}</p>` : ''}
        <ol class="exercicios">${itens}</ol>
        ${fim ? '<a class="botao grande secundario" href="#/aluno/evolucao">Ver minha evolução</a>' : `<button class="botao grande${p.completo ? '' : ' secundario'}" data-acao="concluir"${p.feitas ? '' : ' disabled'}>${p.completo ? 'Concluir treino' : 'Encerrar treino agora'}</button>`}
        ${meusTreinos(lista, t.id)}`;
    },
    montar: () => {
      A.ui.ultimoItem = null;
      const a = S.alunoLogado();
      if (T.doAluno(est(), a.id).some((t) => !t.visto)) { const h = setTimeout(() => S.verTreinos(a.id), 2500); A.limpezas.push(() => clearTimeout(h)); }
    },
  });

  A.tela('aluno/ver-treino', {
    titulo: 'Meus treinos',
    menu: 'aluno/treino',
    html: (e, r) => {
      const a = S.alunoLogado(), t = T.doAluno(e, a.id).find((x) => x.id === r.arg), hoje = T.doDia(e, a);
      const voltar = `<a class="link" style="justify-self:start;color:var(--texto)" href="#/aluno/treino">${U.icone('voltar')}Voltar</a>`;
      if (!t) return `${voltar}<div class="cartao">${U.vazio('Treino não encontrado', 'Ele pode ter sido removido pelo professor.')}</div>`;
      return `
        <header class="treino-capa"><img src="${A.fotoTreino(t.letra)}" alt=""><div>
          ${voltar}
          <h1><span class="letra">${t.letra}</span>${U.esc(t.nome)}</h1>
          <p>${t.id === hoje.id ? '<span class="novo">Hoje</span> ' : ''}${F.plural(t.itens.length, 'exercício', 'exercícios')}, cerca de ${T.minutos(t)} min</p></div></header>
        <section class="cartao">
          <div class="cartao-topo"><h2>Exercícios</h2><small>Séries x repetições</small></div>
          <ol class="lista">${t.itens.map((it) => `<li><span class="li-txt"><b>${U.esc(D.exercicio(it.exercicioId).nome)}</b></span><b class="num">${it.series} x ${U.esc(it.reps)}</b></li>`).join('')}</ol>
        </section>`;
    },
  });

  const atual = () => { const a = S.alunoLogado(); return { a, t: T.doDia(est(), a) }; };
  A.acoes['abrir-item'] = (el) => { A.ui.itemAberto = el.getAttribute('aria-expanded') === 'true' ? '' : el.dataset.item; A.desenhar(); };
  A.acoes['trocar-treino'] = (el) => {
    const { a, t } = atual(), s = T.sessaoHoje(est(), a.id);
    if (el.dataset.id === t.id) return;
    if (s && T.progresso(t, s).feitas) { U.confirmar('Trocar de treino?', 'As séries que você já marcou hoje serão apagadas.', 'Trocar', 'trocar-treino-ok', `data-id="${U.esc(el.dataset.id)}"`); return; }
    A.acoes['trocar-treino-ok'](el);
  };
  A.acoes['trocar-treino-ok'] = (el) => { U.fechar(); A.ui.itemAberto = null; A.descanso.parar(); S.escolherTreino(S.alunoLogado().id, el.dataset.id); };
  A.acoes.carga = (el) => { const { a, t } = atual(); S.ajustarCarga(a.id, t.id, el.dataset.item, Number(el.dataset.d)); };
  A.acoes.serie = (el) => {
    const { a, t } = atual(), it = t.itens.find((i) => i.id === el.dataset.item);
    A.ui.ultimoItem = it.id; A.ui.itemAberto = it.id;
    const antes = T.sessaoHoje(est(), a.id), ligando = !T.feitasDoItem(antes && antes.treinoId === t.id ? antes : null, it)[Number(el.dataset.n)];
    // Terminou o exercício: já abre o próximo
    const s0 = antes && antes.treinoId === t.id ? antes : null;
    if (ligando && T.feitasDoItem(s0, it).filter(Boolean).length === it.series - 1) A.ui.itemAberto = null;
    S.marcarSerie(a.id, t.id, it.id, Number(el.dataset.n));
    const p = T.progresso(t, T.sessaoHoje(est(), a.id));
    if (!ligando) return A.descanso.parar();
    if (p.completo) { A.descanso.parar(); return perguntar(); }
    if (it.descanso) A.descanso.iniciar(it.descanso);
  };

  const perguntar = () => U.janela('Concluir treino?', '<p>Você fez todas as séries. Depois de concluir, não dá mais para alterar.</p><div class="acoes"><button class="botao secundario" data-acao="fechar-janela">Ainda não</button><button class="botao" data-acao="concluir-ok">Concluir</button></div>');
  const concluir = () => {
    const { a, t } = atual(), p = T.progresso(t, T.sessaoHoje(est(), a.id));
    A.descanso.parar();
    S.concluirTreino(a.id, t.id);
    const s = T.sessaoHoje(est(), a.id);
    const volume = t.itens.reduce((v, i) => v + T.feitasDoItem(s, i).filter(Boolean).length * (parseInt(i.reps, 10) || 0) * (D.exercicio(i.exercicioId).carga ? T.carga(s, i) : 0), 0);
    const recordes = t.itens.filter((i) => { const h = (a.cargas[i.exercicioId] || []).filter((x) => x[0] < F.hoje()); return h.length && T.feitasDoItem(s, i).some(Boolean) && T.carga(s, i) > Math.max(...h.map((x) => x[1])); }).length;
    const seq = A.regras.frequencia.sequencia(a);
    U.janela(p.completo ? 'Barra cheia!' : 'Treino registrado', `
      <div class="festa">${A.telas.barra(t, s, null)}</div>
      <p>${p.completo ? `Você completou o treino ${t.letra}. Todas as séries feitas.` : `Você fez ${p.feitas} de ${p.total} séries. Sua presença está marcada.`}</p>
      <dl class="resumo"><div><dt>Séries</dt><dd>${p.feitas}</dd></div><div><dt>Peso levantado</dt><dd>${F.numero(volume)} kg</dd></div><div><dt>Recordes de carga</dt><dd>${recordes}</dd></div></dl>
      ${seq ? `<p class="linha-icone">${U.icone('chama')}${F.plural(seq, 'semana seguida', 'semanas seguidas')} batendo a meta</p>` : ''}
      <div class="acoes"><button class="botao grande" data-acao="ver-evolucao">Ver minha evolução</button></div>`, 'janela-festa');
    if (navigator.vibrate) navigator.vibrate([60, 60, 120]);
  };
  A.acoes.concluir = () => {
    const { a, t } = atual(), p = T.progresso(t, T.sessaoHoje(est(), a.id));
    if (p.completo) return concluir();
    U.confirmar('Encerrar agora?', `Faltam ${p.total - p.feitas} séries. O que você já fez fica registrado.`, 'Encerrar treino', 'concluir-ok');
  };
  A.acoes['concluir-ok'] = () => concluir();
  A.acoes['ver-evolucao'] = () => { U.fechar(); A.ir('aluno/evolucao'); };

  /* Cronômetro de descanso: usa o horário final, então continua certo com a tela apagada */
  let fimEm = 0, total = 0, relogio = null, som = null;
  const caixa = () => document.getElementById('descanso');
  const texto = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const bip = () => { try { [0, 0.22, 0.44].forEach((d) => { const o = som.createOscillator(), g = som.createGain(); o.frequency.value = d > 0.4 ? 990 : 740; g.gain.setValueAtTime(0.16, som.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, som.currentTime + d + 0.18); o.connect(g).connect(som.destination); o.start(som.currentTime + d); o.stop(som.currentTime + d + 0.2); }); } catch (_) { /* sem som */ } };
  const passo = () => {
    const r = Math.max(0, Math.ceil((fimEm - Date.now()) / 1000)), c = caixa();
    c.querySelector('b').textContent = texto(r);
    c.querySelector('.fio').style.transform = `scaleX(${Math.min(1, r / total)})`;
    if (r <= 0) { const atrasado = Date.now() - fimEm > 3000; A.descanso.parar(); if (!atrasado) bip(); if (navigator.vibrate) navigator.vibrate([120, 80, 120]); U.toast('Descanso terminado. Próxima série!', 'haltere'); }
  };
  A.descanso = {
    iniciar: (seg) => {
      try { som = som || new (window.AudioContext || window.webkitAudioContext)(); som.resume(); } catch (_) { som = null; }
      total = seg; fimEm = Date.now() + seg * 1000; clearInterval(relogio);
      const c = caixa();
      c.innerHTML = `<div class="fio"></div><div class="desc-txt"><span>Descanso</span><b role="timer"></b></div><button class="botao secundario" data-acao="descanso" data-d="-15" aria-label="Tirar 15 segundos">-15</button><button class="botao secundario" data-acao="descanso" data-d="15" aria-label="Somar 15 segundos">+15</button><button class="botao" data-acao="descanso-pular">Pular</button>`;
      c.hidden = false; document.body.classList.add('descansando'); passo(); relogio = setInterval(passo, 250);
    },
    parar: () => { clearInterval(relogio); caixa().hidden = true; document.body.classList.remove('descansando'); },
  };
  A.acoes.descanso = (el) => { const d = Number(el.dataset.d); fimEm += d * 1000; if (d > 0) total += d; passo(); };
  A.acoes['descanso-pular'] = () => A.descanso.parar();
})(window.App);
