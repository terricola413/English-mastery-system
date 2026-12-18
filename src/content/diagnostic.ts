import type { DiagnosticItem, OrderExercise, TranslateExercise } from './types'

const mc = (id: string, level: DiagnosticItem['level'], prompt: string, options: string[], answer: number, explain: string, tag?: string) =>
  ({ kind: 'mc' as const, id, level, prompt, options, answer, explain, tag })

/** Adaptive item bank: the diagnostic picks the item closest to the current estimate. */
export const DIAGNOSTIC_BANK: DiagnosticItem[] = [
  // ——— Vocabulary ———
  { id: 'dv1', skill: 'vocabulary', level: 'A1', q: mc('dv1', 'A1', 'I drink a cup of ___ every morning. (café)', ['coffee', 'chair', 'window', 'shoe'], 0, 'coffee = café') },
  { id: 'dv2', skill: 'vocabulary', level: 'A1', q: mc('dv2', 'A1', 'My mother’s brother is my ___.', ['cousin', 'uncle', 'nephew', 'grandfather'], 1, 'uncle = tío') },
  { id: 'dv3', skill: 'vocabulary', level: 'A2', q: mc('dv3', 'A2', 'I called the restaurant to ___ a table for four.', ['book', 'write', 'do', 'take'], 0, 'book a table = reservar mesa') },
  { id: 'dv4', skill: 'vocabulary', level: 'A2', q: mc('dv4', 'A2', 'Can I ___ your pen? I’ll give it back in a minute.', ['lend', 'borrow', 'give', 'keep'], 1, 'borrow = pedir prestado') },
  { id: 'dv5', skill: 'vocabulary', level: 'B1', q: mc('dv5', 'B1', 'We ran ___ of milk, so I went to the store.', ['away', 'out', 'off', 'over'], 1, 'run out of = quedarse sin') },
  { id: 'dv6', skill: 'vocabulary', level: 'B1', q: mc('dv6', 'B1', 'She ___ the job offer because the salary was too low.', ['turned down', 'turned up', 'gave in', 'took off'], 0, 'turn down = rechazar') },
  { id: 'dv7', skill: 'vocabulary', level: 'B2', q: mc('dv7', 'B2', 'The meeting has been ___ until next week because the manager is ill.', ['prevented', 'postponed', 'pretended', 'provided'], 1, 'postpone = aplazar') },
  { id: 'dv8', skill: 'vocabulary', level: 'B2', q: mc('dv8', 'B2', 'His answer was so ___ that nobody knew exactly what he meant.', ['vague', 'accurate', 'brief', 'obvious'], 0, 'vague = vago, impreciso') },
  // ——— Grammar ———
  { id: 'dg1', skill: 'grammar', level: 'A1', q: mc('dg1', 'A1', 'She ___ from Colombia.', ['is', 'are', 'am', 'be'], 0, 'She is.') },
  { id: 'dg2', skill: 'grammar', level: 'A1', q: mc('dg2', 'A1', '___ you like pizza?', ['Do', 'Does', 'Are', 'Is'], 0, 'Do you like…?', 'be_vs_do') },
  { id: 'dg3', skill: 'grammar', level: 'A2', q: mc('dg3', 'A2', 'My brother ___ TV every night.', ['watch', 'watches', 'watching', 'is watch'], 1, 'He watches.', 'third_person_s') },
  { id: 'dg4', skill: 'grammar', level: 'A2', q: mc('dg4', 'A2', 'Yesterday we ___ to the beach.', ['go', 'goed', 'went', 'did go'], 2, 'go → went', 'past_irregular') },
  { id: 'dg5', skill: 'grammar', level: 'B1', q: mc('dg5', 'B1', 'I ___ in Bogotá since 2019.', ['live', 'lived', 'have lived', 'am living'], 2, 'Since + situación que continúa → have lived.', 'pp_vs_past') },
  { id: 'dg6', skill: 'grammar', level: 'B1', q: mc('dg6', 'B1', 'If it rains tomorrow, we ___ at home.', ['will stay', 'would stay', 'stayed', 'stay will'], 0, 'Primer condicional: if + presente, will + verbo.') },
  { id: 'dg7', skill: 'grammar', level: 'B2', q: mc('dg7', 'B2', 'By the time we arrived, the movie ___.', ['already started', 'had already started', 'has already started', 'was already start'], 1, 'Pasado anterior a otro pasado → past perfect.') },
  { id: 'dg8', skill: 'grammar', level: 'B2', q: mc('dg8', 'B2', 'I wish I ___ more time to study.', ['have', 'had', 'will have', 'am having'], 1, 'Wish + pasado para deseos sobre el presente.') },
  // ——— Listening ———
  { id: 'dl1', skill: 'listening', level: 'A1', stimulus: { text: "Hi, I'm Laura. I'm a teacher and I live in London.", accent: 'en-GB', rate: 0.85 }, q: mc('dl1', 'A1', 'What is Laura’s job?', ['Doctor', 'Teacher', 'Student', 'Waitress'], 1, '"I\'m a teacher."', 'listening_detail') },
  { id: 'dl2', skill: 'listening', level: 'A1', stimulus: { text: 'The next bus leaves at seven fifteen.', accent: 'en-US', rate: 0.85 }, q: mc('dl2', 'A1', 'What time does the bus leave?', ['7:50', '7:15', '7:05', '11:15'], 1, '"Seven fifteen" = 7:15. Ojo: fifteen /fifˈtiːn/ vs fifty /ˈfɪfti/.', 'listening_detail') },
  { id: 'dl3', skill: 'listening', level: 'A2', stimulus: { text: "Would you like something to drink? — Just a glass of water, please. I'm driving.", accent: 'en-US', rate: 0.95 }, q: mc('dl3', 'A2', 'Why does the person ask for water?', ['They are thirsty', 'They are driving', 'They don’t like soda', 'It is free'], 1, '"I\'m driving."', 'listening_detail') },
  { id: 'dl4', skill: 'listening', level: 'A2', stimulus: { text: "Sorry I'm late. The traffic was terrible, and then I couldn't find anywhere to park.", accent: 'en-GB', rate: 0.95 }, q: mc('dl4', 'A2', 'Why is the speaker late?', ['They woke up late', 'Traffic and parking', 'The bus broke down', 'They forgot the meeting'], 1, 'Traffic + couldn’t find anywhere to park.', 'listening_gist') },
  { id: 'dl5', skill: 'listening', level: 'B1', stimulus: { text: "I was going to take the train, but they've cancelled it, so I'll probably just get a taxi instead.", accent: 'en-GB', rate: 1.0 }, q: mc('dl5', 'B1', 'How will the speaker probably travel?', ['By train', 'By taxi', 'By bus', 'On foot'], 1, '"I\'ll probably just get a taxi instead."', 'listening_gist') },
  { id: 'dl6', skill: 'listening', level: 'B1', stimulus: { text: "To be honest, I wasn't that impressed with the restaurant. The food was okay, but we waited ages for a table.", accent: 'en-US', rate: 1.0 }, q: mc('dl6', 'B1', 'What did the speaker think of the restaurant?', ['It was excellent', 'Not great, mainly because of the long wait', 'The food was terrible', 'It was too expensive'], 1, '"Not that impressed… we waited ages."', 'listening_gist') },
  { id: 'dl7', skill: 'listening', level: 'B2', stimulus: { text: "I'd have gone to the conference if I'd known the keynote speaker was going to be there, but nobody told me until it was too late.", accent: 'en-US', rate: 1.1 }, q: mc('dl7', 'B2', 'Did the speaker go to the conference?', ['Yes, to see the speaker', 'No, they found out too late', 'Yes, but they arrived late', 'No, they weren’t invited'], 1, 'Tercer condicional: no fue porque se enteró tarde.', 'listening_gist') },
  { id: 'dl8', skill: 'listening', level: 'B2', stimulus: { text: "Honestly, the new policy sounds great on paper, but I can't see it working in practice unless they hire more staff.", accent: 'en-GB', rate: 1.1 }, q: mc('dl8', 'B2', 'What is the speaker’s opinion of the policy?', ['It will work perfectly', 'It won’t work without more staff', 'It is a bad idea in theory', 'It has already failed'], 1, '"Unless they hire more staff."', 'listening_gist') },
  // ——— Reading ———
  { id: 'dr1', skill: 'reading', level: 'A1', stimulus: { text: 'Tom has a dog called Max. Max is black and white, and he is very friendly.' }, q: mc('dr1', 'A1', 'What colour is Max?', ['Black', 'Black and white', 'Brown', 'White'], 1, '"Black and white."', 'reading_detail') },
  { id: 'dr2', skill: 'reading', level: 'A1', stimulus: { text: 'CITY LIBRARY — Open Monday to Saturday, 9 am – 6 pm. Closed on Sundays.' }, q: mc('dr2', 'A1', 'Can you visit the library on Sunday?', ['Yes, all day', 'Yes, in the morning', 'No', 'Only until 6 pm'], 2, '"Closed on Sundays."', 'reading_detail') },
  { id: 'dr3', skill: 'reading', level: 'A2', stimulus: { text: "Hi Ana, I can't meet you at 5. My boss wants me to stay late to finish a report. Is 7 OK for you? – Carlos" }, q: mc('dr3', 'A2', 'Why can’t Carlos meet at 5?', ['He is sick', 'He has to work late', 'He has another date', 'He forgot'], 1, '"My boss wants me to stay late."', 'reading_detail') },
  { id: 'dr4', skill: 'reading', level: 'A2', stimulus: { text: 'GYM RULES: Members must bring their own towel. Lockers are free, but you need your own lock. Please clean the machines after use.' }, q: mc('dr4', 'A2', 'What do you need to bring to use a locker?', ['Money', 'A towel', 'A lock', 'A card'], 2, '"You need your own lock."', 'reading_detail') },
  { id: 'dr5', skill: 'reading', level: 'B1', stimulus: { text: "Although the hotel was a bit far from the centre, we didn't mind, because the buses were frequent and cheap. The staff were friendly, although breakfast was rather disappointing." }, q: mc('dr5', 'B1', 'How did the writer feel about the hotel’s location?', ['It was a big problem', 'It didn’t bother them', 'It was perfect', 'They didn’t mention it'], 1, '"We didn\'t mind."', 'reading_inference') },
  { id: 'dr6', skill: 'reading', level: 'B1', stimulus: { text: 'More and more young people are choosing to rent instead of buying a home. For many, it is not a choice: house prices have risen much faster than salaries over the last ten years.' }, q: mc('dr6', 'B1', 'Why do many young people rent, according to the text?', ['They prefer to travel', 'They cannot afford to buy', 'Renting is cheaper than ever', 'Banks don’t lend money'], 1, 'Prices rose faster than salaries → no pueden comprar.', 'reading_inference') },
  { id: 'dr7', skill: 'reading', level: 'B2', stimulus: { text: 'The company insists the new software will save time. Staff, however, point out that the training sessions alone have taken up more hours than the system is expected to save in its first year.' }, q: mc('dr7', 'B2', 'What is the staff’s point?', ['The software is too expensive', 'The time saved does not yet justify the training time', 'They don’t want training', 'The system works perfectly'], 1, 'Training took more hours than the system will save.', 'reading_inference') },
  { id: 'dr8', skill: 'reading', level: 'B2', stimulus: { text: "Far from being a waste of time, boredom may actually be good for us. Psychologists suggest that when the mind is left unoccupied, it tends to wander in ways that encourage creative thinking." }, q: mc('dr8', 'B2', 'What does the writer suggest about boredom?', ['It should be avoided', 'It can help creativity', 'It causes stress', 'It wastes time'], 1, '"Encourage creative thinking."', 'reading_inference') },
]

