import type { GrammarTopic } from './types'

/** Grammar topics A2+ → B2 that complete the roadmap. Same 8-part structure as grammar.ts. */

export const G_PREPOSITIONS: GrammarTopic = {
  id: 'g-prepositions',
  title: 'Prepositions (time & place)',
  titleEs: 'Preposiciones de tiempo y lugar: in, on, at',
  level: 'A2+',
  objective: 'Elegir bien in / on / at para hablar de horas, días, meses y lugares, sin traducir "en" siempre como "in".',
  explanation: [
    'En español "en" sirve para casi todo. En inglés depende de qué tan específico es el momento o el lugar: in (general) → on (más específico) → at (punto exacto).',
    'Tiempo: at + hora (at 7 o’clock, at night, at the weekend en inglés británico); on + día o fecha (on Monday, on May 5th, on my birthday); in + mes, año, estación o parte del día (in July, in 2025, in the morning).',
    'Lugar: in = dentro de algo (in the kitchen, in Bogotá, in a car); on = sobre una superficie o en una línea (on the table, on the wall, on the bus, on the second floor); at = un punto o lugar de actividad (at home, at work, at the bus stop, at the party).',
  ],
  structure: [
    { label: 'Tiempo', form: 'at + hora · on + día/fecha · in + mes/año/estación/parte del día' },
    { label: 'Lugar', form: 'in + espacio cerrado/ciudad/país · on + superficie/piso/transporte público · at + punto/actividad' },
    { label: 'Sin preposición', form: 'next week, last year, this morning, tomorrow, every day' },
  ],
  examples: [
    { en: 'The meeting is at 9:30 on Monday.', es: 'La reunión es a las 9:30 el lunes.' },
    { en: 'I was born in 1998, in Cali.', es: 'Nací en 1998, en Cali.' },
    { en: "She's at work, but her laptop is on the table.", es: 'Ella está en el trabajo, pero su portátil está sobre la mesa.' },
    { en: 'We live on the fourth floor.', es: 'Vivimos en el cuarto piso.' },
  ],
  usage: ['Citas y horarios', 'Decir dónde estás', 'Contar cuándo pasó algo', 'Dar direcciones'],
  commonErrors: [
    { wrong: 'See you in Monday.', right: 'See you on Monday.', why: 'Los días llevan on.' },
    { wrong: 'I arrive in 8 p.m.', right: 'I arrive at 8 p.m.', why: 'Las horas llevan at.' },
    { wrong: "I'll call you on next week.", right: "I'll call you next week.", why: 'Con next / last / this / every no se usa preposición.' },
  ],
  vocabIds: ['w-rush-hour', 'w-neighborhood', 'v-on-my-way', 'v-schedule'],
  comprehension: [
    { kind: 'mc', id: 'pr-c1', level: 'A2+', prompt: 'Which one is the MOST specific?', options: ['in July', 'on July 3rd', 'at 3 p.m. on July 3rd'], answer: 2, explain: 'in (general) → on (día) → at (hora exacta).' },
    { kind: 'mc', id: 'pr-c2', level: 'A2+', prompt: '"I\'m at the bus stop." Where is the person?', options: ['Dentro del bus', 'En el punto donde se espera el bus', 'Encima del bus'], answer: 1, explain: 'at = un punto concreto. Dentro del bus sería "on the bus".' },
  ],
  practice: [
    { kind: 'gap', id: 'pr-p1', level: 'A2+', sentence: 'My class starts ___ 6:30.', answers: ['at'], tag: 'prep_time', explain: 'Hora exacta → at.' },
    { kind: 'gap', id: 'pr-p2', level: 'A2+', sentence: 'We usually travel ___ December.', answers: ['in'], tag: 'prep_time', explain: 'Mes → in.' },
    { kind: 'gap', id: 'pr-p3', level: 'A2+', sentence: 'The party is ___ Saturday night.', answers: ['on'], tag: 'prep_time', explain: 'Día (aunque diga night) → on Saturday night.' },
    { kind: 'mc', id: 'pr-p4', level: 'A2+', prompt: 'Your phone is ___ the sofa.', options: ['in', 'on', 'at'], answer: 1, tag: 'prep_place', explain: 'Sobre una superficie → on.' },
    { kind: 'mc', id: 'pr-p5', level: 'A2+', prompt: "I can't talk now, I'm ___ a meeting.", options: ['on', 'at', 'in'], answer: 2, tag: 'prep_place', explain: 'in a meeting (dentro de la reunión). También se dice "at work".' },
    { kind: 'translate', id: 'pr-p6', level: 'A2+', es: 'Estoy en casa.', answers: ["i'm at home", 'i am at home'], tag: 'prep_place', explain: 'at home (sin "the"). "In my house" también existe, pero "at home" es lo natural.' },
  ],
  production: {
    promptEs: 'Describe tu semana: escribe 3 oraciones con una hora, un día y un lugar (in / on / at).',
    checklist: ['¿Usaste at con la hora?', '¿Usaste on con el día?', '¿Elegiste in / at para el lugar según si es un espacio o un punto?'],
    model: "On Mondays I'm at work from 8 to 5. In the evening I study English at home. On Saturday mornings I play soccer in the park.",
  },
  check: [
    { kind: 'gap', id: 'pr-k1', level: 'A2+', sentence: "I'll see you ___ my birthday.", answers: ['on'], tag: 'prep_time', explain: 'Fecha especial / día → on.' },
    { kind: 'gap', id: 'pr-k2', level: 'A2+', sentence: 'She lives ___ Medellín.', answers: ['in'], tag: 'prep_place', explain: 'Ciudad → in.' },
    { kind: 'mc', id: 'pr-k3', level: 'A2+', prompt: 'Choose the correct sentence.', options: ['I have class in next Monday.', 'I have class next Monday.', 'I have class on next Monday.'], answer: 1, tag: 'prep_time', explain: 'next Monday no lleva preposición.' },
    { kind: 'translate', id: 'pr-k4', level: 'A2+', es: 'Estoy en el bus.', answers: ["i'm on the bus", 'i am on the bus'], tag: 'prep_place', explain: 'Transporte público → on the bus / on the train / on the plane (pero in a car / in a taxi).' },
  ],
  sayIt: [
    { es: 'La reunión es a las diez el martes.', answers: ['the meeting is at ten on tuesday', 'the meeting is on tuesday at ten'] },
    { es: 'Vivo en el tercer piso.', answers: ['i live on the third floor'] },
    { es: 'Nos vemos el viernes.', answers: ['see you on friday', 'see you friday'] },
  ],
}

