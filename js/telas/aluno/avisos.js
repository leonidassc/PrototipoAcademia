(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, F = A.regras.formatos;
  A.tela('aluno/avisos', {
    titulo: 'Avisos',
    html: () => {
      const id = S.alunoLogado().id, l = S.avisosOrdenados();
      return `<h1>Avisos</h1>${l.length ? `<div class="avisos"><img class="avisos-foto" src="assets/fotos/avisos.webp" alt="">${l.map((v) => `<article class="cartao aviso"><p class="aviso-meta">${v.fixado ? `${U.icone('alfinete')}Fixado, ` : ''}${F.relativa(v.data)}${v.lidoPor.includes(id) ? '' : ' <span class="novo">Novo</span>'}</p><h2>${U.esc(v.titulo)}</h2><p class="texto-livre">${U.esc(v.texto)}</p></article>`).join('')}</div>` : `<div class="cartao">${U.vazio('Nenhum aviso', 'As novidades da academia aparecem aqui.')}</div>`}`;
    },
    montar: () => {
      const id = S.alunoLogado().id;
      if (S.avisosOrdenados().some((v) => !v.lidoPor.includes(id))) { const h = setTimeout(() => S.lerAvisos(id), 3000); A.limpezas.push(() => clearTimeout(h)); }
    },
  });
})(window.App);
