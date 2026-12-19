import type { Accent, Cefr, Exercise, McExercise } from './types'

export interface ExamListening {
  title: string
  speakers: Record<string, Accent>
  lines: { speaker: string; text: string }[]
  questions: McExercise[]
}

export interface PhaseExam {
  /** Phase the learner moves to when passing. */
  toPhase: number
  level: Cefr
  title: string
  listening: ExamListening[]
  reading: { title: string; paragraphs: string[]; questions: McExercise[] }
  language: Exercise[]
  writing: { promptEs: string; minWords: number; checklist: string[] }
  speaking: { es: string; answers: string[] }[]
}

export const EXAM_PASS = { overall: 0.7, section: 0.6 }
/** Hours to wait after a failed attempt before trying again. */
export const EXAM_COOLDOWN_H = 24
/** Each exam audio can be played at most this many times. */
export const EXAM_MAX_PLAYS = 2

export const EXAMS: PhaseExam[] = [
  // ───────────── Fase 1 → 2 (A2) ─────────────
  {
    toPhase: 2,
    level: 'A2',
    title: 'Examen de fase 1 → 2 (A2)',
    listening: [
      {
        title: 'At the bakery',
        speakers: { Clerk: 'en-US', Ana: 'en-US' },
        lines: [
          { speaker: 'Clerk', text: 'Good morning! What can I get you?' },
          { speaker: 'Ana', text: "Hi. Can I have two croissants and a small coffee, please?" },
          { speaker: 'Clerk', text: 'Sure. Do you want milk in your coffee?' },
          { speaker: 'Ana', text: 'Yes, a little milk, but no sugar.' },
          { speaker: 'Clerk', text: "OK. That's six dollars and fifty cents." },
          { speaker: 'Ana', text: 'Here you go. Oh, and do you open on Sundays?' },
          { speaker: 'Clerk', text: 'Yes, but only in the morning, from eight to twelve.' },
        ],
        questions: [
          { kind: 'mc', id: 'ex1-l1', level: 'A2', prompt: 'What does Ana order?', options: ['Two croissants and a small coffee', 'One croissant and a large coffee', 'Two coffees and a sandwich'], answer: 0, tag: 'listening_detail', explain: '"Two croissants and a small coffee".' },
          { kind: 'mc', id: 'ex1-l2', level: 'A2', prompt: 'How much does she pay?', options: ['$5.60', '$6.50', '$16.50'], answer: 1, tag: 'listening_detail', explain: '"Six dollars and fifty cents" = $6.50.' },
          { kind: 'mc', id: 'ex1-l3', level: 'A2', prompt: 'When is the bakery open on Sundays?', options: ['All day', 'From 8 to 12', 'It is closed'], answer: 1, tag: 'listening_detail', explain: '"Only in the morning, from eight to twelve".' },
        ],
      },
      {
        title: 'Weekend message',
        speakers: { Leo: 'en-GB' },
        lines: [
          { speaker: 'Leo', text: "Hi Marta, it's Leo. I'm calling about Saturday." },
          { speaker: 'Leo', text: "I can't go to the cinema in the afternoon because I have to work." },
          { speaker: 'Leo', text: 'But I finish at six, so we can have dinner together.' },
          { speaker: 'Leo', text: "There's a new Italian restaurant near the station. Is that OK?" },
          { speaker: 'Leo', text: 'Call me back tonight. Bye!' },
        ],
        questions: [
          { kind: 'mc', id: 'ex1-l4', level: 'A2', prompt: "Why can't Leo go to the cinema?", options: ['He is sick', 'He has to work', 'He has no money'], answer: 1, tag: 'listening_gist', explain: '"Because I have to work".' },
          { kind: 'mc', id: 'ex1-l5', level: 'A2', prompt: 'What does Leo suggest?', options: ['Dinner at an Italian restaurant', 'Lunch at the station', 'A movie at night'], answer: 0, tag: 'listening_gist', explain: 'Propone cenar en un restaurante italiano.' },
          { kind: 'mc', id: 'ex1-l6', level: 'A2', prompt: 'What does Leo want Marta to do?', options: ['Send him a message tomorrow', 'Call him back tonight', 'Meet him at six at the cinema'], answer: 1, tag: 'listening_detail', explain: '"Call me back tonight".' },
        ],
      },
    ],
    reading: {
      title: 'A note from your new neighbor',
      paragraphs: [
        "Hello! My name is Julia and I live in apartment 4B. I moved here last week with my husband and our dog, Toby.",
        "We are having a small party on Friday at 7 p.m. to meet our neighbors. There will be food and music, but we promise to finish before eleven.",
        "If the noise is a problem, please knock on our door. And if you see a small brown dog in the hall, that's Toby. He is friendly!",
      ],
      questions: [
        { kind: 'mc', id: 'ex1-r1', level: 'A2', prompt: 'Why is Julia writing the note?', options: ['To complain about noise', 'To invite neighbors to a party', 'To sell her apartment'], answer: 1, tag: 'reading_detail', explain: 'Invita a los vecinos a una fiesta para conocerlos.' },
        { kind: 'mc', id: 'ex1-r2', level: 'A2', prompt: 'When did Julia move?', options: ['Last week', 'Last year', 'On Friday'], answer: 0, tag: 'reading_detail', explain: '"I moved here last week".' },
        { kind: 'mc', id: 'ex1-r3', level: 'A2', prompt: 'What time will the party finish?', options: ['At 7 p.m.', 'Before 11 p.m.', 'After midnight'], answer: 1, tag: 'reading_detail', explain: '"We promise to finish before eleven".' },
        { kind: 'mc', id: 'ex1-r4', level: 'A2', prompt: 'Who is Toby?', options: ["Julia's husband", "Julia's son", "Julia's dog"], answer: 2, tag: 'reading_inference', explain: 'Toby es el perro.' },
      ],
    },
    language: [
      { kind: 'gap', id: 'ex1-g1', level: 'A2', sentence: 'My brother ___ (live) in Cali.', answers: ['lives'], tag: 'third_person_s', explain: 'He → lives.' },
      { kind: 'mc', id: 'ex1-g2', level: 'A2', prompt: '___ you like spicy food?', options: ['Are', 'Do', 'Does', 'Is'], answer: 1, tag: 'be_vs_do', explain: 'like → Do you…?' },
      { kind: 'gap', id: 'ex1-g3', level: 'A2', sentence: 'Yesterday we ___ (go) to the beach.', answers: ['went'], tag: 'past_irregular', explain: 'go → went.' },
      { kind: 'mc', id: 'ex1-g4', level: 'A2', prompt: "Did she ___ the email?", options: ['sent', 'send', 'sends', 'sending'], answer: 1, tag: 'did_plus_past', explain: 'did + verbo base.' },
      { kind: 'gap', id: 'ex1-g5', level: 'A2', sentence: 'Look! It ___ (rain).', answers: ['is raining'], tag: 'ing_form', explain: 'Ahora mismo → is raining.' },
      { kind: 'mc', id: 'ex1-g6', level: 'A2', prompt: 'Bogotá is ___ than Cartagena.', options: ['colder', 'more cold', 'coldest', 'more colder'], answer: 0, tag: 'comparative_form', explain: 'cold → colder.' },
      { kind: 'translate', id: 'ex1-g7', level: 'A2', es: '¿Dónde trabaja tu hermana?', answers: ['where does your sister work'], tag: 'question_order', explain: 'Where + does + sujeto + work?' },
      { kind: 'mc', id: 'ex1-v1', level: 'A2', prompt: 'Can I have the ___, please? (la cuenta)', options: ['bill', 'count', 'tip', 'note'], answer: 0, tag: 'vocab_recall', explain: 'bill = la cuenta.' },
      { kind: 'mc', id: 'ex1-v2', level: 'A2', prompt: 'I ___ at 6 a.m. every day. (me levanto)', options: ['get up', 'get on', 'give up', 'look up'], answer: 0, tag: 'vocab_recall', explain: 'get up = levantarse.' },
      { kind: 'translate', id: 'ex1-g8', level: 'A2', es: 'Tengo 25 años.', answers: ["i'm 25", "i'm 25 years old", 'i am 25 years old', 'i am 25'], tag: 'spanish_calque', explain: 'En inglés la edad va con be: I am 25.' },
    ],
    writing: {
      promptEs: 'Escribe un mensaje a un amigo (40+ palabras): cuéntale qué hiciste el fin de semana pasado y qué planes tienes para el próximo.',
      minWords: 40,
      checklist: ['Usé el pasado (went, ate, saw…) para el fin de semana pasado', 'Usé going to o will para los planes', 'Conecté ideas con and, but, so o because', 'Revisé la -s de tercera persona y los auxiliares'],
    },
    speaking: [
      { es: '¿A qué te dedicas?', answers: ['what do you do', 'what do you do for a living'] },
      { es: 'Ayer fui al supermercado.', answers: ['yesterday i went to the supermarket', 'i went to the supermarket yesterday'] },
      { es: 'Mi hermano no trabaja los domingos.', answers: ["my brother doesn't work on sundays", 'my brother does not work on sundays'] },
    ],
  },

  // ───────────── Fase 2 → 3 (A2+) ─────────────
  {
    toPhase: 3,
    level: 'A2+',
    title: 'Examen de fase 2 → 3 (A2+)',
    listening: [
      {
        title: 'Booking a tour',
        speakers: { Agent: 'en-AU', Tom: 'en-US' },
        lines: [
          { speaker: 'Agent', text: 'Sunshine Tours, how can I help?' },
          { speaker: 'Tom', text: "Hi, I'd like to book the island tour for this Thursday, for two people." },
          { speaker: 'Agent', text: "I'm sorry, Thursday is full. We have places on Wednesday or Friday." },
          { speaker: 'Tom', text: "Friday is better for us. What time does it start?" },
          { speaker: 'Agent', text: 'The boat leaves at nine thirty, but you should arrive fifteen minutes earlier.' },
          { speaker: 'Tom', text: 'Great. Is lunch included?' },
          { speaker: 'Agent', text: "Yes, lunch is included, but drinks are extra." },
        ],
        questions: [
          { kind: 'mc', id: 'ex2-l1', level: 'A2+', prompt: 'Which day do they book?', options: ['Wednesday', 'Thursday', 'Friday'], answer: 2, tag: 'listening_detail', explain: 'Thursday está lleno; eligen Friday.' },
          { kind: 'mc', id: 'ex2-l2', level: 'A2+', prompt: 'What time should they arrive?', options: ['9:15', '9:30', '9:45'], answer: 0, tag: 'listening_detail', explain: 'El barco sale a las 9:30 y deben llegar 15 minutos antes.' },
          { kind: 'mc', id: 'ex2-l3', level: 'A2+', prompt: 'What do they have to pay extra for?', options: ['Lunch', 'Drinks', 'The boat'], answer: 1, tag: 'listening_detail', explain: '"Drinks are extra".' },
        ],
      },
      {
        title: 'Choosing a phone',
        speakers: { Sam: 'en-GB', Nina: 'en-US' },
        lines: [
          { speaker: 'Sam', text: "I need a new phone. Mine is too slow." },
          { speaker: 'Nina', text: 'What about the X5? It has a better camera than the X3.' },
          { speaker: 'Sam', text: "Yes, but it's much more expensive. I can't afford it right now." },
          { speaker: 'Nina', text: "Then get the X3. It's cheaper and the battery lasts longer." },
          { speaker: 'Sam', text: "You're right. I don't take many photos anyway. I'm going to buy it this weekend." },
        ],
        questions: [
          { kind: 'mc', id: 'ex2-l4', level: 'A2+', prompt: "What's the problem with Sam's phone?", options: ["It's broken", "It's too slow", "It's too big"], answer: 1, tag: 'listening_detail', explain: '"Mine is too slow".' },
          { kind: 'mc', id: 'ex2-l5', level: 'A2+', prompt: 'Which phone has a longer battery life?', options: ['The X3', 'The X5', 'Both are the same'], answer: 0, tag: 'listening_detail', explain: '"The battery lasts longer" (X3).' },
          { kind: 'mc', id: 'ex2-l6', level: 'A2+', prompt: 'What does Sam decide?', options: ['To buy the X5 now', 'To buy the X3 this weekend', 'To keep his old phone'], answer: 1, tag: 'listening_gist', explain: '"I\'m going to buy it this weekend" (el X3).' },
        ],
      },
    ],
    reading: {
      title: 'Hostel rules',
      paragraphs: [
        'Welcome to Casa Verde Hostel! Check-in is from 2 p.m. and check-out is before 11 a.m. If you arrive early, you can leave your bags at reception for free.',
        'Breakfast is served in the garden from 7 to 10. The kitchen is open to guests all day, but please wash your dishes after using them.',
        'Quiet hours are from 10 p.m. to 7 a.m. Smoking is not allowed inside the building. Towels can be rented for two dollars.',
      ],
      questions: [
        { kind: 'mc', id: 'ex2-r1', level: 'A2+', prompt: 'You arrive at 10 a.m. What can you do?', options: ['Check in immediately', 'Leave your bags at reception', 'Pay extra to enter'], answer: 1, tag: 'reading_inference', explain: 'Check-in es desde las 2 p.m., pero puedes dejar las maletas gratis.' },
        { kind: 'mc', id: 'ex2-r2', level: 'A2+', prompt: 'Where is breakfast served?', options: ['In the kitchen', 'In the garden', 'In your room'], answer: 1, tag: 'reading_detail', explain: '"Breakfast is served in the garden".' },
        { kind: 'mc', id: 'ex2-r3', level: 'A2+', prompt: 'What must guests do after using the kitchen?', options: ['Pay two dollars', 'Wash their dishes', 'Tell reception'], answer: 1, tag: 'reading_detail', explain: '"Please wash your dishes".' },
        { kind: 'mc', id: 'ex2-r4', level: 'A2+', prompt: 'Which statement is TRUE?', options: ['Towels are free', 'You can smoke in the garden only at night', 'You should be quiet at 11 p.m.'], answer: 2, tag: 'reading_inference', explain: 'Las horas de silencio son de 10 p.m. a 7 a.m.' },
      ],
    },
    language: [
      { kind: 'mc', id: 'ex2-g1', level: 'A2+', prompt: "Look at those clouds! It ___ rain.", options: ['is going to', 'will to', 'going', 'is'], answer: 0, tag: 'going_to_vs_will', explain: 'Predicción con evidencia → going to.' },
      { kind: 'gap', id: 'ex2-g2', level: 'A2+', sentence: 'The phone is ringing. I ___ answer it.', answers: ["'ll", 'will'], tag: 'going_to_vs_will', explain: 'Decisión espontánea → will.' },
      { kind: 'mc', id: 'ex2-g3', level: 'A2+', prompt: 'This is the ___ movie I have ever seen.', options: ['worse', 'baddest', 'worst', 'most bad'], answer: 2, tag: 'superlative_form', explain: 'bad → the worst.' },
      { kind: 'gap', id: 'ex2-g4', level: 'A2+', sentence: 'I was born ___ 1999.', answers: ['in'], tag: 'prep_time', explain: 'Año → in.' },
      { kind: 'gap', id: 'ex2-g5', level: 'A2+', sentence: 'See you ___ Monday!', answers: ['on'], tag: 'prep_time', explain: 'Día → on.' },
      { kind: 'gap', id: 'ex2-g6', level: 'A2+', sentence: 'I ___ (cook) dinner when you called.', answers: ['was cooking'], tag: 'past_continuous_form', explain: 'Acción en progreso → was cooking.' },
      { kind: 'mc', id: 'ex2-g7', level: 'A2+', prompt: 'While I was walking home, I ___ my teacher.', options: ['was seeing', 'saw', 'see', 'have seen'], answer: 1, tag: 'when_while', explain: 'Acción corta → pasado simple.' },
      { kind: 'mc', id: 'ex2-v1', level: 'A2+', prompt: "We ran ___ milk. Can you buy some?", options: ['out of', 'away', 'into', 'over'], answer: 0, tag: 'vocab_recall', explain: 'run out of = quedarse sin.' },
      { kind: 'mc', id: 'ex2-v2', level: 'A2+', prompt: "I'm really looking forward ___ the trip.", options: ['to', 'for', 'at', 'on'], answer: 0, tag: 'vocab_recall', explain: 'look forward to = tener ganas de.' },
      { kind: 'translate', id: 'ex2-g8', level: 'A2+', es: 'Mi casa es más grande que la tuya.', answers: ['my house is bigger than yours'], tag: 'than_that', explain: 'bigger than yours.' },
    ],
    writing: {
      promptEs: 'Escribe un correo corto (60+ palabras) a un hotel: di cuándo llegas, pregunta por el desayuno y el transporte desde el aeropuerto.',
      minWords: 60,
      checklist: ['Empecé y terminé el correo de forma educada (Dear…, Best regards)', 'Usé preguntas correctas con auxiliar (Is…? Do you…? Can I…?)', 'Usé preposiciones de tiempo (on, at, in) correctamente', 'Usé al menos un conector (but, so, because)'],
    },
    speaking: [
      { es: 'Voy a visitar a mis abuelos este fin de semana.', answers: ["i'm going to visit my grandparents this weekend", 'i am going to visit my grandparents this weekend'] },
      { es: 'Estaba durmiendo cuando sonó el teléfono.', answers: ['i was sleeping when the phone rang'] },
      { es: 'Este restaurante es más barato que el otro.', answers: ['this restaurant is cheaper than the other one', 'this restaurant is cheaper than the other'] },
    ],
  },

  // ───────────── Fase 3 → 4 (B1) ─────────────
  {
    toPhase: 4,
    level: 'B1',
    title: 'Examen de fase 3 → 4 (B1)',
    listening: [
      {
        title: 'A problem at the airport',
        speakers: { Agent: 'en-GB', Diego: 'en-US' },
        lines: [
          { speaker: 'Diego', text: "Excuse me, my suitcase hasn't arrived. I was on the flight from Bogotá." },
          { speaker: 'Agent', text: "I'm sorry to hear that. Can I see your baggage tag, please?" },
          { speaker: 'Diego', text: "Here it is. It's a large black suitcase with a red ribbon on the handle." },
          { speaker: 'Agent', text: "Thank you. It looks like it's still in Miami. It missed the connection." },
          { speaker: 'Diego', text: "Oh no. I have a business meeting tomorrow morning and my suit is in there." },
          { speaker: 'Agent', text: "The next flight arrives tonight at ten. We'll deliver it to your hotel before midnight." },
          { speaker: 'Diego', text: "OK, that's a relief. And if I need to buy something tonight?" },
          { speaker: 'Agent', text: 'Keep your receipts. The airline will pay up to one hundred dollars.' },
        ],
        questions: [
          { kind: 'mc', id: 'ex3-l1', level: 'B1', prompt: 'Where is the suitcase now?', options: ['In Bogotá', 'In Miami', 'At the hotel'], answer: 1, tag: 'listening_detail', explain: '"It\'s still in Miami".' },
          { kind: 'mc', id: 'ex3-l2', level: 'B1', prompt: 'Why is Diego worried?', options: ['His passport is in the suitcase', 'He needs his suit for a meeting', 'He has another flight tonight'], answer: 1, tag: 'listening_gist', explain: 'Su traje está en la maleta y tiene una reunión.' },
          { kind: 'mc', id: 'ex3-l3', level: 'B1', prompt: 'What should Diego do if he buys things tonight?', options: ['Call the airline first', 'Keep the receipts', 'Pay with a special card'], answer: 1, tag: 'listening_detail', explain: '"Keep your receipts".' },
        ],
      },
      {
        title: 'Radio: working from home',
        speakers: { Host: 'en-US' },
        lines: [
          { speaker: 'Host', text: 'More and more people are working from home, at least two or three days a week.' },
          { speaker: 'Host', text: "Many workers say they've become more productive because they don't waste time commuting." },
          { speaker: 'Host', text: 'However, others feel lonely and find it hard to separate work from their personal life.' },
          { speaker: 'Host', text: 'Experts recommend having a fixed schedule and a separate space just for work.' },
          { speaker: 'Host', text: 'They also suggest going out for a short walk before starting the day, as if you were going to the office.' },
        ],
        questions: [
          { kind: 'mc', id: 'ex3-l4', level: 'B1', prompt: 'Why do some people feel more productive at home?', options: ['They earn more money', "They don't spend time commuting", 'They work fewer hours'], answer: 1, tag: 'listening_detail', explain: '"They don\'t waste time commuting".' },
          { kind: 'mc', id: 'ex3-l5', level: 'B1', prompt: 'What is one disadvantage mentioned?', options: ['Feeling lonely', 'Slow internet', 'Expensive electricity'], answer: 0, tag: 'listening_detail', explain: '"Others feel lonely".' },
          { kind: 'mc', id: 'ex3-l6', level: 'B1', prompt: 'What is the main idea of the report?', options: ['Working from home has pros and cons, and some habits help', 'Everyone should go back to the office', 'Working from home is only for experts'], answer: 0, tag: 'listening_gist', explain: 'Presenta ventajas, desventajas y consejos.' },
        ],
      },
    ],
    reading: {
      title: 'How I learned to cook',
      paragraphs: [
        "Until I was 24, I had never cooked anything more complicated than an egg. I lived with my parents, and my mother always made dinner. When I got a job in another city, I suddenly had to feed myself.",
        "For the first month I ate fast food almost every day. I spent too much money and felt tired all the time. Then a coworker lent me a simple cookbook with recipes that took less than thirty minutes.",
        "Now, two years later, I cook five days a week. I've learned that cooking is not about being talented; it's about practice. I still make mistakes, but I've stopped being afraid of the kitchen.",
      ],
      questions: [
        { kind: 'mc', id: 'ex3-r1', level: 'B1', prompt: 'Why did the writer start cooking?', options: ['Their mother got sick', 'They moved to another city for work', 'They wanted to become a chef'], answer: 1, tag: 'reading_detail', explain: 'Consiguió un trabajo en otra ciudad.' },
        { kind: 'mc', id: 'ex3-r2', level: 'B1', prompt: 'What happened during the first month?', options: ['They cooked every day', 'They ate fast food and spent too much', 'They took a cooking class'], answer: 1, tag: 'reading_detail', explain: 'Comió comida rápida y gastó mucho.' },
        { kind: 'mc', id: 'ex3-r3', level: 'B1', prompt: 'Who helped the writer?', options: ['A coworker', 'A neighbor', 'Their father'], answer: 0, tag: 'reading_detail', explain: '"A coworker lent me a simple cookbook".' },
        { kind: 'mc', id: 'ex3-r4', level: 'B1', prompt: 'What is the writer\'s opinion about cooking?', options: ['You need natural talent', 'It improves with practice', 'It is too expensive'], answer: 1, tag: 'reading_inference', explain: '"It\'s about practice".' },
      ],
    },
    language: [
      { kind: 'mc', id: 'ex3-g1', level: 'B1', prompt: '___ you ever been to Mexico?', options: ['Did', 'Have', 'Were', 'Do'], answer: 1, tag: 'pp_vs_past', explain: 'Experiencia → Have you ever been…?' },
      { kind: 'gap', id: 'ex3-g2', level: 'B1', sentence: 'I ___ (live) here since 2020.', answers: ["'ve lived", 'have lived', "'ve been living", 'have been living'], tag: 'pp_vs_past', explain: 'since + present perfect.' },
      { kind: 'mc', id: 'ex3-g3', level: 'B1', prompt: 'I have worked here ___ three years.', options: ['since', 'for', 'during', 'from'], answer: 1, tag: 'for_since', explain: 'Duración → for.' },
      { kind: 'mc', id: 'ex3-g4', level: 'B1', prompt: "You ___ wear a tie. It's optional.", options: ["mustn't", "don't have to", "can't", "shouldn't to"], answer: 1, tag: 'modal_meaning', explain: "No es necesario → don't have to." },
      { kind: 'gap', id: 'ex3-g5', level: 'B1', sentence: 'You look tired. You ___ go to bed early.', answers: ['should'], tag: 'modal_meaning', explain: 'Consejo → should.' },
      { kind: 'mc', id: 'ex3-g6', level: 'B1', prompt: 'We stayed inside ___ the storm.', options: ['because', 'because of', 'although', 'so'], answer: 1, tag: 'connector_use', explain: 'Sustantivo → because of.' },
      { kind: 'gap', id: 'ex3-g7', level: 'B1', sentence: 'If it ___ (rain) tomorrow, we will stay home.', answers: ['rains'], tag: 'conditional_form', explain: 'if + presente.' },
      { kind: 'mc', id: 'ex3-v1', level: 'B1', prompt: "I can't ___ out how to use this app.", options: ['figure', 'look', 'find', 'give'], answer: 0, tag: 'vocab_recall', explain: 'figure out = entender, descifrar.' },
      { kind: 'mc', id: 'ex3-v2', level: 'B1', prompt: '"Actually" means…', options: ['Actualmente', 'En realidad', 'Activamente'], answer: 1, tag: 'vocab_recall', explain: 'Falso amigo: actually = en realidad.' },
      { kind: 'translate', id: 'ex3-g8', level: 'B1', es: 'Nunca he estado en Europa.', answers: ["i've never been to europe", 'i have never been to europe'], tag: 'pp_participle', explain: 'have never been to…' },
    ],
    writing: {
      promptEs: 'Escribe un texto (80+ palabras): cuenta una experiencia difícil que viviste y qué aprendiste de ella.',
      minWords: 80,
      checklist: ['Usé el pasado simple y el pasado continuo para contar la historia', 'Usé el present perfect para hablar de lo que he aprendido', 'Usé conectores (because, although, however, so)', 'El texto tiene inicio, desarrollo y final'],
    },
    speaking: [
      { es: '¿Alguna vez has viajado solo?', answers: ['have you ever traveled alone', 'have you ever travelled alone', 'have you ever traveled on your own'] },
      { es: 'Deberías hablar con tu jefe.', answers: ['you should talk to your boss', 'you should speak to your boss', 'you should talk with your boss'] },
      { es: 'Si tengo tiempo, te llamo esta noche.', answers: ["if i have time i'll call you tonight", 'if i have time i will call you tonight'] },
    ],
  },

  // ───────────── Fase 4 → 5 (B1+) ─────────────
  {
    toPhase: 5,
    level: 'B1+',
    title: 'Examen de fase 4 → 5 (B1+)',
    listening: [
      {
        title: 'Job interview',
        speakers: { Manager: 'en-GB', Laura: 'en-US' },
        lines: [
          { speaker: 'Manager', text: 'So, Laura, why are you interested in this position?' },
          { speaker: 'Laura', text: "I've been working in customer service for three years, and I'd like to move into a role where I can train new staff." },
          { speaker: 'Manager', text: 'What would you say is your biggest weakness?' },
          { speaker: 'Laura', text: "I used to find it hard to say no, so I'd end up with too much work. Now I plan my week and set clear priorities." },
          { speaker: 'Manager', text: 'The job requires some travel, about two trips a month. Would that be a problem?' },
          { speaker: 'Laura', text: "Not at all, as long as I know the dates in advance." },
          { speaker: 'Manager', text: "Great. We'll let you know by Friday." },
        ],
        questions: [
          { kind: 'mc', id: 'ex4-l1', level: 'B1+', prompt: 'What kind of role does Laura want?', options: ['One where she trains new employees', 'One with no customers', 'One in a different country'], answer: 0, tag: 'listening_gist', explain: '"A role where I can train new staff".' },
          { kind: 'mc', id: 'ex4-l2', level: 'B1+', prompt: 'How did Laura deal with her weakness?', options: ['She changed jobs', 'She started planning and setting priorities', 'She stopped helping colleagues'], answer: 1, tag: 'listening_detail', explain: '"Now I plan my week and set clear priorities".' },
          { kind: 'mc', id: 'ex4-l3', level: 'B1+', prompt: "What's Laura's condition about travelling?", options: ['Only one trip a year', 'Knowing the dates in advance', 'Travelling with a colleague'], answer: 1, tag: 'listening_detail', explain: '"As long as I know the dates in advance".' },
        ],
      },
      {
        title: 'News: plastic in the city',
        speakers: { Reporter: 'en-AU' },
        lines: [
          { speaker: 'Reporter', text: 'Starting next month, single-use plastic bags will be banned in all supermarkets in the city.' },
          { speaker: 'Reporter', text: 'The decision was made after a study showed that thousands of bags are found in local rivers every year.' },
          { speaker: 'Reporter', text: 'Shops that continue to give out plastic bags could be fined up to five thousand dollars.' },
          { speaker: 'Reporter', text: 'Some small business owners have complained that paper bags are more expensive.' },
          { speaker: 'Reporter', text: 'The city says it will help them cover the extra cost during the first six months.' },
        ],
        questions: [
          { kind: 'mc', id: 'ex4-l4', level: 'B1+', prompt: 'Why was the decision made?', options: ['Plastic bags were too expensive', 'Many bags were found in rivers', 'Customers asked for paper bags'], answer: 1, tag: 'listening_detail', explain: 'Un estudio encontró miles de bolsas en los ríos.' },
          { kind: 'mc', id: 'ex4-l5', level: 'B1+', prompt: 'What could happen to shops that break the rule?', options: ['They could be closed forever', 'They could be fined', 'They could lose their license for six months'], answer: 1, tag: 'listening_detail', explain: '"Could be fined up to five thousand dollars".' },
          { kind: 'mc', id: 'ex4-l6', level: 'B1+', prompt: 'How will the city help small businesses?', options: ['By giving them free plastic bags', 'By paying part of the extra cost for six months', 'By lowering their taxes forever'], answer: 1, tag: 'listening_detail', explain: 'Ayudará a cubrir el costo extra los primeros seis meses.' },
        ],
      },
    ],
    reading: {
      title: 'Should homework be banned?',
      paragraphs: [
        'In some countries, primary schools have reduced or even eliminated homework. Supporters of this idea argue that children already spend six or seven hours a day at school and need time to play, rest and be with their families.',
        'Critics, however, believe that homework teaches responsibility and helps students review what they have learned. They also point out that, without homework, parents have less information about what their children are studying.',
        'Research suggests that the answer may depend on age. For young children, short reading activities seem more useful than long exercises, while for teenagers, a moderate amount of homework is linked to better results.',
      ],
      questions: [
        { kind: 'mc', id: 'ex4-r1', level: 'B1+', prompt: 'What is the main argument of supporters of no homework?', options: ['Homework is too easy', 'Children need free time to rest and play', 'Teachers have no time to correct it'], answer: 1, tag: 'reading_detail', explain: 'Los niños necesitan tiempo para jugar, descansar y estar con la familia.' },
        { kind: 'mc', id: 'ex4-r2', level: 'B1+', prompt: 'According to critics, homework…', options: ['teaches responsibility', 'should only be done at school', 'is bad for teenagers'], answer: 0, tag: 'reading_detail', explain: '"Homework teaches responsibility".' },
        { kind: 'mc', id: 'ex4-r3', level: 'B1+', prompt: 'What does research suggest?', options: ['Homework is always harmful', 'The best amount depends on age', 'Teenagers should have no homework'], answer: 1, tag: 'reading_inference', explain: '"The answer may depend on age".' },
        { kind: 'mc', id: 'ex4-r4', level: 'B1+', prompt: 'The word "moderate" is closest to…', options: ['huge', 'reasonable, not too much', 'zero'], answer: 1, tag: 'reading_inference', explain: 'moderate = moderado, ni mucho ni poco.' },
      ],
    },
    language: [
      { kind: 'gap', id: 'ex4-g1', level: 'B1+', sentence: 'If I ___ (have) more time, I would learn to play the guitar.', answers: ['had'], tag: 'second_conditional', explain: 'Condicional 2 → had.' },
      { kind: 'mc', id: 'ex4-g2', level: 'B1+', prompt: 'If I were you, I ___ accept the offer.', options: ['will', 'would', 'am', 'did'], answer: 1, tag: 'second_conditional', explain: 'If I were you, I would…' },
      { kind: 'gap', id: 'ex4-g3', level: 'B1+', sentence: 'This bridge ___ (build) in 1965.', answers: ['was built'], tag: 'passive_form', explain: 'Pasiva en pasado → was built.' },
      { kind: 'mc', id: 'ex4-g4', level: 'B1+', prompt: 'Coffee ___ in many regions of Colombia.', options: ['grows', 'is grown', 'is grow', 'has grow'], answer: 1, tag: 'passive_form', explain: 'Pasiva presente → is grown.' },
      { kind: 'mc', id: 'ex4-g5', level: 'B1+', prompt: 'The woman ___ lives next door is a doctor.', options: ['which', 'who', 'where', 'whose'], answer: 1, tag: 'relative_pronoun', explain: 'Persona → who.' },
      { kind: 'gap', id: 'ex4-g6', level: 'B1+', sentence: "That's the café ___ we first met.", answers: ['where'], tag: 'relative_pronoun', explain: 'Lugar → where.' },
      { kind: 'mc', id: 'ex4-g7', level: 'B1+', prompt: '___ it was raining, we went for a walk.', options: ['Although', 'However', 'Because', 'Despite'], answer: 0, tag: 'connector_use', explain: 'Although + oración.' },
      { kind: 'mc', id: 'ex4-v1', level: 'B1+', prompt: "We'll have to put ___ the meeting until next week.", options: ['off', 'on', 'up', 'out'], answer: 0, tag: 'vocab_recall', explain: 'put off = posponer.' },
      { kind: 'mc', id: 'ex4-v2', level: 'B1+', prompt: 'She came ___ with a great idea for the project.', options: ['up', 'across', 'over', 'back'], answer: 0, tag: 'vocab_recall', explain: 'come up with = ocurrírsele algo.' },
      { kind: 'transform', id: 'ex4-g8', level: 'B1+', instruction: 'Pásala a voz pasiva (sin "by").', source: 'Someone stole my wallet.', answers: ['my wallet was stolen'], tag: 'passive_form', explain: 'My wallet was stolen.' },
    ],
    writing: {
      promptEs: 'Escribe un texto de opinión (100+ palabras): ¿Las redes sociales hacen más bien o más mal? Da dos argumentos y una conclusión.',
      minWords: 100,
      checklist: ['Di mi opinión claramente al inicio', 'Di al menos dos argumentos con ejemplos', 'Usé conectores de contraste y causa (however, although, because of, so)', 'Escribí una conclusión', 'Usé al menos un condicional o una pasiva'],
    },
    speaking: [
      { es: 'Si tuviera más dinero, viajaría por el mundo.', answers: ['if i had more money i would travel around the world', "if i had more money i'd travel around the world", 'if i had more money i would travel the world'] },
      { es: 'El vuelo fue cancelado por la tormenta.', answers: ['the flight was cancelled because of the storm', 'the flight was canceled because of the storm'] },
      { es: 'Tengo un amigo que trabaja en Canadá.', answers: ['i have a friend who works in canada', 'i have a friend that works in canada'] },
    ],
  },

  // ───────────── Fase 5 → 6 (B2) ─────────────
  {
    toPhase: 6,
    level: 'B2',
    title: 'Examen de fase 5 → 6 (B2)',
    listening: [
      {
        title: 'Discussing a project delay',
        speakers: { Priya: 'en-IN', Mark: 'en-GB' },
        lines: [
          { speaker: 'Mark', text: "Priya, the client called this morning. They're not happy that the app still isn't ready." },
          { speaker: 'Priya', text: "I understand, but they changed the requirements twice last month. We had to redesign the payment system from scratch." },
          { speaker: 'Mark', text: "That's true. Still, we should have warned them earlier that the deadline was at risk." },
          { speaker: 'Priya', text: "Fair point. What if we deliver a first version without the reporting feature by the end of the month?" },
          { speaker: 'Mark', text: "That could work, as long as the payment part is fully tested. I'll propose it to them this afternoon." },
          { speaker: 'Priya', text: "Great. I'll prepare a realistic timeline so they can see exactly what's left." },
        ],
        questions: [
          { kind: 'mc', id: 'ex5-l1', level: 'B2', prompt: 'According to Priya, why is the project late?', options: ['The team was too small', 'The client changed the requirements', 'The payment system was stolen'], answer: 1, tag: 'listening_detail', explain: '"They changed the requirements twice".' },
          { kind: 'mc', id: 'ex5-l2', level: 'B2', prompt: 'What does Mark think they did wrong?', options: ['They should have warned the client earlier', 'They should have hired more people', 'They should have refused the project'], answer: 0, tag: 'listening_gist', explain: '"We should have warned them earlier".' },
          { kind: 'mc', id: 'ex5-l3', level: 'B2', prompt: 'What solution do they agree on?', options: ['Cancel the reporting feature forever', 'Deliver a first version without reports', 'Delay everything by six months'], answer: 1, tag: 'listening_gist', explain: 'Entregar una primera versión sin la función de informes.' },
        ],
      },
      {
        title: 'Lecture: why we procrastinate',
        speakers: { Lecturer: 'en-US' },
        lines: [
          { speaker: 'Lecturer', text: 'Most people think procrastination is simply a problem of laziness or poor time management.' },
          { speaker: 'Lecturer', text: "Recent research, however, suggests that it's mainly about managing emotions." },
          { speaker: 'Lecturer', text: 'We delay tasks that make us feel anxious, bored or insecure, and we choose activities that give us immediate pleasure.' },
          { speaker: 'Lecturer', text: 'Ironically, the relief is short-lived, and the stress usually comes back stronger.' },
          { speaker: 'Lecturer', text: 'One effective strategy is to break a task into very small steps, so that starting feels less threatening.' },
        ],
        questions: [
          { kind: 'mc', id: 'ex5-l4', level: 'B2', prompt: 'According to recent research, procrastination is mainly about…', options: ['laziness', 'managing emotions', 'lack of intelligence'], answer: 1, tag: 'listening_gist', explain: '"It\'s mainly about managing emotions".' },
          { kind: 'mc', id: 'ex5-l5', level: 'B2', prompt: 'What happens after the short relief?', options: ['The stress returns, often stronger', 'The task becomes easier', 'People feel more motivated'], answer: 0, tag: 'listening_detail', explain: '"The stress usually comes back stronger".' },
          { kind: 'mc', id: 'ex5-l6', level: 'B2', prompt: 'What strategy is recommended?', options: ['Working only at night', 'Dividing tasks into small steps', 'Avoiding difficult tasks'], answer: 1, tag: 'listening_detail', explain: '"Break a task into very small steps".' },
        ],
      },
    ],
    reading: {
      title: 'The four-day week',
      paragraphs: [
        'Several companies around the world have experimented with a four-day working week, keeping salaries the same. The results of a large trial in the United Kingdom were surprisingly positive: most companies reported that productivity stayed the same or even improved.',
        'Employees said they felt less stressed and had more time for their families and hobbies. Interestingly, many companies also found it easier to attract new talent, since the shorter week was seen as a significant benefit.',
        'Nevertheless, the model is not suitable for every sector. Hospitals, schools and shops need to be open on specific days, which means that organizing shifts can become complicated. Critics also warn that some workers might end up doing five days of work in four, which could increase pressure rather than reduce it.',
      ],
      questions: [
        { kind: 'mc', id: 'ex5-r1', level: 'B2', prompt: 'What happened to productivity in most UK companies?', options: ['It fell sharply', 'It stayed the same or improved', 'It was not measured'], answer: 1, tag: 'reading_detail', explain: '"Productivity stayed the same or even improved".' },
        { kind: 'mc', id: 'ex5-r2', level: 'B2', prompt: 'What unexpected advantage did companies find?', options: ['Lower electricity bills', 'It was easier to hire new people', 'Customers paid more'], answer: 1, tag: 'reading_detail', explain: 'Les resultó más fácil atraer talento.' },
        { kind: 'mc', id: 'ex5-r3', level: 'B2', prompt: 'Why is the model difficult for hospitals and shops?', options: ['They must be open on specific days', 'Their workers earn too much', 'They cannot measure productivity'], answer: 0, tag: 'reading_inference', explain: 'Deben abrir días concretos y organizar turnos es complicado.' },
        { kind: 'mc', id: 'ex5-r4', level: 'B2', prompt: 'What is the critics\' main concern?', options: ['Salaries will go down', 'Workers might do the same work in less time and feel more pressure', 'Companies will close'], answer: 1, tag: 'reading_inference', explain: 'Hacer cinco días de trabajo en cuatro podría aumentar la presión.' },
      ],
    },
    language: [
      { kind: 'transform', id: 'ex5-g1', level: 'B2', instruction: 'Reporta: She said…', source: '"I am very tired."', answers: ['she said she was very tired', 'she said that she was very tired'], tag: 'reported_backshift', explain: 'am → was.' },
      { kind: 'transform', id: 'ex5-g2', level: 'B2', instruction: 'Reporta la pregunta: He asked me…', source: '"Where do you live?"', answers: ['he asked me where i lived'], tag: 'reported_question', explain: 'Sin do; orden sujeto + verbo.' },
      { kind: 'mc', id: 'ex5-g3', level: 'B2', prompt: 'My boss ___ me that I could leave early.', options: ['said', 'told', 'asked', 'spoke'], answer: 1, tag: 'say_tell', explain: 'tell + persona.' },
      { kind: 'mc', id: 'ex5-g4', level: 'B2', prompt: 'The results ___ next week.', options: ['will announce', 'will be announced', 'are announcing', 'announced'], answer: 1, tag: 'passive_form', explain: 'Pasiva futura → will be announced.' },
      { kind: 'mc', id: 'ex5-g5', level: 'B2', prompt: "That's the man ___ car was stolen.", options: ['who', 'which', 'whose', 'where'], answer: 2, tag: 'relative_pronoun', explain: 'Posesión → whose.' },
      { kind: 'gap', id: 'ex5-g6', level: 'B2', sentence: 'If she ___ (study) harder, she would get better grades.', answers: ['studied'], tag: 'second_conditional', explain: 'Condicional 2 → studied.' },
      { kind: 'mc', id: 'ex5-g7', level: 'B2', prompt: 'The hotel was great. ___, it was a bit far from the beach.', options: ['However', 'Although', 'Because', 'So'], answer: 0, tag: 'connector_use', explain: 'Nueva oración con contraste → However,' },
      { kind: 'mc', id: 'ex5-v1', level: 'B2', prompt: 'I ended ___ staying at the party until 3 a.m.', options: ['up', 'out', 'off', 'with'], answer: 0, tag: 'vocab_recall', explain: 'end up + -ing = terminar haciendo algo.' },
      { kind: 'mc', id: 'ex5-v2', level: 'B2', prompt: '"Even though" is closest to…', options: ['aunque', 'incluso si', 'por lo tanto'], answer: 0, tag: 'vocab_recall', explain: 'even though = aunque (con más énfasis).' },
      { kind: 'transform', id: 'ex5-g8', level: 'B2', instruction: 'Reporta: They said…', source: '"We will call you tomorrow."', answers: ['they said they would call me the next day', 'they said they would call me the following day', 'they said that they would call me the next day', 'they said they would call me tomorrow'], tag: 'reported_backshift', explain: 'will → would; tomorrow → the next day.' },
    ],
    writing: {
      promptEs: 'Escribe un ensayo corto (140+ palabras): ¿Debería el trabajo remoto ser un derecho para todos los empleados? Presenta ventajas, desventajas y tu conclusión.',
      minWords: 140,
      checklist: ['Introduje el tema y di mi postura', 'Presenté ventajas y desventajas con ejemplos', 'Usé conectores variados (however, although, even though, as a result, on the other hand)', 'Usé estructuras B1+/B2 (pasiva, condicional 2, relativos o estilo indirecto)', 'Escribí una conclusión que responde la pregunta'],
    },
    speaking: [
      { es: 'Me dijo que llegaría tarde.', answers: ['he told me he would be late', 'she told me she would be late', 'he told me that he would be late', 'she told me that she would be late', 'he said he would be late', 'she said she would be late'] },
      { es: 'Aunque estaba cansado, terminé el proyecto.', answers: ['although i was tired i finished the project', 'even though i was tired i finished the project'] },
      { es: 'Los resultados serán enviados por correo.', answers: ['the results will be sent by email', 'the results will be sent by e mail'] },
    ],
  },
]

export const EXAM_BY_PHASE = new Map(EXAMS.map((e) => [e.toPhase, e]))
