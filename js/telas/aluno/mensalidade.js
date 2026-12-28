(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, { formatos: F, mensalidades: M } = A.regras;
  const CODIGO = 'DEMONSTRACAO-PIX-SEM-VALOR';

  /* Desenho parecido com um QR Code, mas sem dado nenhum: nenhum banco consegue ler. */
  const qrFalso = () => {
    let s = 77, q = ''; const N = 25, r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const canto = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9), centro = (x, y) => y > 8 && y < 16;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!canto(x, y) && !centro(x, y) && r() > 0.52) q += `M${x} ${y}h1v1h-1z`;
    const olho = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><path d="M${x + 2} ${y + 2}h3v3h-3z"/>`;
    return `<svg class="qr" viewBox="-2 -2 29 29" role="img" aria-label="QR Code ilustrativo, não pode ser pago"><path fill="#fff" d="M-2-2h29v29h-29z"/><path d="${q}"/>${olho(0, 0)}${olho(18, 0)}${olho(0, 18)}<text x="12.5" y="12" text-anchor="middle">DEMONSTRAÇÃO</text><text x="12.5" y="14.600" text-anchor="middle">não pode ser pago</text></svg>`;
  };

  A.tela('aluno/mensalidade', {
    titulo: 'Mensalidade',
    html: (e) => {
      const a = S.alunoLogado(), p = S.plano(a.planoId), c = M.atual(e, a.id), pagas = M.doAluno(e, a.id).filter((x) => x.pagoEm);
      if (!c) return `<h1>Mensalidade</h1><div class="cartao">${U.vazio('Nenhuma cobrança', 'Quando houver uma mensalidade, ela aparece aqui.')}</div>`;
      const s = M.situacao(c);
      const emDia = s.chave !== 'atrasada';
      return `<h1>Mensalidade</h1><div class="grade-2">
        <section class="cartao conta conta-${s.chave}">
          <p class="conta-frase">${emDia ? 'Tudo em dia' : 'Pagamento em atraso'}</p>
          <p class="conta-valor">${F.dinheiro(c.valor)}</p>
          <p>Vencimento em ${F.completa(c.vencimento)}</p>${U.selo(s)}
          ${c.pagoEm ? '' : `<button class="botao grande" data-acao="pix" data-id="${c.id}">Pagar com Pix</button>`}
        </section>
        <section class="cartao">
          <h2>Seu plano: ${U.esc(p.nome)}</h2><p>${U.esc(p.descricao)}</p>
          <ul class="beneficios">${p.beneficios.map((b) => `<li>${U.icone('certo')}${U.esc(b)}</li>`).join('')}</ul>
          <p class="valor">${F.dinheiro(p.preco)}<small> por mês</small></p>
        </section>
        <section class="cartao inteira"><h2>Histórico</h2>
          ${pagas.length ? `<ul class="lista">${pagas.slice(0, 12).map((x) => `<li><span class="li-txt"><b>${F.nomeMes(F.mes(x.vencimento)).replace(/^./, (l) => l.toUpperCase())}</b><small>Pago em ${F.completa(x.pagoEm)} (${x.forma})</small></span><b class="num">${F.dinheiro(x.valor)}</b></li>`).join('')}</ul>` : U.vazio('Nenhum pagamento ainda', 'Seus pagamentos ficam guardados aqui.')}
        </section></div>`;
    },
  });
  A.acoes.pix = (el) => {
    const c = A.dados.repositorio.estado().cobrancas.find((x) => x.id === el.dataset.id);
    U.janela('Pagar com Pix', `<div class="pix"><p class="conta-valor">${F.dinheiro(c.valor)}</p>${qrFalso()}
      <button class="botao secundario largo" data-acao="copiar-pix">${U.icone('copiar')}Copiar código Pix</button>
      <button class="botao grande" data-acao="pix-pagar" data-id="${c.id}">Simular pagamento</button>
      <p class="nota">Demonstração: nenhum valor é cobrado.</p></div>`);
  };
  A.acoes['copiar-pix'] = async () => { U.toast(await U.copiar(CODIGO) ? 'Código de demonstração copiado' : 'Não foi possível copiar', 'copiar'); };
  A.acoes['pix-pagar'] = (el) => {
    el.disabled = true; el.textContent = 'Confirmando...';
    const id = el.dataset.id;
    setTimeout(() => {
      S.pagar(id, 'Pix');
      if (!el.isConnected || !document.getElementById('janela').open) return U.toast('Pagamento confirmado');
      U.janela('Pagamento confirmado', `<div class="pix"><span class="certo-grande">${U.icone('certo')}</span><p>A academia já recebeu o aviso. Bom treino!</p><button class="botao grande" data-acao="fechar-janela">Pronto</button></div>`);
    }, 1300);
  };
})(window.App);