export const G_PAST_CONTINUOUS: GrammarTopic = {
  id: 'g-past-continuous',
  title: 'Past Continuous',
  titleEs: 'Pasado continuo: lo que estaba pasando',
  level: 'A2+',
  objective: 'Contar historias combinando una acción en progreso (was/were + -ing) con una acción corta que la interrumpe (Past Simple).',
  explanation: [
    'El Past Continuous (was/were + -ing) describe algo que estaba en progreso en un momento del pasado: At 8 p.m. I was cooking. Equivale a "estaba cocinando".',
    'Se usa mucho junto al Past Simple: la acción larga va en continuo y la acción corta que interrumpe va en pasado simple: I was cooking when the lights went out.',
    'when suele ir con la acción corta (when the phone rang); while va con la acción larga (while I was driving). Recuerda: I/he/she/it → was; you/we/they → were.',
  ],
  structure: [
    { label: 'Afirmativa', form: 'sujeto + was/were + verbo-ing' },
    { label: 'Negativa', form: "sujeto + wasn't / weren't + verbo-ing" },
    { label: 'Pregunta', form: 'Was/Were + sujeto + verbo-ing?' },
    { label: 'Historia', form: 'acción larga (was/were + -ing) + when + acción corta (pasado simple)' },
  ],
  examples: [
    { en: 'I was taking a shower when you called.', es: 'Me estaba bañando cuando llamaste.' },
    { en: 'While we were walking home, it started to rain.', es: 'Mientras caminábamos a casa, empezó a llover.' },
    { en: 'What were you doing at midnight?', es: '¿Qué estabas haciendo a medianoche?' },
    { en: "They weren't listening to the teacher.", es: 'No estaban escuchando a la profesora.' },
  ],
  usage: ['Contar anécdotas', 'Describir la escena de una historia', 'Explicar por qué no contestaste', 'Coartadas: ¿qué hacías a esa hora?'],
  commonErrors: [
    { wrong: 'I was cook when he arrived.', right: 'I was cooking when he arrived.', why: 'Después de was/were va el verbo con -ing.' },
    { wrong: 'They was playing.', right: 'They were playing.', why: 'you/we/they → were.' },
    { wrong: 'When I was watching TV, the phone was ringing.', right: 'When I was watching TV, the phone rang.', why: 'La acción corta que interrumpe va en pasado simple.' },
  ],
  vocabIds: ['w-wake-up', 'v-on-my-way', 'w-get-lost', 'v-delayed'],
  comprehension: [
    { kind: 'mc', id: 'pcn-c1', level: 'A2+', prompt: '"I was reading when the lights went out." Which action was longer?', options: ['reading', 'the lights went out', 'both were short'], answer: 0, explain: 'was reading = acción en progreso; went out = acción corta que la interrumpe.' },
    { kind: 'mc', id: 'pcn-c2', level: 'A2+', prompt: '"What were you doing at 10?" means…', options: ['¿Qué hiciste a las 10?', '¿Qué estabas haciendo a las 10?', '¿Qué vas a hacer a las 10?'], answer: 1, explain: 'were + doing = estabas haciendo.' },
  ],
  practice: [
    { kind: 'gap', id: 'pcn-p1', level: 'A2+', sentence: 'At 7 a.m. I ___ (sleep).', answers: ['was sleeping'], tag: 'past_continuous_form', explain: 'I → was + sleeping.' },
    { kind: 'gap', id: 'pcn-p2', level: 'A2+', sentence: 'My parents ___ (watch) the news when I got home.', answers: ['were watching'], tag: 'past_continuous_form', explain: 'They → were + watching.' },
    { kind: 'gap', id: 'pcn-p3', level: 'A2+', sentence: 'I was driving to work when I ___ (see) the accident.', answers: ['saw'], tag: 'when_while', explain: 'Acción corta → pasado simple: saw.' },
    { kind: 'mc', id: 'pcn-p4', level: 'A2+', prompt: '___ I was cooking, my brother set the table.', options: ['While', 'When', 'During'], answer: 0, tag: 'when_while', explain: 'while + acción larga en progreso. "During" va con un sustantivo (during dinner).' },
    { kind: 'order', id: 'pcn-p5', level: 'A2+', es: '¿Qué estabas haciendo cuando te llamé?', words: ['What', 'were', 'you', 'doing', 'when', 'I', 'called'], tag: 'question_order', explain: 'What + were + you + doing + when + pasado simple.' },
    { kind: 'translate', id: 'pcn-p6', level: 'A2+', es: 'No estábamos escuchando.', answers: ["we weren't listening", 'we were not listening'], tag: 'past_continuous_form', explain: "We → weren't + listening." },
  ],
  production: {
    promptEs: 'Cuenta una pequeña anécdota (3–4 oraciones): qué estabas haciendo y qué pasó de repente.',
    checklist: ['¿Usaste was/were + -ing para la escena?', '¿La acción que interrumpe está en pasado simple?', '¿Usaste when o while?'],
    model: 'Last Sunday I was walking in the park with my dog. Suddenly it started to rain. While we were running home, I dropped my phone in a puddle.',
  },
  check: [
    { kind: 'gap', id: 'pcn-k1', level: 'A2+', sentence: 'She ___ (not / work) yesterday at 3; she was at the doctor.', answers: ["wasn't working", 'was not working'], tag: 'past_continuous_form', explain: "She → wasn't + working." },
    { kind: 'mc', id: 'pcn-k2', level: 'A2+', prompt: 'Choose the correct sentence.', options: ['I was studying when you were calling.', 'I was studying when you called.', 'I studied when you were call.'], answer: 1, tag: 'when_while', explain: 'Larga en continuo, corta en pasado simple.' },
    { kind: 'gap', id: 'pcn-k3', level: 'A2+', sentence: '___ you sleeping when I sent the message?', answers: ['were'], tag: 'past_continuous_form', explain: 'You → Were you…?' },
    { kind: 'translate', id: 'pcn-k4', level: 'A2+', es: 'Estaba lloviendo cuando salimos.', answers: ['it was raining when we left', 'it was raining when we went out'], tag: 'subject_omission', explain: 'No olvides "it": It was raining.' },
  ],
  sayIt: [
    { es: 'Estaba cocinando cuando llegaste.', answers: ['i was cooking when you arrived', 'i was cooking when you got here', 'i was cooking when you came'] },
    { es: '¿Qué estabas haciendo anoche?', answers: ['what were you doing last night'] },
    { es: 'Mientras caminaba, empezó a llover.', answers: ['while i was walking it started to rain', 'while i was walking it started raining'] },
  ],
}

