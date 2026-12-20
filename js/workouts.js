/*
  TREINOS
  -------
  Para adicionar um treino novo, copie um bloco { ... } inteiro abaixo e ajuste.
  (Ou só cole o treino no chat do Claude e peça pra ele adicionar.)

  Campos de cada item:
    ex:      id do exercício (ver js/exercises.js)
    sets:    número de séries
    reps:    texto das repetições ("12–15", "10 cada perna"...) · num item com time, substitui o texto do tempo
    time:    duração em segundos (ativa o timer)
    weight:  true = mostra campo de peso (kg)
    kg:      peso inicial sugerido, usado até existir histórico

  Campos de cada bloco:
    rounds:  número de voltas (circuito) — vale como "séries" para todos os itens
    restLabel: texto do descanso (só informativo)

  theme: cor do gradiente da capa (o resto do app é sempre verde) — lime, pink, blue, orange, violet
  cover: posição do brilho na capa — 'bottom' (padrão) ou 'top-right'
*/
window.WORKOUTS = [
  {
    id: 'full-body-a',
    tag: 'A',
    name: 'Full Body A',
    theme: 'lime',
    level: 'Intermediário',
    equipment: 'Halteres até 10 kg · Kettlebell até 8 kg',
    blocks: [
      {
        name: 'Aquecimento e mobilidade',
        items: [
          { ex: 'polichinelo', time: 120 },
          { ex: 'mobilidade-quadril-toracica', time: 60 },
          { ex: 'circunducao-ombros', time: 60 },
        ],
      },
      {
        name: 'Treino principal',
        rest: 45,
        restLabel: 'Descanso 45–60 s entre séries',
        note: 'Alternar rosca direta e elevação lateral para economizar tempo.',
        items: [
          { ex: 'goblet-squat', kg: 8, sets: 3, reps: '12–15', weight: true },
          { ex: 'supino-chao', kg: 8, sets: 3, reps: '12', weight: true },
          { ex: 'remada-unilateral', kg: 10, sets: 3, reps: '12 cada lado', weight: true },
          { ex: 'desenvolvimento-ombros', kg: 6, sets: 3, reps: '10–12', weight: true },
          { ex: 'afundo-reverso', kg: 6, sets: 2, reps: '10 cada perna', weight: true },
          { ex: 'rosca-direta', kg: 6, sets: 2, reps: '12–15', weight: true, tip: 'Alternar com elevação lateral' },
          { ex: 'elevacao-lateral', kg: 4, sets: 2, reps: '12–15', weight: true, tip: 'Alternar com rosca direta' },
        ],
      },
      {
        name: 'Abdominal',
        rounds: 2,
        rest: 30,
        restLabel: '2 voltas · descanso 30 s entre exercícios',
        items: [
          { ex: 'abdominal-bicicleta', reps: '20 (10 por lado)' },
          { ex: 'abdominal-infra', reps: '15' },
          { ex: 'prancha', time: 40 },
        ],
      },
    ],
  },
  {
    id: 'full-body-b',
    tag: 'B',
    name: 'Full Body B',
    theme: 'lime',
    cover: 'top-right',
    level: 'Intermediário',
    equipment: 'Halteres até 10 kg · Kettlebell até 8 kg',
    blocks: [
      {
        name: 'Aquecimento e mobilidade',
        items: [
          { ex: 'marcha-joelhos', time: 120 },
          { ex: 'mobilidade-tornozelo-quadril', time: 60 },
          { ex: 'open-book', time: 60 },
        ],
      },
      {
        name: 'Treino principal',
        rest: 45,
        restLabel: 'Descanso 45–60 s entre séries',
        note: 'Alternar rosca martelo e tríceps coice para economizar tempo.',
        items: [
          { ex: 'agachamento-sumo', kg: 16, sets: 3, reps: '12–15', weight: true },
          { ex: 'ponte-supino', kg: 7, sets: 3, reps: '12–15', weight: true },
          { ex: 'crucifixo-inverso', kg: 4, sets: 3, reps: '12–15', weight: true },
          { ex: 'flexao-fechada', sets: 3, reps: '8–12' },
          { ex: 'rosca-martelo', kg: 8, sets: 2, reps: '12–15', weight: true, tip: 'Alternar com tríceps coice' },
          { ex: 'triceps-coice', kg: 4, sets: 2, reps: '12–15 cada braço', weight: true, tip: 'Alternar com rosca martelo' },
        ],
      },
      {
        name: 'Abdominal',
        rounds: 2,
        rest: 30,
        restLabel: '2 voltas · descanso 30 s entre exercícios',
        items: [
          { ex: 'russian-twist', reps: '20 (10 por lado)' },
          { ex: 'prancha-lateral', time: 60, reps: '30 s cada lado' },
        ],
      },
    ],
  },
];
