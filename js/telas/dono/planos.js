(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, F = A.regras.formatos, est = () => A.dados.repositorio.estado();
  A.tela('dono/planos', {
    titulo: 'Planos e avisos',
    html: (e) => {
      const qt = {}; e.alunos.forEach((a) => { if (a.ativo) qt[a.planoId] = (qt[a.planoId] || 0) + 1; });
      return `<div class="titulo-acao"><h1>Planos</h1><button class="botao" data-acao="plano">${U.icone('mais')}Novo plano</button></div>
        <div class="planos">${e.planos.map((p) => `<article class="cartao plano${p.ativo ? '' : ' apagado'}"><h2>${U.esc(p.nome)}</h2><p class="plano-preco">${F.dinheiro(p.preco)}<small> por mês</small></p><p>${U.esc(p.descricao)}</p><ul class="beneficios">${p.beneficios.map((b) => `<li>${U.icone('certo')}${U.esc(b)}</li>`).join('')}</ul><p class="plano-qt">${F.plural(qt[p.id] || 0, 'aluno', 'alunos')}${p.ativo ? '' : '. Fora de venda'}</p><div class="acoes-linha"><button class="botao secundario" data-acao="plano" data-id="${p.id}">${U.icone('editar')}Editar</button><button class="botao secundario" data-acao="plano-alternar" data-id="${p.id}">${p.ativo ? 'Tirar de venda' : 'Voltar a vender'}</button></div></article>`).join('')}</div>
        <div class="titulo-acao"><h1>Avisos</h1><button class="botao" data-acao="aviso">${U.icone('mais')}Novo aviso</button></div>
        ${e.avisos.length ? `<div class="grade-2">${S.avisosOrdenados().map((v) => `<article class="cartao aviso"><p class="aviso-meta">${v.fixado ? `${U.icone('alfinete')}Fixado, ` : ''}${F.relativa(v.data)}</p><h2>${U.esc(v.titulo)}</h2><p class="texto-livre">${U.esc(v.texto)}</p><div class="acoes-linha"><button class="botao secundario" data-acao="aviso" data-id="${v.id}">${U.icone('editar')}Editar</button><button class="botao secundario" data-acao="aviso-excluir" data-id="${v.id}">${U.icone('lixo')}Excluir</button></div></article>`).join('')}</div>` : `<div class="cartao">${U.vazio('Nenhum aviso publicado', 'O que você publicar aparece na hora para todos os alunos.')}</div>`}`;
    },
  });
  A.acoes.plano = (el) => {
    const p = est().planos.find((x) => x.id === el.dataset.id);
    U.janela(p ? 'Editar plano' : 'Novo plano', `<form data-form="plano" data-id="${p ? p.id : ''}">${U.campo('Nome', `<input name="nome" required maxlength="30" value="${U.esc(p ? p.nome : '')}">`)}
      ${U.campo('Preço por mês, em reais', `<input name="preco" inputmode="decimal" required maxlength="10" placeholder="99,90" value="${p ? (p.preco / 100).toFixed(2).replace('.', ',') : ''}">`, p ? 'Vale também para as mensalidades que ainda não venceram.' : '')}
      ${U.campo('Descrição', `<input name="descricao" maxlength="80" value="${U.esc(p ? p.descricao : '')}">`)}${U.campo('O que está incluído', `<textarea name="beneficios" rows="3" maxlength="300">${U.esc(p ? p.beneficios.join('\n') : '')}</textarea>`, 'Um item por linha.')}
      <div class="acoes"><button class="botao grande">${p ? 'Salvar plano' : 'Criar plano'}</button></div></form>`);
  };
  A.acoes['form:plano'] = (f) => {
    const preco = F.lerDinheiro(f.preco.value);
    if (!f.nome.value.trim()) return U.erro(f, 'Dê um nome ao plano.');
    if (!(preco > 0 && preco <= 500000)) return U.erro(f, 'Digite um preço entre R$ 0,01 e R$ 5.000,00.');
    const id = f.dataset.id;
    S.salvarPlano({ ...(id ? { id } : {}), nome: f.nome.value.trim(), preco, descricao: f.descricao.value.trim(), beneficios: f.beneficios.value.split('\n').map((x) => x.trim()).filter(Boolean) });
    U.fechar(); U.toast(id ? 'Plano atualizado' : 'Plano criado');
  };
  A.acoes['plano-alternar'] = (el) => S.alternarPlano(el.dataset.id);
  A.acoes.aviso = (el) => {
    const v = est().avisos.find((x) => x.id === el.dataset.id);
    U.janela(v ? 'Editar aviso' : 'Novo aviso', `<form data-form="aviso" data-id="${v ? v.id : ''}">${U.campo('Título', `<input name="titulo" required maxlength="60" value="${U.esc(v ? v.titulo : '')}">`)}${U.campo('Mensagem', `<textarea name="texto" rows="4" required maxlength="400">${U.esc(v ? v.texto : '')}</textarea>`)}
      <label class="marcar"><input type="checkbox" name="fixado"${v && v.fixado ? ' checked' : ''}><span>Fixar no topo</span></label><div class="acoes"><button class="botao grande">${v ? 'Salvar aviso' : 'Publicar para os alunos'}</button></div></form>`);
  };
  A.acoes['form:aviso'] = (f) => {
    const id = f.dataset.id, titulo = f.titulo.value.trim(), texto = f.texto.value.trim();
    if (!titulo || !texto) return U.erro(f, 'Preencha o título e a mensagem.');
    S.salvarAviso({ ...(id ? { id } : {}), titulo, texto, fixado: f.fixado.checked }); U.fechar(); U.toast(id ? 'Aviso atualizado' : 'Aviso publicado', 'sino');
  };
  A.acoes['aviso-excluir'] = (el) => U.confirmar('Excluir este aviso?', 'Ele some do painel de todos os alunos.', 'Excluir aviso', 'aviso-excluir-ok', `data-id="${U.esc(el.dataset.id)}"`);
  A.acoes['aviso-excluir-ok'] = (el) => { S.excluirAviso(el.dataset.id); U.fechar(); U.toast('Aviso excluído'); };
})(window.App);