export const G_MODALS: GrammarTopic = {
  id: 'g-modals',
  title: 'Modal Verbs',
  titleEs: 'Verbos modales: can, could, should, must, have to, might',
  level: 'B1',
  objective: 'Dar consejos, hablar de obligación, posibilidad y permiso con el modal correcto y el verbo en forma base.',
  explanation: [
    'Los modales (can, could, should, must, might, will, would) van siempre seguidos del verbo en forma base, sin "to" y sin -s: She can swim (no "She cans swim" ni "can to swim").',
    'Significados clave: can = poder/saber; could = podía o petición educada (Could you help me?); should = consejo (deberías); must = obligación fuerte o deducción (debe de ser); might = quizás.',
    'have to no es modal puro (lleva do/does): You have to wear a uniform / Do you have to work tomorrow? Ojo: don’t have to = no es necesario, pero mustn’t = está prohibido.',
  ],
  structure: [
    { label: 'Afirmativa', form: 'sujeto + modal + verbo base' },
    { label: 'Negativa', form: "sujeto + modal + not + verbo base (can't, shouldn't, mustn't)" },
    { label: 'Pregunta', form: 'Modal + sujeto + verbo base? (Can you…? Should I…?)' },
    { label: 'Obligación', form: 'have to / has to + verbo base · Do/Does + sujeto + have to…?' },
  ],
  examples: [
    { en: 'You should drink more water.', es: 'Deberías tomar más agua.' },
    { en: 'Could you speak more slowly, please?', es: '¿Podrías hablar más despacio, por favor?' },
    { en: "You don't have to come if you're tired.", es: 'No tienes que venir si estás cansado.' },
    { en: 'It might rain later, so take an umbrella.', es: 'Puede que llueva más tarde, así que lleva paraguas.' },
  ],
  usage: ['Dar y pedir consejos', 'Peticiones educadas', 'Reglas del trabajo o de un lugar', 'Hablar de planes inseguros'],
  commonErrors: [
    { wrong: 'You should to study.', right: 'You should study.', why: 'Después de un modal no va "to".' },
    { wrong: 'She can speaks English.', right: 'She can speak English.', why: 'Los modales no llevan -s y el verbo va en base.' },
    { wrong: "You mustn't pay, it's free.", right: "You don't have to pay, it's free.", why: "mustn't = prohibido; don't have to = no es necesario." },
  ],
  vocabIds: ['v-supposed-to', 'v-pay-attention', 'w-take-your-time', 'w-unless'],
  comprehension: [
    { kind: 'mc', id: 'md-c1', level: 'B1', prompt: '"You don\'t have to bring food." What does it mean?', options: ['Está prohibido traer comida', 'No es necesario traer comida', 'Deberías traer comida'], answer: 1, explain: "don't have to = no es obligatorio." },
    { kind: 'mc', id: 'md-c2', level: 'B1', prompt: '"She might come to the party." How sure is it?', options: ['100% seguro', 'Es posible, no seguro', 'Imposible'], answer: 1, explain: 'might = quizás / puede que.' },
  ],
  practice: [
    { kind: 'mc', id: 'md-p1', level: 'B1', prompt: "You look tired. You ___ go to bed early.", options: ['should', 'must to', 'might to', 'can to'], answer: 0, tag: 'modal_meaning', explain: 'Consejo → should + verbo base.' },
    { kind: 'mc', id: 'md-p2', level: 'B1', prompt: 'You ___ smoke here. It\'s a hospital.', options: ["don't have to", "mustn't", "might not", "shouldn't to"], answer: 1, tag: 'modal_meaning', explain: "Prohibición → mustn't." },
    { kind: 'gap', id: 'md-p3', level: 'B1', sentence: 'My brother ___ (can / play) the guitar very well.', answers: ['can play'], tag: 'modal_form', explain: 'can + play (sin -s).' },
    { kind: 'gap', id: 'md-p4', level: 'B1', sentence: '___ you open the window, please?', answers: ['could', 'can', 'would'], tag: 'modal_meaning', explain: 'Petición educada → Could you…? (Can/Would también valen).' },
    { kind: 'gap', id: 'md-p5', level: 'B1', sentence: 'She ___ (have to) wear a uniform at work.', answers: ['has to'], tag: 'modal_form', explain: 'She → has to.' },
    { kind: 'translate', id: 'md-p6', level: 'B1', es: 'No deberías trabajar tanto.', answers: ["you shouldn't work so much", 'you should not work so much', "you shouldn't work that much", "you shouldn't work so hard"], tag: 'modal_form', explain: "shouldn't + verbo base." },
  ],
  production: {
    promptEs: 'Un amigo quiere mejorar su inglés. Escríbele 3 consejos y una regla (should / have to / mustn’t / might).',
    checklist: ['¿El verbo después del modal está en forma base y sin "to"?', '¿Usaste should para consejo?', '¿Distinguiste mustn’t (prohibido) de don’t have to (no necesario)?'],
    model: "You should listen to podcasts every day. You have to practice speaking, not only reading. You shouldn't translate every word. You might enjoy watching series with English subtitles.",
  },
  check: [
    { kind: 'mc', id: 'md-k1', level: 'B1', prompt: 'Choose the correct sentence.', options: ['He must to finish today.', 'He musts finish today.', 'He must finish today.'], answer: 2, tag: 'modal_form', explain: 'must + verbo base.' },
    { kind: 'gap', id: 'md-k2', level: 'B1', sentence: 'Tomorrow is a holiday, so we ___ (not / have to) work.', answers: ["don't have to", 'do not have to'], tag: 'modal_meaning', explain: "No es necesario → don't have to." },
    { kind: 'translate', id: 'md-k3', level: 'B1', es: '¿Puedes ayudarme?', answers: ['can you help me', 'could you help me'], tag: 'modal_form', explain: 'Can/Could + you + help me?' },
    { kind: 'mc', id: 'md-k4', level: 'B1', prompt: "Take a jacket. It ___ be cold tonight.", options: ['might', 'must to', 'has to', 'should to'], answer: 0, tag: 'modal_meaning', explain: 'Posibilidad → might.' },
  ],
  sayIt: [
    { es: 'Deberías descansar.', answers: ['you should rest', 'you should get some rest', 'you should take a rest'] },
    { es: '¿Podrías repetir, por favor?', answers: ['could you repeat please', 'could you repeat that please', 'can you repeat please', 'could you say that again please'] },
    { es: 'No tienes que pagar.', answers: ["you don't have to pay", 'you do not have to pay'] },
  ],
}

