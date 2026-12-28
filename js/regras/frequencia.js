/* Regras de presença dos alunos. */
(function (R) {
  const F = R.formatos, Q = {};
  Q.LIMITE_SUMIDO = 10;

  Q.ultima = (a) => a.presencas[a.presencas.length - 1] || null;
  Q.diasSemVir = (a) => { const u = Q.ultima(a); return F.diferencaDias(F.hoje(), u || a.desde); };
  Q.sumido = (a) => a.ativo && Q.diasSemVir(a) >= Q.LIMITE_SUMIDO;
  Q.semanaAtual = (a) => {
    const ini = F.inicioSemana(F.hoje());
    return Array.from({ length: 7 }, (_, i) => { const d = F.somarDias(ini, i); return { data: d, foi: a.presencas.includes(d), hoje: d === F.hoje() }; });
  };
  Q.porSemana = (a, n) => {
    const ini = F.inicioSemana(F.hoje());
    return Array.from({ length: n }, (_, i) => {
      const de = F.somarDias(ini, (i - n + 1) * 7), ate = F.somarDias(de, 6);
      return { inicio: de, fim: ate, total: a.presencas.filter((p) => p >= de && p <= ate).length };
    });
  };
  /** Semanas seguidas cumprindo a meta. A semana atual só soma, nunca quebra a sequência. */
  Q.sequencia = (a) => {
    const s = Q.porSemana(a, 12).reverse();
    let n = s[0].total >= a.meta ? 1 : 0;
    for (let i = 1; i < s.length && s[i].total >= a.meta; i++) n++;
    return n;
  };
  Q.academiaPorDia = (e, n) => {
    const cont = {};
    e.alunos.forEach((a) => a.presencas.forEach((p) => { cont[p] = (cont[p] || 0) + 1; }));
    return Array.from({ length: n }, (_, i) => { const d = F.somarDias(F.hoje(), i - n + 1); return { data: d, total: cont[d] || 0 }; });
  };
  R.frequencia = Q;
})(window.App.regras);
