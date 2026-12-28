(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, C = A.regras.cores;
  const CORES = [['#C8F31D', 'Verde-limão'], ['#FF7A1A', 'Laranja'], ['#2FD6E8', 'Ciano'], ['#FF4D4D', 'Vermelho'], ['#FFC821', 'Amarelo'], ['#8B7BFF', 'Violeta'], ['#FF5FA2', 'Rosa'], ['#F2F4F1', 'Branco']];
  A.tela('dono/personalizar', {
    titulo: 'Personalizar',
    html: (e) => {
      const ac = S.academia();
      return `<h1>Personalizar</h1><div class="grade-2">
        <section class="cartao"><h2>Marca da academia</h2><form data-form="marca">${U.campo('Nome', `<input name="nome" maxlength="40" required value="${U.esc(ac.nome)}">`)}<div class="acoes"><button class="botao">Salvar nome</button></div></form>
          <h3>Cor principal</h3><div class="cores">${CORES.map(([c, n]) => `<button style="--c:${c}" data-acao="cor" data-cor="${c}" aria-label="${n}" aria-pressed="${c.toLowerCase() === ac.cor.toLowerCase()}">${U.icone('certo')}</button>`).join('')}<label class="cor-livre">Outra cor<input type="color" value="${ac.cor}" data-mudar="cor"></label></div></section>
        <section class="cartao"><h2>WhatsApp de teste</h2><p>Todas as mensagens abrem para este número, nunca para um aluno. Ele fica guardado só neste aparelho.</p>
          <form data-form="zap">${U.campo('Seu número com DDD', `<input name="fone" type="tel" inputmode="tel" maxlength="20" autocomplete="off" value="${U.esc(ac.whatsappTeste)}">`, 'Deixe vazio para escolher o contato na hora.')}<div class="acoes"><button class="botao">Salvar número</button></div></form></section>
        <section class="cartao"><h2>Levar para outros aparelhos</h2><p>O que você muda aqui vale só neste aparelho. Para valer no link, copie e cole no arquivo config.js.</p><button class="botao secundario largo" data-acao="copiar-config">${U.icone('copiar')}Copiar nome e cor</button></section>
        <section class="cartao"><h2>Restaurar demonstração</h2><p>Volta alunos, treinos e cobranças ao começo, com datas a partir de hoje. Dados criados em ${A.regras.formatos.completa(e.criadoEm)}. O nome, a cor e o número continuam.</p><button class="botao secundario largo" data-acao="restaurar">${U.icone('girar')}Restaurar demonstração</button></section></div>`;
    },
  });
  A.acoes['form:marca'] = (f) => { const nome = f.nome.value.trim(); if (!nome) return U.erro(f, 'Digite o nome da academia.'); S.personalizar({ nome }); U.toast('Nome atualizado'); };
  A.acoes.cor = (el) => S.personalizar({ cor: el.dataset.cor });
  A.acoes['mudar:cor'] = (el) => { if (C.valida(el.value)) S.personalizar({ cor: el.value }); };
  A.acoes['form:zap'] = (f) => { const n = f.fone.value.replace(/\D/g, ''); if (n && (n.length < 10 || n.length > 13)) return U.erro(f, 'Digite o DDD e o número, por exemplo com 11 dígitos.'); S.personalizar({ whatsappTeste: n }); U.toast(n ? 'Número salvo' : 'Número removido'); };
  A.acoes['copiar-config'] = async () => { const a = S.academia(), aspas = (t) => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'"); U.toast(await U.copiar(`nome: '${aspas(a.nome)}',\ncor: '${a.cor}',`) ? 'Copiado' : 'Não foi possível copiar', 'copiar'); };
  A.acoes.restaurar = () => U.confirmar('Restaurar demonstração?', 'Tudo o que foi alterado em alunos, treinos, cobranças, planos e avisos será desfeito.', 'Restaurar', 'restaurar-ok');
  A.acoes['restaurar-ok'] = () => { U.fechar(); A.ui.rascunho = null; A.ui.rascunhos = {}; A.ui.itemAberto = null; A.dados.repositorio.restaurar(); U.toast('Demonstração restaurada', 'girar'); };
})(window.App);
