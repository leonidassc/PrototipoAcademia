/* Regras puras de data, dinheiro e texto. Não acessam tela nem dados salvos. */
window.App = window.App || { regras: {}, dados: {}, telas: {}, acoes: {}, ui: {} };
(function (R) {
  const p2 = (n) => String(n).padStart(2, '0');
  const partes = (iso) => iso.split('-').map(Number);
  const F = {};

  F.iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  F.hoje = () => F.iso(new Date());
  F.data = (iso) => { const [a, m, d] = partes(iso); return new Date(a, m - 1, d, 12); };
  F.somarDias = (iso, n) => { const [a, m, d] = partes(iso); return F.iso(new Date(a, m - 1, d + n, 12)); };
  F.diferencaDias = (a, b) => {
    const [a1, m1, d1] = partes(a), [a2, m2, d2] = partes(b);
    return Math.round((Date.UTC(a1, m1 - 1, d1) - Date.UTC(a2, m2 - 1, d2)) / 864e5);
  };
  /** Mesma data n meses depois, respeitando meses curtos. */
  F.somarMeses = (iso, n, dia) => {
    const [a, m, d] = partes(iso);
    const ultimo = new Date(a, m + n, 0, 12).getDate();
    return F.iso(new Date(a, m - 1 + n, Math.min(dia || d, ultimo), 12));
  };
  F.mes = (iso) => iso.slice(0, 7);
  F.inicioSemana = (iso) => F.somarDias(iso, -((F.data(iso).getDay() + 6) % 7)); // segunda-feira

  F.curta = (iso) => { const [, m, d] = partes(iso); return `${p2(d)}/${p2(m)}`; };
  F.completa = (iso) => { const [a, m, d] = partes(iso); return `${p2(d)}/${p2(m)}/${a}`; };
  F.longa = (iso) => F.data(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  F.nomeMes = (mes, estilo) => F.data(mes + '-01').toLocaleDateString('pt-BR', { month: estilo || 'long' }).replace('.', '');
  F.relativa = (iso, hoje) => {
    const n = F.diferencaDias(iso, hoje || F.hoje());
    if (n === 0) return 'hoje';
    if (n === 1) return 'amanhã';
    if (n === -1) return 'ontem';
    return n > 0 ? `em ${n} dias` : `há ${-n} dias`;
  };

  /* Dinheiro é sempre guardado em centavos (número inteiro). */
  F.dinheiro = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  F.dinheiroCurto = (c) => 'R$ ' + Math.round(c / 100).toLocaleString('pt-BR');
  F.lerDinheiro = (texto) => {
    let t = String(texto).replace(/[^\d.,]/g, '');
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    const n = parseFloat(t);
    return Number.isFinite(n) ? Math.round(n * 100) : null;
  };
  F.numero = (n) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  F.plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  F.normalizar = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  F.primeiroNome = (n) => String(n).trim().split(/\s+/)[0];
  F.iniciais = (n) => { const p = String(n).trim().split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };

  R.formatos = F;
})(window.App.regras);
