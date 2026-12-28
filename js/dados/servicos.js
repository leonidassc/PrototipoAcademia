/* Tudo o que o sistema sabe fazer. Cada função equivale a um futuro endpoint
   do Spring Boot (indicado no comentário). As telas só alteram dados por aqui. */
(function (D, R) {
  const F = R.formatos, M = R.mensalidades, T = R.treinos;
  const repo = D.repositorio, S = {};
  const id = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const achar = (l, i) => l.find((x) => x.id === i);
  const atividade = (e, tipo, texto) => { e.atividades.unshift({ tipo, texto, data: F.hoje(), hora: new Date().toTimeString().slice(0, 5) }); e.atividades.length = Math.min(e.atividades.length, 12); };
  S.novoId = id;

  // GET /alunos/{id}, GET /planos/{id}
  S.aluno = (i) => achar(repo.estado().alunos, i);
  S.plano = (i) => achar(repo.estado().planos, i);
  S.alunoLogado = () => S.aluno(repo.estado().alunoLogadoId) || repo.estado().alunos[0];
  S.entrarComo = (i) => repo.alterar((e) => { e.alunoLogadoId = i; });

  // POST /alunos
  S.criarAluno = (d) => repo.alterar((e) => {
    const hoje = F.hoje();
    const a = { id: id('a'), nome: d.nome, telefone: d.telefone, planoId: d.planoId, objetivo: d.objetivo, desde: hoje, ativo: true, meta: 3, diaVencimento: d.diaVencimento, presencas: [], cargas: {}, pesos: [], historico: [], ultimaLetra: null };
    let venc = F.somarMeses(hoje, 0, d.diaVencimento);
    if (venc < hoje) venc = F.somarMeses(hoje, 1, d.diaVencimento);
    e.alunos.unshift(a);
    e.cobrancas.push({ id: id('c'), alunoId: a.id, valor: achar(e.planos, d.planoId).preco, vencimento: venc, pagoEm: null, forma: null, contatoEm: null });
    atividade(e, 'aluno', `${a.nome} entrou para a academia`);
    return a.id;
  });
  // PUT /alunos/{id}
  S.editarAluno = (i, d) => repo.alterar((e) => {
    const a = achar(e.alunos, i), mudouPlano = a.planoId !== d.planoId, mudouDia = a.diaVencimento !== d.diaVencimento;
    Object.assign(a, d);
    e.cobrancas.filter((c) => c.alunoId === i && !c.pagoEm && c.vencimento >= F.hoje()).forEach((c) => {
      if (mudouPlano) c.valor = achar(e.planos, d.planoId).preco;
      if (mudouDia) { let v = F.somarMeses(c.vencimento, 0, d.diaVencimento); if (v < F.hoje()) v = F.somarMeses(v, 1, d.diaVencimento); c.vencimento = v; }
    });
  });
  // PATCH /alunos/{id}/situacao
  S.alternarAluno = (i) => repo.alterar((e) => {
    const a = achar(e.alunos, i), hoje = F.hoje();
    a.ativo = !a.ativo;
    if (!a.ativo) { a.inativoEm = hoje; return; }
    // Voltou: nada vence no período em que esteve fora
    const saiu = a.inativoEm || hoje, abertas = e.cobrancas.filter((c) => c.alunoId === i && !c.pagoEm);
    delete a.inativoEm;
    let v = F.somarMeses(hoje, 0, a.diaVencimento);
    if (v < hoje) v = F.somarMeses(hoje, 1, a.diaVencimento);
    abertas.filter((c) => c.vencimento >= saiu && c.vencimento < hoje).forEach((c) => { c.vencimento = v; });
    if (!abertas.length || (saiu < hoje && !abertas.some((c) => c.vencimento >= hoje))) {
      const u = ultimoVencimento(e, a);
      novaCobranca(e, a, v > u ? v : F.somarMeses(u, 1, a.diaVencimento));
    }
  });

  // POST /alunos/{id}/treinos  e  PUT /treinos/{id}
  S.enviarTreino = (r) => repo.alterar((e) => {
    const hoje = F.hoje(), atual = r.treinoId && achar(e.treinos, r.treinoId);
    const itens = r.itens.map((i) => ({ ...i }));
    const dados = { nome: r.nome.trim(), itens, enviadoEm: hoje, validade: F.somarDias(hoje, 60), visto: false, rev: id('r') };
    if (atual) { e.treinos[e.treinos.indexOf(atual)] = { ...atual, ...dados }; return atual.id; }
    const novo = { id: id('t'), alunoId: r.alunoId, letra: r.letra, ...dados };
    e.treinos.push(novo);
    return novo.id;
  });
  // DELETE /treinos/{id}
  S.excluirTreino = (i) => repo.alterar((e) => { e.treinos = e.treinos.filter((t) => t.id !== i); });
  S.verTreinos = (alunoId) => repo.alterar((e) => { e.treinos.forEach((t) => { if (t.alunoId === alunoId) t.visto = true; }); });

  // Sessão de treino do dia: /alunos/{id}/sessoes
  const sessao = (e, alunoId, treinoId) => {
    let s = T.sessaoHoje(e, alunoId);
    if (!s || s.treinoId !== treinoId) { s = { data: F.hoje(), treinoId, feitas: {}, cargas: {}, concluidaEm: null }; e.sessoes[alunoId] = s; }
    return s;
  };
  S.escolherTreino = (alunoId, treinoId) => repo.alterar((e) => { sessao(e, alunoId, treinoId); });
  S.marcarSerie = (alunoId, treinoId, itemId, n) => repo.alterar((e) => {
    const s = sessao(e, alunoId, treinoId), f = s.feitas[itemId] || (s.feitas[itemId] = []);
    f[n] = !f[n];
    return f[n];
  });
  S.ajustarCarga = (alunoId, treinoId, itemId, delta) => repo.alterar((e) => {
    const s = sessao(e, alunoId, treinoId), it = achar(achar(e.treinos, treinoId).itens, itemId);
    s.cargas[itemId] = Math.min(500, Math.max(0, T.carga(s, it) + delta));
  });
  S.concluirTreino = (alunoId, treinoId) => repo.alterar((e) => {
    const s = sessao(e, alunoId, treinoId), a = achar(e.alunos, alunoId), t = achar(e.treinos, treinoId), hoje = F.hoje();
    if (s.concluidaEm) return;
    s.concluidaEm = new Date().toTimeString().slice(0, 5);
    const series = {};
    t.itens.forEach((it) => {
      const n = T.feitasDoItem(s, it).filter(Boolean).length, kg = T.carga(s, it), g = D.exercicio(it.exercicioId).grupo;
      if (!n) return;
      series[g] = (series[g] || 0) + n;
      it.carga = kg;
      if (kg > 0) { const h = (a.cargas[it.exercicioId] || (a.cargas[it.exercicioId] = [])).filter((p) => p[0] !== hoje); h.push([hoje, kg]); a.cargas[it.exercicioId] = h; }
    });
    a.historico.push({ data: hoje, nome: t.nome, series });
    a.ultimaLetra = t.letra;
    if (!a.presencas.includes(hoje)) a.presencas.push(hoje);
    atividade(e, 'treino', `${a.nome} concluiu o treino ${t.letra}`);
  });
  // POST e DELETE /alunos/{id}/presencas/hoje
  S.marcarPresenca = (alunoId) => repo.alterar((e) => { const a = achar(e.alunos, alunoId); if (a.ativo && !a.presencas.includes(F.hoje())) a.presencas.push(F.hoje()); });
  S.concluiuHoje = (alunoId) => { const s = T.sessaoHoje(repo.estado(), alunoId); return !!(s && s.concluidaEm); };
  S.desfazerPresenca = (alunoId) => { if (!S.concluiuHoje(alunoId)) repo.alterar((e) => { const a = achar(e.alunos, alunoId); a.presencas = a.presencas.filter((d) => d !== F.hoje()); }); };
  // POST /alunos/{id}/pesos
  S.registrarPeso = (alunoId, kg) => repo.alterar((e) => { const a = achar(e.alunos, alunoId); a.pesos = a.pesos.filter((p) => p[0] !== F.hoje()); a.pesos.push([F.hoje(), kg]); });

  const ultimoVencimento = (e, a) => e.cobrancas.filter((x) => x.alunoId === a.id).map((x) => x.vencimento).sort().pop() || F.hoje();
  const novaCobranca = (e, a, vencimento) => {
    const n = { id: id('c'), alunoId: a.id, valor: achar(e.planos, a.planoId).preco, vencimento, pagoEm: null, forma: null, contatoEm: null };
    e.cobrancas.push(n);
    return n.id;
  };
  // POST /cobrancas/{id}/pagamento  (no sistema real, confirmado pelo banco)
  S.pagar = (cobrancaId, forma, manual) => repo.alterar((e) => {
    const c = achar(e.cobrancas, cobrancaId);
    if (!c || c.pagoEm) return;
    c.pagoEm = F.hoje(); c.forma = forma; c.manual = !!manual;
    const a = achar(e.alunos, c.alunoId);
    if (a.ativo && !e.cobrancas.some((x) => x.alunoId === a.id && !x.pagoEm)) {
      // Conta do vencimento mais recente: pagar fora de ordem não repete mês
      c.gerou = novaCobranca(e, a, F.somarMeses(ultimoVencimento(e, a), 1, a.diaVencimento));
    }
    atividade(e, 'pagamento', forma === 'Pix' ? `${a.nome} pagou a mensalidade por Pix` : `Mensalidade de ${a.nome} recebida (${forma})`);
  });
  // DELETE /cobrancas/{id}/pagamento  (só o que a academia registrou à mão)
  S.desfazerPagamento = (cobrancaId) => repo.alterar((e) => {
    const c = achar(e.cobrancas, cobrancaId);
    if (!c || !c.pagoEm || !c.manual) return;
    e.cobrancas = e.cobrancas.filter((x) => x.id !== c.gerou || x.pagoEm);
    c.pagoEm = null; c.forma = null; delete c.manual; delete c.gerou;
    atividade(e, 'pagamento', `Pagamento de ${achar(e.alunos, c.alunoId).nome} foi desfeito`);
  });
  S.registrarContato = (cobrancaId) => repo.alterar((e) => { achar(e.cobrancas, cobrancaId).contatoEm = F.hoje(); });

  // POST e PUT /planos
  S.salvarPlano = (d) => repo.alterar((e) => {
    if (!d.id) { e.planos.push({ ...d, id: id('p'), ativo: true }); return; }
    const p = achar(e.planos, d.id); Object.assign(p, d);
    // Preço novo vale para o que ainda não venceu
    const ids = new Set(e.alunos.filter((a) => a.planoId === p.id).map((a) => a.id));
    e.cobrancas.forEach((c) => { if (ids.has(c.alunoId) && !c.pagoEm && c.vencimento >= F.hoje()) c.valor = p.preco; });
  });
  S.alternarPlano = (i) => repo.alterar((e) => { const p = achar(e.planos, i); p.ativo = !p.ativo; });

  // POST, PUT e DELETE /avisos
  S.salvarAviso = (d) => repo.alterar((e) => {
    if (d.id) Object.assign(achar(e.avisos, d.id), d);
    else e.avisos.unshift({ ...d, id: id('v'), data: F.hoje(), lidoPor: [] });
  });
  S.excluirAviso = (i) => repo.alterar((e) => { e.avisos = e.avisos.filter((a) => a.id !== i); });
  S.lerAvisos = (alunoId) => repo.alterar((e) => { e.avisos.forEach((a) => { if (!a.lidoPor.includes(alunoId)) a.lidoPor.push(alunoId); }); });
  S.avisosOrdenados = () => repo.estado().avisos.slice().sort((a, b) => (b.fixado - a.fixado) || (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));

  // PUT /academia
  S.academia = () => { const c = window.CONFIG || {}, p = repo.estado().personalizacao; return { nome: p.nome || c.nome || 'Minha academia', cor: R.cores.valida(p.cor) ? p.cor : R.cores.valida(c.cor) ? c.cor : '#C8F31D', logo: c.logo || '', whatsappTeste: p.whatsappTeste || c.whatsappTeste || '' }; };
  S.personalizar = (d) => repo.alterar((e) => { Object.assign(e.personalizacao, d); });

  D.servicos = S;
})(window.App.dados, window.App.regras);
