(function (A) {
  const U = A.telas.ui, S = A.dados.servicos;
  A.tela('abertura', {
    titulo: 'Entrar',
    html: () => {
      const ac = S.academia(), perfil = A.ui.loginPerfil;
      const login = perfil ? `
        <form class="login" data-form="login" autocomplete="off">
          <button type="button" class="link" data-acao="login-voltar">${U.icone('voltar')}Voltar</button>
          <h2>${perfil === 'aluno' ? 'Entrar como aluno' : 'Entrar como dono'}</h2>
          ${U.campo('E-mail', `<input type="email" value="${perfil === 'aluno' ? 'rafael' : 'dono'}@demo.exemplo" readonly>`)}
          ${U.campo('Senha', '<input type="password" value="demonstracao" readonly>', 'Acesso de demonstração, já preenchido.')}
          <button class="botao grande">Entrar</button>
        </form>` : `
        <div class="login">
          <p class="chamada">Seu treino, sua evolução e sua mensalidade em um só lugar.</p>
          <button class="botao grande" data-acao="login-abrir" data-perfil="aluno">Entrar como aluno</button>
          <button class="botao grande secundario" data-acao="login-abrir" data-perfil="dono">Entrar como dono</button>
          <p class="nota">Demonstração com pessoas e valores fictícios.</p>
        </div>`;
      return `<section class="abertura"><div class="palco"><img src="assets/haltere.webp" alt="Haltere" width="800" height="700"></div>
        <div class="abertura-texto"><h1>${U.esc(ac.nome)}</h1>${login}</div></section>`;
    },
    montar: (raiz) => { A.limpezas.push(A.telas.haltere3d(raiz.querySelector('.palco'), S.academia().cor)); },
  });
  // Troca só o formulário, sem reiniciar o 3D
  const trocar = (p) => {
    A.ui.loginPerfil = p;
    const t = document.createElement('div'); t.innerHTML = A.registro.abertura.html();
    const novo = t.querySelector('.login'); document.querySelector('.login').replaceWith(novo);
    novo.querySelector('.botao').focus({ preventScroll: true });
  };
  A.acoes['login-abrir'] = (el) => trocar(el.dataset.perfil);
  A.acoes['login-voltar'] = () => trocar(null);
  A.acoes['form:login'] = () => { const p = A.ui.loginPerfil; A.ui.loginPerfil = null;
    // O acesso de demonstração é sempre o do Rafael
    if (p === 'aluno' && S.alunoLogado().id !== 'a1' && S.aluno('a1')) { A.ui.itemAberto = null; A.descanso.parar(); S.entrarComo('a1'); }
    A.ir(p === 'aluno' ? 'aluno/inicio' : 'dono/inicio'); };
})(window.App);
