(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, { formatos: F, treinos: T, mensalidades: M, frequencia: Q } = A.regras;
  A.fotoTreino = (letra) => `assets/fotos/treino-${{ A: 'a', B: 'b', C: 'c' }[letra] || 'abc'['DEFGH'.indexOf(letra) % 3]}.webp`;

  A.tela('aluno/inicio', {
    titulo: 'Início',
    html: (e) => {
      const a = S.alunoLogado(), t = T.doDia(e, a), s = T.sessaoHoje(e, a.id), c = M.atual(e, a.id);
      const semana = Q.semanaAtual(a), vezes = semana.filter((d) => d.foi).length, seq = Q.sequencia(a);
      const aviso = S.avisosOrdenados()[0], p = t && T.progresso(t, s && s.treinoId === t.id ? s : null);
      const feito = s && s.concluidaEm;
      const treino = t ? `
        <a class="cartao-treino" href="#/aluno/treino">
          <img src="${A.fotoTreino(t.letra)}" alt="">
          <div class="ct-corpo">
            <p>${feito ? 'Treino de hoje concluído' : p.feitas ? 'Continue de onde parou' : 'Seu treino de hoje'}${!t.visto ? ' <span class="novo">Novo</span>' : ''}</p>
            <h2><span class="letra">${t.letra}</span>${U.esc(t.nome)}</h2>
            ${A.telas.barra(t, s)}
            <div class="ct-pe"><span>${F.plural(t.itens.length, 'exercício', 'exercícios')}, cerca de ${T.minutos(t)} min</span><span class="botao">${feito ? 'Ver treino' : p.feitas ? 'Continuar' : 'Começar treino'}</span></div>
          </div>
        </a>` : `<div class="cartao">${U.vazio('Seu treino está a caminho', 'Assim que o professor enviar, ele aparece aqui.')}</div>`;
      return `
        <div class="saudacao"><h1>Oi, ${U.esc(F.primeiroNome(a.nome))}</h1><p>${F.longa(F.hoje())}</p></div>
        ${a.ativo ? '' : '<p class="faixa-aviso">Sua matrícula está inativa. Fale com a recepção para voltar a treinar.</p>'}
        <div class="grade-inicio">
          ${treino}
          <section class="cartao">
            <div class="cartao-topo"><h2>Sua semana</h2><span class="destaque-num">${vezes}<small> ${vezes === 1 ? 'visita' : 'visitas'}, meta de ${a.meta}</small></span></div>
            <ol class="dias">${semana.map((d, i) => `<li class="${d.foi ? 'foi' : ''}${d.hoje ? ' hoje' : ''}"><i>${d.foi ? U.icone('certo') : ''}</i><span aria-hidden="true">${'STQQSSD'[i]}</span><span class="so-leitor">${F.data(d.data).toLocaleDateString('pt-BR', { weekday: 'long' })}: ${d.foi ? 'veio' : 'sem visita'}</span></li>`).join('')}</ol>
            <p class="linha-icone">${U.icone('chama')}${seq ? `${F.plural(seq, 'semana seguida', 'semanas seguidas')} batendo a meta` : 'Bata a meta desta semana e comece uma sequência'}</p>
            ${!a.ativo ? '' : a.presencas.includes(F.hoje()) ? `<div class="cartao-topo"><p class="linha-icone">${U.icone('certo')}Presença marcada</p>${S.concluiuHoje(a.id) ? '' : '<button class="link" data-acao="cheguei-desfazer">Desfazer</button>'}</div>` : `<button class="botao secundario largo" data-acao="cheguei">${U.icone('certo')}Cheguei</button>`}
          </section>
          ${c ? `<a class="cartao atalho" href="#/aluno/mensalidade"><div><h2>Mensalidade</h2><p class="valor">${F.dinheiro(c.valor)}</p>${U.selo(M.situacao(c))}</div>${U.icone('seta')}</a>` : ''}
          ${aviso ? `<a class="cartao atalho" href="#/aluno/avisos"><div><h2>${U.esc(aviso.titulo)}</h2><p>${U.esc(aviso.texto)}</p></div>${U.icone('seta')}</a>` : ''}
        </div>`;
    },
  });
  A.acoes.cheguei = () => { S.marcarPresenca(S.alunoLogado().id); U.toast('Presença marcada. Bom treino!'); };
  A.acoes['cheguei-desfazer'] = () => { S.desfazerPresenca(S.alunoLogado().id); U.toast('Presença desfeita', 'girar'); };
})(window.App);