export const G_CONNECTORS: GrammarTopic = {
  id: 'g-connectors',
  title: 'Connectors',
  titleEs: 'Conectores: unir ideas como un hablante B1',
  level: 'B1',
  objective: 'Unir ideas con because, so, but, although, however, because of y so that, con la puntuación y la estructura correctas.',
  explanation: [
    'Los conectores hacen que hables y escribas en párrafos en vez de frases sueltas. Se agrupan por función: causa (because, because of, since), resultado (so, that’s why), contraste (but, although, however, even though) y propósito (to, so that).',
    'because va seguido de una oración (because it was late); because of va seguido de un sustantivo (because of the traffic).',
    'although une dos ideas en la misma oración (Although it was expensive, I bought it). however empieza una oración nueva o va tras punto y coma, con coma después: It was expensive. However, I bought it.',
  ],
  structure: [
    { label: 'Causa', form: 'because + sujeto + verbo · because of + sustantivo' },
    { label: 'Resultado', form: 'idea, so + resultado' },
    { label: 'Contraste', form: 'Although + oración, oración · Oración. However, oración.' },
    { label: 'Propósito', form: 'to + verbo · so that + sujeto + can/could' },
  ],
  examples: [
    { en: "I'm learning English because I want a better job.", es: 'Estoy aprendiendo inglés porque quiero un mejor trabajo.' },
    { en: 'The flight was delayed because of the storm.', es: 'El vuelo se retrasó por la tormenta.' },
    { en: 'Although I was tired, I went to the gym.', es: 'Aunque estaba cansado, fui al gimnasio.' },
    { en: 'I save money every month so that I can travel.', es: 'Ahorro dinero cada mes para poder viajar.' },
  ],
  usage: ['Dar opiniones con razones', 'Escribir correos y párrafos', 'Contar historias con orden', 'Exámenes de speaking y writing'],
  commonErrors: [
    { wrong: 'I stayed home because the rain.', right: 'I stayed home because of the rain.', why: 'Antes de un sustantivo se usa because of.' },
    { wrong: 'Although it was cheap, but I didn’t buy it.', right: "Although it was cheap, I didn't buy it.", why: 'No se usa although y but en la misma oración.' },
    { wrong: 'I went to the store for buy milk.', right: 'I went to the store to buy milk.', why: 'Propósito con verbo → to + verbo, no "for".' },
  ],
  vocabIds: ['v-however', 'v-although', 'v-because-of', 'v-so', 'w-even-though', 'w-so-that'],
  comprehension: [
    { kind: 'mc', id: 'cn-c1', level: 'B1', prompt: '"It was raining, so we stayed home." What does "so" show?', options: ['Una causa', 'Un resultado', 'Un contraste'], answer: 1, explain: 'so introduce el resultado (por eso).' },
    { kind: 'mc', id: 'cn-c2', level: 'B1', prompt: 'Which connector shows contrast?', options: ['because', 'so that', 'however'], answer: 2, explain: 'however = sin embargo.' },
  ],
  practice: [
    { kind: 'mc', id: 'cn-p1', level: 'B1', prompt: 'The match was cancelled ___ the rain.', options: ['because', 'because of', 'so', 'although'], answer: 1, tag: 'connector_use', explain: '"the rain" es sustantivo → because of.' },
    { kind: 'mc', id: 'cn-p2', level: 'B1', prompt: '___ she studied a lot, she failed the exam.', options: ['Although', 'However', 'Because', 'So'], answer: 0, tag: 'connector_use', explain: 'Contraste dentro de la misma oración → Although.' },
    { kind: 'gap', id: 'cn-p3', level: 'B1', sentence: 'I was hungry, ___ I made a sandwich.', answers: ['so'], tag: 'connector_use', explain: 'Resultado → so.' },
    { kind: 'gap', id: 'cn-p4', level: 'B1', sentence: 'The hotel was nice. ___, it was too far from the center.', answers: ['however'], tag: 'connector_use', explain: 'Nueva oración con contraste → However, …' },
    { kind: 'gap', id: 'cn-p5', level: 'B1', sentence: 'I went to the bank ___ get some cash.', answers: ['to'], tag: 'connector_use', explain: 'Propósito con verbo → to + verbo (no "for get").' },
    { kind: 'translate', id: 'cn-p6', level: 'B1', es: 'Me quedé en casa porque estaba enfermo.', answers: ['i stayed home because i was sick', 'i stayed at home because i was sick', 'i stayed home because i was ill'], tag: 'connector_use', explain: 'because + oración completa.' },
  ],
  production: {
    promptEs: '¿Es mejor vivir en la ciudad o en el campo? Escribe 4 oraciones con tu opinión usando because, although/however y so.',
    checklist: ['¿Usaste because + oración o because of + sustantivo?', '¿Incluiste un contraste con although o however?', '¿Usaste so para un resultado?'],
    model: "I prefer living in the city because there are more jobs. Although it's noisy, there's always something to do. However, rent is expensive, so I share an apartment.",
  },
  check: [
    { kind: 'mc', id: 'cn-k1', level: 'B1', prompt: 'Choose the correct sentence.', options: ['Although it was late, but we kept working.', 'Although it was late, we kept working.', 'However it was late, we kept working.'], answer: 1, tag: 'connector_use', explain: 'Although + oración, oración (sin but).' },
    { kind: 'gap', id: 'cn-k2', level: 'B1', sentence: "I'm saving money ___ that I can buy a motorcycle.", answers: ['so'], tag: 'connector_use', explain: 'so that + sujeto + can = para que / para poder.' },
    { kind: 'mc', id: 'cn-k3', level: 'B1', prompt: 'We arrived late ___ the traffic.', options: ['because', 'because of', 'so', 'although'], answer: 1, tag: 'connector_use', explain: 'Sustantivo → because of.' },
    { kind: 'translate', id: 'cn-k4', level: 'B1', es: 'Estaba cansado, así que me fui a dormir.', answers: ['i was tired so i went to sleep', 'i was tired so i went to bed'], tag: 'connector_use', explain: 'Resultado → so.' },
  ],
  sayIt: [
    { es: 'Aunque estaba lloviendo, salimos.', answers: ['although it was raining we went out', 'even though it was raining we went out', 'although it was raining we left'] },
    { es: 'Llegué tarde por el tráfico.', answers: ['i arrived late because of the traffic', 'i was late because of the traffic', 'i got there late because of the traffic'] },
    { es: 'Estudio inglés para conseguir un mejor trabajo.', answers: ['i study english to get a better job', "i'm studying english to get a better job", 'i study english so that i can get a better job'] },
  ],
}

