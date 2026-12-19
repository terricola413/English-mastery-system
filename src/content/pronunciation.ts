import type { Cefr } from './types'

/** Sounds that are hard for Spanish speakers. Minimal pairs, classification drills, words and sentences to say. */
export interface SoundSet {
  id: string
  title: string
  titleEs: string
  level: Cefr
  explanation: string[]
  howTo: string[]
  /** Minimal pairs: [a, b]. The listening drill plays one and asks which was heard. */
  pairs?: [string, string][]
  /** Classification drill (e.g. -ed endings): play the word and choose the ending sound. */
  classify?: { options: string[]; items: { word: string; answer: number }[] }
  /** Words to say with the microphone. `not` is the word the recognizer should NOT hear. */
  say: { word: string; not?: string; es: string }[]
  sentences: { en: string; es: string }[]
}

export const SOUNDS: SoundSet[] = [
  {
    id: 's-ship-sheep', title: 'ship / sheep', titleEs: 'La i corta y la i larga', level: 'A2',
    explanation: [
      'En español solo hay una "i". En inglés hay dos: una corta y relajada (/ɪ/, como en ship, live, sit) y una larga y tensa (/iː/, como en sheep, leave, seat).',
      'Si las confundes cambias el significado: "I live here" (vivo aquí) vs. "I leave here" (me voy de aquí).',
    ],
    howTo: [
      '/ɪ/ corta: boca relajada, casi entre "i" y "e". Dura muy poco: ship, sit, it.',
      '/iː/ larga: sonríe un poco, estira la "i" y alárgala: sheep, seat, eat.',
    ],
    pairs: [['ship', 'sheep'], ['live', 'leave'], ['sit', 'seat'], ['fill', 'feel'], ['hit', 'heat'], ['chip', 'cheap'], ['fit', 'feet'], ['still', 'steal']],
    say: [
      { word: 'sheep', not: 'ship', es: 'oveja' },
      { word: 'leave', not: 'live', es: 'irse' },
      { word: 'sit', not: 'seat', es: 'sentarse' },
      { word: 'cheap', not: 'chip', es: 'barato' },
    ],
    sentences: [
      { en: 'Please sit in this seat.', es: 'Por favor siéntate en este asiento.' },
      { en: 'I live here, but I will leave tomorrow.', es: 'Vivo aquí, pero me voy mañana.' },
    ],
  },
  {
    id: 's-th', title: 'think / they', titleEs: 'El sonido "th"', level: 'A2',
    explanation: [
      'La "th" no existe en el español de Colombia. Tiene dos versiones: sorda /θ/ (think, three, thank) y sonora /ð/ (they, this, mother).',
      'El error típico es decir "t", "s" o "d": "tink" o "sink" en vez de think, "dey" en vez de they.',
    ],
    howTo: [
      'Pon la punta de la lengua entre los dientes de arriba y de abajo, sin morderla.',
      '/θ/ (think): sopla aire, sin vibrar. /ð/ (they): igual, pero haciendo vibrar la garganta.',
    ],
    pairs: [['think', 'sink'], ['three', 'tree'], ['thank', 'tank'], ['thin', 'tin'], ['mouth', 'mouse'], ['they', 'day'], ['then', 'den'], ['both', 'boat']],
    say: [
      { word: 'think', not: 'sink', es: 'pensar' },
      { word: 'three', not: 'tree', es: 'tres' },
      { word: 'mouth', not: 'mouse', es: 'boca' },
      { word: 'they', not: 'day', es: 'ellos' },
    ],
    sentences: [
      { en: 'I think there are three of them.', es: 'Creo que son tres.' },
      { en: 'Thank you for the birthday gift.', es: 'Gracias por el regalo de cumpleaños.' },
    ],
  },
  {
    id: 's-v-b', title: 'very / berry', titleEs: 'La v y la b', level: 'A2',
    explanation: [
      'En español la "v" y la "b" suenan igual. En inglés son distintas: la /b/ se hace con los dos labios y la /v/ con los dientes de arriba sobre el labio de abajo.',
      'Confundirlas cambia palabras: "vote" (votar) vs "boat" (bote), "very" (muy) vs "berry" (baya).',
    ],
    howTo: [
      '/v/: apoya suavemente los dientes de arriba en el labio inferior y haz vibrar, como un zumbido: vvvery.',
      '/b/: junta los dos labios y suéltalos con fuerza: berry, best.',
    ],
    pairs: [['very', 'berry'], ['vote', 'boat'], ['van', 'ban'], ['vest', 'best'], ['vet', 'bet'], ['curve', 'curb'], ['marvel', 'marble'], ['vowel', 'bowel']],
    say: [
      { word: 'very', not: 'berry', es: 'muy' },
      { word: 'vote', not: 'boat', es: 'votar' },
      { word: 'best', not: 'vest', es: 'el mejor' },
      { word: 'van', not: 'ban', es: 'camioneta' },
    ],
    sentences: [
      { en: 'I have a very good voice.', es: 'Tengo muy buena voz.' },
      { en: 'We visited Valencia in a van.', es: 'Visitamos Valencia en una camioneta.' },
    ],
  },
  {
    id: 's-sh-ch', title: 'share / chair', titleEs: 'sh y ch', level: 'A2',
    explanation: [
      'La "ch" inglesa (/tʃ/) suena como la ch española de "chao". La "sh" (/ʃ/) es un sonido suave y continuo, como cuando pides silencio: "shhh".',
      'Muchos hispanohablantes dicen "chip" cuando quieren decir "ship" o "watch" cuando quieren decir "wash".',
    ],
    howTo: [
      '/ʃ/ (sh): labios un poco hacia adelante y deja salir el aire sin cortar: shhhare.',
      '/tʃ/ (ch): empieza con un pequeño golpe de lengua, como una "t", y suelta: chair.',
    ],
    pairs: [['share', 'chair'], ['shoes', 'choose'], ['wash', 'watch'], ['ship', 'chip'], ['cash', 'catch'], ['sheep', 'cheap'], ['sherry', 'cherry'], ['shop', 'chop']],
    say: [
      { word: 'shoes', not: 'choose', es: 'zapatos' },
      { word: 'wash', not: 'watch', es: 'lavar' },
      { word: 'chair', not: 'share', es: 'silla' },
      { word: 'cash', not: 'catch', es: 'efectivo' },
    ],
    sentences: [
      { en: 'Wash the dishes before you watch TV.', es: 'Lava los platos antes de ver televisión.' },
      { en: 'Choose the shoes you want.', es: 'Escoge los zapatos que quieras.' },
    ],
  },
  {
    id: 's-cat-cut', title: 'cat / cut', titleEs: 'La a abierta y la a corta', level: 'A2+',
    explanation: [
      'En inglés hay varias "a". Dos se confunden mucho: /æ/ (cat, hat, bag), muy abierta, entre "a" y "e"; y /ʌ/ (cut, cup, fun), corta y relajada, parecida a una "a" rápida.',
      'Ejemplo: "I need a cap" (gorra) vs "I need a cup" (taza).',
    ],
    howTo: [
      '/æ/: abre bien la boca, como si fueras a decir "a", pero di "e": caeat.',
      '/ʌ/: boca relajada y poco abierta, una "a" corta sin esfuerzo: cup, fun.',
    ],
    pairs: [['cat', 'cut'], ['hat', 'hut'], ['bag', 'bug'], ['cap', 'cup'], ['ran', 'run'], ['match', 'much'], ['fan', 'fun'], ['bat', 'but']],
    say: [
      { word: 'cup', not: 'cap', es: 'taza' },
      { word: 'bag', not: 'bug', es: 'bolso' },
      { word: 'run', not: 'ran', es: 'correr' },
      { word: 'fun', not: 'fan', es: 'diversión' },
    ],
    sentences: [
      { en: 'I ran to catch the bus.', es: 'Corrí para alcanzar el bus.' },
      { en: 'Can you pass me that cup?', es: '¿Me pasas esa taza?' },
    ],
  },
  {
    id: 's-ed', title: 'worked / played / wanted', titleEs: 'La terminación -ed del pasado', level: 'A2+',
    explanation: [
      'La -ed del pasado NO se pronuncia "ed" casi nunca. Tiene tres sonidos: /t/ (worked → "workt"), /d/ (played → "playd") y /ɪd/ (wanted → "want-id").',
      'Solo se añade una sílaba (/ɪd/) cuando el verbo termina en sonido t o d: wanted, needed, visited, decided.',
    ],
    howTo: [
      '/t/ después de sonidos sin vibración: p, k, f, s, sh, ch (stopped, worked, laughed, watched).',
      '/d/ después de vocales y sonidos con vibración: played, called, lived, cleaned.',
      '/ɪd/ después de t o d: wanted, needed. ¡Nunca digas "work-ed"!',
    ],
    classify: {
      options: ['/t/ como worked', '/d/ como played', '/ɪd/ como wanted'],
      items: [
        { word: 'worked', answer: 0 }, { word: 'stopped', answer: 0 }, { word: 'watched', answer: 0 }, { word: 'laughed', answer: 0 },
        { word: 'played', answer: 1 }, { word: 'called', answer: 1 }, { word: 'lived', answer: 1 }, { word: 'cleaned', answer: 1 },
        { word: 'wanted', answer: 2 }, { word: 'needed', answer: 2 }, { word: 'visited', answer: 2 }, { word: 'decided', answer: 2 },
      ],
    },
    say: [
      { word: 'worked', es: 'trabajé' },
      { word: 'played', es: 'jugué' },
      { word: 'wanted', es: 'quise' },
      { word: 'watched', es: 'vi (TV)' },
    ],
    sentences: [
      { en: 'I worked late and then watched a movie.', es: 'Trabajé hasta tarde y luego vi una película.' },
      { en: 'She wanted to visit her family, so she decided to travel.', es: 'Quería visitar a su familia, así que decidió viajar.' },
    ],
  },
  {
    id: 's-s-ending', title: 'cats / dogs / buses', titleEs: 'La terminación -s (plurales y he/she)', level: 'A2+',
    explanation: [
      'La -s del plural y de la tercera persona (he works) tiene tres sonidos: /s/ (cats, works), /z/ (dogs, plays) e /ɪz/ (buses, watches).',
      'Los hispanohablantes a veces la omiten ("he work") o la pronuncian siempre como "s". Pronunciarla bien también te ayuda a no olvidarla al hablar.',
    ],
    howTo: [
      '/s/ después de sonidos sin vibración (p, t, k, f): cats, books, stops.',
      '/z/ después de vocales y sonidos con vibración: dogs, plays, cars. Es una "s" que zumba.',
      '/ɪz/ después de s, z, sh, ch, j: buses, watches, pages. Añade una sílaba.',
    ],
    classify: {
      options: ['/s/ como cats', '/z/ como dogs', '/ɪz/ como buses'],
      items: [
        { word: 'cats', answer: 0 }, { word: 'books', answer: 0 }, { word: 'works', answer: 0 }, { word: 'stops', answer: 0 },
        { word: 'dogs', answer: 1 }, { word: 'plays', answer: 1 }, { word: 'cars', answer: 1 }, { word: 'lives', answer: 1 },
        { word: 'buses', answer: 2 }, { word: 'watches', answer: 2 }, { word: 'houses', answer: 2 }, { word: 'pages', answer: 2 },
      ],
    },
    say: [
      { word: 'works', es: 'trabaja' },
      { word: 'plays', es: 'juega' },
      { word: 'watches', es: 'mira' },
      { word: 'books', es: 'libros' },
    ],
    sentences: [
      { en: 'My sister works in a bank and plays tennis on Sundays.', es: 'Mi hermana trabaja en un banco y juega tenis los domingos.' },
      { en: 'He watches two movies every week.', es: 'Él ve dos películas cada semana.' },
    ],
  },
  {
    id: 's-h', title: 'hat / at', titleEs: 'La h aspirada', level: 'A2',
    explanation: [
      'En inglés la "h" casi siempre suena: es un soplo suave de aire, como cuando empañas un vidrio. No es muda como en español, ni fuerte como nuestra "j".',
      'Si no la pronuncias, "hate" (odiar) suena como "eight" (ocho), y "hear" (oír) como "ear" (oreja).',
    ],
    howTo: [
      'Abre la boca y suelta aire caliente sin raspar la garganta: hhhello.',
      'Practica primero la vocal sola (eat) y luego añade el soplo (heat).',
    ],
    pairs: [['hat', 'at'], ['heat', 'eat'], ['hair', 'air'], ['hold', 'old'], ['hear', 'ear'], ['high', 'eye'], ['hand', 'and'], ['hate', 'eight']],
    say: [
      { word: 'hello', es: 'hola' },
      { word: 'house', es: 'casa' },
      { word: 'happy', es: 'feliz' },
      { word: 'hungry', es: 'con hambre' },
    ],
    sentences: [
      { en: 'Hello, how are you?', es: 'Hola, ¿cómo estás?' },
      { en: 'He has a house in the hills.', es: 'Él tiene una casa en las colinas.' },
    ],
  },
  {
    id: 's-j-y', title: 'jet / yet', titleEs: 'La j inglesa y la y', level: 'B1',
    explanation: [
      'La "j" inglesa (/dʒ/, como en job, juice) suena parecida a la "y" fuerte de algunos acentos ("yo" en Argentina) o a la "ll" de Colombia dicha con fuerza. La "y" inglesa (/j/, yes, year) es suave, como una "i" rápida.',
      'Confundirlas cambia palabras: "jet" (avión) vs "yet" (todavía), "jam" (mermelada) vs "yam" (ñame).',
    ],
    howTo: [
      '/dʒ/ (job): la lengua toca el paladar y se suelta con un pequeño golpe: djob.',
      '/j/ (yes): la lengua no toca nada, es casi una "i": iyes.',
    ],
    pairs: [['jet', 'yet'], ['jam', 'yam'], ['joke', 'yolk'], ['jeer', 'year'], ['Jess', 'yes'], ['jaw', 'yaw'], ['juice', 'use'], ['jail', 'Yale']],
    say: [
      { word: 'yes', not: 'Jess', es: 'sí' },
      { word: 'job', es: 'trabajo' },
      { word: 'year', es: 'año' },
      { word: 'juice', es: 'jugo' },
    ],
    sentences: [
      { en: 'Yes, I got a new job this year.', es: 'Sí, conseguí un trabajo nuevo este año.' },
      { en: 'Do you like orange juice?', es: '¿Te gusta el jugo de naranja?' },
    ],
  },
]

export const SOUND_BY_ID = new Map(SOUNDS.map((s) => [s.id, s]))
