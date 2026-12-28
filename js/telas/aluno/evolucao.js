(function (A) {
  const U = A.telas.ui, G = A.telas.graficos, S = A.dados.servicos, D = A.dados, { formatos: F, treinos: T, frequencia: Q } = A.regras;
  const delta = (l, un) => { if (l.length < 2) return ''; const d = Math.round((l[l.length - 1][1] - l[0][1]) * 10) / 10; return `${d > 0 ? '+' : ''}${F.numero(d)} ${un} desde ${F.curta(l[0][0])}`; };
  const linha = (l, titulo) => G.html({ tipo: 'linha', titulo, coluna: 'Peso', altura: 200, formato: (v) => `${F.numero(v)} kg`, eixo: (v) => F.numero(v), pontos: l.map(([d, v]) => ({ rotulo: F.curta(d), dica: F.completa(d), valor: v })) });
  A.graficoCarga = (a, exId) => linha(a.cargas[exId], `Carga de ${D.exercicio(exId).nome}`);

  A.tela('aluno/evolucao', {
    titulo: 'Evolução',
    html: (e) => {
      const a = S.alunoLogado(), sem = Q.porSemana(a, 8), ids = Object.keys(a.cargas), ex = ids.includes(A.ui.exGrafico) ? A.ui.exGrafico : ids[0];
      const series = T.seriesPorGrupo(a), g = A.ui.musculo || Object.keys(series).sort((x, y) => series[y] - series[x])[0] || 'peito';
      const doGrupo = [...new Set(T.doAluno(e, a.id).flatMap((t) => t.itens.map((i) => i.exercicioId)))].filter((i) => D.exercicio(i).grupo === g).map((i) => D.exercicio(i).nome);
      const total = sem.reduce((t, s) => t + s.total, 0);
      return `<h1>Evolução</h1><div class="grade-2">
        <section class="cartao">
          <div class="cartao-topo"><h2>Frequência</h2><span class="destaque-num">${total}<small> treinos em 8 semanas</small></span></div>
          ${G.html({ tipo: 'colunas', titulo: 'Treinos por semana', coluna: 'Treinos', meta: a.meta, altura: 190, formato: (v) => F.numero(v), pontos: sem.map((s) => ({ rotulo: F.curta(s.inicio), dica: `${F.curta(s.inicio)} a ${F.curta(s.fim)}`, valor: s.total })) })}
        </section>
        <section class="cartao">
          <div class="cartao-topo"><h2>Cargas</h2>${ex ? `<span class="delta">${delta(a.cargas[ex], 'kg')}</span>` : ''}</div>
          ${ex ? `<select aria-label="Exercício" data-mudar="ex-grafico">${U.opcoes(ids.map((i) => [i, D.exercicio(i).nome]), ex)}</select>${A.graficoCarga(a, ex)}` : U.vazio('Sem cargas registradas', 'Conclua um treino e a evolução começa a aparecer aqui.')}
        </section>
        <section class="cartao">
          <div class="cartao-topo"><h2>Músculos nos últimos 7 dias</h2></div>
          ${A.telas.corpo(series, g)}
          <div class="legenda-corpo"><span><i class="n0"></i>Descansado</span><span><i class="n1"></i>Até 5 séries</span><span><i class="n2"></i>6 a 9</span><span><i class="n3"></i>10 ou mais</span></div>
          <div class="musculo-info" aria-live="polite"><h3>${T.GRUPOS[g]}</h3><p><b>${F.plural(series[g] || 0, 'série', 'séries')}</b> em 7 dias. ${doGrupo.length ? `No seu treino: ${U.esc(doGrupo.join(', '))}.` : 'Não há exercício direto para ele no seu treino.'}</p></div>
          <select aria-label="Escolher músculo" data-mudar="musculo">${U.opcoes(Object.entries(T.GRUPOS), g)}</select>
        </section>
        <section class="cartao">
          <div class="cartao-topo"><h2>Peso corporal</h2><span class="delta">${delta(a.pesos, 'kg')}</span></div>
          ${a.pesos.length ? linha(a.pesos, 'Peso corporal') : U.vazio('Nenhum peso registrado', 'Registre hoje para acompanhar a mudança.')}
          <button class="botao secundario largo" data-acao="peso">${U.icone('mais')}Registrar peso de hoje</button>
        </section></div>`;
    },
  });
  A.acoes['mudar:ex-grafico'] = (el) => { A.ui.exGrafico = el.value; A.desenhar(); };
  A.acoes['mudar:musculo'] = (el) => { A.ui.musculo = el.value; A.desenhar(); };
  A.acoes.musculo = (el) => { A.ui.musculo = el.dataset.grupo; A.desenhar(); };
  A.acoes.peso = () => {
    const p = S.alunoLogado().pesos, u = p.length ? p[p.length - 1][1] : '';
    U.janela('Peso de hoje', `<form data-form="peso">${U.campo('Peso em kg', `<input name="kg" inputmode="decimal" required value="${u ? String(u).replace('.', ',') : ''}">`)}<div class="acoes"><button class="botao grande">Salvar peso</button></div></form>`);
  };
  A.acoes['form:peso'] = (f) => {
    const kg = parseFloat(f.kg.value.replace(',', '.'));
    if (!(kg >= 25 && kg <= 300)) return U.erro(f, 'Digite um peso entre 25 e 300 kg.');
    S.registrarPeso(S.alunoLogado().id, Math.round(kg * 10) / 10); U.fechar(); U.toast('Peso registrado');
  };
})(window.App);
