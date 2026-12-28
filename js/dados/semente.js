/* Gera os dados fictícios. As datas partem de hoje, então a demonstração nunca fica velha. */
(function (D, R) {
  const F = R.formatos;
  D.VERSAO = 1;

  D.criarSemente = function () {
    let s = 20260412; // sorteio fixo: os mesmos alunos em qualquer aparelho
    const sorteio = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const entre = (a, b) => a + Math.floor(sorteio() * (b - a + 1));
    const um = (l) => l[Math.floor(sorteio() * l.length)];
    const hoje = F.hoje();
    const horaDoDia = Math.min(1, Math.max(0.2, (new Date().getHours() - 5) / 16));

    const planos = [
      { id: 'p1', nome: 'Musculação', preco: 8990, descricao: 'Acesso livre à sala de musculação', beneficios: ['Todos os horários', 'Treino montado pelo professor'], ativo: true },
      { id: 'p2', nome: 'Completo', preco: 11990, descricao: 'Musculação e funcional aos sábados', beneficios: ['Tudo do plano Musculação', 'Aula de funcional aos sábados', 'Revisão do treino a cada 60 dias'], ativo: true },
      { id: 'p3', nome: 'Manhã', preco: 6990, descricao: 'Das 6h às 11h, de segunda a sexta', beneficios: ['Musculação no período da manhã', 'Treino montado pelo professor'], ativo: true },
    ];
    const nomes = 'Ana,Bruno,Camila,Diego,Elisa,Fábio,Gabriela,Heitor,Isadora,João,Karina,Lucas,Marina,Natan,Olívia,Paulo,Renata,Sandro,Tainá,Vitor,Yasmin,André,Beatriz,Caio,Débora,Eduardo,Fernanda,Gustavo,Helena,Igor,Júlia,Leandro,Mirela,Otávio,Priscila,Rodrigo,Simone,Tiago,Valéria,Wesley'.split(',');
    const sobrenomes = 'Almeida,Barros,Cardoso,Dantas,Esteves,Farias,Gomes,Hora,Lacerda,Macedo,Nogueira,Oliveira,Pacheco,Queiroz,Rezende,Sales,Teixeira,Vasconcelos,Xavier,Brandão,Correia,Duarte,Freire,Guedes,Leite,Moura,Neves,Peixoto,Ramos,Siqueira'.split(',');
    const rotinas = { 'Ganhar massa': ['peito-triceps', 'costas-biceps', 'pernas'], Emagrecer: ['corpo-todo', 'gluteos'], Condicionamento: ['corpo-todo', 'ombros'], 'Saúde e postura': ['corpo-todo', 'costas-biceps'] };

    const e = { versao: D.VERSAO, rev: 1, criadoEm: hoje, alunoLogadoId: 'a1', personalizacao: {}, planos, alunos: [], treinos: [], cobrancas: [], sessoes: {}, avisos: [], atividades: [] };
    const TOTAL = 134;
    const atrasos = [2, 3, 5, 8, 11, 16, 23, 34, 47];
    const usados = new Set(['Rafael Monteiro']);

    for (let n = 1; n <= TOTAL; n++) {
      const demo = n === 1;
      let nome = 'Rafael Monteiro';
      while (!demo && usados.has(nome)) nome = `${um(nomes)} ${um(sobrenomes)}`;
      usados.add(nome);
      const atraso = n >= 5 && n < 5 + atrasos.length ? atrasos[n - 5] : 0;
      const sumido = n >= 20 && n < 27;
      const semTreino = n === 30 || n === 31;
      const plano = demo ? planos[1] : um([planos[0], planos[0], planos[1], planos[1], planos[2]]);
      const objetivo = demo ? 'Ganhar massa' : um(D.objetivos);
      const desde = demo ? F.somarDias(hoje, -400) : F.somarDias(hoje, -(semTreino ? entre(2, 5) : entre(45, 700)));

      const a = { id: 'a' + n, nome, telefone: `(00) 90000-${String(n).padStart(4, '0')}`, planoId: plano.id, objetivo, desde, ativo: true, meta: demo ? 3 : entre(2, 4), presencas: [], cargas: {}, pesos: [], historico: [], ultimaLetra: null };

      // Presenças das últimas 12 semanas
      const chance = 0.25 + sorteio() * 0.4;
      const pausa = sumido ? entre(11, 24) : 0;
      for (let d = 83; d >= 0; d--) {
        const dia = F.somarDias(hoje, -d), sem = F.data(dia).getDay();
        if (dia < desde || d < pausa) continue;
        let foi;
        if (demo) foi = d > 0 && [1, 2, 4, 5].includes(sem) && d % 9 !== 4 && !(d >= 36 && d <= 43 && sem > 1);
        else foi = sorteio() < chance * (sem === 0 ? 0.15 : sem === 6 ? 0.6 : 1) * (d === 0 ? horaDoDia : 1);
        if (foi) a.presencas.push(dia);
      }

      // Treinos, cargas e histórico
      if (!semTreino) {
        rotinas[objetivo].forEach((mid, i) => {
          const m = D.modelos.find((x) => x.id === mid);
          const enviado = F.somarDias(hoje, -(demo ? 24 : entre(5, 40)));
          const fator = demo ? 1 : 0.6 + sorteio() * 0.7;
          e.treinos.push({
            id: `t${n}-${i}`, alunoId: a.id, letra: 'ABC'[i], nome: m.nome, enviadoEm: enviado, validade: F.somarDias(enviado, 60), visto: true,
            itens: m.itens.map((it, k) => {
              const ex = D.exercicio(it.exercicioId);
              const kg = Math.round((ex.carga * fator) / 2) * 2;
              if (kg && !a.cargas[ex.id]) {
                const pontos = demo ? 10 : 4;
                a.cargas[ex.id] = Array.from({ length: pontos }, (_, j) => [F.somarDias(hoje, -(pontos - j) * 7 + (i % 3)), Math.max(2, Math.round((kg * (0.74 + (0.26 * (j + (j % 3 === 1 ? -0.4 : 0))) / (pontos - 1))) / 2) * 2)]);
                a.cargas[ex.id][pontos - 1][1] = kg;
              }
              return { id: `i${n}-${i}-${k}`, exercicioId: ex.id, series: it.series, reps: it.reps, carga: kg, descanso: it.descanso };
            }),
          });
        });
        const meus = e.treinos.filter((t) => t.alunoId === a.id);
        const ultimas = a.presencas.slice(-4);
        ultimas.forEach((data, i) => {
          // termina em C para o aluno de demonstração começar hoje pelo A
          const t = meus[(meus.length * 4 - (ultimas.length - i)) % meus.length], series = {};
          t.itens.forEach((it) => { const g = D.exercicio(it.exercicioId).grupo; series[g] = (series[g] || 0) + it.series; });
          a.historico.push({ data, nome: t.nome, series });
          a.ultimaLetra = t.letra;
        });
      }
      const base = demo ? 78.4 : entre(52, 96);
      const semanas = demo ? 10 : 3;
      for (let j = 0; j < semanas; j++) a.pesos.push([F.somarDias(hoje, -(semanas - 1 - j) * 7 - 2), Math.round((base + (demo ? 0.38 * j + (j % 3 === 2 ? -0.3 : 0) : (j * (sorteio() - 0.6)))) * 10) / 10]);

      // Mensalidades: 6 meses de histórico e a próxima em aberto
      let proximo;
      if (demo) proximo = F.somarDias(hoje, 3);
      else if (atraso) proximo = F.somarDias(hoje, -atraso);
      else proximo = F.somarDias(hoje, semTreino ? entre(24, 27) : entre(0, 27));
      a.diaVencimento = Math.min(28, F.data(proximo).getDate());
      for (let m = 6; m >= 0; m--) {
        const vencimento = m ? F.somarMeses(proximo, -m, a.diaVencimento) : proximo;
        if (m && vencimento < desde) continue;
        let pagoEm = null;
        if (m) { pagoEm = F.somarDias(vencimento, um([-3, -1, 0, 0, 0, 1, 2])); if (pagoEm > hoje) pagoEm = hoje; }
        e.cobrancas.push({ id: `c${n}-${m}`, alunoId: a.id, valor: plano.preco, vencimento, pagoEm, forma: pagoEm ? um(['Pix', 'Pix', 'Dinheiro', 'Cartão']) : null, contatoEm: null });
      }
      // Quem deve há mais de um mês já tem outra mensalidade vencida
      for (let v = F.somarMeses(proximo, 1, a.diaVencimento), m = 1; atraso && v < hoje; v = F.somarMeses(v, 1, a.diaVencimento), m++) {
        e.cobrancas.push({ id: `c${n}-x${m}`, alunoId: a.id, valor: plano.preco, vencimento: v, pagoEm: null, forma: null, contatoEm: null });
      }
      e.alunos.push(a);
    }

    e.avisos = [
      { id: 'v1', titulo: 'Horário especial no feriado', texto: 'No próximo feriado a academia abre das 8h às 12h. No dia seguinte, tudo normal.', data: F.somarDias(hoje, -1), fixado: true, lidoPor: [] },
      { id: 'v2', titulo: 'Aula de funcional no sábado', texto: 'Sábado, às 9h, na área externa. Leve água e uma toalha. Vagas para 20 pessoas.', data: F.somarDias(hoje, -3), fixado: false, lidoPor: [] },
      { id: 'v3', titulo: 'Novos halteres na sala', texto: 'Chegaram halteres de 26 a 34 kg. Depois de usar, devolva no suporte.', data: F.somarDias(hoje, -9), fixado: false, lidoPor: ['a1'] },
    ];
    const nomeDe = (i) => e.alunos[i].nome;
    e.atividades = [
      { tipo: 'pagamento', texto: `${nomeDe(40)} pagou a mensalidade por Pix`, data: F.somarDias(hoje, -1) },
      { tipo: 'treino', texto: `${nomeDe(52)} concluiu o treino`, data: F.somarDias(hoje, -1) },
      { tipo: 'treino', texto: `${nomeDe(61)} concluiu o treino`, data: F.somarDias(hoje, -1) },
    ];
    return e;
  };
})(window.App.dados, window.App.regras);
