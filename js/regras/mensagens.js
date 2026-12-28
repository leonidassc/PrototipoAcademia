/* Textos prontos de WhatsApp. O tom muda conforme os dias de atraso. */
(function (R) {
  const F = R.formatos, W = {};
  W.cobranca = (academia, aluno, c) => {
    const nome = F.primeiroNome(aluno.nome), valor = F.dinheiro(c.valor), venc = F.curta(c.vencimento);
    const s = R.mensalidades.situacao(c);
    const fim = 'Pelo app da academia você paga por Pix em um minuto. Se já pagou, pode desconsiderar.';
    if (s.chave !== 'atrasada') return `Oi, ${nome}! Aqui é da ${academia}. Sua mensalidade de ${valor} vence em ${venc}. ${fim}`;
    if (s.dias <= 7) return `Oi, ${nome}, tudo bem? Aqui é da ${academia}. A mensalidade de ${valor}, que venceu em ${venc}, ainda está em aberto. ${fim}`;
    return `Oi, ${nome}. Aqui é da ${academia}. A mensalidade de ${valor}, com vencimento em ${venc}, está em aberto há ${s.dias} dias. Quer combinar uma forma de acertar? Me chama por aqui que a gente resolve.`;
  };
  W.saudade = (academia, aluno) => `Oi, ${F.primeiroNome(aluno.nome)}! Aqui é da ${academia}. Sentimos sua falta nos treinos. Quer que a gente ajuste seu treino para você voltar com tudo?`;
  /** Sem número de teste, o WhatsApp abre a lista de contatos. */
  W.link = (numeroTeste, texto) => {
    let n = String(numeroTeste || '').replace(/\D/g, '');
    if (n.length === 10 || n.length === 11) n = '55' + n;
    return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
  };
  R.mensagens = W;
})(window.App.regras);
