/* Exercícios e modelos de treino que já vêm prontos. */
(function (D) {
  const x = (id, nome, grupo, carga, dica) => ({ id, nome, grupo, carga, dica });
  D.exercicios = [
    x('supino', 'Supino reto', 'peito', 40, 'Escápulas juntas e pés firmes no chão. Desça a barra até a linha do peito.'),
    x('supino-inc', 'Supino inclinado com halteres', 'peito', 18, 'Banco a 30 graus. Suba sem bater os halteres.'),
    x('crucifixo', 'Crucifixo na máquina', 'peito', 35, 'Cotovelos levemente dobrados do começo ao fim.'),
    x('puxada', 'Puxada frontal', 'costas', 45, 'Puxe com os cotovelos, sem jogar o corpo para trás.'),
    x('remada', 'Remada baixa', 'costas', 40, 'Peito aberto. Segure um segundo no final.'),
    x('remada-curvada', 'Remada curvada', 'costas', 30, 'Coluna reta e barra perto do corpo.'),
    x('desenvolvimento', 'Desenvolvimento com halteres', 'ombros', 14, 'Não trave os cotovelos em cima.'),
    x('lateral', 'Elevação lateral', 'ombros', 8, 'Suba até a altura dos ombros, sem balanço.'),
    x('encolhimento', 'Encolhimento', 'trapezio', 20, 'Suba os ombros em linha reta, sem girar.'),
    x('rosca', 'Rosca direta', 'biceps', 20, 'Cotovelos parados ao lado do corpo.'),
    x('rosca-martelo', 'Rosca martelo', 'biceps', 12, 'Palmas voltadas uma para a outra.'),
    x('triceps-corda', 'Tríceps na corda', 'triceps', 25, 'Abra a corda no final do movimento.'),
    x('triceps-testa', 'Tríceps testa', 'triceps', 18, 'Só o antebraço se move.'),
    x('punho', 'Rosca de punho', 'antebraco', 10, 'Movimento curto e controlado.'),
    x('agachamento', 'Agachamento livre', 'quadriceps', 50, 'Joelhos na direção dos pés. Desça com controle.'),
    x('leg', 'Leg press', 'quadriceps', 120, 'Não tire a lombar do encosto.'),
    x('extensora', 'Cadeira extensora', 'quadriceps', 40, 'Segure um segundo com a perna estendida.'),
    x('flexora', 'Mesa flexora', 'posterior', 35, 'Quadril colado no banco.'),
    x('stiff', 'Stiff', 'posterior', 30, 'Leve o quadril para trás e mantenha a coluna reta.'),
    x('elevacao-pelvica', 'Elevação pélvica', 'gluteos', 60, 'Contraia o glúteo no alto por um segundo.'),
    x('abdutora', 'Cadeira abdutora', 'gluteos', 45, 'Volte devagar, sem deixar o peso bater.'),
    x('panturrilha', 'Panturrilha em pé', 'panturrilha', 50, 'Desça bem o calcanhar antes de subir.'),
    x('prancha', 'Prancha', 'abdomen', 0, 'Corpo reto, sem deixar o quadril cair.'),
    x('abdominal', 'Abdominal na máquina', 'abdomen', 25, 'Solte o ar ao subir.'),
    x('lombar', 'Extensão lombar', 'lombar', 0, 'Suba até alinhar o corpo, sem passar do ponto.'),
  ];
  D.exercicio = (id) => D.exercicios.find((e) => e.id === id);

  const i = (exercicioId, series, reps, descanso) => ({ exercicioId, series, reps, descanso });
  D.modelos = [
    { id: 'peito-triceps', nome: 'Peito e tríceps', itens: [i('supino', 4, '8 a 10', 90), i('supino-inc', 3, '10 a 12', 75), i('crucifixo', 3, '12', 60), i('triceps-corda', 3, '12', 60), i('triceps-testa', 3, '10', 60)] },
    { id: 'costas-biceps', nome: 'Costas e bíceps', itens: [i('puxada', 4, '8 a 10', 90), i('remada', 3, '10 a 12', 75), i('remada-curvada', 3, '10', 75), i('rosca', 3, '10', 60), i('rosca-martelo', 3, '12', 60)] },
    { id: 'pernas', nome: 'Pernas e abdômen', itens: [i('agachamento', 4, '8 a 10', 120), i('leg', 3, '12', 90), i('flexora', 3, '12', 60), i('panturrilha', 4, '15', 45), i('prancha', 3, '40 s', 45)] },
    { id: 'corpo-todo', nome: 'Corpo todo', itens: [i('leg', 3, '12', 60), i('puxada', 3, '12', 60), i('supino', 3, '12', 60), i('desenvolvimento', 2, '12', 60), i('abdominal', 3, '15', 45)] },
    { id: 'gluteos', nome: 'Glúteos e posterior', itens: [i('elevacao-pelvica', 4, '10', 90), i('stiff', 3, '10 a 12', 75), i('flexora', 3, '12', 60), i('abdutora', 3, '15', 45), i('lombar', 3, '12', 45)] },
    { id: 'ombros', nome: 'Ombros e abdômen', itens: [i('desenvolvimento', 4, '10', 75), i('lateral', 4, '12', 45), i('encolhimento', 3, '12', 60), i('abdominal', 3, '15', 45), i('prancha', 3, '40 s', 45)] },
  ];
  D.objetivos = ['Ganhar massa', 'Emagrecer', 'Condicionamento', 'Saúde e postura'];
})(window.App.dados);
