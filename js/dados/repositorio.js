/* Guarda os dados no navegador (localStorage).
   Na versão definitiva, este arquivo e o servicos.js dão lugar às chamadas da API Java. */
(function (D) {
  const CHAVE = 'prototipo-academia';
  const ouvintes = [];
  let estado = null, par = null; // par = a outra metade do modo lado a lado
  const repo = {};

  const valido = (e) => e && e.versao === D.VERSAO && Array.isArray(e.alunos) && Array.isArray(e.cobrancas);
  const ler = () => { try { const e = JSON.parse(localStorage.getItem(CHAVE)); return valido(e) ? e : null; } catch (_) { return null; } };
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) { /* navegação privada: segue só na memória */ } };
  const avisar = (antes, externo) => ouvintes.forEach((f) => f(estado, antes, externo));
  const receber = (novo) => {
    if (!valido(novo) || novo.rev === estado.rev) return;
    const antes = estado; estado = novo; avisar(antes, true);
  };

  repo.estado = () => estado;
  repo.ouvir = (f) => ouvintes.push(f);
  repo.iniciar = () => {
    estado = ler();
    if (!estado) { estado = D.criarSemente(); gravar(); }
    // Outra aba do mesmo navegador
    window.addEventListener('storage', (ev) => { if (ev.key === CHAVE) { const n = ler(); if (n) receber(n); } });
    // Lado a lado: funciona também com dois cliques (file://)
    window.addEventListener('message', (ev) => {
      if (!par || ev.source !== par() || !ev.data) return;
      if (ev.data.tipo === 'academia:estado') { receber(ev.data.estado); gravar(); }
      if (ev.data.tipo === 'academia:pedir') enviar();
    });
  };
  const enviar = () => { const p = par && par(); if (p) p.postMessage({ tipo: 'academia:estado', estado }, '*'); };
  repo.conectar = (obterJanela, pedir) => {
    par = obterJanela;
    if (pedir && par()) par().postMessage({ tipo: 'academia:pedir' }, '*');
  };
  /** Aplica uma alteração, grava e avisa as telas. */
  repo.alterar = (fn) => {
    const antes = { avisos: estado.avisos.slice(), treinos: estado.treinos.slice(), cobrancas: estado.cobrancas.map((c) => ({ id: c.id, pagoEm: c.pagoEm })) };
    const r = fn(estado);
    estado.rev = Date.now() + Math.random();
    gravar(); enviar(); avisar(antes, false);
    return r;
  };
  repo.restaurar = () => repo.alterar(() => {
    const p = estado.personalizacao; // nome, cor e número de teste continuam
    estado = D.criarSemente(); estado.personalizacao = p;
  });
  D.repositorio = repo;
})(window.App.dados);