export const G_CONDITIONALS: GrammarTopic = {
  id: 'g-conditionals',
  title: 'Conditionals (0, 1, 2)',
  titleEs: 'Condicionales: si pasa esto…',
  level: 'B1',
  objective: 'Usar el condicional 0 (verdades), 1 (situaciones reales futuras) y 2 (situaciones imaginarias) sin poner "will" después de "if".',
  explanation: [
    'Condicional 0 (hechos generales): If + presente, presente. If you heat ice, it melts.',
    'Condicional 1 (algo real y posible en el futuro): If + presente, will + verbo. If it rains tomorrow, I will stay home. ¡Ojo! Después de if NO va will: "If it will rain" es incorrecto, aunque en español digamos "si llueve".',
    'Condicional 2 (algo imaginario o poco probable ahora): If + pasado, would + verbo. If I had more money, I would travel. Con be se usa were para todas las personas, sobre todo en "If I were you, I would…" (yo que tú…).',
  ],
  structure: [
    { label: 'Cero', form: 'If + presente simple, presente simple' },
    { label: 'Primero', form: 'If + presente simple, will / can / might + verbo base' },
    { label: 'Segundo', form: 'If + pasado simple, would / could + verbo base' },
    { label: 'Consejo', form: "If I were you, I would / I'd + verbo base" },
  ],
  examples: [
    { en: "If you don't sleep, you feel terrible.", es: 'Si no duermes, te sientes fatal.' },
    { en: "If I finish early, I'll call you.", es: 'Si termino temprano, te llamo.' },
    { en: 'If I lived near the beach, I would swim every day.', es: 'Si viviera cerca de la playa, nadaría todos los días.' },
    { en: "If I were you, I wouldn't buy that phone.", es: 'Yo que tú, no compraría ese teléfono.' },
  ],
  usage: ['Planes que dependen de algo', 'Dar consejos (If I were you…)', 'Imaginar situaciones', 'Advertencias y promesas'],
  commonErrors: [
    { wrong: 'If it will rain, I will stay home.', right: 'If it rains, I will stay home.', why: 'Después de if va presente, no will.' },
    { wrong: 'If I would have money, I would buy a car.', right: 'If I had money, I would buy a car.', why: 'En el condicional 2, después de if va pasado simple.' },
    { wrong: 'If I am you, I would go.', right: 'If I were you, I would go.', why: 'Situación imaginaria → If I were you.' },
  ],
  vocabIds: ['w-unless', 'w-as-soon-as', 'v-it-depends', 'w-afford'],
  comprehension: [
    { kind: 'mc', id: 'cd-c1', level: 'B1', prompt: '"If I won the lottery, I would buy a house." Is it real or imaginary?', options: ['Real y probable', 'Imaginario / poco probable', 'Ya pasó'], answer: 1, explain: 'If + pasado, would = situación imaginaria.' },
    { kind: 'mc', id: 'cd-c2', level: 'B1', prompt: '"If I were you, I\'d talk to her." The speaker is…', options: ['Dando un consejo', 'Contando un recuerdo', 'Haciendo una pregunta'], answer: 0, explain: 'If I were you = yo que tú → consejo.' },
  ],
  practice: [
    { kind: 'gap', id: 'cd-p1', level: 'B1', sentence: 'If it ___ (rain) tomorrow, we will cancel the trip.', answers: ['rains'], tag: 'conditional_form', explain: 'Condicional 1: if + presente (rains), no "will rain".' },
    { kind: 'gap', id: 'cd-p2', level: 'B1', sentence: 'If you study every day, you ___ (pass) the exam.', answers: ['will pass'], tag: 'conditional_form', explain: 'Resultado futuro → will + pass.' },
    { kind: 'gap', id: 'cd-p3', level: 'B1', sentence: 'If I ___ (have) a car, I would drive to the coast.', answers: ['had'], tag: 'second_conditional', explain: 'Condicional 2: if + pasado → had.' },
    { kind: 'gap', id: 'cd-p4', level: 'B1', sentence: 'If she spoke English, she ___ (get) a better job.', answers: ['would get', 'could get'], tag: 'second_conditional', explain: 'Condicional 2 → would + verbo base.' },
    { kind: 'mc', id: 'cd-p5', level: 'B1', prompt: 'If you heat water to 100°C, it ___.', options: ['boils', 'will boils', 'would boil', 'boiled'], answer: 0, tag: 'conditional_form', explain: 'Hecho científico → condicional 0: presente + presente.' },
    { kind: 'translate', id: 'cd-p6', level: 'B1', es: 'Yo que tú, iría al médico.', answers: ['if i were you i would go to the doctor', "if i were you i'd go to the doctor", 'if i were you i would see a doctor'], tag: 'second_conditional', explain: "If I were you, I would (I'd) + verbo." },
  ],
  production: {
    promptEs: 'Responde: ¿Qué harás si este mes tienes tiempo libre? ¿Qué harías si no tuvieras que trabajar? (2 oraciones de cada tipo).',
    checklist: ['¿Después de if usaste presente (condicional 1) o pasado (condicional 2), nunca will/would?', '¿Usaste will en el resultado real y would en el imaginario?', '¿Pusiste coma cuando la oración empieza con If?'],
    model: "If I have free time this month, I'll visit my grandparents. I'll watch a movie if it rains. If I didn't have to work, I would travel around South America. I would also learn to surf.",
  },
  check: [
    { kind: 'mc', id: 'cd-k1', level: 'B1', prompt: 'Choose the correct sentence.', options: ['If I will see him, I will tell him.', 'If I see him, I will tell him.', 'If I saw him, I will tell him.'], answer: 1, tag: 'conditional_form', explain: 'Condicional 1: if + presente, will + verbo.' },
    { kind: 'gap', id: 'cd-k2', level: 'B1', sentence: 'If I ___ (be) rich, I would help my family.', answers: ['were', 'was'], tag: 'second_conditional', explain: 'Condicional 2 con be → were (was también se oye en conversación).' },
    { kind: 'translate', id: 'cd-k3', level: 'B1', es: 'Si tengo tiempo, te ayudo.', answers: ['if i have time i will help you', "if i have time i'll help you"], tag: 'conditional_form', explain: "En inglés el resultado futuro lleva will: I'll help you." },
    { kind: 'mc', id: 'cd-k4', level: 'B1', prompt: 'What would you do if you ___ the lottery?', options: ['win', 'won', 'will win', 'would win'], answer: 1, tag: 'second_conditional', explain: 'Condicional 2 → if + pasado: won.' },
  ],
  sayIt: [
    { es: 'Si llueve, me quedo en casa.', answers: ['if it rains i will stay home', "if it rains i'll stay home", 'if it rains i stay home', "if it rains i'll stay at home"] },
    { es: 'Si tuviera dinero, viajaría.', answers: ['if i had money i would travel', "if i had money i'd travel"] },
    { es: 'Yo que tú, no lo haría.', answers: ["if i were you i wouldn't do it", 'if i were you i would not do it', "if i were you i wouldn't do that"] },
  ],
}

