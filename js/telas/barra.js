/* A barra que se carrega: cada exercício concluído vira um par de anilhas. */
(function (A) {
  const T = A.regras.treinos;
  A.telas.barra = (treino, sessao, animar) => {
    const n = treino.itens.length, L = 340, C = 48, larg = Math.min(16, 78 / n - 3), pecas = [];
    treino.itens.forEach((it, i) => {
      const f = T.feitasDoItem(sessao, it), fr = f.filter(Boolean).length / f.length;
      const h = 78 - i * (34 / Math.max(1, n - 1)), x = 104 - i * (larg + 3);
      [x - larg, L - x].forEach((px) => {
        pecas.push(`<rect x="${px}" y="${C - h / 2}" width="${larg}" height="${h}" rx="4" class="anilha"/>`);
        if (fr) pecas.push(`<rect x="${px}" y="${C + h / 2 - h * fr}" width="${larg}" height="${h * fr}" rx="4" class="anilha cheia${animar === it.id ? ' nova' : ''}"/>`);
      });
    });
    const p = T.progresso(treino, sessao);
    return `<svg class="barra-carga" viewBox="0 0 ${L} 96" role="img" aria-label="${p.feitas} de ${p.total} séries feitas">
      <rect x="4" y="${C - 4}" width="${L - 8}" height="8" rx="4" class="barra-tubo"/><rect x="106" y="${C - 13}" width="7" height="26" rx="2" class="barra-trava"/><rect x="${L - 113}" y="${C - 13}" width="7" height="26" rx="2" class="barra-trava"/>${pecas.join('')}</svg>`;
  };
})(window.App);
