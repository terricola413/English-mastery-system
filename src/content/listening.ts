import { LISTENING_3 } from './listening3'
import { LISTENING_2 } from './listening2'
import type { ListeningItem } from './types'

/**
 * Dialogues are spoken with the device's speech synthesis, one voice per speaker
 * (accent chosen per speaker when the device has that voice installed).
 */
const LISTENING_1: ListeningItem[] = [
  {
    id: 'l-cafe',
    title: 'At the café',
    level: 'A2',
    situation: 'Pedir comida y bebida en una cafetería.',
    speakers: { Server: 'en-US', Customer: 'en-GB' },
    lines: [
      { speaker: 'Server', text: 'Hi there! Are you ready to order?', es: '¡Hola! ¿Listo para pedir?' },
      { speaker: 'Customer', text: "Yes, I'd like a large latte, please.", es: 'Sí, quisiera un latte grande, por favor.' },
      { speaker: 'Server', text: 'Sure. Would you like anything to eat?', es: 'Claro. ¿Quiere algo de comer?' },
      { speaker: 'Customer', text: 'Hmm, do you have any sandwiches without meat?', es: 'Mmm, ¿tienen sándwiches sin carne?' },
      { speaker: 'Server', text: 'We have a cheese and tomato sandwich. It comes with salad.', es: 'Tenemos uno de queso y tomate. Viene con ensalada.' },
      { speaker: 'Customer', text: "Perfect, I'll have that. How much is it altogether?", es: 'Perfecto, me llevo ese. ¿Cuánto es en total?' },
      { speaker: 'Server', text: "That's eleven fifty. For here or to go?", es: 'Son once con cincuenta. ¿Para comer aquí o para llevar?' },
      { speaker: 'Customer', text: 'For here, thanks.', es: 'Para aquí, gracias.' },
    ],
    questions: [
      { kind: 'mc', id: 'lq-cafe-1', level: 'A2', prompt: 'What drink does the customer order?', options: ['A small latte', 'A large latte', 'A black coffee', 'A tea'], answer: 1, tag: 'listening_detail', explain: '"I\'d like a large latte."' },
      { kind: 'mc', id: 'lq-cafe-2', level: 'A2', prompt: 'What kind of sandwich does the customer want?', options: ['With chicken', 'Without meat', 'With tuna', 'A hot one'], answer: 1, tag: 'listening_detail', explain: '"Sandwiches without meat."' },
      { kind: 'mc', id: 'lq-cafe-3', level: 'A2', prompt: 'How much does the customer pay?', options: ['$11.50', '$15.50', '$7.50', '$11.15'], answer: 0, tag: 'listening_detail', explain: '"Eleven fifty" = 11.50.' },
    ],
    gaps: [
      { line: 0, text: 'ready to order' },
      { line: 5, text: 'altogether' },
      { line: 6, text: 'to go' },
    ],
    glossary: [
      { en: 'ready to order', es: 'listo para pedir', line: 0 },
      { en: "I'd like…", es: 'quisiera…', line: 1 },
      { en: 'altogether', es: 'en total', line: 5 },
      { en: 'for here or to go?', es: '¿para comer aquí o para llevar?', line: 6 },
    ],
    shadow: [1, 3, 5],
  },
  {
    id: 'l-classmate',
    title: 'A new classmate',
    level: 'A2',
    situation: 'Presentarse y hacer preguntas personales en la universidad.',
    speakers: { Emma: 'en-GB', Diego: 'en-US' },
    lines: [
      { speaker: 'Emma', text: "Hi! I don't think we've met. I'm Emma.", es: '¡Hola! Creo que no nos conocemos. Soy Emma.' },
      { speaker: 'Diego', text: "Nice to meet you, Emma. I'm Diego. I'm new here.", es: 'Mucho gusto, Emma. Soy Diego. Soy nuevo aquí.' },
      { speaker: 'Emma', text: 'Where are you from, Diego?', es: '¿De dónde eres, Diego?' },
      { speaker: 'Diego', text: "I'm from Colombia, from a city called Bucaramanga.", es: 'Soy de Colombia, de una ciudad llamada Bucaramanga.' },
      { speaker: 'Emma', text: 'Cool! And what are you studying?', es: '¡Genial! ¿Y qué estás estudiando?' },
      { speaker: 'Diego', text: "Engineering. It's hard, but I really like it.", es: 'Ingeniería. Es difícil, pero me gusta mucho.' },
      { speaker: 'Emma', text: 'Me too! Do you want to have lunch with us after class?', es: '¡Yo también! ¿Quieres almorzar con nosotros después de clase?' },
      { speaker: 'Diego', text: "Sure, that sounds great. Thanks!", es: 'Claro, suena genial. ¡Gracias!' },
    ],
    questions: [
      { kind: 'mc', id: 'lq-cl-1', level: 'A2', prompt: 'Where is Diego from?', options: ['Bogotá', 'Bucaramanga', 'Barranquilla', 'Mexico'], answer: 1, tag: 'listening_detail', explain: '"A city called Bucaramanga."' },
      { kind: 'mc', id: 'lq-cl-2', level: 'A2', prompt: 'What does Diego study?', options: ['Medicine', 'Business', 'Engineering', 'English'], answer: 2, tag: 'listening_detail', explain: '"Engineering."' },
      { kind: 'mc', id: 'lq-cl-3', level: 'A2', prompt: 'What does Emma invite Diego to do?', options: ['Study together', 'Have lunch', 'Go to a party', 'Play soccer'], answer: 1, tag: 'listening_gist', explain: '"Have lunch with us after class."' },
    ],
    gaps: [
      { line: 0, text: "we've met" },
      { line: 4, text: 'studying' },
      { line: 7, text: 'sounds great' },
    ],
    glossary: [
      { en: "I don't think we've met", es: 'creo que no nos conocemos', line: 0 },
      { en: 'Me too!', es: '¡Yo también!', line: 6 },
      { en: 'that sounds great', es: 'suena genial', line: 7 },
    ],
    shadow: [0, 2, 7],
  },
  {
    id: 'l-directions',
    title: 'Asking for directions',
    level: 'A2+',
    situation: 'Pedir indicaciones en una ciudad extranjera.',
    speakers: { Tourist: 'en-US', Local: 'en-GB' },
    lines: [
      { speaker: 'Tourist', text: 'Excuse me, could you tell me how to get to the train station?', es: 'Disculpe, ¿me podría decir cómo llegar a la estación de tren?' },
      { speaker: 'Local', text: "Of course. Go straight down this street and turn left at the second traffic light.", es: 'Claro. Siga derecho por esta calle y gire a la izquierda en el segundo semáforo.' },
      { speaker: 'Tourist', text: 'Left at the second light. Is it far from there?', es: 'Izquierda en el segundo semáforo. ¿Está lejos desde ahí?' },
      { speaker: 'Local', text: "Not really. It's about a five-minute walk. You'll see it on your right, next to a big supermarket.", es: 'No mucho. Unos cinco minutos caminando. La verá a su derecha, junto a un supermercado grande.' },
      { speaker: 'Tourist', text: 'Great. And do you know if I can buy tickets there?', es: 'Genial. ¿Y sabe si puedo comprar tiquetes allá?' },
      { speaker: 'Local', text: 'Yes, there are machines inside, but they only take cards.', es: 'Sí, hay máquinas adentro, pero solo aceptan tarjeta.' },
      { speaker: 'Tourist', text: "That's fine. Thank you so much!", es: 'No hay problema. ¡Muchas gracias!' },
    ],
    questions: [
      { kind: 'mc', id: 'lq-di-1', level: 'A2+', prompt: 'Where should the tourist turn left?', options: ['At the first traffic light', 'At the second traffic light', 'Next to the supermarket', 'At the end of the street'], answer: 1, tag: 'listening_detail', explain: '"Turn left at the second traffic light."' },
      { kind: 'mc', id: 'lq-di-2', level: 'A2+', prompt: 'How long is the walk?', options: ['About 5 minutes', 'About 15 minutes', 'About 50 minutes', 'About 2 minutes'], answer: 0, tag: 'listening_detail', explain: '"A five-minute walk."' },
      { kind: 'mc', id: 'lq-di-3', level: 'A2+', prompt: 'What is the problem with the ticket machines?', options: ['They are broken', 'They only take cards', 'They only take cash', 'There are none'], answer: 1, tag: 'listening_detail', explain: '"They only take cards."' },
    ],
    gaps: [
      { line: 0, text: 'how to get to' },
      { line: 3, text: 'five-minute walk' },
      { line: 5, text: 'only take cards' },
    ],
    glossary: [
      { en: 'how to get to', es: 'cómo llegar a', line: 0 },
      { en: 'go straight', es: 'siga derecho', line: 1 },
      { en: 'traffic light', es: 'semáforo', line: 1 },
      { en: 'a five-minute walk', es: 'cinco minutos a pie', line: 3 },
    ],
    shadow: [0, 2, 6],
  },
  {
    id: 'l-weekend',
    title: 'Weekend plans',
    level: 'A2+',
    situation: 'Hacer planes con amigos (going to / will).',
    speakers: { Sam: 'en-AU', Laura: 'en-US' },
    lines: [
      { speaker: 'Sam', text: "Hey Laura, what are you going to do this weekend?", es: 'Hola Laura, ¿qué vas a hacer este fin de semana?' },
      { speaker: 'Laura', text: "I'm going to visit my parents on Saturday. They live about two hours away.", es: 'Voy a visitar a mis papás el sábado. Viven a unas dos horas.' },
      { speaker: 'Sam', text: 'Nice. What about Sunday?', es: 'Bien. ¿Y el domingo?' },
      { speaker: 'Laura', text: "Nothing yet. Why? Do you have any plans?", es: 'Nada todavía. ¿Por qué? ¿Tienes planes?' },
      { speaker: 'Sam', text: "A few of us are going hiking in the morning. You should come!", es: 'Algunos vamos a caminar por la montaña en la mañana. ¡Deberías venir!' },
      { speaker: 'Laura', text: "I'd love to, but I'll probably be tired. What time are you leaving?", es: 'Me encantaría, pero probablemente estaré cansada. ¿A qué hora salen?' },
      { speaker: 'Sam', text: "Around seven. Don't worry, it's an easy trail.", es: 'Como a las siete. Tranquila, es un sendero fácil.' },
      { speaker: 'Laura', text: "Okay, I'll come. I'll text you on Saturday night.", es: 'Bueno, voy. Te escribo el sábado en la noche.' },
    ],
    questions: [
      { kind: 'mc', id: 'lq-we-1', level: 'A2+', prompt: 'What is Laura doing on Saturday?', options: ['Going hiking', 'Visiting her parents', 'Working', 'Resting at home'], answer: 1, tag: 'listening_detail', explain: '"I\'m going to visit my parents on Saturday."' },
      { kind: 'mc', id: 'lq-we-2', level: 'A2+', prompt: 'What time is the group leaving on Sunday?', options: ['At around 7', 'At around 11', 'At 2', 'In the afternoon'], answer: 0, tag: 'listening_detail', explain: '"Around seven."' },
      { kind: 'mc', id: 'lq-we-3', level: 'A2+', prompt: 'What does Laura decide in the end?', options: ['She will stay home', 'She will go hiking', 'She will visit Sam', 'She is not sure'], answer: 1, tag: 'listening_gist', explain: '"Okay, I\'ll come."' },
    ],
    gaps: [
      { line: 1, text: 'two hours away' },
      { line: 4, text: 'going hiking' },
      { line: 7, text: "I'll text you" },
    ],
    glossary: [
      { en: 'two hours away', es: 'a dos horas de distancia', line: 1 },
      { en: 'go hiking', es: 'ir de caminata', line: 4 },
      { en: "I'd love to, but…", es: 'me encantaría, pero…', line: 5 },
      { en: 'trail', es: 'sendero', line: 6 },
      { en: 'text someone', es: 'escribirle a alguien (mensaje)', line: 7 },
    ],
    shadow: [0, 5, 7],
  },
  {
    id: 'l-flight',
    title: 'A delayed flight',
    level: 'B1',
    situation: 'Resolver un problema en el aeropuerto.',
    speakers: { Agent: 'en-GB', Passenger: 'en-US' },
    lines: [
      { speaker: 'Passenger', text: "Hi, my flight to Miami says delayed, but there's no new time on the screen.", es: 'Hola, mi vuelo a Miami dice retrasado, pero no hay hora nueva en la pantalla.' },
      { speaker: 'Agent', text: "I'm sorry about that. There's a technical problem with the aircraft, so we're waiting for the engineers.", es: 'Lo siento. Hay un problema técnico con el avión, así que estamos esperando a los ingenieros.' },
      { speaker: 'Passenger', text: "The thing is, I've got a connecting flight to Boston, and it leaves at six.", es: 'El asunto es que tengo un vuelo de conexión a Boston, y sale a las seis.' },
      { speaker: 'Agent', text: "Let me check. Right, if we don't leave in the next hour, you'll probably miss it.", es: 'Déjeme revisar. Bien, si no salimos en la próxima hora, probablemente lo perderá.' },
      { speaker: 'Passenger', text: 'So what are my options?', es: '¿Entonces qué opciones tengo?' },
      { speaker: 'Agent', text: "I can put you on a later flight to Boston tonight, at no extra cost. You'd arrive just after midnight.", es: 'Puedo ponerlo en un vuelo posterior a Boston esta noche, sin costo extra. Llegaría justo después de medianoche.' },
      { speaker: 'Passenger', text: "That's not ideal, but I guess it's better than nothing. Let's do that.", es: 'No es lo ideal, pero supongo que es mejor que nada. Hagámoslo.' },
      { speaker: 'Agent', text: "Done. Here's a voucher for a meal while you wait.", es: 'Listo. Aquí tiene un bono para una comida mientras espera.' },
    ],
    questions: [
      { kind: 'mc', id: 'lq-fl-1', level: 'B1', prompt: 'Why is the flight delayed?', options: ['Bad weather', 'A technical problem', 'The crew is late', 'Too many passengers'], answer: 1, tag: 'listening_detail', explain: '"A technical problem with the aircraft."' },
      { kind: 'mc', id: 'lq-fl-2', level: 'B1', prompt: 'What is the passenger worried about?', options: ['Losing luggage', 'Missing a connecting flight', 'The price of the ticket', 'Food on the plane'], answer: 1, tag: 'listening_gist', explain: '"I\'ve got a connecting flight to Boston."' },
      { kind: 'mc', id: 'lq-fl-3', level: 'B1', prompt: 'What does the passenger finally get?', options: ['A refund', 'A hotel room', 'A later flight and a meal voucher', 'A first-class seat'], answer: 2, tag: 'listening_gist', explain: 'Vuelo posterior + "a voucher for a meal".' },
    ],
    gaps: [
      { line: 2, text: 'connecting flight' },
      { line: 3, text: 'miss it' },
      { line: 5, text: 'at no extra cost' },
    ],
    glossary: [
      { en: 'The thing is…', es: 'El asunto es que…', line: 2 },
      { en: 'connecting flight', es: 'vuelo de conexión', line: 2 },
      { en: 'miss (a flight)', es: 'perder (un vuelo)', line: 3 },
      { en: 'at no extra cost', es: 'sin costo adicional', line: 5 },
      { en: 'I guess…', es: 'supongo…', line: 6 },
      { en: 'voucher', es: 'bono, vale', line: 7 },
    ],
    shadow: [2, 4, 6],
  },
  {
    id: 'l-interview',
    title: 'Talking about experience',
    level: 'B1',
    situation: 'Entrevista de trabajo: experiencia y habilidades (Present Perfect).',
    speakers: { Interviewer: 'en-US', Candidate: 'en-AU' },
    lines: [
      { speaker: 'Interviewer', text: 'So, tell me a little about your experience.', es: 'Entonces, cuénteme un poco sobre su experiencia.' },
      { speaker: 'Candidate', text: "Sure. I've worked in customer service for about four years.", es: 'Claro. He trabajado en servicio al cliente unos cuatro años.' },
      { speaker: 'Interviewer', text: 'And have you ever dealt with difficult customers?', es: '¿Y alguna vez ha tenido que lidiar con clientes difíciles?' },
      { speaker: 'Candidate', text: "Oh, many times. I've learned to stay calm and really listen before I answer.", es: 'Oh, muchas veces. He aprendido a mantener la calma y escuchar bien antes de responder.' },
      { speaker: 'Interviewer', text: 'Can you give me an example?', es: '¿Me puede dar un ejemplo?' },
      { speaker: 'Candidate', text: "Last year a customer was really upset because his order arrived late. I apologized, found out what happened, and sent him a discount.", es: 'El año pasado un cliente estaba muy molesto porque su pedido llegó tarde. Me disculpé, averigüé qué pasó y le envié un descuento.' },
      { speaker: 'Interviewer', text: 'Great. Why do you want to work with us?', es: 'Muy bien. ¿Por qué quiere trabajar con nosotros?' },
      { speaker: 'Candidate', text: "I've always been interested in travel, and I'd like to use my English every day.", es: 'Siempre me ha interesado viajar y me gustaría usar mi inglés todos los días.' },
    ],
    questions: [
      { kind: 'mc', id: 'lq-in-1', level: 'B1', prompt: 'How long has the candidate worked in customer service?', options: ['About two years', 'About four years', 'About fourteen years', 'Since last year'], answer: 1, tag: 'listening_detail', explain: '"For about four years."' },
      { kind: 'mc', id: 'lq-in-2', level: 'B1', prompt: 'Why was the customer upset?', options: ['The product was broken', 'The order arrived late', 'The price was wrong', 'Nobody answered the phone'], answer: 1, tag: 'listening_detail', explain: '"His order arrived late."' },
      { kind: 'mc', id: 'lq-in-3', level: 'B1', prompt: 'Why does the candidate want the job?', options: ['Better salary', 'Interest in travel and using English', 'It is close to home', 'Short hours'], answer: 1, tag: 'listening_gist', explain: '"Interested in travel… use my English every day."' },
    ],
    gaps: [
      { line: 1, text: 'four years' },
      { line: 3, text: 'stay calm' },
      { line: 5, text: 'found out' },
    ],
    glossary: [
      { en: 'customer service', es: 'servicio al cliente', line: 1 },
      { en: 'deal with', es: 'lidiar con', line: 2 },
      { en: 'stay calm', es: 'mantener la calma', line: 3 },
      { en: 'upset', es: 'molesto', line: 5 },
      { en: 'find out', es: 'averiguar', line: 5 },
    ],
    shadow: [1, 3, 7],
  },
]

export const LISTENING: ListeningItem[] = [...LISTENING_1, ...LISTENING_2, ...LISTENING_3]

export const LISTENING_BY_ID = new Map(LISTENING.map((l) => [l.id, l]))