export const DIAGNOSTIC_WRITING: (OrderExercise | TranslateExercise)[] = [
  { kind: 'order', id: 'dw1', level: 'A2', es: 'Ella toma café todas las mañanas.', words: ['She', 'drinks', 'coffee', 'every', 'morning'], alt: ['every morning she drinks coffee'], tag: 'third_person_s', explain: 'Sujeto + verbo (con -s) + objeto + tiempo.' },
  { kind: 'translate', id: 'dw2', level: 'A2', es: '¿Dónde trabaja tu hermano?', answers: ['where does your brother work'], tag: 'question_order', explain: 'Where + does + your brother + work?' },
  { kind: 'translate', id: 'dw3', level: 'B1', es: 'He vivido aquí por tres años.', answers: ["i've lived here for three years", 'i have lived here for three years', "i've been living here for three years", 'i have been living here for three years', 'i have lived here for 3 years', "i've lived here for 3 years"], tag: 'pp_vs_past', explain: 'Present Perfect + for: I have lived here for three years.' },
]

/** CEFR-based "can do" self-assessment for speaking (simplified descriptors). */
export const SPEAKING_CAN_DO: { level: 'A1' | 'A2' | 'A2+' | 'B1' | 'B2'; text: string }[] = [
  { level: 'A1', text: 'Puedo saludar, decir mi nombre, de dónde soy y responder preguntas muy simples.' },
  { level: 'A2', text: 'Puedo hablar de mi rutina, mi familia y mi trabajo/estudios con frases sencillas.' },
  { level: 'A2+', text: 'Puedo pedir comida, comprar y resolver situaciones simples de viaje sin mucha ayuda.' },
  { level: 'B1', text: 'Puedo contar una experiencia pasada y dar mi opinión con razones breves.' },
  { level: 'B2', text: 'Puedo mantener una conversación con un nativo con fluidez, sin que ninguno de los dos haga mucho esfuerzo.' },
]

/** Sentences read aloud (optional) to estimate pronunciation through speech recognition. */
export const DIAGNOSTIC_READ_ALOUD = [
  { text: 'I usually get up at six and take the bus to work.', level: 'A2' as const },
  { text: "I've already finished the report, but I haven't sent it yet.", level: 'B1' as const },
]
