/* Gráficos em SVG, sem biblioteca. Uma série por gráfico, na cor da marca. */
(function (A) {
  const G = {}, U = A.telas.ui, NS = 'http://www.w3.org/2000/svg';
  let fila = {}, n = 0;
  const no = (nome, at, texto) => { const e = document.createElementNS(NS, nome); for (const k in at) e.setAttribute(k, at[k]); if (texto != null) e.textContent = texto; return e; };

  /** op: { tipo:'colunas'|'linha', titulo, pontos:[{rotulo, valor, dica}], formato, meta } */
  G.html = (op) => {
    const id = 'g' + ++n; fila[id] = op;
    const linhas = op.pontos.map((p) => `<tr><td>${U.esc(p.dica || p.rotulo)}</td><td>${U.esc(op.formato(p.valor))}</td></tr>`).join('');
    return `<figure class="grafico"><div class="tela-grafico" data-grafico="${id}" style="height:${op.altura || 180}px"></div>
      <details><summary>Ver em números</summary><table><thead><tr><th>Período</th><th>${U.esc(op.coluna || 'Valor')}</th></tr></thead><tbody>${linhas}</tbody></table></details></figure>`;
  };
  const passo = (max) => { const b = 10 ** Math.floor(Math.log10(max || 1)); return [1, 2, 2.5, 5, 10].map((m) => m * b).find((s) => max / s <= 3.01) || b * 10; };

  const observador = 'ResizeObserver' in window ? new ResizeObserver((l) => l.forEach((x) => { const el = x.target; if (el._l !== el.clientWidth) desenhar(el, el._op); })) : null;
  G.montar = (raiz) => {
    if (observador) observador.disconnect();
    raiz.querySelectorAll('[data-grafico]').forEach((el) => { const op = fila[el.dataset.grafico]; if (!op) return; el._op = op; desenhar(el, op); if (observador) observador.observe(el); });
    fila = {};
  };

  function desenhar(el, op) {
    const L = el.clientWidth, H = el.clientHeight; if (!L) return;
    el._l = L; el.textContent = '';
    const P = op.pontos, vals = P.map((p) => p.valor), formEixo = op.eixo || op.formato;
    let min = 0, max = Math.max(...vals, op.meta || 0, 1);
    if (op.tipo === 'linha') { const lo = Math.min(...vals), hi = Math.max(...vals), f = Math.max((hi - lo) * 0.25, hi * 0.02, 1); min = Math.max(0, lo - f); max = hi + f; }
    const s = passo(max - min); min = op.tipo === 'linha' ? Math.floor(min / s) * s : 0; max = Math.ceil(max / s) * s;
    const marcas = []; for (let v = min; v <= max + 1e-6; v += s) marcas.push(v);
    const me = Math.max(...marcas.map((v) => formEixo(v).length)) * 7 + 10, mt = 24, mb = 24, md = op.tipo === 'linha' ? 26 : 4;
    const X = (i) => op.tipo === 'linha' ? me + (P.length === 1 ? 0.5 : i / (P.length - 1)) * (L - me - md) : me + ((i + 0.5) * (L - me - md)) / P.length;
    const Y = (v) => mt + (1 - (v - min) / (max - min)) * (H - mt - mb);
    const svg = no('svg', { width: L, height: H, viewBox: `0 0 ${L} ${H}`, role: 'img', 'aria-label': op.titulo });

    marcas.forEach((v) => { svg.append(no('line', { x1: me, x2: L, y1: Y(v), y2: Y(v), class: 'g-grade' }), no('text', { x: me - 8, y: Y(v) + 4, 'text-anchor': 'end', class: 'g-texto' }, formEixo(v))); });
    const vaga = (L - me - md) / P.length, larg = Math.max(...P.map((p) => p.rotulo.length)) * 6.6 + 8;
    const salto = Math.max(1, Math.ceil(larg / vaga));
    P.forEach((p, i) => { if ((P.length - 1 - i) % salto === 0) { const passa = X(i) + p.rotulo.length * 3.4 > L; svg.append(no('text', { x: passa ? L : X(i), y: H - 6, 'text-anchor': passa ? 'end' : 'middle', class: 'g-texto' }, p.rotulo)); } });

    const u = P.length - 1, marcasDado = [];
    if (op.tipo === 'colunas') {
      const w = Math.min(24, Math.max(4, vaga - 2));
      P.forEach((p, i) => {
        const y = Y(p.valor), b = Y(0), h = b - y, r = Math.min(4, h);
        const c = no('path', { d: h <= 0 ? '' : `M${X(i) - w / 2} ${b}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${b}z`, class: 'g-coluna' + (i === u ? ' atual' : '') });
        c.style.setProperty('--i', i); svg.append(c); marcasDado.push(c);
      });
      if (P[u].valor) { // sobe o número se ele for encostar nas colunas vizinhas
        const t = op.formato(P[u].valor), meio = t.length * 4, cx = Math.min(X(u), L - meio);
        const topo = Math.min(...P.map((p, i) => (X(i) + w / 2 > cx - meio - 4 ? Y(p.valor) : H)));
        svg.append(no('text', { x: cx, y: topo - 8, 'text-anchor': 'middle', class: 'g-valor' }, t));
      }
      if (op.meta) { svg.append(no('line', { x1: me, x2: L, y1: Y(op.meta), y2: Y(op.meta), class: 'g-meta' }), no('line', { x1: me, x2: me + 20, y1: 8, y2: 8, class: 'g-meta' }), no('text', { x: me + 26, y: 12, class: 'g-texto' }, `Meta: ${op.formato(op.meta)}`)); }
    } else {
      const d = P.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p.valor)}`).join('');
      svg.append(no('path', { d: `${d}L${X(u)} ${Y(min)}L${X(0)} ${Y(min)}Z`, class: 'g-area' }), no('path', { d, class: 'g-linha', pathLength: 1 }), no('circle', { cx: X(u), cy: Y(P[u].valor), r: 5, class: 'g-ponto' }), no('text', { x: Math.min(X(u) + 8, L), y: Y(P[u].valor) - 12, 'text-anchor': 'end', class: 'g-valor' }, op.formato(P[u].valor)));
    }
    const mira = no('line', { y1: mt, y2: H - mb, class: 'g-mira' }), alvo = no('circle', { r: 5, class: 'g-ponto g-alvo' });
    if (op.tipo === 'linha') svg.append(mira, alvo);

    const dica = document.createElement('div'); dica.className = 'dica'; dica.hidden = true;
    const forte = document.createElement('b'), leg = document.createElement('span'); dica.append(forte, leg);
    const mostrar = (i) => {
      const p = P[i]; forte.textContent = op.formato(p.valor); leg.textContent = p.dica || p.rotulo; dica.hidden = false;
      const x = Math.max(dica.offsetWidth / 2, Math.min(L - dica.offsetWidth / 2, X(i)));
      dica.style.transform = `translate(${x - dica.offsetWidth / 2}px, ${Math.max(0, Y(p.valor) - dica.offsetHeight - 12)}px)`;
      marcasDado.forEach((m, k) => m.classList.toggle('foco', k === i));
      if (op.tipo === 'linha') { mira.setAttribute('x1', X(i)); mira.setAttribute('x2', X(i)); alvo.setAttribute('cx', X(i)); alvo.setAttribute('cy', Y(p.valor)); svg.classList.add('mirando'); }
    };
    const sair = () => { dica.hidden = true; svg.classList.remove('mirando'); marcasDado.forEach((m) => m.classList.remove('foco')); };
    let foco = u;
    const achar = (ev) => { const x = ev.clientX - svg.getBoundingClientRect().left; let m = 0; P.forEach((_, i) => { if (Math.abs(X(i) - x) < Math.abs(X(m) - x)) m = i; }); foco = m; mostrar(m); };
    svg.addEventListener('pointermove', achar); svg.addEventListener('pointerdown', achar); svg.addEventListener('pointerleave', sair);
    svg.setAttribute('tabindex', '0');
    svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) mostrar(foco); }); svg.addEventListener('blur', sair);
    svg.addEventListener('keydown', (ev) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d) { ev.preventDefault(); foco = Math.max(0, Math.min(u, foco + d)); mostrar(foco); } });
    el.append(svg, dica);
  }
  A.telas.graficos = G;
})(window.App);