export const G_PASSIVE: GrammarTopic = {
  id: 'g-passive',
  title: 'Passive Voice',
  titleEs: 'Voz pasiva: cuando importa la acción, no quién la hace',
  level: 'B1+',
  objective: 'Formar la voz pasiva en presente y pasado (is made / was built) y saber cuándo es más natural que la activa.',
  explanation: [
    'Usamos la pasiva cuando no sabemos quién hizo la acción, no importa, o es obvio: My phone was stolen (no sé quién). English is spoken here.',
    'Forma: be (en el tiempo que necesites) + participio pasado. Presente: is/are + participio (Coffee is grown in Colombia). Pasado: was/were + participio (The bridge was built in 1990).',
    'Si quieres decir quién lo hizo, usa by: The book was written by García Márquez. En español a menudo usamos "se": "Se habla inglés" → English is spoken.',
  ],
  structure: [
    { label: 'Presente', form: 'sujeto + am/is/are + participio (+ by…)' },
    { label: 'Pasado', form: 'sujeto + was/were + participio (+ by…)' },
    { label: 'Negativa', form: "isn't / wasn't + participio" },
    { label: 'Con modal', form: 'can / must / will + be + participio' },
  ],
  examples: [
    { en: 'Coffee is grown in many regions of Colombia.', es: 'El café se cultiva en muchas regiones de Colombia.' },
    { en: 'My wallet was stolen on the bus.', es: 'Me robaron la billetera en el bus.' },
    { en: 'The museum was designed by a famous architect.', es: 'El museo fue diseñado por un arquitecto famoso.' },
    { en: 'The results will be sent by email.', es: 'Los resultados se enviarán por correo.' },
  ],
  usage: ['Noticias', 'Procesos (cómo se hace algo)', 'Contar que te pasó algo (fui robado, me despidieron)', 'Textos formales y avisos'],
  commonErrors: [
    { wrong: 'The car was wash yesterday.', right: 'The car was washed yesterday.', why: 'La pasiva necesita participio: washed.' },
    { wrong: 'English speaks here.', right: 'English is spoken here.', why: 'El idioma no habla: se necesita be + participio.' },
    { wrong: 'The house built in 1950.', right: 'The house was built in 1950.', why: 'Falta el verbo be.' },
  ],
  vocabIds: ['w-hire', 'w-get-promoted', 'w-broken', 'w-cancel'],
  comprehension: [
    { kind: 'mc', id: 'pv-c1', level: 'B1+', prompt: '"The window was broken last night." Do we know who broke it?', options: ['Sí, se dice', 'No, no se menciona', 'Fue la ventana misma'], answer: 1, explain: 'Pasiva sin "by" → no se dice quién.' },
    { kind: 'mc', id: 'pv-c2', level: 'B1+', prompt: 'Which sentence is passive?', options: ['They make cars in Japan.', 'Cars are made in Japan.', 'Japan makes many cars.'], answer: 1, explain: 'are + made = be + participio.' },
  ],
  practice: [
    { kind: 'gap', id: 'pv-p1', level: 'B1+', sentence: 'Spanish ___ (speak) in more than 20 countries.', answers: ['is spoken'], tag: 'passive_form', explain: 'Presente pasivo: is + spoken.' },
    { kind: 'gap', id: 'pv-p2', level: 'B1+', sentence: 'This house ___ (build) in 1975.', answers: ['was built'], tag: 'passive_form', explain: 'Pasado pasivo: was + built.' },
    { kind: 'gap', id: 'pv-p3', level: 'B1+', sentence: 'The emails were ___ (send) this morning.', answers: ['sent'], tag: 'passive_participle', explain: 'send → sent (participio irregular).' },
    { kind: 'mc', id: 'pv-p4', level: 'B1+', prompt: 'The thieves ___ by the police.', options: ['caught', 'were caught', 'were catch', 'was catched'], answer: 1, tag: 'passive_form', explain: 'Plural pasado → were + caught.' },
    { kind: 'transform', id: 'pv-p5', level: 'B1+', instruction: 'Pásala a voz pasiva (sin "by").', source: 'Someone stole my bike.', answers: ['my bike was stolen'], tag: 'passive_form', explain: 'My bike + was + stolen.' },
    { kind: 'translate', id: 'pv-p6', level: 'B1+', es: 'El vuelo fue cancelado.', answers: ['the flight was cancelled', 'the flight was canceled', 'the flight has been cancelled'], tag: 'passive_form', explain: 'was + cancelled.' },
  ],
  production: {
    promptEs: 'Explica cómo se produce algo típico de Colombia (café, arepas, panela…) en 3 oraciones en pasiva.',
    checklist: ['¿Usaste be + participio?', '¿El participio es correcto (grown, made, picked…)?', '¿Concordaste is/are con el sujeto?'],
    model: 'Coffee is grown in the mountains. The beans are picked by hand and then they are dried in the sun. Finally, the coffee is exported to many countries.',
  },
  check: [
    { kind: 'gap', id: 'pv-k1', level: 'B1+', sentence: 'These shoes ___ (make) in Italy.', answers: ['are made', 'were made'], tag: 'passive_form', explain: 'Plural → are made.' },
    { kind: 'mc', id: 'pv-k2', level: 'B1+', prompt: '"One Hundred Years of Solitude" ___ by García Márquez.', options: ['wrote', 'was written', 'was wrote', 'is writing'], answer: 1, tag: 'passive_participle', explain: 'write → written: was written.' },
    { kind: 'transform', id: 'pv-k3', level: 'B1+', instruction: 'Pásala a voz pasiva (sin "by").', source: 'They will announce the winner tomorrow.', answers: ['the winner will be announced tomorrow'], tag: 'passive_form', explain: 'will + be + announced.' },
    { kind: 'translate', id: 'pv-k4', level: 'B1+', es: 'Aquí se habla inglés.', answers: ['english is spoken here'], tag: 'spanish_calque', explain: '"Se habla" → is spoken.' },
  ],
  sayIt: [
    { es: 'Mi teléfono fue robado.', answers: ['my phone was stolen'] },
    { es: 'El café se cultiva en Colombia.', answers: ['coffee is grown in colombia'] },
    { es: 'La reunión fue cancelada.', answers: ['the meeting was cancelled', 'the meeting was canceled', 'the meeting has been cancelled'] },
  ],
}

