(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, { formatos: F, mensalidades: M, mensagens: W } = A.regras;
  A.botoesCobranca = (a, c) => { const ac = S.academia(); return `<div class="botoes-cobranca"><a class="botao zap" target="_blank" rel="noopener" data-acao="cobrou" data-id="${c.id}" href="${U.esc(W.link(ac.whatsappTeste, W.cobranca(ac.nome, a, c)))}">${U.icone('zap')}Cobrar no WhatsApp</a><button class="botao secundario" data-acao="receber" data-id="${c.id}">Marcar como pago</button></div>`; };

  A.tela('dono/cobrancas', {
    titulo: 'Cobranças',
    html: (e, r) => {
      const aba = r.arg || '', mes = F.mes(F.hoje()), aberto = M.emAberto(e), atr = aberto.filter((x) => x.situacao.chave === 'atrasada'), vem = aberto.filter((x) => x.situacao.chave !== 'atrasada'), nomes = new Map(e.alunos.map((a) => [a.id, a]));
      const pagas = M.pagasNoMes(e, mes).sort((a, b) => (a.pagoEm < b.pagoEm ? 1 : a.pagoEm > b.pagoEm ? -1 : !!b.manual - !!a.manual)).map((c) => ({ cobranca: c, aluno: nomes.get(c.alunoId), situacao: M.situacao(c) }));
      const l = aba === 'pagas' ? pagas : aba === 'a-vencer' ? vem : atr;
      const frase = aba === 'pagas' ? `recebidos em ${F.nomeMes(mes)}` : aba === 'a-vencer' ? 'a receber nos próximos vencimentos' : 'em atraso';
      const abas = [['', `Em atraso (${atr.length})`], ['a-vencer', `A vencer (${vem.length})`], ['pagas', `Pagas no mês (${pagas.length})`]];
      const lim = A.ui.limiteCob || 20;
      return `<h1>Cobranças</h1><div class="chips">${abas.map(([k, n]) => `<a class="chip" href="#/dono/cobrancas${k ? '/' + k : ''}"${k === aba ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</div>
        <p class="total"><b>${F.dinheiro(M.soma(l))}</b> ${frase}</p>
        ${aba !== 'pagas' && !S.academia().whatsappTeste ? '<p class="faixa-aviso">Sem número de teste, o WhatsApp vai pedir para você escolher o contato. <a href="#/dono/personalizar">Definir número</a></p>' : ''}
        ${l.length ? `<ul class="cobrancas">${l.slice(0, lim).map(({ cobranca: c, aluno: a, situacao: s }) => `<li class="cartao"><div class="cob-topo">${U.avatar(a.nome)}<span class="li-txt"><a href="#/dono/aluno/${a.id}"><b>${U.esc(a.nome)}</b></a>${a.ativo ? '' : '<span class="selo selo-aberta">Inativo</span>'}<small>${c.pagoEm ? `Pago em ${F.curta(c.pagoEm)} (${c.forma})` : `Vencimento ${F.completa(c.vencimento)}`}</small></span><b class="num">${F.dinheiro(c.valor)}</b></div>
          ${c.pagoEm ? (c.manual ? `<button class="botao secundario largo" data-acao="desfazer-pago" data-id="${c.id}">${U.icone('girar')}Desfazer</button>` : '') : `<div class="cob-meio">${U.selo(s)}${c.contatoEm ? `<small>Mensagem aberta ${F.relativa(c.contatoEm)}</small>` : ''}</div>${A.botoesCobranca(a, c)}`}</li>`).join('')}</ul>${l.length > lim ? '<button class="botao secundario largo" data-acao="mais-cob">Mostrar mais</button>' : ''}` : `<div class="cartao">${U.vazio(aba ? 'Nada por aqui' : 'Ninguém devendo', aba ? 'Nenhuma cobrança nesta lista.' : 'Todas as mensalidades estão em dia.')}</div>`}`;
    },
  });
  A.acoes['mais-cob'] = () => { A.ui.limiteCob = (A.ui.limiteCob || 20) + 30; A.desenhar(); };
  A.acoes.cobrou = (el) => { const id = el.dataset.id; setTimeout(() => S.registrarContato(id), 300); }; // o link abre sozinho
  A.acoes.receber = (el) => {
    const c = A.dados.repositorio.estado().cobrancas.find((x) => x.id === el.dataset.id), a = S.aluno(c.alunoId);
    U.janela('Registrar pagamento', `<p>${U.esc(a.nome)} pagou <b>${F.dinheiro(c.valor)}</b> de que forma?</p><div class="formas">${['Pix', 'Dinheiro', 'Cartão'].map((f) => `<button class="botao secundario" data-acao="receber-ok" data-id="${c.id}" data-forma="${f}">${f}</button>`).join('')}</div>`);
  };
  A.acoes['receber-ok'] = (el) => { U.fechar(); S.pagar(el.dataset.id, el.dataset.forma, true); U.toast('Pagamento registrado'); };
  A.acoes['desfazer-pago'] = (el) => {
    const c = A.dados.repositorio.estado().cobrancas.find((x) => x.id === el.dataset.id);
    U.confirmar('Desfazer pagamento?', `A mensalidade de ${U.esc(S.aluno(c.alunoId).nome)}, de ${F.dinheiro(c.valor)}, volta a ficar em aberto.`, 'Desfazer', 'desfazer-pago-ok', `data-id="${U.esc(c.id)}"`);
  };
  A.acoes['desfazer-pago-ok'] = (el) => { U.fechar(); S.desfazerPagamento(el.dataset.id); U.toast('Pagamento desfeito', 'girar'); };
})(window.App);
