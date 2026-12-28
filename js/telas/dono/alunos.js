(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, D = A.dados, { formatos: F, mensalidades: M, treinos: T, frequencia: Q, mensagens: W } = A.regras;
  const est = () => D.repositorio.estado();
  const FILTROS = [['', 'Ativos'], ['hoje', 'Vieram hoje'], ['atraso', 'Em atraso'], ['sumidos', `Sem vir há ${Q.LIMITE_SUMIDO}+ dias`], ['sem-treino', 'Sem treino'], ['inativos', 'Inativos']];
  A.ui.busca = ''; A.ui.limite = 20;

  const filtrar = (e, f) => {
    const dev = M.idsDevendo(e), tem = new Set(e.treinos.map((t) => t.alunoId)), b = F.normalizar(A.ui.busca), dig = b.replace(/\D/g, '');
    return e.alunos.filter((a) => (f === 'inativos' ? !a.ativo : f === 'hoje' || a.ativo)
      && (f !== 'hoje' || a.presencas.includes(F.hoje()))
      && (f !== 'atraso' || dev.has(a.id)) && (f !== 'sumidos' || Q.sumido(a)) && (f !== 'sem-treino' || !tem.has(a.id))
      && (!b || F.normalizar(a.nome).includes(b) || (dig.length > 2 && a.telefone.replace(/\D/g, '').includes(dig))));
  };
  const lista = (e, f) => {
    const l = filtrar(e, f);
    if (!l.length) return U.vazio('Ninguém por aqui', A.ui.busca ? 'Confira o nome digitado ou limpe a busca.' : 'Nenhum aluno neste filtro.');
    return `<p class="contagem">${F.plural(l.length, 'aluno', 'alunos')}</p><ul class="lista lista-links">${l.slice(0, A.ui.limite).map((a) => {
      const c = M.atual(e, a.id), s = c && M.situacao(c), u = Q.ultima(a);
      return `<li><a href="#/dono/aluno/${a.id}">${U.avatar(a.nome)}<span class="li-txt"><b>${U.esc(a.nome)}</b><small>${U.esc(S.plano(a.planoId).nome)}, ${u ? `veio ${F.relativa(u)}` : 'ainda não veio'}</small>${s && s.chave === 'atrasada' && M.devida(a, c) ? U.selo(s) : ''}</span>${U.icone('seta')}</a></li>`;
    }).join('')}</ul>${l.length > A.ui.limite ? '<button class="botao secundario largo" data-acao="mais-alunos">Mostrar mais</button>' : ''}`;
  };

  A.tela('dono/alunos', {
    titulo: 'Alunos',
    html: (e, r) => `<div class="titulo-acao"><h1>Alunos</h1><button class="botao" data-acao="novo-aluno">${U.icone('mais')}Novo aluno</button></div>
      <div class="busca">${U.icone('busca')}<input type="search" placeholder="Buscar por nome ou telefone" aria-label="Buscar aluno" value="${U.esc(A.ui.busca)}" data-entrada="busca-aluno" enterkeyhint="search"></div>
      <div class="chips">${FILTROS.map(([k, n]) => `<a class="chip" href="#/dono/alunos${k ? '/' + k : ''}"${k === (r.arg || '') ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</div>
      <section class="cartao" id="lista-alunos">${lista(e, r.arg || '')}</section>`,
  });
  const refazer = () => { document.getElementById('lista-alunos').innerHTML = lista(est(), A.rota().arg || ''); };
  A.acoes['entrada:busca-aluno'] = (el) => { A.ui.busca = el.value; A.ui.limite = 20; refazer(); };
  A.acoes['mais-alunos'] = () => { A.ui.limite += 30; refazer(); };

  A.tela('dono/aluno', {
    titulo: 'Aluno', menu: 'dono/alunos',
    html: (e, r) => {
      const a = S.aluno(r.arg);
      if (!a) return `<div class="cartao">${U.vazio('Aluno não encontrado', 'Ele pode ter sido removido ao restaurar a demonstração.', '<a class="botao" href="#/dono/alunos">Ver alunos</a>')}</div>`;
      const p = S.plano(a.planoId), c = M.atual(e, a.id), s = c && M.situacao(c), ts = T.doAluno(e, a.id), ac = S.academia(), sem = Q.porSemana(a, 8), ids = Object.keys(a.cargas), u = Q.ultima(a);
      return `<a class="link" href="#/dono/alunos">${U.icone('voltar')}Alunos</a>
        <header class="ficha-topo">${U.avatar(a.nome)}<div><h1>${U.esc(a.nome)}</h1><p>${U.esc(a.objetivo)}. Aluno desde ${F.completa(a.desde)}${a.ativo ? '' : '. <b>Inativo</b>'}</p></div></header>
        <div class="acoes-linha">
          <button class="botao" data-acao="ver-como" data-id="${a.id}"${a.ativo ? '' : ' disabled'}>${U.icone('celular')}Ver tela do aluno</button>
          ${!a.ativo ? '' : u !== F.hoje() ? `<button class="botao secundario" data-acao="presenca" data-id="${a.id}">${U.icone('certo')}Marcar presença</button>` : S.concluiuHoje(a.id) ? '' : `<button class="botao secundario" data-acao="presenca-desfazer" data-id="${a.id}">${U.icone('girar')}Desfazer presença</button>`}
          <button class="botao secundario" data-acao="editar-aluno" data-id="${a.id}">${U.icone('editar')}Editar</button>
          <button class="botao secundario" data-acao="alternar-aluno" data-id="${a.id}">${a.ativo ? 'Inativar' : 'Reativar'}</button>
        </div>
        <div class="grade-2">
          <section class="cartao"><h2>Mensalidade</h2><p>${U.esc(p.nome)}, ${F.dinheiro(p.preco)} por mês. Vence todo dia ${a.diaVencimento}.</p>
            ${c && (c.pagoEm || M.devida(a, c)) ? `<div class="linha-valor"><b class="valor">${F.dinheiro(c.valor)}</b>${U.selo(s)}</div>${!c.pagoEm ? A.botoesCobranca(a, c) : ''}` : ''}</section>
          <section class="cartao"><h2>Treinos</h2>${ts.length ? `<ul class="lista lista-links">${ts.map((t) => `<li><a href="#/dono/treinos/${a.id}/${t.id}"><span class="letra">${t.letra}</span><span class="li-txt"><b>${U.esc(t.nome)}</b><small>Enviado ${F.relativa(t.enviadoEm)}, vence ${F.curta(t.validade)}</small></span>${U.icone('seta')}</a></li>`).join('')}</ul>` : '<p>Este aluno ainda não tem treino.</p>'}
            <a class="botao secundario largo" href="#/dono/treinos/${a.id}/novo">${U.icone('mais')}Montar treino</a></section>
          <section class="cartao"><h2>Frequência</h2><p>${u ? `Última visita ${F.relativa(u)}. Meta de ${a.meta} por semana.` : 'Ainda não veio.'}</p>
            ${A.telas.graficos.html({ tipo: 'colunas', titulo: 'Visitas por semana', coluna: 'Visitas', meta: a.meta, altura: 180, formato: (v) => F.numero(v), pontos: sem.map((x) => ({ rotulo: F.curta(x.inicio), dica: `${F.curta(x.inicio)} a ${F.curta(x.fim)}`, valor: x.total })) })}
            ${Q.sumido(a) ? `<a class="botao zap largo" target="_blank" rel="noopener" href="${U.esc(W.link(ac.whatsappTeste, W.saudade(ac.nome, a)))}">${U.icone('zap')}Chamar de volta no WhatsApp</a>` : ''}</section>
          <section class="cartao"><h2>Evolução de carga</h2>${ids.length ? `<p>${U.esc(D.exercicio(ids[0]).nome)}</p>${A.graficoCarga(a, ids[0])}` : U.vazio('Sem cargas ainda', 'Aparece depois do primeiro treino concluído.')}</section>
        </div>`;
    },
  });

  const form = (a) => {
    const ps = est().planos.filter((p) => p.ativo || (a && p.id === a.planoId));
    return `<form data-form="aluno" data-id="${a ? a.id : ''}">
      ${U.campo('Nome completo', `<input name="nome" required maxlength="60" autocomplete="off" value="${U.esc(a ? a.nome : '')}">`)}
      ${U.campo('WhatsApp', `<input name="telefone" type="tel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="(00) 00000-0000" value="${U.esc(a ? a.telefone : '')}">`, 'Na demonstração, as mensagens vão só para o seu número de teste.')}
      ${U.campo('Plano', `<select name="planoId">${U.opcoes(ps.map((p) => [p.id, `${p.nome}, ${F.dinheiro(p.preco)}`]), a && a.planoId)}</select>`)}
      <div class="dois">${U.campo('Objetivo', `<select name="objetivo">${U.opcoes(D.objetivos.map((o) => [o, o]), a && a.objetivo)}</select>`)}
      ${U.campo('Dia de vencimento', `<select name="dia">${U.opcoes(Array.from({ length: 28 }, (_, i) => [String(i + 1), String(i + 1)]), String(a ? a.diaVencimento : 10))}</select>`)}</div>
      <div class="acoes"><button class="botao grande">${a ? 'Salvar alterações' : 'Cadastrar aluno'}</button></div></form>`;
  };
  A.acoes['novo-aluno'] = () => U.janela('Novo aluno', form());
  A.acoes['editar-aluno'] = (el) => { const a = S.aluno(el.dataset.id); U.janela('Editar aluno', form(a)); };
  A.acoes['form:aluno'] = (f) => {
    const d = { nome: f.nome.value.trim().replace(/\s+/g, ' '), telefone: f.telefone.value.trim(), planoId: f.planoId.value, objetivo: f.objetivo.value, diaVencimento: Number(f.dia.value) };
    if (d.nome.length < 3) return U.erro(f, 'Digite o nome completo do aluno.');
    const id = f.dataset.id;
    U.fechar();
    if (id) { S.editarAluno(id, d); U.toast('Alterações salvas'); } else { const n = S.criarAluno(d); U.toast('Aluno cadastrado'); A.ir('dono/aluno/' + n); }
  };
  A.acoes['alternar-aluno'] = (el) => {
    const a = S.aluno(el.dataset.id), deve = M.soma(M.atrasadas(est()).filter((x) => x.aluno.id === a.id));
    if (!a.ativo || !deve) return A.acoes['alternar-aluno-ok'](el);
    U.confirmar('Inativar quem está devendo?', `${U.esc(a.nome)} deve ${F.dinheiro(deve)}. A dívida continua em Cobranças até ser paga.`, 'Inativar', 'alternar-aluno-ok', `data-id="${U.esc(a.id)}"`);
  };
  A.acoes['alternar-aluno-ok'] = (el) => { U.fechar(); S.alternarAluno(el.dataset.id); U.toast(S.aluno(el.dataset.id).ativo ? 'Aluno reativado' : 'Aluno inativado. O histórico foi mantido.'); };
  A.acoes.presenca = (el) => { S.marcarPresenca(el.dataset.id); U.toast('Presença marcada'); };
  A.acoes['presenca-desfazer'] = (el) => { S.desfazerPresenca(el.dataset.id); U.toast('Presença desfeita', 'girar'); };
  A.acoes['ver-como'] = (el) => {
    A.ui.itemAberto = null; S.entrarComo(el.dataset.id);
    if (A.ladoAtivo()) U.toast(`O celular agora mostra ${F.primeiroNome(S.aluno(el.dataset.id).nome)}`, 'celular'); else A.ir('aluno/inicio');
  };
})(window.App);
