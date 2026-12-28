/* Garante leitura boa com qualquer cor de marca escolhida. */
(function (R) {
  const C = {};
  C.valida = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (v) => '#' + v.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('');
  const luz = (h) => {
    const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  C.contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /** Cor do texto em cima de um botão da marca. */
  C.sobre = (cor) => (C.contraste(cor, '#101214') >= C.contraste(cor, '#FFFFFF') ? '#101214' : '#FFFFFF');
  /** Clareia a cor até ficar legível no fundo escuro. */
  C.legivel = (cor, fundo) => {
    let c = cor;
    for (let i = 0; i < 20 && C.contraste(c, fundo) < 4.6; i++) c = hex(rgb(c).map((v) => v + (255 - v) * 0.12));
    return c;
  };
  R.cores = C;
})(window.App.regras);
