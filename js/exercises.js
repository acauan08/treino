/*
  BIBLIOTECA DE EXERCÍCIOS
  ------------------------
  Cada exercício tem nome, dicas e uma animação feita de "poses".
  Ângulos em graus: 0 = para baixo · 90 = para frente · 180 = para cima · -90 = para trás.
    torso: quadril → pescoço
    ua/fa: braço / antebraço   (1 = lado de perto, 2 = lado de longe)
    th/sh: coxa / canela
  view:  'side' (perfil, olhando p/ direita) ou 'front' (de frente)
  plant: ['feet'] / ['hands'] / ['hand1'] = pés/mãos ficam presos no chão onde estão na 1ª pose
  grip:  'neutral' = pegada martelo (halter aparece em pé na mão)
  k1/k2/kt (na pose): encurta braço 1/2 ou tronco p/ dar perspectiva (1 = normal)
  root:  'ankle' = pé fica fixo no chão (at = posição do tornozelo); senão 'at' é o quadril
  equip: 'db2' dois halteres · 'db1' um halter · 'kb' kettlebell
  muscles: grupos que acendem — all, chest, abs, core, back, lowback, glute, hipflex,
          quad, ham, calf, delt, arm, lat1, bi1, tri1
  dur:   segundos por movimento · cycle: animação contínua (sem ida e volta)

  Mover um exercício de um treino pro outro (ex.: do A pro B) não precisa de nada:
  o histórico de peso é guardado por id do exercício, não por treino.
  Só se o id MUDAR, registre aqui  'id-antigo': 'id-novo'  para o histórico ir junto.
*/
window.EX_ALIASES = {};

