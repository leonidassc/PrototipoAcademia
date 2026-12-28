/* Peças de interface usadas por todas as telas. */
(function (A) {
  const U = {}, F = A.regras.formatos;
  U.esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const D = {
    inicio: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
    haltere: 'M3 9.5v5M6 7v10M18 7v10M21 9.5v5M6 12h12',
    grafico: 'M4 20h16M7 16v-4M12 16V6M17 16v-7',
    carteira: 'M4 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7a2 2 0 0 1 2-2h10v2M16 13h.01',
    sino: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0',
    pessoas: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.2M18 14.4c2.100.8 3.500 2.800 3.500 5.600',
    mais: 'M12 5v14M5 12h14', menos: 'M5 12h14', certo: 'M5 12.5l4.500 4.500L19 7.500', fechar: 'M6 6l12 12M18 6L6 18',
    menu: 'M4 7h16M4 12h16M4 17h16', busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    seta: 'M9 5l7 7-7 7', voltar: 'M15 5l-7 7 7 7', cima: 'M6 15l6-6 6 6', baixo: 'M6 9l6 6 6-6',
    alerta: 'M12 4l9 16H3zM12 10v4M12 17h.01', relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    zap: 'M4 20l1.300-4A8 8 0 1 1 8.300 19zM9 9.500c.300 2.800 2.700 5.200 5.500 5.500l1-1.600-2-1-.900.800a5 5 0 0 1-1.800-1.800l.800-.900-1-2z',
    editar: 'M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4', lixo: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', enviar: 'M4 12l16-8-6 16-3-6z',
    pincel: 'M12 21a9 9 0 1 1 9-9c0 2.500-2 3-3.500 3H15a2 2 0 0 0-1 3.700c.500 1 0 2.300-2 2.300zM7.500 12h.01M10 8h.01M15 8h.01', copiar: 'M9 9h10v11H9zM5 15V4h10', celular: 'M7 3h10v18H7zM11 18h2',
    lado: 'M3 5h11v14H3zM17 8h4v11h-4z', plano: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h4', alfinete: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', sair: 'M14 4h5v16h-5M4 12h10M10 8l4 4-4 4', chama: 'M12 3c1 4 5 5.500 5 10.500A5 5 0 0 1 12 21a5 5 0 0 1-5-5.500C7 13 8.500 12 9 10c1 .500 1.500 1.500 1.500 2.500C12 11 12.500 7 12 3z', girar: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  };
  U.icone = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${D[n] || ''}"/></svg>`;

  U.selo = (s) => {
    const ic = { paga: 'certo', atrasada: 'alerta', vence: 'relogio', aberta: 'relogio' }[s.chave];
    return `<span class="selo selo-${s.chave}">${U.icone(ic)}${U.esc(s.rotulo)}</span>`;
  };
  U.avatar = (nome) => `<span class="avatar" aria-hidden="true">${U.esc(F.iniciais(nome))}</span>`;
  U.vazio = (titulo, texto, extra) => `<div class="vazio"><h3>${titulo}</h3><p>${texto}</p>${extra || ''}</div>`;
  U.marca = (ac) => (ac.logo ? `<img class="marca-logo" src="${U.esc(ac.logo)}" alt="">` : `<span class="marca-sinal" aria-hidden="true"><b>${U.esc((ac.nome.replace(/^academia\s+/i, '') || ac.nome)[0].toUpperCase())}</b></span>`);
  U.opcoes = (lista, atual) => lista.map(([v, r]) => `<option value="${U.esc(v)}"${v === atual ? ' selected' : ''}>${U.esc(r)}</option>`).join('');
  U.campo = (rotulo, controle, ajuda) => `<label class="campo"><span>${rotulo}</span>${controle}${ajuda ? `<small>${ajuda}</small>` : ''}</label>`;

  /* Janela (folha que sobe no celular, caixa central no computador) */
  const cx = () => document.getElementById('janela');
  U.janela = (titulo, corpo, classe) => {
    const j = cx();
    j.className = classe || '';
    j.innerHTML = `<div class="janela-topo"><h2>${U.esc(titulo)}</h2><button type="button" class="redondo" data-acao="fechar-janela" aria-label="Fechar">${U.icone('fechar')}</button></div><div class="janela-corpo">${corpo}</div>`;
    if (!j.open) j.showModal();
    j.scrollTop = 0;
    return j;
  };
  U.fechar = () => { const j = cx(); if (j.open) j.close(); };
  U.erro = (form, texto) => {
    let p = form.querySelector('.erro');
    if (!p) { p = document.createElement('p'); p.className = 'erro'; p.setAttribute('role', 'alert'); form.querySelector('.acoes').before(p); }
    p.textContent = texto;
  };
  U.confirmar = (titulo, texto, rotulo, acao, dados) => U.janela(titulo, `<p>${texto}</p><div class="acoes"><button class="botao secundario" data-acao="fechar-janela">Cancelar</button><button class="botao perigo" data-acao="${acao}" ${dados || ''}>${rotulo}</button></div>`);

  U.toast = (texto, icone) => {
    const c = document.getElementById('toasts'), t = document.createElement('div');
    // Dentro da janela aberta, senão o aviso ficaria atrás dela
    if (cx().open) cx().append(c); else document.body.append(c);
    t.className = 'toast'; t.innerHTML = U.icone(icone || 'certo'); t.append(texto);
    c.append(t);
    while (c.children.length > 2) c.firstChild.remove();
    setTimeout(() => t.classList.add('sai'), 3200); setTimeout(() => t.remove(), 3600);
  };
  U.copiar = async (texto) => {
    try { await navigator.clipboard.writeText(texto); return true; } catch (_) {
      const a = document.createElement('textarea'); a.value = texto; a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; (cx().open ? cx() : document.body).append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* sem permissão */ } a.remove(); return ok;
    }
  };
  A.telas.ui = U; A.registro = {};
  A.tela = (rota, def) => { A.registro[rota] = def; };
})(window.App);