export const G_RELATIVE: GrammarTopic = {
  id: 'g-relative',
  title: 'Relative Clauses',
  titleEs: 'Oraciones de relativo: who, which, that, where',
  level: 'B1+',
  objective: 'Describir personas, cosas y lugares en una sola oración con who, which, that, where y whose.',
  explanation: [
    'Las oraciones de relativo dan información sobre un sustantivo, como "que" o "donde" en español: The woman who lives next door is a nurse.',
    'who = personas; which = cosas o animales; that = personas o cosas (más informal); where = lugares; whose = de quien / cuyo (The guy whose car was stolen).',
    'No repitas el pronombre: "The book that I bought it" es incorrecto → The book that I bought. Cuando who/which/that es el objeto, se puede omitir: The movie (that) we saw was great.',
  ],
  structure: [
    { label: 'Personas', form: 'persona + who / that + verbo…' },
    { label: 'Cosas', form: 'cosa + which / that + …' },
    { label: 'Lugares', form: 'lugar + where + sujeto + verbo' },
    { label: 'Posesión', form: 'persona + whose + sustantivo…' },
  ],
  examples: [
    { en: 'I have a friend who works for Google.', es: 'Tengo un amigo que trabaja para Google.' },
    { en: 'This is the restaurant where we met.', es: 'Este es el restaurante donde nos conocimos.' },
    { en: 'The phone (that) I bought last week is already broken.', es: 'El teléfono que compré la semana pasada ya está dañado.' },
    { en: "That's the neighbor whose dog barks all night.", es: 'Ese es el vecino cuyo perro ladra toda la noche.' },
  ],
  usage: ['Describir personas', 'Explicar una palabra que no recuerdas ("a thing which you use to…")', 'Recomendaciones', 'Escritura más fluida'],
  commonErrors: [
    { wrong: 'The man which called you…', right: 'The man who called you…', why: 'Para personas se usa who (o that).' },
    { wrong: 'The city where I was born there is small.', right: 'The city where I was born is small.', why: 'No repitas el lugar con "there".' },
    { wrong: 'The jacket that I bought it is blue.', right: 'The jacket that I bought is blue.', why: 'No repitas el objeto con "it".' },
  ],
  vocabIds: ['w-coworker', 'w-landlord', 'w-neighborhood', 'w-look-like'],
  comprehension: [
    { kind: 'mc', id: 'rc-c1', level: 'B1+', prompt: '"The girl who sits next to me is from Peru." Who is from Peru?', options: ['Yo', 'La chica que se sienta a mi lado', 'Alguien de Perú que no conozco'], answer: 1, explain: '"who sits next to me" describe a "the girl".' },
    { kind: 'mc', id: 'rc-c2', level: 'B1+', prompt: 'Which word do we use for places?', options: ['who', 'which', 'where', 'whose'], answer: 2, explain: 'where = donde.' },
  ],
  practice: [
    { kind: 'mc', id: 'rc-p1', level: 'B1+', prompt: 'The doctor ___ helped me was very kind.', options: ['which', 'who', 'where', 'whose'], answer: 1, tag: 'relative_pronoun', explain: 'Persona → who.' },
    { kind: 'mc', id: 'rc-p2', level: 'B1+', prompt: 'This is the café ___ I study every afternoon.', options: ['which', 'who', 'where', 'that'], answer: 2, tag: 'relative_pronoun', explain: 'Lugar + sujeto + verbo → where.' },
    { kind: 'gap', id: 'rc-p3', level: 'B1+', sentence: 'I lost the umbrella ___ my mom gave me.', answers: ['that', 'which'], tag: 'relative_pronoun', explain: 'Cosa → that / which (también se puede omitir).' },
    { kind: 'gap', id: 'rc-p4', level: 'B1+', sentence: 'She is the woman ___ son plays for Millonarios.', answers: ['whose'], tag: 'relative_pronoun', explain: 'Posesión (su hijo) → whose.' },
    { kind: 'order', id: 'rc-p5', level: 'B1+', es: 'El libro que estoy leyendo es muy bueno.', words: ['The', 'book', "I'm", 'reading', 'is', 'very', 'good'], alt: ["the book that i'm reading is very good", "the book which i'm reading is very good"], tag: 'relative_pronoun', explain: 'Pronombre objeto omitido: The book (that) I’m reading…' },
    { kind: 'translate', id: 'rc-p6', level: 'B1+', es: 'Tengo un compañero de trabajo que habla cuatro idiomas.', answers: ['i have a coworker who speaks four languages', 'i have a coworker that speaks four languages', 'i have a colleague who speaks four languages'], tag: 'relative_pronoun', explain: 'Persona → who / that + speaks.' },
  ],
  production: {
    promptEs: 'Describe a 3 personas o lugares importantes para ti en una sola oración cada uno (who / which / where).',
    checklist: ['¿Usaste who para personas y where para lugares?', '¿Evitaste repetir el pronombre (it / there / him)?', '¿Cada oración tiene un verbo principal después de la parte del relativo?'],
    model: "My grandmother is the person who taught me to cook. Cartagena is the city where I spent my best holidays. Coffee is the drink which keeps me awake at work.",
  },
  check: [
    { kind: 'mc', id: 'rc-k1', level: 'B1+', prompt: 'Choose the correct sentence.', options: ['The movie that we watched it was boring.', 'The movie that we watched was boring.', 'The movie who we watched was boring.'], answer: 1, tag: 'relative_pronoun', explain: 'Cosa → that, y sin repetir "it".' },
    { kind: 'gap', id: 'rc-k2', level: 'B1+', sentence: 'Do you know the guy ___ is talking to Laura?', answers: ['who', 'that'], tag: 'relative_pronoun', explain: 'Persona → who / that.' },
    { kind: 'gap', id: 'rc-k3', level: 'B1+', sentence: 'That’s the hospital ___ I was born.', answers: ['where'], tag: 'relative_pronoun', explain: 'Lugar → where.' },
    { kind: 'translate', id: 'rc-k4', level: 'B1+', es: 'Es una aplicación que te ayuda a aprender inglés.', answers: ["it's an app that helps you learn english", "it's an app which helps you learn english", "it's an app that helps you to learn english", "it's an application that helps you learn english"], tag: 'relative_pronoun', explain: 'Cosa → that / which + helps.' },
  ],
  sayIt: [
    { es: 'Tengo un amigo que vive en Canadá.', answers: ['i have a friend who lives in canada', 'i have a friend that lives in canada'] },
    { es: 'Este es el lugar donde trabajo.', answers: ['this is the place where i work'] },
    { es: 'La película que vimos fue increíble.', answers: ['the movie we saw was amazing', 'the movie that we saw was amazing', 'the movie we watched was amazing', 'the movie that we watched was amazing', 'the movie we saw was incredible'] },
  ],
}

