(function (A) {
  const U = A.telas.ui, G = A.telas.graficos, S = A.dados.servicos, { formatos: F, mensalidades: M, treinos: T, frequencia: Q } = A.regras;
  A.tela('dono/inicio', {
    titulo: 'Visão geral',
    html: (e) => {
      const hoje = F.hoje(), mes = F.mes(hoje), ativos = e.alunos.filter((a) => a.ativo), novos = ativos.filter((a) => F.mes(a.desde) === mes).length;
      const rec = M.receita(e, mes), prev = M.previsto(e, mes), atr = M.atrasadas(e), devendo = M.idsDevendo(e).size;
      const dias = Q.academiaPorDia(e, 14), semana = dias.slice(-8, -1), media = Math.round(semana.reduce((t, d) => t + d.total, 0) / 7);
      const sumidos = ativos.filter(Q.sumido), comTreino = new Set(e.treinos.map((t) => t.alunoId)), sem = ativos.filter((a) => !comTreino.has(a.id));
      const vence = [...new Set(e.treinos.filter((t) => T.diasParaVencer(t) <= 0).map((t) => t.alunoId))].length;
      const item = (cond, href, ic, titulo, texto) => (cond ? `<li><a href="${href}">${U.icone(ic)}<span class="li-txt"><b>${titulo}</b><small>${texto}</small></span>${U.icone('seta')}</a></li>` : '');
      const atencao = item(devendo, '#/dono/cobrancas', 'alerta', `${F.plural(devendo, 'aluno', 'alunos')} com mensalidade em atraso`, `${F.dinheiro(M.soma(atr))} para receber`)
        + item(sumidos.length, '#/dono/alunos/sumidos', 'relogio', `${F.plural(sumidos.length, 'aluno não vem', 'alunos não vêm')} há ${Q.LIMITE_SUMIDO} dias ou mais`, 'Uma mensagem agora pode evitar o cancelamento')
        + item(sem.length, '#/dono/alunos/sem-treino', 'haltere', `${F.plural(sem.length, 'aluno', 'alunos')} sem treino`, 'Monte e envie em poucos toques')
        + item(vence, '#/dono/treinos', 'girar', `${F.plural(vence, 'aluno', 'alunos')} com treino vencido`, 'Hora de atualizar a ficha');
      return `<h1>Visão geral</h1>
        <div class="kpis">
          <a class="kpi" href="#/dono/alunos"><span>Alunos ativos</span><b>${ativos.length}</b><small>${novos ? `${F.plural(novos, 'novo', 'novos')} neste mês` : 'Nenhuma entrada neste mês'}</small></a>
          <a class="kpi" href="#/dono/cobrancas/pagas"><span>Receita de ${F.nomeMes(mes)}</span><b>${F.dinheiroCurto(rec)}</b><small>de ${F.dinheiroCurto(prev)} previstos</small></a>
          <a class="kpi" href="#/dono/cobrancas"><span>Em atraso</span><b>${F.dinheiroCurto(M.soma(atr))}</b><small>${F.plural(devendo, 'aluno', 'alunos')}</small></a>
          <a class="kpi" href="#/dono/alunos/hoje"><span>Vieram hoje</span><b>${dias[13].total}</b><small>média de ${media} por dia na semana</small></a>
        </div>
        <div class="grade-painel">
          <section class="cartao"><h2>Precisa da sua atenção</h2>${atencao ? `<ul class="lista lista-links">${atencao}</ul>` : U.vazio('Tudo em ordem', 'Nenhuma pendência agora.')}</section>
          <section class="cartao"><h2>Receita nos últimos 6 meses</h2>${G.html({ tipo: 'colunas', titulo: 'Receita por mês', coluna: 'Receita', altura: 210, formato: F.dinheiroCurto, eixo: (v) => (v >= 1e6 ? `${F.numero(v / 1e5)} mil` : F.dinheiroCurto(v)), pontos: M.ultimosMeses(e, 6).map((m) => ({ rotulo: F.nomeMes(m.mes, 'short'), dica: `${F.nomeMes(m.mes)} de ${m.mes.slice(0, 4)}`, valor: m.valor })) })}</section>
          <section class="cartao"><h2>Frequência nos últimos 14 dias</h2>${G.html({ tipo: 'colunas', titulo: 'Alunos por dia', coluna: 'Alunos', altura: 210, formato: (v) => F.numero(v), pontos: dias.map((d) => ({ rotulo: F.curta(d.data), dica: F.longa(d.data), valor: d.total })) })}</section>
          <section class="cartao"><h2>Últimos acontecimentos</h2><ul class="lista feed">${e.atividades.slice(0, 6).map((x) => `<li>${U.icone({ pagamento: 'carteira', treino: 'haltere', aluno: 'pessoas' }[x.tipo])}<span class="li-txt"><b>${U.esc(x.texto)}</b><small>${F.relativa(x.data)}${x.hora ? ` às ${x.hora}` : ''}</small></span></li>`).join('')}</ul></section>
        </div>`;
    },
  });
})(window.App);
