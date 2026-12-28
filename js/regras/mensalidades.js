/* Regras de cobrança: situação, inadimplência e receita. */
(function (R) {
  const F = R.formatos, M = {};

  M.situacao = (c, hoje = F.hoje()) => {
    if (c.pagoEm) return { chave: 'paga', rotulo: 'Paga', dias: 0 };
    const d = F.diferencaDias(c.vencimento, hoje);
    if (d < 0) return { chave: 'atrasada', rotulo: `Atrasada há ${F.plural(-d, 'dia', 'dias')}`, dias: -d };
    if (d === 0) return { chave: 'vence', rotulo: 'Vence hoje', dias: 0 };
    return { chave: d <= 5 ? 'vence' : 'aberta', rotulo: `Vence ${F.relativa(c.vencimento, hoje)}`, dias: -d };
  };
  M.doAluno = (e, id) => e.cobrancas.filter((c) => c.alunoId === id).sort((a, b) => (a.vencimento < b.vencimento ? 1 : -1));
  /** Cobrança que importa agora: a mais antiga em aberto ou, se não houver, a última paga. */
  M.atual = (e, id) => { const l = M.doAluno(e, id); const ab = l.filter((c) => !c.pagoEm); return ab[ab.length - 1] || l[0] || null; };

  /** Quem saiu continua devendo só o que venceu antes da saída. */
  M.devida = (a, c) => a.ativo || (!!a.inativoEm && c.vencimento < a.inativoEm);
  /** Cobranças em aberto que ainda valem, já com o aluno junto. */
  M.emAberto = (e) => {
    const m = new Map(e.alunos.map((a) => [a.id, a]));
    return e.cobrancas.filter((c) => !c.pagoEm && m.has(c.alunoId) && M.devida(m.get(c.alunoId), c))
      .map((c) => ({ cobranca: c, aluno: m.get(c.alunoId), situacao: M.situacao(c) }))
      .sort((a, b) => (a.cobranca.vencimento < b.cobranca.vencimento ? -1 : 1));
  };
  M.atrasadas = (e) => M.emAberto(e).filter((x) => x.situacao.chave === 'atrasada');
  M.idsDevendo = (e) => new Set(M.atrasadas(e).map((x) => x.aluno.id));
  M.soma = (l) => l.reduce((t, x) => t + (x.cobranca || x).valor, 0);

  M.pagasNoMes = (e, mes) => e.cobrancas.filter((c) => c.pagoEm && F.mes(c.pagoEm) === mes);
  M.receita = (e, mes) => M.soma(M.pagasNoMes(e, mes));
  M.previsto = (e, mes) => M.receita(e, mes) + M.soma(M.emAberto(e).filter((x) => F.mes(x.cobranca.vencimento) === mes));
  M.ultimosMeses = (e, n) => Array.from({ length: n }, (_, i) => {
    const mes = F.mes(F.somarMeses(F.mes(F.hoje()) + '-01', i - n + 1));
    return { mes, valor: M.receita(e, mes) };
  });

  R.mensalidades = M;
})(window.App.regras);
