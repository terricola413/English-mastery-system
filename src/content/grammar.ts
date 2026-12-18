import type { GrammarTopic } from './types'
import { G_CONDITIONALS, G_CONNECTORS, G_MODALS, G_PASSIVE, G_PAST_CONTINUOUS, G_PREPOSITIONS, G_RELATIVE, G_REPORTED } from './grammar2'

/**
 * Grammar topics in curriculum order. Each one follows the 8-part structure:
 * explanation (ES), structure, translated examples, usage, common errors,
 * construction exercises, application (sayIt / production) and evaluation (check).
 */
const GRAMMAR_1: GrammarTopic[] = [
  {
    id: 'g-present-simple',
    title: 'Present Simple',
    titleEs: 'Presente simple: rutinas y hechos',
    level: 'A2',
    objective: 'Hablar de tu rutina y de hechos generales, con la -s de tercera persona y do/does en preguntas.',
    explanation: [
      'Usamos el Present Simple para rutinas (I work every day), hechos (Water boils at 100°C) y gustos (I like coffee).',
      'Con he / she / it el verbo lleva -s: she works, he watches, it goes. Es el error más común de hispanohablantes.',
      'Para preguntar y negar usamos el auxiliar do / does. Cuando aparece does, el verbo vuelve a su forma base: Does she work? (no "Does she works?").',
    ],
    structure: [
      { label: 'Afirmativa', form: 'I/you/we/they + verbo · he/she/it + verbo-s' },
      { label: 'Negativa', form: "sujeto + don't / doesn't + verbo base" },
      { label: 'Pregunta', form: 'Do / Does + sujeto + verbo base?' },
    ],
    examples: [
      { en: 'I get up at six and take the bus to work.', es: 'Me levanto a las seis y tomo el bus al trabajo.' },
      { en: 'My sister works in a hospital.', es: 'Mi hermana trabaja en un hospital.' },
      { en: "He doesn't drink coffee.", es: 'Él no toma café.' },
      { en: 'Does your brother live with you?', es: '¿Tu hermano vive contigo?' },
    ],
    usage: ['Rutinas y hábitos', 'Gustos y preferencias', 'Hechos permanentes', 'Horarios (The train leaves at 8)'],
    commonErrors: [
      { wrong: 'She work in a bank.', right: 'She works in a bank.', why: 'Tercera persona singular necesita -s.' },
      { wrong: 'Does he works here?', right: 'Does he work here?', why: 'Con does, el verbo va en forma base: la -s ya está en does.' },
      { wrong: "I don't likes it.", right: "I don't like it.", why: "Después de don't/doesn't, verbo base." },
    ],
    vocabIds: ['v-get-up', 'v-catch-bus', 'v-do-dishes', 'v-take-break'],
    comprehension: [
      { kind: 'mc', id: 'ps-c1', level: 'A2', prompt: '"My sister works in a hospital." What does this sentence describe?', options: ['A permanent situation / routine', 'Something happening right now', 'A finished past action'], answer: 0, explain: 'El Present Simple describe situaciones habituales o permanentes.' },
      { kind: 'mc', id: 'ps-c2', level: 'A2', prompt: 'Which sentence is a question about a routine?', options: ['Does he play soccer on Sundays?', 'Is he playing soccer now?', 'Did he play soccer?'], answer: 0, explain: 'Does + sujeto + verbo base = pregunta sobre rutina.' },
    ],
    practice: [
      { kind: 'gap', id: 'ps-p1', level: 'A2', sentence: 'My dad ___ (work) from home on Fridays.', answers: ['works'], tag: 'third_person_s', explain: 'My dad = he → works.' },
      { kind: 'gap', id: 'ps-p2', level: 'A2', sentence: 'She ___ (watch) series every night.', answers: ['watches'], tag: 'third_person_s', explain: 'Verbos terminados en -ch, -sh, -s, -x, -o añaden -es: watches.' },
      { kind: 'gap', id: 'ps-p3', level: 'A2', sentence: '___ your mother speak English?', answers: ['does'], tag: 'do_does_aux', explain: 'Your mother = she → Does.' },
      { kind: 'gap', id: 'ps-p4', level: 'A2', sentence: "We ___ (not / eat) meat on Fridays.", answers: ["don't eat", 'do not eat'], tag: 'do_does_aux', explain: "We → don't + verbo base." },
      { kind: 'order', id: 'ps-p5', level: 'A2', es: '¿A qué hora se levanta tu hermano?', words: ['What', 'time', 'does', 'your', 'brother', 'get', 'up'], tag: 'question_order', explain: 'Wh- + does + sujeto + verbo base.' },
      { kind: 'translate', id: 'ps-p6', level: 'A2', es: 'Ella no vive en Medellín.', answers: ["she doesn't live in medellin", 'she does not live in medellin'], tag: 'do_does_aux', explain: "She → doesn't + live (sin -s)." },
    ],
    production: {
      promptEs: 'Escribe 3 oraciones sobre la rutina de alguien de tu familia (he/she).',
      checklist: ['¿Pusiste -s al verbo con he/she?', '¿Usaste al menos una negativa con doesn’t + verbo base?', '¿Incluiste una hora o frecuencia (every day, at 7…)?'],
      model: "My mom gets up at five. She takes the bus to work. She doesn't work on Sundays.",
    },
    check: [
      { kind: 'gap', id: 'ps-k1', level: 'A2', sentence: 'He ___ (go) to the gym three times a week.', answers: ['goes'], tag: 'third_person_s', explain: 'go → goes.' },
      { kind: 'mc', id: 'ps-k2', level: 'A2', prompt: 'Choose the correct question.', options: ['Does she likes pizza?', 'Does she like pizza?', 'She likes pizza?', 'Do she like pizza?'], answer: 1, tag: 'do_does_aux', explain: 'Does + she + like (base).' },
      { kind: 'translate', id: 'ps-k3', level: 'A2', es: '¿Dónde trabajas?', answers: ['where do you work'], tag: 'question_order', explain: 'Where + do + you + work?' },
      { kind: 'gap', id: 'ps-k4', level: 'A2', sentence: "My brother ___ (not / like) mornings.", answers: ["doesn't like", 'does not like'], tag: 'do_does_aux', explain: "He → doesn't + like." },
    ],
    sayIt: [
      { es: 'Me levanto a las seis todos los días.', answers: ['i get up at six every day', 'i get up at 6 every day', 'every day i get up at six'] },
      { es: 'Mi hermana trabaja en un banco.', answers: ['my sister works in a bank', 'my sister works at a bank'] },
      { es: '¿Tu papá habla inglés?', answers: ['does your dad speak english', 'does your father speak english'] },
    ],
  },
  {
    id: 'g-questions',
    title: 'Question Structures',
    titleEs: 'Cómo construir preguntas',
    level: 'A2',
    objective: 'Formar preguntas correctas con be y con do/does/did, sin traducir el orden del español.',
    explanation: [
      'En español podemos preguntar solo con la entonación: "¿Tú vives aquí?". En inglés casi siempre necesitamos un auxiliar ANTES del sujeto.',
      'Si la oración tiene el verbo be (am/is/are/was/were), lo movemos adelante: You are tired → Are you tired?',
      'Si no hay be, usamos do/does/did: You live here → Do you live here? Nunca mezcles los dos: "Are you like…?" es incorrecto.',
    ],
    structure: [
      { label: 'Con be', form: '(Wh-) + am/is/are/was/were + sujeto + …?' },
      { label: 'Con otros verbos', form: '(Wh-) + do/does/did + sujeto + verbo base?' },
      { label: 'Con modales', form: '(Wh-) + can/will/should + sujeto + verbo base?' },
    ],
    examples: [
      { en: 'Where are you from?', es: '¿De dónde eres?' },
      { en: 'What do you do?', es: '¿A qué te dedicas?' },
      { en: 'How long does it take?', es: '¿Cuánto tiempo toma?' },
      { en: 'Why did you leave early?', es: '¿Por qué te fuiste temprano?' },
    ],
    usage: ['Conocer a alguien', 'Pedir información en viajes', 'Entrevistas', 'Conversación diaria'],
    commonErrors: [
      { wrong: 'Where you live?', right: 'Where do you live?', why: 'Falta el auxiliar do.' },
      { wrong: 'Are you like coffee?', right: 'Do you like coffee?', why: '"Like" no es be: se usa do.' },
      { wrong: 'What time the class starts?', right: 'What time does the class start?', why: 'Auxiliar does antes del sujeto y verbo base.' },
    ],
    vocabIds: ['v-not-sure', 'v-it-depends', 'v-how-come'],
    comprehension: [
      { kind: 'mc', id: 'q-c1', level: 'A2', prompt: 'Which question uses the verb "be"?', options: ['Is she your sister?', 'Does she study?', 'Did she call?'], answer: 0, explain: 'Is = verbo be, va antes del sujeto.' },
      { kind: 'mc', id: 'q-c2', level: 'A2', prompt: '"What do you do?" means…', options: ['¿A qué te dedicas?', '¿Qué estás haciendo?', '¿Qué hiciste?'], answer: 0, explain: 'Es la pregunta típica sobre trabajo/profesión.' },
    ],
    practice: [
      { kind: 'mc', id: 'q-p1', level: 'A2', prompt: '___ you like reggaeton?', options: ['Do', 'Are', 'Does', 'Is'], answer: 0, tag: 'be_vs_do', explain: 'Like no es be → Do.' },
      { kind: 'mc', id: 'q-p2', level: 'A2', prompt: '___ you tired?', options: ['Do', 'Are', 'Does', 'Have'], answer: 1, tag: 'be_vs_do', explain: 'Tired es adjetivo → be: Are you tired?' },
      { kind: 'order', id: 'q-p3', level: 'A2', es: '¿Dónde vive tu mejor amigo?', words: ['Where', 'does', 'your', 'best', 'friend', 'live'], tag: 'question_order', explain: 'Where + does + sujeto + live.' },
      { kind: 'order', id: 'q-p4', level: 'A2', es: '¿Por qué estás aprendiendo inglés?', words: ['Why', 'are', 'you', 'learning', 'English'], tag: 'question_order', explain: 'Why + are + you + -ing.' },
      { kind: 'translate', id: 'q-p5', level: 'A2', es: '¿Cuánto cuesta?', answers: ['how much is it', 'how much does it cost'], tag: 'wh_question', explain: 'How much is it? / How much does it cost?' },
      { kind: 'transform', id: 'q-p6', level: 'A2', instruction: 'Haz la pregunta (yes/no).', source: 'They work on Saturdays.', answers: ['do they work on saturdays'], tag: 'question_order', explain: 'Do + they + work…?' },
    ],
    production: {
      promptEs: 'Imagina que conoces a alguien nuevo. Escribe 4 preguntas para conocerlo (de dónde es, a qué se dedica, qué le gusta, desde cuándo…).',
      checklist: ['¿Cada pregunta tiene auxiliar antes del sujeto?', '¿Usaste be solo con adjetivos, lugares o -ing?', '¿El verbo después de do/does/did está en forma base?'],
      model: 'Where are you from? What do you do? Do you like living here? What do you do on weekends?',
    },
    check: [
      { kind: 'translate', id: 'q-k1', level: 'A2', es: '¿A qué hora empieza la película?', answers: ['what time does the movie start', 'what time does the film start'], tag: 'question_order', explain: 'What time + does + the movie + start?' },
      { kind: 'mc', id: 'q-k2', level: 'A2', prompt: 'Choose the correct question.', options: ['Where you are going?', 'Where are you going?', 'Where do you going?', 'Where you going are?'], answer: 1, tag: 'question_order', explain: 'Where + are + you + going.' },
      { kind: 'transform', id: 'q-k3', level: 'A2', instruction: 'Pregunta por el lugar con Where.', source: 'She works in Bogotá.', answers: ['where does she work'], tag: 'wh_question', explain: 'Where + does + she + work?' },
      { kind: 'mc', id: 'q-k4', level: 'A2', prompt: '___ she agree with you?', options: ['Is', 'Does', 'Are', 'Do'], answer: 1, tag: 'be_vs_do', explain: '"Agree" es verbo, no adjetivo: Does she agree? (y "I agree", no "I am agree").' },
    ],
    sayIt: [
      { es: '¿De dónde eres?', answers: ['where are you from'] },
      { es: '¿A qué te dedicas?', answers: ['what do you do', 'what do you do for a living'] },
      { es: '¿Cuánto tiempo toma?', answers: ['how long does it take'] },
    ],
  },
  {
    id: 'g-present-continuous',
    title: 'Present Continuous',
    titleEs: 'Presente continuo: lo que pasa ahora',
    level: 'A2',
    objective: 'Diferenciar acciones de ahora/temporales (Present Continuous) de rutinas (Present Simple).',
    explanation: [
      'El Present Continuous (am/is/are + -ing) describe lo que pasa en este momento o en este periodo temporal: I am studying English this year.',
      'No olvides el verbo be: "I working" es incorrecto → I am working.',
      'Verbos de estado (know, like, want, need, believe, understand) normalmente NO van en -ing: I know (no "I am knowing").',
    ],
    structure: [
      { label: 'Afirmativa', form: 'sujeto + am/is/are + verbo-ing' },
      { label: 'Negativa', form: "sujeto + am not / isn't / aren't + verbo-ing" },
      { label: 'Pregunta', form: 'Am/Is/Are + sujeto + verbo-ing?' },
    ],
    examples: [
      { en: "I'm cooking right now. Can I call you later?", es: 'Estoy cocinando ahora. ¿Te puedo llamar después?' },
      { en: "She's living with her aunt this month.", es: 'Ella está viviendo con su tía este mes.' },
      { en: 'What are you looking for?', es: '¿Qué estás buscando?' },
      { en: "It isn't raining anymore.", es: 'Ya no está lloviendo.' },
    ],
    usage: ['Acciones en este momento', 'Situaciones temporales', 'Cambios en progreso (Prices are going up)', 'Planes fijos cercanos (I’m meeting Ana tomorrow)'],
    commonErrors: [
      { wrong: 'I working now.', right: "I'm working now.", why: 'Falta el verbo be.' },
      { wrong: 'I am knowing the answer.', right: 'I know the answer.', why: '"Know" es verbo de estado.' },
      { wrong: 'Usually I am going to the gym.', right: 'Usually I go to the gym.', why: 'Rutina → Present Simple.' },
    ],
    vocabIds: ['v-look-for', 'v-hang-out', 'v-on-my-way'],
    comprehension: [
      { kind: 'mc', id: 'pc-c1', level: 'A2', prompt: '"She\'s living with her aunt this month." This situation is…', options: ['temporary', 'permanent', 'finished'], answer: 0, explain: 'Present Continuous = situación temporal.' },
      { kind: 'mc', id: 'pc-c2', level: 'A2', prompt: 'Which one describes a routine?', options: ['I walk to work.', "I'm walking to work.", 'I walked to work.'], answer: 0, explain: 'Rutina → Present Simple.' },
    ],
    practice: [
      { kind: 'gap', id: 'pc-p1', level: 'A2', sentence: 'Be quiet! The baby ___ (sleep).', answers: ["is sleeping", "'s sleeping"], tag: 'ing_form', explain: 'Ahora → is sleeping.' },
      { kind: 'mc', id: 'pc-p2', level: 'A2', prompt: 'I ___ to the gym every Monday.', options: ['go', 'am going', 'going', 'goes'], answer: 0, tag: 'simple_vs_continuous', explain: '"Every Monday" = rutina → go.' },
      { kind: 'mc', id: 'pc-p3', level: 'A2', prompt: 'Look! It ___.', options: ['snows', 'is snowing', 'snow', 'snowing'], answer: 1, tag: 'simple_vs_continuous', explain: '"Look!" = ahora → is snowing.' },
      { kind: 'mc', id: 'pc-p4', level: 'A2+', prompt: 'I ___ what you mean.', options: ['am understanding', 'understand', 'understanding', 'am understand'], answer: 1, tag: 'stative_continuous', explain: '"Understand" es verbo de estado.' },
      { kind: 'translate', id: 'pc-p5', level: 'A2', es: 'Estoy buscando mis llaves.', answers: ["i'm looking for my keys", 'i am looking for my keys'], tag: 'ing_form', explain: 'Estar buscando = be looking for.' },
      { kind: 'order', id: 'pc-p6', level: 'A2', es: '¿Qué estás haciendo?', words: ['What', 'are', 'you', 'doing'], tag: 'question_order', explain: 'What + are + you + doing.' },
    ],
    production: {
      promptEs: 'Describe qué está pasando ahora a tu alrededor (3 oraciones) y una cosa que haces normalmente pero hoy no.',
      checklist: ['¿Usaste am/is/are antes del -ing?', '¿Usaste Present Simple para la rutina?', '¿Evitaste verbos de estado en -ing?'],
      model: "I'm sitting in my room. My neighbor is playing music. It's raining. I usually go running, but today I'm staying home.",
    },
    check: [
      { kind: 'gap', id: 'pc-k1', level: 'A2', sentence: 'They ___ (not / work) today. It is a holiday.', answers: ["aren't working", 'are not working', "'re not working"], tag: 'ing_form', explain: "They → aren't working." },
      { kind: 'mc', id: 'pc-k2', level: 'A2', prompt: 'My brother usually ___ tea, but today he ___ coffee.', options: ['drinks / is drinking', 'is drinking / drinks', 'drink / drinking', 'drinks / drinks'], answer: 0, tag: 'simple_vs_continuous', explain: 'Rutina (drinks) vs. hoy (is drinking).' },
      { kind: 'mc', id: 'pc-k3', level: 'A2+', prompt: 'I ___ a new phone.', options: ['need', 'am needing', 'needing', 'am need'], answer: 0, tag: 'stative_continuous', explain: '"Need" es verbo de estado.' },
      { kind: 'translate', id: 'pc-k4', level: 'A2', es: 'Ella está hablando por teléfono.', answers: ["she's talking on the phone", 'she is talking on the phone', 'she is speaking on the phone', "she's speaking on the phone"], tag: 'ing_form', explain: 'She is talking on the phone.' },
    ],
    sayIt: [
      { es: 'Estoy trabajando ahora.', answers: ["i'm working now", 'i am working now', "i'm working right now", 'i am working right now'] },
      { es: '¿Qué estás buscando?', answers: ['what are you looking for'] },
      { es: 'Voy en camino.', answers: ["i'm on my way", 'i am on my way'] },
    ],
  },
  {
    id: 'g-past-simple',
    title: 'Past Simple',
    titleEs: 'Pasado simple: contar lo que pasó',
    level: 'A2',
    objective: 'Contar experiencias terminadas con verbos regulares e irregulares, y preguntar con did.',
    explanation: [
      'El Past Simple describe acciones terminadas en un momento del pasado: yesterday, last week, in 2020, two days ago.',
      'Regulares: + -ed (worked, studied, stopped). Irregulares hay que aprenderlos: go → went, have → had, see → saw, buy → bought.',
      'En preguntas y negativas usamos did, y el verbo vuelve a forma base: Did you go? (no "Did you went?").',
    ],
    structure: [
      { label: 'Afirmativa', form: 'sujeto + verbo-ed / irregular' },
      { label: 'Negativa', form: "sujeto + didn't + verbo base" },
      { label: 'Pregunta', form: '(Wh-) + did + sujeto + verbo base?' },
    ],
    examples: [
      { en: 'I went to Cartagena last December.', es: 'Fui a Cartagena el diciembre pasado.' },
      { en: 'We had a great time at the beach.', es: 'La pasamos muy bien en la playa.' },
      { en: "I didn't see the message.", es: 'No vi el mensaje.' },
      { en: 'What did you do on the weekend?', es: '¿Qué hiciste el fin de semana?' },
    ],
    usage: ['Contar historias', 'Experiencias con fecha', 'Hablar del fin de semana', 'Entrevistas: estudios y trabajos anteriores'],
    commonErrors: [
      { wrong: 'Did you went to the party?', right: 'Did you go to the party?', why: 'Did ya indica pasado: verbo base.' },
      { wrong: "I didn't saw it.", right: "I didn't see it.", why: "Después de didn't, verbo base." },
      { wrong: 'Yesterday I buyed a shirt.', right: 'Yesterday I bought a shirt.', why: 'Buy es irregular: bought.' },
    ],
    vocabIds: ['v-good-time', 'v-find-out', 'v-realize', 'v-used-to'],
    comprehension: [
      { kind: 'mc', id: 'pa-c1', level: 'A2', prompt: '"I went to Cartagena last December." Is the trip finished?', options: ['Yes', 'No', 'We don’t know'], answer: 0, explain: 'Past Simple + "last December" = terminado.' },
      { kind: 'mc', id: 'pa-c2', level: 'A2', prompt: '"What did you do on the weekend?" asks about…', options: ['the past weekend', 'the next weekend', 'every weekend'], answer: 0, explain: 'Did → pasado.' },
    ],
    practice: [
      { kind: 'gap', id: 'pa-p1', level: 'A2', sentence: 'Last night I ___ (watch) a great movie.', answers: ['watched'], tag: 'past_regular', explain: 'Regular: watch → watched.' },
      { kind: 'gap', id: 'pa-p2', level: 'A2', sentence: 'We ___ (go) to the mall on Saturday.', answers: ['went'], tag: 'past_irregular', explain: 'go → went.' },
      { kind: 'gap', id: 'pa-p3', level: 'A2', sentence: 'She ___ (buy) a new laptop last week.', answers: ['bought'], tag: 'past_irregular', explain: 'buy → bought.' },
      { kind: 'mc', id: 'pa-p4', level: 'A2', prompt: 'Did you ___ the email?', options: ['send', 'sent', 'sends', 'sending'], answer: 0, tag: 'did_plus_past', explain: 'Did + verbo base.' },
      { kind: 'transform', id: 'pa-p5', level: 'A2', instruction: 'Escribe en negativo.', source: 'I saw Juan at the party.', answers: ["i didn't see juan at the party", 'i did not see juan at the party'], tag: 'did_plus_past', explain: "didn't + see." },
      { kind: 'order', id: 'pa-p6', level: 'A2', es: '¿A dónde fuiste en tus vacaciones?', words: ['Where', 'did', 'you', 'go', 'on', 'vacation'], alt: ['where did you go on your vacation'], tag: 'question_order', explain: 'Where + did + you + go.' },
    ],
    production: {
      promptEs: 'Cuenta en 4 oraciones qué hiciste el fin de semana pasado. Incluye una cosa que NO hiciste.',
      checklist: ['¿Usaste pasado en todas las acciones terminadas?', '¿Revisaste los irregulares (went, had, saw…)?', "¿La negativa usa didn't + verbo base?"],
      model: "On Saturday I visited my grandparents. We had lunch together and watched a movie. On Sunday I stayed home. I didn't go out because it rained all day.",
    },
    check: [
      { kind: 'gap', id: 'pa-k1', level: 'A2', sentence: 'I ___ (have) pizza for dinner yesterday.', answers: ['had'], tag: 'past_irregular', explain: 'have → had.' },
      { kind: 'mc', id: 'pa-k2', level: 'A2', prompt: 'Choose the correct sentence.', options: ['Did she called you?', 'Did she call you?', 'She did called you?', 'Called she you?'], answer: 1, tag: 'did_plus_past', explain: 'Did + call.' },
      { kind: 'translate', id: 'pa-k3', level: 'A2', es: 'No vi el partido.', answers: ["i didn't see the game", 'i did not see the game', "i didn't watch the game", 'i did not watch the game', "i didn't see the match", "i didn't watch the match"], tag: 'did_plus_past', explain: "didn't + see/watch." },
      { kind: 'gap', id: 'pa-k4', level: 'A2', sentence: 'They ___ (study) all night for the exam.', answers: ['studied'], tag: 'past_regular', explain: 'study → studied (y → ied).' },
    ],
    sayIt: [
      { es: 'Fui a la playa el año pasado.', answers: ['i went to the beach last year'] },
      { es: '¿Qué hiciste ayer?', answers: ['what did you do yesterday'] },
      { es: 'No vi el mensaje.', answers: ["i didn't see the message", 'i did not see the message'] },
    ],
  },
  {
    id: 'g-comparatives',
    title: 'Comparatives and Superlatives',
    titleEs: 'Comparar cosas y personas',
    level: 'A2',
    objective: 'Comparar opciones (más barato, mejor, el más grande) para tomar decisiones y dar opiniones.',
    explanation: [
      'Adjetivos cortos (1 sílaba, o 2 terminadas en -y): + -er / the + -est → cheap → cheaper → the cheapest; easy → easier → the easiest.',
      'Adjetivos largos: more / the most → expensive → more expensive → the most expensive. Nunca los dos: "more cheaper" es incorrecto.',
      'Para comparar usamos than (no "that"): Bogotá is colder than Cali. Irregulares: good → better → the best; bad → worse → the worst.',
    ],
    structure: [
      { label: 'Comparativo corto', form: 'adjetivo-er + than' },
      { label: 'Comparativo largo', form: 'more + adjetivo + than' },
      { label: 'Superlativo', form: 'the + adjetivo-est / the most + adjetivo' },
    ],
    examples: [
      { en: 'The bus is cheaper than a taxi.', es: 'El bus es más barato que un taxi.' },
      { en: 'This phone is more expensive than mine.', es: 'Este teléfono es más caro que el mío.' },
      { en: 'It was the best day of the trip.', es: 'Fue el mejor día del viaje.' },
      { en: 'Is Medellín warmer than Bogotá?', es: '¿Medellín es más cálida que Bogotá?' },
    ],
    usage: ['Comprar y elegir', 'Viajes y lugares', 'Opiniones', 'Describir cambios'],
    commonErrors: [
      { wrong: 'This is more cheaper.', right: 'This is cheaper.', why: 'No se combina more con -er.' },
      { wrong: 'She is taller that me.', right: 'She is taller than me.', why: 'Para comparar: than.' },
      { wrong: 'It is the more beautiful city.', right: 'It is the most beautiful city.', why: 'Superlativo: the most.' },
    ],
    vocabIds: ['v-worth-it', 'v-available', 'v-however'],
    comprehension: [
      { kind: 'mc', id: 'cp-c1', level: 'A2', prompt: '"The bus is cheaper than a taxi." Which costs more?', options: ['The taxi', 'The bus', 'The same'], answer: 0, explain: 'Bus = cheaper → el taxi es más caro.' },
      { kind: 'mc', id: 'cp-c2', level: 'A2', prompt: '"It was the best day of the trip." How many days were better?', options: ['None', 'One', 'Some'], answer: 0, explain: 'The best = ninguno fue mejor.' },
    ],
    practice: [
      { kind: 'gap', id: 'cp-p1', level: 'A2', sentence: 'My new apartment is ___ (big) than the old one.', answers: ['bigger'], tag: 'comparative_form', explain: 'big → bigger (dobla la g).' },
      { kind: 'gap', id: 'cp-p2', level: 'A2', sentence: 'This course is ___ (interesting) than the last one.', answers: ['more interesting'], tag: 'comparative_form', explain: 'Adjetivo largo → more interesting.' },
      { kind: 'mc', id: 'cp-p3', level: 'A2', prompt: 'My cooking is ___ than my brother’s.', options: ['gooder', 'better', 'more good', 'best'], answer: 1, tag: 'comparative_form', explain: 'good → better.' },
      { kind: 'mc', id: 'cp-p4', level: 'A2', prompt: 'Cali is hotter ___ Bogotá.', options: ['that', 'than', 'of', 'as'], answer: 1, tag: 'than_that', explain: 'Comparar → than.' },
      { kind: 'gap', id: 'cp-p5', level: 'A2', sentence: "It's ___ (expensive) restaurant in the city.", answers: ['the most expensive'], tag: 'superlative_form', explain: 'the most + adjetivo largo.' },
      { kind: 'translate', id: 'cp-p6', level: 'A2', es: 'Mi hermana es más alta que yo.', answers: ['my sister is taller than me', 'my sister is taller than i am', 'my sister is taller than i'], tag: 'comparative_form', explain: 'taller than me.' },
    ],
    production: {
      promptEs: 'Compara dos ciudades o dos trabajos que conozcas (4 oraciones). Termina con cuál prefieres y por qué.',
      checklist: ['¿Usaste -er o more, pero no los dos?', '¿Usaste than?', '¿Incluiste un superlativo (the best / the most…)?'],
      model: 'Medellín is warmer than Bogotá, but Bogotá has more museums. Bogotá is bigger and busier. For me, Medellín is the best place to live because the weather is nicer.',
    },
    check: [
      { kind: 'gap', id: 'cp-k1', level: 'A2', sentence: 'Flying is ___ (fast) than taking the bus.', answers: ['faster'], tag: 'comparative_form', explain: 'fast → faster.' },
      { kind: 'mc', id: 'cp-k2', level: 'A2', prompt: 'That was ___ movie I have ever seen.', options: ['the worse', 'the worst', 'worst', 'the most bad'], answer: 1, tag: 'superlative_form', explain: 'bad → the worst.' },
      { kind: 'mc', id: 'cp-k3', level: 'A2', prompt: 'Choose the correct sentence.', options: ['This is more easy.', 'This is easier.', 'This is more easier.', 'This is easyer.'], answer: 1, tag: 'comparative_form', explain: 'easy → easier.' },
      { kind: 'translate', id: 'cp-k4', level: 'A2', es: 'El tren es más cómodo que el bus.', answers: ['the train is more comfortable than the bus'], tag: 'comparative_form', explain: 'more comfortable than.' },
    ],
    sayIt: [
      { es: 'El bus es más barato que el taxi.', answers: ['the bus is cheaper than the taxi', 'the bus is cheaper than a taxi'] },
      { es: 'Fue el mejor día de mi vida.', answers: ['it was the best day of my life'] },
      { es: 'Este es más caro.', answers: ['this is more expensive', 'this one is more expensive'] },
    ],
  },
  {
    id: 'g-future',
    title: 'Future: going to & will',
    titleEs: 'Futuro: planes, decisiones y predicciones',
    level: 'A2+',
    objective: 'Usar going to para planes ya decididos y will para decisiones del momento, promesas y predicciones.',
    explanation: [
      'Be going to + verbo: planes que ya decidiste antes de hablar. I\'m going to visit my aunt this weekend.',
      'Will + verbo: decisiones que tomas en el momento, ofrecimientos y promesas. "The phone is ringing." "I\'ll get it!"',
      'Para predicciones se usan ambos; going to cuando hay evidencia ahora: Look at those clouds. It\'s going to rain.',
    ],
    structure: [
      { label: 'Going to', form: 'sujeto + am/is/are + going to + verbo base' },
      { label: 'Will', form: "sujeto + will ('ll) + verbo base · won't + verbo base" },
      { label: 'Preguntas', form: 'Are you going to…? · Will you…?' },
    ],
    examples: [
      { en: "I'm going to study nursing next year.", es: 'Voy a estudiar enfermería el próximo año.' },
      { en: "I'm cold. I'll close the window.", es: 'Tengo frío. Voy a cerrar la ventana (decisión ahora).' },
      { en: "Don't worry, I won't tell anyone.", es: 'Tranquilo, no le diré a nadie.' },
      { en: 'Are you going to watch the game tonight?', es: '¿Vas a ver el partido esta noche?' },
    ],
    usage: ['Planes del fin de semana', 'Ofrecer ayuda', 'Promesas', 'Predicciones'],
    commonErrors: [
      { wrong: 'I will to call you.', right: 'I will call you.', why: 'Después de will, verbo base sin to.' },
      { wrong: 'I going to travel.', right: "I'm going to travel.", why: 'Falta el verbo be.' },
      { wrong: '(Ofreciendo ahora) I\'m going to help you.', right: "I'll help you.", why: 'Ofrecimientos espontáneos → will.' },
    ],
    vocabIds: ['v-look-forward', 'v-book', 'v-pick-up'],
    comprehension: [
      { kind: 'mc', id: 'fu-c1', level: 'A2+', prompt: '"I\'m going to study nursing next year." This is…', options: ['a plan decided before', 'a decision made now', 'a promise'], answer: 0, explain: 'Going to = plan previo.' },
      { kind: 'mc', id: 'fu-c2', level: 'A2+', prompt: '"I\'ll get it!" (the phone is ringing) This is…', options: ['a decision made now', 'an old plan', 'a past action'], answer: 0, explain: 'Will = decisión espontánea.' },
    ],
    practice: [
      { kind: 'mc', id: 'fu-p1', level: 'A2+', prompt: '"We don\'t have milk." "Oh, I ___ buy some."', options: ["'ll", "'m going to", 'going to', 'will to'], answer: 0, tag: 'going_to_vs_will', explain: 'Decisión ahora → will.' },
      { kind: 'mc', id: 'fu-p2', level: 'A2+', prompt: 'I bought the tickets. We ___ see the concert on Friday.', options: ['will', 'are going to', 'going', 'goes to'], answer: 1, tag: 'going_to_vs_will', explain: 'Plan con evidencia (ya compró) → going to.' },
      { kind: 'gap', id: 'fu-p3', level: 'A2+', sentence: "She ___ (going to / visit) her grandmother tomorrow.", answers: ["is going to visit", "'s going to visit"], tag: 'future_form', explain: 'She is going to visit.' },
      { kind: 'mc', id: 'fu-p4', level: 'A2+', prompt: 'I promise I ___ late again.', options: ["won't be", "am not going be", "don't be", "won't to be"], answer: 0, tag: 'future_form', explain: "Promesa → won't be." },
      { kind: 'translate', id: 'fu-p5', level: 'A2+', es: 'Voy a viajar a México en junio.', answers: ["i'm going to travel to mexico in june", 'i am going to travel to mexico in june'], tag: 'future_form', explain: "Plan → I'm going to travel." },
      { kind: 'order', id: 'fu-p6', level: 'A2+', es: '¿Qué vas a hacer este fin de semana?', words: ['What', 'are', 'you', 'going', 'to', 'do', 'this', 'weekend'], tag: 'question_order', explain: 'What + are + you + going to + do.' },
    ],
    production: {
      promptEs: 'Escribe 2 planes para el próximo mes (going to) y 2 promesas u ofrecimientos (will).',
      checklist: ['¿Going to tiene am/is/are?', '¿Will va sin "to"?', '¿Usaste will para decisiones del momento/promesas?'],
      model: "I'm going to start a new course next month. I'm going to save money for a trip. I'll study every day, I promise. I'll help my brother with his English.",
    },
    check: [
      { kind: 'mc', id: 'fu-k1', level: 'A2+', prompt: '"This box is heavy." "I ___ help you."', options: ["'ll", "'m going to", 'going to', 'am'], answer: 0, tag: 'going_to_vs_will', explain: 'Ofrecimiento espontáneo → will.' },
      { kind: 'gap', id: 'fu-k2', level: 'A2+', sentence: 'Look at the sky! It ___ (rain).', answers: ["'s going to rain", 'is going to rain'], tag: 'going_to_vs_will', explain: 'Evidencia presente → going to.' },
      { kind: 'translate', id: 'fu-k3', level: 'A2+', es: 'Te llamo mañana. (promesa)', answers: ["i'll call you tomorrow", 'i will call you tomorrow'], tag: 'future_form', explain: "I'll call you tomorrow." },
      { kind: 'mc', id: 'fu-k4', level: 'A2+', prompt: 'Choose the correct sentence.', options: ['I will to travel.', "I'm going to travel.", 'I going to travel.', 'I will traveling.'], answer: 1, tag: 'future_form', explain: "I'm going to travel." },
    ],
    sayIt: [
      { es: 'Voy a estudiar esta noche.', answers: ["i'm going to study tonight", 'i am going to study tonight'] },
      { es: 'Yo te ayudo. (ofrecimiento)', answers: ["i'll help you", 'i will help you'] },
      { es: '¿Vas a venir a la fiesta?', answers: ['are you going to come to the party', 'will you come to the party', 'are you coming to the party'] },
    ],
  },
  {
    id: 'g-present-perfect',
    title: 'Present Perfect vs Past Simple',
    titleEs: 'Present Perfect: experiencias y resultados',
    level: 'B1',
    objective: 'Hablar de experiencias sin fecha y de situaciones que continúan, y saber cuándo usar Past Simple.',
    explanation: [
      'Present Perfect = have/has + participio. Conecta el pasado con el presente: experiencias de vida sin fecha (I have been to Peru), cosas que continúan (I have lived here for 5 years) y resultados recientes (I\'ve lost my keys).',
      'Si dices CUÁNDO (yesterday, in 2019, last week, ago), usa Past Simple: I went to Peru in 2019. Este es el error más frecuente.',
      'For + duración (for three years) · since + punto de inicio (since 2021). "Ever" en preguntas: Have you ever…?',
    ],
    structure: [
      { label: 'Afirmativa', form: 'sujeto + have/has + participio' },
      { label: 'Negativa', form: "sujeto + haven't/hasn't + participio" },
      { label: 'Pregunta', form: 'Have/Has + sujeto + (ever) + participio?' },
    ],
    examples: [
      { en: 'Have you ever been to the United States?', es: '¿Alguna vez has ido a Estados Unidos?' },
      { en: "I've lived in Cali for three years.", es: 'Vivo en Cali desde hace tres años.' },
      { en: "She hasn't finished the report yet.", es: 'Ella todavía no ha terminado el informe.' },
      { en: 'I went to Peru in 2019.', es: 'Fui a Perú en 2019. (fecha → Past Simple)' },
    ],
    usage: ['Experiencias de vida', 'Entrevistas: experiencia laboral', 'Duración hasta ahora', 'Noticias y resultados recientes'],
    commonErrors: [
      { wrong: 'I have seen him yesterday.', right: 'I saw him yesterday.', why: 'Con "yesterday" (fecha) → Past Simple.' },
      { wrong: 'I live here since 2020.', right: "I've lived here since 2020.", why: 'Situación que continúa hasta hoy → Present Perfect.' },
      { wrong: 'I have went there.', right: 'I have gone / been there.', why: 'Present Perfect usa participio (gone), no pasado (went).' },
    ],
    vocabIds: ['v-already', 'v-yet', 'v-deal-with', 'v-schedule'],
    comprehension: [
      { kind: 'mc', id: 'pp-c1', level: 'B1', prompt: '"I\'ve lived in Cali for three years." Does the person live in Cali now?', options: ['Yes', 'No', 'We don’t know'], answer: 0, explain: 'Present Perfect + for = continúa hasta ahora.' },
      { kind: 'mc', id: 'pp-c2', level: 'B1', prompt: '"Have you ever been to the US?" asks about…', options: ['your life experience', 'a specific date', 'your plans'], answer: 0, explain: 'Ever = alguna vez en tu vida.' },
    ],
    practice: [
      { kind: 'mc', id: 'pp-p1', level: 'B1', prompt: 'I ___ to Cartagena three times.', options: ['have been', 'went', 'was', 'have went'], answer: 0, tag: 'pp_vs_past', explain: 'Experiencia sin fecha → have been.' },
      { kind: 'mc', id: 'pp-p2', level: 'B1', prompt: 'I ___ to Cartagena last year.', options: ['have been', 'went', 'have gone', 'go'], answer: 1, tag: 'pp_vs_past', explain: '"Last year" = fecha → went.' },
      { kind: 'mc', id: 'pp-p3', level: 'B1', prompt: "We've known each other ___ 2015.", options: ['for', 'since', 'from', 'during'], answer: 1, tag: 'for_since', explain: '2015 = punto de inicio → since.' },
      { kind: 'gap', id: 'pp-p4', level: 'B1', sentence: 'She has ___ (write) three books.', answers: ['written'], tag: 'pp_participle', explain: 'write → wrote → written.' },
      { kind: 'translate', id: 'pp-p5', level: 'B1', es: '¿Alguna vez has comido sushi?', answers: ['have you ever eaten sushi', 'have you ever tried sushi', 'have you ever had sushi'], tag: 'pp_vs_past', explain: 'Have you ever + eaten.' },
      { kind: 'transform', id: 'pp-p6', level: 'B1', instruction: 'Usa Present Perfect con "for".', source: 'I started working here two years ago. I still work here.', answers: ["i've worked here for two years", 'i have worked here for two years', "i've been working here for two years", 'i have been working here for two years'], tag: 'for_since', explain: 'Continúa → have worked here for two years.' },
    ],
    production: {
      promptEs: 'Escribe 2 experiencias que has tenido (sin fecha) y luego da un detalle de una de ellas con fecha (Past Simple).',
      checklist: ['¿Usaste have/has + participio para experiencias?', '¿Cambiaste a Past Simple al dar la fecha?', '¿Revisaste los participios (been, seen, eaten, gone…)?'],
      model: "I've been to the sea many times. I've never seen snow. I went to Santa Marta in 2022 and I swam every day.",
    },
    check: [
      { kind: 'mc', id: 'pp-k1', level: 'B1', prompt: 'I ___ him at the supermarket yesterday.', options: ['saw', 'have seen', 'have saw', 'seen'], answer: 0, tag: 'pp_vs_past', explain: 'Yesterday → Past Simple.' },
      { kind: 'gap', id: 'pp-k2', level: 'B1', sentence: "They've been married ___ ten years.", answers: ['for'], tag: 'for_since', explain: 'Duración → for.' },
      { kind: 'translate', id: 'pp-k3', level: 'B1', es: 'Vivo aquí desde 2020.', answers: ["i've lived here since 2020", 'i have lived here since 2020', "i've been living here since 2020", 'i have been living here since 2020'], tag: 'pp_vs_past', explain: 'Situación que continúa → Present Perfect + since.' },
      { kind: 'mc', id: 'pp-k4', level: 'B1', prompt: 'Have you ___ the new Marvel movie?', options: ['saw', 'see', 'seen', 'seeing'], answer: 2, tag: 'pp_participle', explain: 'see → saw → seen.' },
    ],
    sayIt: [
      { es: '¿Alguna vez has estado en Estados Unidos?', answers: ['have you ever been to the united states', 'have you ever been to the us', 'have you ever been to the usa'] },
      { es: 'Nunca he visto la nieve.', answers: ["i've never seen snow", 'i have never seen snow', "i've never seen the snow"] },
      { es: 'Trabajo aquí desde hace dos años.', answers: ["i've worked here for two years", 'i have worked here for two years', "i've been working here for two years", 'i have been working here for two years'] },
    ],
  },
]

const BY_ID = new Map(
  [...GRAMMAR_1, G_PREPOSITIONS, G_PAST_CONTINUOUS, G_MODALS, G_CONNECTORS, G_CONDITIONALS, G_PASSIVE, G_RELATIVE, G_REPORTED].map((t) => [t.id, t]),
)

/** Curriculum order: the planner teaches the first non-mastered topic within reach. */
const ORDER = [
  'g-present-simple',
  'g-questions',
  'g-present-continuous',
  'g-past-simple',
  'g-comparatives',
  'g-future',
  'g-prepositions',
  'g-past-continuous',
  'g-present-perfect',
  'g-modals',
  'g-connectors',
  'g-conditionals',
  'g-passive',
  'g-relative',
  'g-reported',
]

export const GRAMMAR: GrammarTopic[] = ORDER.map((id) => BY_ID.get(id)!)

export const GRAMMAR_BY_ID = new Map(GRAMMAR.map((g) => [g.id, g]))

export const GRAMMAR_ROADMAP: { title: string; level: string; id?: string }[] = GRAMMAR.map((t) => ({
  title: t.title,
  level: t.level,
  id: t.id,
}))
