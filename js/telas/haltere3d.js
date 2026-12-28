/* Haltere 3D da abertura. A imagem já está na tela desde o começo; o 3D só
   entra por cima quando o primeiro quadro fica pronto. Qualquer falha
   (sem WebGL, aparelho fraco, arquivo ausente) deixa a imagem no lugar. */
(function (A) {
  let carregando = null;
  const carregar = () => {
    if (window.THREE) return Promise.resolve();
    return carregando || (carregando = new Promise((ok, falha) => { // script comum: abre também com dois cliques
      const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = ok; s.onerror = () => { carregando = null; falha(new Error('three')); }; document.head.append(s);
    }));
  };

  A.telas.haltere3d = (caixa, cor) => {
    let vivo = true, desmontar = () => {};
    const parar = () => { vivo = false; desmontar(); };
    const fraco = (navigator.deviceMemory && navigator.deviceMemory < 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 3);
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (fraco || new URLSearchParams(location.search).has('sem3d')) return parar;

    carregar().then(() => {
      if (!vivo || !caixa.isConnected) return;
      const T = window.THREE, tela = document.createElement('canvas');
      const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'low-power' });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      r.toneMapping = T.ACESFilmicToneMapping;
      const cena = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0, 9.4);
      cena.add(new T.HemisphereLight(0xffffff, 0x22262a, 1.6));
      const luz = (c, f, x, y, z) => { const l = new T.DirectionalLight(c, f); l.position.set(x, y, z); cena.add(l); };
      luz(0xffffff, 4, 4, 6, 6); luz(cor, 3.2, -6, -2, 3); luz(0xffffff, 2.4, -3, 5, -5);

      const borracha = new T.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.55, metalness: 0.25 });
      const aco = new T.MeshStandardMaterial({ color: 0xc9ced2, roughness: 0.3, metalness: 0.55 });
      const tinta = new T.MeshStandardMaterial({ color: cor, roughness: 0.45, emissive: cor, emissiveIntensity: 0.22 });
      const g = new T.Group();
      const disco = (raio, esp, x, mat) => { // perfil com bordas chanfradas
        const b = 0.07, p = [[0, -esp / 2], [raio - b, -esp / 2], [raio, -esp / 2 + b], [raio, esp / 2 - b], [raio - b, esp / 2], [0, esp / 2]].map(([a, c]) => new T.Vector2(a, c));
        const m = new T.Mesh(new T.LatheGeometry(p, 48), mat); m.rotation.z = Math.PI / 2; m.position.x = x; g.add(m);
      };
      disco(0.17, 2.6, 0, aco);
      [-1, 1].forEach((l) => {
        disco(0.3, 0.14, l * 0.86, aco); disco(1.12, 0.36, l * 1.13, borracha); disco(0.98, 0.3, l * 1.48, borracha); disco(0.78, 0.26, l * 1.78, borracha); disco(0.24, 0.3, l * 1.98, aco);
        [[1.12, 1.13], [0.98, 1.48]].forEach(([raio, x]) => { const a = new T.Mesh(new T.TorusGeometry(raio, 0.035, 10, 56), tinta); a.rotation.y = Math.PI / 2; a.position.x = l * x; g.add(a); });
        const f = new T.Mesh(new T.TorusGeometry(0.52, 0.045, 10, 48), tinta); f.rotation.y = Math.PI / 2; f.position.x = l * 1.91; g.add(f);
      });
      g.rotation.set(0.25, -0.65, 0.32); cena.add(g);

      const medir = () => { const w = caixa.clientWidth, h = caixa.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = 9.4 * Math.max(1, 1.12 / cam.aspect); cam.updateProjectionMatrix(); r.render(cena, cam); };
      caixa.append(tela); medir(); caixa.classList.add('com3d');

      let id = 0, visivel = true, antes = 0, vel = 0, arrasto = null, quadros = 0, lentos = 0;
      const quadro = (t) => {
        id = 0; if (!vivo) return;
        const dt = Math.min(60, t - (antes || t)); antes = t;
        if (!arrasto) { g.rotation.y += dt * 0.00055 + vel; vel *= 0.94; }
        g.position.y = Math.sin(t / 1400) * 0.07;
        r.render(cena, cam);
        // Mede os primeiros segundos: se o aparelho não acompanha, volta para a imagem
        if (++quadros > 10 && quadros < 100) { if (dt > 45) lentos++; if (lentos > 40) return parar(); }
        rodar();
      };
      const rodar = () => { if (!id && vivo && visivel && !document.hidden && !calmo) id = requestAnimationFrame(quadro); };
      const io = new IntersectionObserver(([x]) => { visivel = x.isIntersecting; antes = 0; rodar(); }); io.observe(caixa);
      const ro = new ResizeObserver(medir); ro.observe(caixa);
      const aba = () => { antes = 0; rodar(); }; document.addEventListener('visibilitychange', aba);
      tela.addEventListener('pointerdown', (e) => { arrasto = e.clientX; });
      const mover = (e) => { if (arrasto == null) return; vel = (e.clientX - arrasto) * 0.009; g.rotation.y += vel; arrasto = e.clientX; if (calmo) r.render(cena, cam); };
      const soltar = () => { arrasto = null; };
      addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
      tela.addEventListener('webglcontextlost', () => parar());
      desmontar = () => {
        cancelAnimationFrame(id); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', aba);
        removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
        g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); [borracha, aco, tinta].forEach((m) => m.dispose()); r.dispose(); tela.remove(); caixa.classList.remove('com3d');
      };
      if (!vivo) desmontar();
      rodar();
    }).catch(() => { caixa.classList.remove('com3d'); caixa.querySelectorAll('canvas').forEach((c) => c.remove()); });
    return parar;
  };
})(window.App);