window.EXERCISES = {
  'polichinelo': {
    name: 'Polichinelos',
    muscles: ['quad', 'calf', 'delt'],
    view: 'front', at: [80, 88], dur: 0.42,
    frames: [
      { ua1: -12, fa1: -8, ua2: 12, fa2: 8, th1: -4, sh1: -4, th2: 4, sh2: 4 },
      { hip: [80, 83], ua1: -150, fa1: -166, ua2: 150, fa2: 166, th1: -17, sh1: -17, th2: 17, sh2: 17 },
    ],
    cues: ['Abra braços e pernas juntos, num ritmo constante', 'Aterrisse na ponta dos pés com joelhos macios'],
  },
  'mobilidade-quadril-toracica': {
    name: 'Mobilidade de quadril e torácica',
    muscles: ['glute', 'abs'],
    view: 'front', at: [80, 89], dur: 1.5, plant: ['feet'],
    pose: { ua1: -35, fa1: 40, ua2: 35, fa2: -40 },
    frames: [
      { hip: [76, 89], torso: 172, th1: 2, sh1: 2, th2: 9, sh2: 9 },
      { hip: [84, 89], torso: 188, th1: -9, sh1: -9, th2: -2, sh2: -2 },
    ],
    cues: ['Círculos amplos com o quadril, mãos na cintura', 'Depois gire o tronco devagar, abrindo o peito'],
  },
  'circunducao-ombros': {
    name: 'Circundução de ombros',
    muscles: ['delt'],
    root: 'ankle', at: [80, 138], dur: 0.55, cycle: true,
    frames: [0, 90, 180, 270, 360].map(a => ({ ua1: a, fa1: a, ua2: a + 10, fa2: a + 10 })),
    cues: ['Braços estendidos, círculos grandes e controlados', 'Metade do tempo para frente, metade para trás'],
  },
  'goblet-squat': {
    name: 'Goblet squat',
    muscles: ['quad', 'glute'],
    root: 'ankle', at: [80, 138], equip: 'kb', dur: 1.1,
    frames: [
      { ua1: 12, fa1: 155, ua2: 12, fa2: 155 },
      { torso: 152, ua1: -10, fa1: 130, ua2: -10, fa2: 130, th1: 80, sh1: -22, th2: 80, sh2: -22 },
    ],
    cues: ['Kettlebell colado ao peito, cotovelos para baixo', 'Desça entre os calcanhares, peito aberto', 'Suba empurrando o chão'],
  },
  'supino-chao': {
    name: 'Supino no chão com halteres',
    muscles: ['chest', 'arm'],
    at: [96, 131], equip: 'db2', dur: 1.1,
    pose: { torso: -90, th1: 140, sh1: 25, th2: 132, sh2: 22 },
    frames: [
      { ua1: 95, fa1: 178, ua2: 95, fa2: 178 },
      { ua1: 180, fa1: 180, ua2: 180, fa2: 180 },
    ],
    cues: ['Deitado, joelhos dobrados e pés no chão', 'Desça até o tríceps encostar no chão', 'Empurre até estender os braços'],
  },
  'remada-unilateral': {
    name: 'Remada unilateral com halter',
    muscles: ['back', 'lat1', 'bi1'],
    at: [82, 88], equip: 'db1', props: ['bench'], dur: 1.1,
    pose: { torso: 100, ua2: 20, fa2: 20, th1: 12, sh1: -4, th2: -14, sh2: -6 },
    frames: [
      { ua1: 0, fa1: 0 },
      { ua1: -65, fa1: -5 },
    ],
    cues: ['Apoie uma mão, costas retas e paralelas ao chão', 'Puxe o cotovelo em direção ao quadril', 'Faça todas de um lado, depois troque'],
  },
  'terra-romeno': {
    name: 'Levantamento terra romeno',
    muscles: ['ham', 'glute', 'lowback'],
    root: 'ankle', at: [84, 138], equip: 'db2', dur: 1.3,
    frames: [
      {},
      { torso: 102, th1: 20, sh1: -8, th2: 20, sh2: -8 },
    ],
    cues: ['Joelhos levemente flexionados o tempo todo', 'Leve o quadril para trás, halteres rente às pernas', 'Coluna neutra, sinta o posterior alongar'],
  },
  'desenvolvimento-ombros': {
    name: 'Desenvolvimento de ombros',
    muscles: ['delt', 'arm'],
    view: 'front', at: [80, 88], equip: 'db2', dur: 1.1,
    pose: { th1: -4, sh1: -4, th2: 4, sh2: 4 },
    frames: [
      { ua1: -85, fa1: 180, ua2: 85, fa2: 180 },
      { ua1: -165, fa1: 195, ua2: 165, fa2: 165 },
    ],
    cues: ['Halteres na altura das orelhas', 'Empurre para cima sem arquear a lombar', 'Abdômen firme'],
  },
  'afundo-reverso': {
    name: 'Afundo reverso',
    muscles: ['quad', 'glute'],
    root: 'ankle', at: [94, 138], equip: 'db2', dur: 1.2,
    frames: [
      {},
      { torso: 178, th1: 78, sh1: -6, th2: -12, sh2: -78 },
    ],
    cues: ['Dê um passo para trás e desça o joelho', 'Joelho da frente alinhado com o pé', 'Volte empurrando com o calcanhar da frente'],
  },
  'rosca-direta': {
    name: 'Rosca direta',
    muscles: ['arm'],
    root: 'ankle', at: [80, 138], equip: 'db2', dur: 1,
    frames: [
      { ua1: 2, fa1: 4, ua2: 2, fa2: 4 },
      { ua1: -6, fa1: 155, ua2: -6, fa2: 155 },
    ],
    cues: ['Cotovelos colados ao corpo', 'Suba sem balançar o tronco', 'Desça devagar'],
  },
  'elevacao-lateral': {
    name: 'Elevação lateral',
    muscles: ['delt'],
    view: 'front', at: [80, 88], equip: 'db2', dur: 1.1,
    pose: { th1: -4, sh1: -4, th2: 4, sh2: 4 },
    frames: [
      { ua1: -10, fa1: -12, ua2: 10, fa2: 12 },
      { ua1: -86, fa1: -92, ua2: 86, fa2: 92 },
    ],
    cues: ['Cotovelos levemente dobrados', 'Suba até a altura dos ombros', 'Controle a descida'],
  },
  'abdominal-bicicleta': {
    name: 'Abdominal bicicleta',
    muscles: ['abs'],
    at: [96, 128], dur: 0.8,
    pose: { torso: -112, ua1: 163, fa1: -55, ua2: 155, fa2: -60 },
    frames: [
      { torso: -114, th1: 165, sh1: 85, th2: 95, sh2: 92 },
      { torso: -110, th1: 95, sh1: 92, th2: 165, sh2: 85 },
    ],
    cues: ['Cotovelo em direção ao joelho oposto', 'Estenda bem a outra perna', 'Lombar colada no chão'],
  },
  'abdominal-infra': {
    name: 'Abdominal infra',
    muscles: ['abs', 'hipflex'],
    at: [92, 130], dur: 1.2,
    pose: { torso: -90, ua1: 90, fa1: 90, ua2: 90, fa2: 90 },
    frames: [
      { th1: 93, sh1: 93, th2: 93, sh2: 93 },
      { th1: 178, sh1: 178, th2: 178, sh2: 178 },
    ],
    cues: ['Mãos ao lado do quadril', 'Suba as pernas estendidas até 90°', 'Desça sem encostar os pés no chão'],
  },
  'prancha': {
    name: 'Prancha',
    muscles: ['core'],
    at: [92, 124], dur: 2.2, plant: ['feet', 'hands'],
    pose: { torso: -100, ua1: 0, fa1: -90, ua2: 0, fa2: -90, th1: 77, sh1: 77, th2: 77, sh2: 77, foot: 2 },
    frames: [{}, { hip: [92, 122.5] }],
    cues: ['Cotovelos abaixo dos ombros', 'Corpo em linha reta, glúteo contraído', 'Respire, não prenda o ar'],
  },

  /* ---------- Treino B ---------- */
  'marcha-joelhos': {
    name: 'Marcha com joelhos elevados',
    muscles: ['hipflex', 'quad', 'calf'],
    at: [80, 88], dur: 0.32, cycle: true,
    frames: [
      { ua1: 0, fa1: 80, ua2: 0, fa2: 80 },
      { th1: 92, sh1: 0, ua1: -35, fa1: 55, ua2: 38, fa2: 125 },
      { ua1: 0, fa1: 80, ua2: 0, fa2: 80 },
      { th2: 92, sh2: 0, ua1: 38, fa1: 125, ua2: -35, fa2: 55 },
      { ua1: 0, fa1: 80, ua2: 0, fa2: 80 },
    ],
    cues: ['Suba os joelhos até a altura do quadril', 'Braços acompanham, alternando com as pernas', 'Tronco alto, ritmo constante'],
  },
  'mobilidade-tornozelo-quadril': {
    name: 'Mobilidade de tornozelo e quadril',
    muscles: ['calf', 'glute'],
    root: 'ankle', at: [84, 138], dur: 1.4,
    pose: { ua1: 80, fa1: 85, ua2: 80, fa2: 85 },
    frames: [
      {},
      { torso: 165, th1: 55, sh1: -32, th2: 55, sh2: -32 },
    ],
    cues: ['Leve os joelhos à frente dos dedos sem tirar o calcanhar do chão', 'Volte e repita, depois faça círculos amplos com o quadril', 'Movimento suave, sem forçar'],
  },
  'open-book': {
    name: 'Rotação torácica (Open Book)',
    muscles: ['back', 'chest'],
    at: [98, 133], dur: 0.9, cycle: true,
    pose: { torso: -90, th1: 86, sh1: 96, th2: 90, sh2: 98, foot: 100, ua2: 110, fa2: 110, k2: 0.25 },
    frames: [
      { ua1: 115, fa1: 115, k1: 0.25 },
      { ua1: 115, fa1: 115, k1: 0.25 },
      { ua1: 180, fa1: 180, k1: 1 },
      { ua1: 200, fa1: 200, k1: 0.55 },
      { ua1: 200, fa1: 200, k1: 0.55 },
      { ua1: 180, fa1: 180, k1: 1 },
      { ua1: 115, fa1: 115, k1: 0.25 },
    ],
    cues: ['Deitado de lado, joelhos dobrados e braços estendidos à frente', 'Abra o braço de cima para o lado, passando pelo teto, até o outro lado', 'Gire o peito junto e olhe para a mão · metade do tempo de cada lado'],
  },


  'agachamento-sumo': {
    name: 'Agachamento sumô',
    muscles: ['quad', 'glute'],
    view: 'front', at: [80, 90.5], equip: 'kb', dur: 1.2, plant: ['feet'],
    pose: { ua1: 16, fa1: 16, ua2: -16, fa2: -16 },
    frames: [
      { th1: -18, sh1: -18, th2: 18, sh2: 18 },
      { hip: [80, 104], th1: -60, sh1: 14.5, th2: 60, sh2: -14.5 },
    ],
    cues: ['Pés bem afastados e apontados para fora', 'Kettlebell pendurado entre as pernas, braços soltos', 'Desça com os joelhos abrindo na direção dos pés, tronco alto'],
  },
  'ponte-supino': {
    name: 'Elevação pélvica + supino',
    muscles: ['glute', 'chest', 'arm'],
    at: [96, 131], equip: 'db2', dur: 1.3, plant: ['feet'],
    pose: { torso: -90, th1: 140, sh1: 25, th2: 132, sh2: 22 },
    frames: [
      { ua1: 95, fa1: 178, ua2: 95, fa2: 178 },
      { hip: [96, 117], torso: -65, th1: 107, sh1: 6, th2: 103, sh2: 9, ua1: 180, fa1: 180, ua2: 180, fa2: 180 },
    ],
    cues: ['Deitado, pés no chão e halteres na altura do peito', 'Suba o quadril e empurre os halteres ao mesmo tempo', 'Aperte o glúteo em cima e desça tudo junto, devagar'],
  },
  'crucifixo-inverso': {
    name: 'Crucifixo inverso inclinado',
    muscles: ['back', 'delt'],
    view: 'front', at: [80, 88], equip: 'db2', dur: 1.2,
    pose: { kt: 0.55, th1: -5, sh1: -2, th2: 5, sh2: 2 },
    frames: [
      { ua1: -6, fa1: -10, ua2: 6, fa2: 10 },
      { ua1: -88, fa1: -96, ua2: 88, fa2: 96 },
    ],
    cues: ['Tronco inclinado à frente, coluna reta e joelhos levemente dobrados', 'Abra os braços para os lados até a altura do peito', 'Cotovelos levemente dobrados, junte as escápulas em cima'],
  },

  'rosca-martelo': {
    name: 'Rosca martelo',
    muscles: ['arm'],
    root: 'ankle', at: [80, 138], equip: 'db2', grip: 'neutral', dur: 1,
    frames: [
      { ua1: 2, fa1: 4, ua2: 2, fa2: 4 },
      { ua1: -6, fa1: 150, ua2: -6, fa2: 150 },
    ],
    cues: ['Pegada neutra, palmas viradas uma para a outra', 'Cotovelos colados ao corpo, sem balançar', 'Desça devagar'],
  },
  'flexao-fechada': {
    name: 'Flexão com pegada fechada',
    muscles: ['chest', 'arm'],
    at: [106, 112], dur: 1.2, plant: ['feet', 'hands'],
    pose: { foot: 2 },
    frames: [
      { torso: -117.7, th1: 62.3, sh1: 62.3, th2: 62.3, sh2: 62.3, ua1: 0, fa1: 0, ua2: 0, fa2: 0 },
      { hip: [101, 126.3], torso: -100, th1: 80, sh1: 80, th2: 80, sh2: 80, ua1: 89, fa1: -39, ua2: 89, fa2: -39 },
    ],
    cues: ['Mãos abaixo dos ombros, mais juntas que o normal', 'Cotovelos raspando o corpo na descida', 'Corpo em linha reta · se precisar, apoie os joelhos'],
  },
  'triceps-coice': {
    name: 'Tríceps coice',
    muscles: ['tri1'],
    at: [82, 88], equip: 'db1', props: ['bench'], dur: 1,
    pose: { torso: 100, ua2: 20, fa2: 20, th1: 12, sh1: -4, th2: -14, sh2: -6, ua1: -78 },
    frames: [
      { fa1: 2 },
      { fa1: -80 },
    ],
    cues: ['Apoie uma mão, braço de trabalho colado ao corpo', 'Estenda o cotovelo para trás até o braço ficar reto', 'Só o antebraço se mexe · faça um lado, depois o outro'],
  },
  'russian-twist': {
    name: 'Russian twist',
    muscles: ['abs'],
    at: [86, 135], dur: 0.8,
    pose: { torso: -150, th1: 125, sh1: 50, th2: 120, sh2: 52 },
    frames: [
      { ua1: 120, fa1: 60, ua2: 124, fa2: 64 },
      { torso: -146, ua1: 60, fa1: 60, ua2: 64, fa2: 64 },
    ],
    cues: ['Sentado, tronco inclinado para trás e pés fora do chão', 'Gire o tronco levando as mãos de um lado ao outro', 'Abdômen firme · se precisar, apoie os calcanhares'],
  },
  'prancha-lateral': {
    name: 'Prancha lateral',
    muscles: ['core'],
    view: 'front', at: [96, 118], dur: 2.2, plant: ['feet', 'hand1'],
    pose: { torso: -110, th1: 70, sh1: 70, th2: 70, sh2: 70, ua1: 0, fa1: -90, ua2: 172, fa2: 172 },
    frames: [{}, { hip: [96, 119.5] }],
    cues: ['Antebraço no chão, cotovelo abaixo do ombro', 'Quadril alto, corpo em linha reta', 'Metade do tempo de cada lado'],
  },
};
