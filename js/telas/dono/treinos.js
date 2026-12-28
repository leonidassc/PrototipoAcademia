(function (A) {
  const U = A.telas.ui, S = A.dados.servicos, D = A.dados, { formatos: F, treinos: T } = A.regras;
  const est = () => D.repositorio.estado();
  const deModelo = (m, a) => m.itens.map((i) => { const ex = D.exercicio(i.exercicioId), h = a.cargas[ex.id]; return { id: S.novoId('i'), ...i, carga: h && h.length ? h[h.length - 1][1] : ex.carga ? Math.round(ex.carga * 0.5 / 2) * 2 : 0 }; });

  /* O rascunho vive só na tela até ser enviado. Cada treino alterado guarda o seu. */
  const guardados = () => A.ui.rascunhos || (A.ui.rascunhos = {});
  const rascunho = (a, tid) => {
    const chave = `${a.id}/${tid}`;
    const t = est().treinos.find((x) => x.id === tid && x.alunoId === a.id), l = T.doAluno(est(), a.id);
    if (!t && tid !== 'novo') return null;
    const g = guardados()[chave];
    if (g) { if (!t) g.letra = T.proximaLetra(l); return (A.ui.rascunho = g); }
    return (A.ui.rascunho = { chave, alunoId: a.id, treinoId: t ? t.id : null, letra: t ? t.letra : T.proximaLetra(l), nome: t ? t.nome : '', itens: t ? t.itens.map((i) => ({ ...i })) : [] });
  };

  const editor = (a, r) => {
    if (!r.letra) return U.vazio('Limite de treinos atingido', 'Exclua um treino antigo para criar outro.');
    const num = (i, k, rot, un, max) => `<label><span>${rot}</span><input inputmode="numeric" value="${U.esc(i[k])}" data-entrada="item-campo" data-id="${i.id}" data-k="${k}" maxlength="${max || 3}" autocomplete="off">${un ? `<small>${un}</small>` : ''}</label>`;
    return `<div class="editor-topo"><span class="letra">${r.letra}</span>${U.campo('Nome do treino', `<input value="${U.esc(r.nome)}" data-entrada="treino-nome" maxlength="40" placeholder="Ex.: Peito e tríceps" autocomplete="off">`)}</div>
      ${r.itens.length ? `<ol class="editor-itens">${r.itens.map((i, n) => { const ex = D.exercicio(i.exercicioId); return `<li><div class="ei-topo"><span class="li-txt"><b>${U.esc(ex.nome)}</b><small>${T.GRUPOS[ex.grupo]}</small></span>
        <button class="redondo" data-acao="item-mover" data-id="${i.id}" data-d="-1" aria-label="Subir ${U.esc(ex.nome)}"${n ? '' : ' disabled'}>${U.icone('cima')}</button><button class="redondo" data-acao="item-mover" data-id="${i.id}" data-d="1" aria-label="Descer ${U.esc(ex.nome)}"${n < r.itens.length - 1 ? '' : ' disabled'}>${U.icone('baixo')}</button><button class="redondo" data-acao="item-tirar" data-id="${i.id}" aria-label="Remover ${U.esc(ex.nome)}">${U.icone('lixo')}</button></div>
        <div class="ei-campos">${num(i, 'series', 'Séries', '', 2)}${num(i, 'reps', 'Reps', '', 8).replace('inputmode="numeric"', '')}${num(i, 'carga', 'Carga', 'kg', 5).replace('numeric', 'decimal')}${num(i, 'descanso', 'Descanso', 's')}</div></li>`; }).join('')}</ol>`
        : `<div class="modelos"><p>Comece por um modelo pronto ou adicione os exercícios um a um.</p>${D.modelos.map((m) => `<button class="modelo" data-acao="usar-modelo" data-id="${m.id}"><b>${m.nome}</b><small>${m.itens.length} exercícios</small></button>`).join('')}</div>`}
      <button class="botao secundario largo" data-acao="abrir-exercicios">${U.icone('mais')}Adicionar exercício</button>
      <div class="linha-valor" id="rascunho-aviso"${guardados()[r.chave] ? '' : ' hidden'}><p>Alterações não enviadas</p><button class="link" data-acao="rascunho-descartar">Descartar</button></div>
      <div class="barra-enviar"><p class="erro" id="erro-treino" role="alert" hidden></p><div>${r.treinoId ? `<button class="redondo" data-acao="treino-excluir" aria-label="Excluir treino">${U.icone('lixo')}</button>` : ''}<button class="botao grande" data-acao="treino-enviar">${U.icone('enviar')}Enviar para ${U.esc(F.primeiroNome(a.nome))}</button></div></div>`;
  };

  A.tela('dono/treinos', {
    titulo: 'Treinos',
    html: (e, rota) => {
      const a = S.aluno(rota.arg) || S.alunoLogado(), l = T.doAluno(e, a.id), tid = rota.arg2 || (l[0] ? l[0].id : 'novo'), r = rascunho(a, tid);
      return `<h1>Montar treino</h1>
        <button class="cartao escolher" data-acao="escolher-aluno">${U.avatar(a.nome)}<span class="li-txt"><b>${U.esc(a.nome)}</b><small>${U.esc(a.objetivo)}</small></span><span class="trocar">Trocar aluno</span></button>
        <div class="chips">${l.map((t) => `<a class="chip" href="#/dono/treinos/${a.id}/${t.id}"${t.id === tid ? ' aria-current="true"' : ''}>${t.letra}: ${U.esc(t.nome)}</a>`).join('')}<a class="chip" href="#/dono/treinos/${a.id}/novo"${tid === 'novo' ? ' aria-current="true"' : ''}>${U.icone('mais')}Novo treino</a></div>
        <section class="cartao editor">${r ? editor(a, r) : U.vazio('Treino não encontrado', 'Ele pode ter sido excluído.', `<a class="botao" href="#/dono/treinos/${a.id}/novo">Montar outro</a>`)}</section>`;
    },
  });
  const R = () => A.ui.rascunho;
  const guardar = () => { guardados()[R().chave] = R(); const p = document.getElementById('rascunho-aviso'); if (p) p.hidden = false; };
  const soltar = () => { delete guardados()[R().chave]; A.ui.rascunho = null; };
  const mexer = (fn) => { fn(R()); guardar(); A.desenhar(); };
  A.acoes['rascunho-descartar'] = () => U.confirmar('Descartar alterações?', 'O que você mudou e ainda não enviou será perdido.', 'Descartar', 'rascunho-descartar-ok');
  A.acoes['rascunho-descartar-ok'] = () => { U.fechar(); soltar(); A.desenhar(); };
  A.acoes['entrada:treino-nome'] = (el) => { R().nome = el.value; guardar(); };
  A.acoes['entrada:item-campo'] = (el) => { const i = R().itens.find((x) => x.id === el.dataset.id), k = el.dataset.k; i[k] = k === 'reps' ? el.value : el.value.trim() === '' ? NaN : Number(el.value.replace(',', '.')); guardar(); };
  A.acoes['item-mover'] = (el) => mexer((r) => { const i = r.itens.findIndex((x) => x.id === el.dataset.id), [x] = r.itens.splice(i, 1); r.itens.splice(i + Number(el.dataset.d), 0, x); });
  A.acoes['item-tirar'] = (el) => mexer((r) => { r.itens = r.itens.filter((x) => x.id !== el.dataset.id); });
  A.acoes['usar-modelo'] = (el) => mexer((r) => { const m = D.modelos.find((x) => x.id === el.dataset.id); r.itens = deModelo(m, S.aluno(r.alunoId)); r.nome = r.nome || m.nome; });

  /* Escolha de exercícios e de aluno */
  const listaEx = (b) => { const n = F.normalizar(b), l = D.exercicios.filter((x) => F.normalizar(x.nome + ' ' + T.GRUPOS[x.grupo]).includes(n)); return l.length ? l.map((x) => { const tem = R().itens.some((i) => i.exercicioId === x.id); return `<li><button data-acao="add-exercicio" data-id="${x.id}"${tem ? ' disabled' : ''}><span class="li-txt"><b>${x.nome}</b><small>${T.GRUPOS[x.grupo]}</small></span>${U.icone(tem ? 'certo' : 'mais')}</button></li>`; }).join('') : '<li class="nada">Nenhum exercício com esse nome.</li>'; };
  const listaAl = (b) => { const n = F.normalizar(b), l = est().alunos.filter((x) => x.ativo && F.normalizar(x.nome).includes(n)).slice(0, 30); return l.length ? l.map((x) => `<li><button data-acao="aluno-escolhido" data-id="${x.id}">${U.avatar(x.nome)}<span class="li-txt"><b>${U.esc(x.nome)}</b><small>${U.esc(x.objetivo)}</small></span>${U.icone('seta')}</button></li>`).join('') : '<li class="nada">Nenhum aluno com esse nome.</li>'; };
  const seletor = (titulo, entrada, itens, rotulo) => U.janela(titulo, `<div class="busca">${U.icone('busca')}<input type="search" placeholder="${rotulo}" aria-label="${rotulo}" data-entrada="${entrada}"></div><ul class="lista lista-links" id="lista-seletor">${itens}</ul>`, 'janela-alta');
  A.acoes['abrir-exercicios'] = () => seletor('Adicionar exercício', 'busca-ex', listaEx(''), 'Buscar exercício ou músculo');
  A.acoes['escolher-aluno'] = () => seletor('Escolher aluno', 'busca-al', listaAl(''), 'Buscar aluno');
  A.acoes['entrada:busca-ex'] = (el) => { document.getElementById('lista-seletor').innerHTML = listaEx(el.value); };
  A.acoes['entrada:busca-al'] = (el) => { document.getElementById('lista-seletor').innerHTML = listaAl(el.value); };
  A.acoes['add-exercicio'] = (el) => {
    const m = { itens: [{ exercicioId: el.dataset.id, series: 3, reps: '12', descanso: 60 }] };
    mexer((r) => r.itens.push(...deModelo(m, S.aluno(r.alunoId))));
    el.disabled = true; el.querySelector('.ic').outerHTML = U.icone('certo'); U.toast('Exercício adicionado');
  };
  A.acoes['aluno-escolhido'] = (el) => { U.fechar(); A.ir('dono/treinos/' + el.dataset.id); };

  A.acoes['treino-enviar'] = () => {
    const r = R(), erro = T.validar(r), p = document.getElementById('erro-treino');
    p.hidden = !erro; p.textContent = erro || '';
    if (erro) return;
    r.itens.forEach((i) => { i.series = Math.round(i.series); i.descanso = Math.round(i.descanso); i.reps = String(i.reps).trim(); });
    const nome = F.primeiroNome(S.aluno(r.alunoId).nome), alvo = r.alunoId;
    soltar();
    const id = S.enviarTreino(r);
    A.ir(`dono/treinos/${alvo}/${id}`); U.toast(`Treino enviado para ${nome}`, 'enviar');
  };
  A.acoes['treino-excluir'] = () => U.confirmar('Excluir este treino?', 'Ele some do painel do aluno. O histórico de cargas continua.', 'Excluir treino', 'treino-excluir-ok');
  A.acoes['treino-excluir-ok'] = () => { const r = R(); U.fechar(); soltar(); location.hash = `#/dono/treinos/${r.alunoId}`; S.excluirTreino(r.treinoId); U.toast('Treino excluído'); };
})(window.App);
