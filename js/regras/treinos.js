/* Regras de treino: qual é o do dia, progresso, cargas e músculos. */
(function (R) {
  const F = R.formatos, T = {};
  T.GRUPOS = { peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraço', trapezio: 'Trapézio', abdomen: 'Abdômen', lombar: 'Lombar', gluteos: 'Glúteos', quadriceps: 'Quadríceps', posterior: 'Posterior de coxa', panturrilha: 'Panturrilha' };

  T.doAluno = (e, id) => e.treinos.filter((t) => t.alunoId === id).sort((a, b) => a.letra.localeCompare(b.letra));
  T.proximaLetra = (lista) => 'ABCDEFGH'.split('').find((l) => !lista.some((t) => t.letra === l)) || null;

  T.sessaoHoje = (e, id) => { const s = e.sessoes[id]; return s && s.data === F.hoje() ? s : null; };
  /** O treino do dia segue a ordem A, B, C... a partir do último concluído. */
  T.doDia = (e, aluno) => {
    const lista = T.doAluno(e, aluno.id);
    if (!lista.length) return null;
    const s = T.sessaoHoje(e, aluno.id);
    const daSessao = s && lista.find((t) => t.id === s.treinoId);
    if (daSessao) return daSessao;
    const i = lista.findIndex((t) => t.letra === aluno.ultimaLetra);
    return lista[(i + 1) % lista.length];
  };
  T.feitasDoItem = (s, item) => {
    const f = (s && s.feitas[item.id]) || [];
    return Array.from({ length: item.series }, (_, i) => !!f[i]);
  };
  T.progresso = (treino, s) => {
    let feitas = 0, total = 0;
    treino.itens.forEach((it) => { total += it.series; feitas += T.feitasDoItem(s, it).filter(Boolean).length; });
    return { feitas, total, fracao: total ? feitas / total : 0, completo: total > 0 && feitas === total };
  };
  T.carga = (s, item) => (s && s.cargas[item.id] != null ? s.cargas[item.id] : item.carga);
  /** Última carga registrada antes de hoje. */
  T.ultimaCarga = (aluno, exercicioId) => {
    const h = (aluno.cargas[exercicioId] || []).filter((p) => p[0] < F.hoje());
    return h.length ? { data: h[h.length - 1][0], kg: h[h.length - 1][1] } : null;
  };
  T.minutos = (treino) => Math.max(5, Math.round(treino.itens.reduce((t, i) => t + i.series * (40 + i.descanso), 0) / 60 / 5) * 5);
  T.diasParaVencer = (treino) => F.diferencaDias(treino.validade, F.hoje());

  T.seriesPorGrupo = (aluno, dias = 7) => {
    const limite = F.somarDias(F.hoje(), -(dias - 1)), r = {};
    aluno.historico.filter((h) => h.data >= limite).forEach((h) => {
      Object.entries(h.series).forEach(([g, n]) => { r[g] = (r[g] || 0) + n; });
    });
    return r;
  };
  T.validar = (r) => {
    if (!r.nome.trim()) return 'Dê um nome ao treino.';
    if (!r.itens.length) return 'Adicione pelo menos um exercício.';
    for (const i of r.itens) {
      if (!(i.series >= 1 && i.series <= 10)) return 'As séries precisam ficar entre 1 e 10.';
      if (!String(i.reps).trim()) return 'Preencha as repetições de todos os exercícios.';
      if (!(i.carga >= 0 && i.carga <= 500)) return 'A carga precisa ficar entre 0 e 500 kg.';
      if (!(i.descanso >= 0 && i.descanso <= 600)) return 'O descanso precisa ficar entre 0 e 600 segundos.';
    }
    return null;
  };
  R.treinos = T;
})(window.App.regras);