export const G_REPORTED: GrammarTopic = {
  id: 'g-reported',
  title: 'Reported Speech',
  titleEs: 'Estilo indirecto: contar lo que alguien dijo',
  level: 'B2',
  objective: 'Contar lo que otra persona dijo o preguntó, cambiando tiempos verbales, pronombres y usando say / tell / ask correctamente.',
  explanation: [
    'Cuando contamos lo que alguien dijo, normalmente "retrocedemos" un tiempo verbal: "I am tired" → She said (that) she was tired. "I will call you" → He said he would call me. "I saw it" → She said she had seen it.',
    'say vs tell: say + (that) + lo dicho (He said that…). tell + persona + (that) (He told me that…). Nunca "He said me" ni "He told that".',
    'Las preguntas indirectas usan orden de afirmación, sin do/does/did: "Where do you live?" → She asked me where I lived. Para sí/no se usa if: "Are you OK?" → He asked if I was OK.',
  ],
  structure: [
    { label: 'Afirmación', form: 'said (that) / told + persona + (that) + tiempo hacia atrás' },
    { label: 'Cambios', form: 'presente → pasado · will → would · can → could · pasado → had + participio' },
    { label: 'Pregunta Wh-', form: 'asked (+ persona) + wh- + sujeto + verbo' },
    { label: 'Pregunta sí/no', form: 'asked (+ persona) + if / whether + sujeto + verbo' },
  ],
  examples: [
    { en: 'She said she was going to be late.', es: 'Dijo que iba a llegar tarde.' },
    { en: 'My boss told me that I could leave early.', es: 'Mi jefe me dijo que podía salir temprano.' },
    { en: 'He asked me where I worked.', es: 'Me preguntó dónde trabajaba.' },
    { en: 'They asked if we had a reservation.', es: 'Preguntaron si teníamos reserva.' },
  ],
  usage: ['Contar conversaciones', 'Pasar mensajes en el trabajo', 'Contar chismes y noticias', 'Resumir entrevistas'],
  commonErrors: [
    { wrong: 'He said me that he was busy.', right: 'He told me that he was busy.', why: 'Con persona se usa tell: told me.' },
    { wrong: 'She asked me where did I live.', right: 'She asked me where I lived.', why: 'Pregunta indirecta: orden normal, sin did.' },
    { wrong: 'He said he will come.', right: 'He said he would come.', why: 'will retrocede a would (en registro cuidado).' },
  ],
  vocabIds: ['w-what-do-you-mean', 'w-call-back', 'w-find-out-about', 'v-realize'],
  comprehension: [
    { kind: 'mc', id: 'rs-c1', level: 'B2', prompt: '"She told me she was tired." What did she originally say?', options: ['"I was tired."', '"I am tired."', '"You are tired."'], answer: 1, explain: 'am → was al reportar.' },
    { kind: 'mc', id: 'rs-c2', level: 'B2', prompt: '"He asked if I liked spicy food." What was the original question?', options: ['"Do you like spicy food?"', '"Did you like spicy food?"', '"Why do you like spicy food?"'], answer: 0, explain: 'Pregunta sí/no → if; like retrocede a liked.' },
  ],
  practice: [
    { kind: 'mc', id: 'rs-p1', level: 'B2', prompt: 'My sister ___ me that she was pregnant.', options: ['said', 'told', 'asked', 'spoke'], answer: 1, tag: 'say_tell', explain: 'tell + persona → told me.' },
    { kind: 'mc', id: 'rs-p2', level: 'B2', prompt: 'He ___ that the meeting was cancelled.', options: ['told', 'said', 'told to', 'said me'], answer: 1, tag: 'say_tell', explain: 'Sin persona → said (that)…' },
    { kind: 'transform', id: 'rs-p3', level: 'B2', instruction: 'Reporta: She said…', source: '"I am very busy."', answers: ['she said she was very busy', 'she said that she was very busy'], tag: 'reported_backshift', explain: 'I am → she was.' },
    { kind: 'transform', id: 'rs-p4', level: 'B2', instruction: 'Reporta: He said…', source: '"I will help you."', answers: ['he said he would help me', 'he said that he would help me'], tag: 'reported_backshift', explain: 'will → would; you → me.' },
    { kind: 'transform', id: 'rs-p5', level: 'B2', instruction: 'Reporta la pregunta: She asked me…', source: '"Where do you work?"', answers: ['she asked me where i worked'], tag: 'reported_question', explain: 'Sin do; orden sujeto + verbo; work → worked.' },
    { kind: 'transform', id: 'rs-p6', level: 'B2', instruction: 'Reporta la pregunta: He asked me…', source: '"Can you drive?"', answers: ['he asked me if i could drive', 'he asked me whether i could drive'], tag: 'reported_question', explain: 'Sí/no → if; can → could.' },
  ],
  production: {
    promptEs: 'Cuenta una conversación reciente (3–4 oraciones): qué te dijo alguien, qué te preguntó y qué respondiste.',
    checklist: ['¿Usaste told + persona y said sin persona?', '¿Retrocediste los tiempos (am → was, will → would)?', '¿Las preguntas indirectas tienen orden de afirmación, sin do/did?'],
    model: "Yesterday my friend called me. She said she was moving to Spain. She asked me if I wanted to visit her next year. I told her that I would love to.",
  },
  check: [
    { kind: 'mc', id: 'rs-k1', level: 'B2', prompt: 'Choose the correct sentence.', options: ['She asked me what time was it.', 'She asked me what time it was.', 'She asked me what time did it be.'], answer: 1, tag: 'reported_question', explain: 'Orden normal: what time it was.' },
    { kind: 'transform', id: 'rs-k2', level: 'B2', instruction: 'Reporta: They said…', source: '"We can\'t come."', answers: ["they said they couldn't come", 'they said that they could not come', "they said that they couldn't come"], tag: 'reported_backshift', explain: "can't → couldn't; we → they." },
    { kind: 'mc', id: 'rs-k3', level: 'B2', prompt: 'He ___ me to call him back.', options: ['said', 'told', 'say', 'telled'], answer: 1, tag: 'say_tell', explain: 'tell + persona + to + verbo (órdenes y pedidos).' },
    { kind: 'transform', id: 'rs-k4', level: 'B2', instruction: 'Reporta la pregunta: She asked…', source: '"Are you hungry?"', answers: ['she asked if i was hungry', 'she asked whether i was hungry', 'she asked me if i was hungry'], tag: 'reported_question', explain: 'Sí/no → if; are → was.' },
  ],
  sayIt: [
    { es: 'Me dijo que estaba cansado.', answers: ['he told me he was tired', 'he told me that he was tired', 'she told me she was tired', 'she told me that she was tired', 'he said he was tired', 'she said she was tired'] },
    { es: 'Me preguntó dónde vivía.', answers: ['he asked me where i lived', 'she asked me where i lived'] },
    { es: 'Dijeron que llegarían tarde.', answers: ['they said they would be late', "they said they'd be late", 'they said they would arrive late'] },
  ],
}
