import type { McExercise, ReadingItem } from './types'

const q = (id: string, level: McExercise['level'], prompt: string, options: string[], answer: number, explain: string, tag = 'reading_detail'): McExercise => ({
  kind: 'mc', id, level, prompt, options, answer, explain, tag,
})

export const READING_2: ReadingItem[] = [
  {
    id: 'r-menu', title: 'Café Luna menu', level: 'A2', kind: 'Situación cotidiana (menú)',
    paragraphs: [
      'BREAKFAST (served until 11 am) — Eggs your way with toast: $6. Pancakes with fruit: $7. Add bacon for $2.',
      'LUNCH (12–4 pm) — Soup of the day with bread: $5. Chicken sandwich with fries or salad: $9. Veggie burger: $9. All lunch dishes come with a free soft drink.',
      "PLEASE NOTE: We don't accept checks. Free Wi-Fi for customers — ask for the password at the counter. Kids under 6 eat free on Sundays.",
    ],
    glossary: [
      { en: 'your way', es: 'como usted quiera (preparados)' },
      { en: 'served until', es: 'se sirve hasta' },
      { en: 'come with', es: 'vienen con, incluyen' },
      { en: 'counter', es: 'mostrador' },
    ],
    questions: [
      q('rq-mn-1', 'A2', 'You arrive at 11:30 am. What can you order?', ['Pancakes', 'Eggs with toast', 'Nothing from the menu yet', 'Soup of the day'], 2, 'Breakfast ends at 11 and lunch starts at 12.', 'reading_inference'),
      q('rq-mn-2', 'A2', 'How much is a chicken sandwich with a soft drink?', ['$9', '$11', '$12', '$7'], 0, 'Lunch dishes include a free soft drink.', 'reading_inference'),
      q('rq-mn-3', 'A2', 'How can you get the Wi-Fi password?', ['It is on the menu', 'Ask at the counter', 'Pay $2', 'It is not available'], 1, '"Ask for the password at the counter."'),
    ],
    summaryPrompt: 'Write what you would order at Café Luna and why (2–3 sentences).',
  },
  {
    id: 'r-job-ad', title: 'Job ad: hotel receptionist', level: 'A2+', kind: 'Trabajo (anuncio)',
    paragraphs: [
      'Hotel Mirador is looking for a friendly receptionist to join our team in Cartagena. The job is full-time, with morning and evening shifts.',
      'You will welcome guests, answer phone calls and emails, and help with reservations. You must speak Spanish and English; French is a plus. Experience in customer service is required, but we will give you full training on our booking system.',
      'We offer a competitive salary, free meals during your shift, and two weeks of paid vacation. To apply, send your CV and a short cover letter to jobs@hotelmirador.com before May 30.',
    ],
    glossary: [
      { en: 'shift', es: 'turno' },
      { en: 'is a plus', es: 'es un valor agregado' },
      { en: 'required', es: 'obligatorio, requerido' },
      { en: 'cover letter', es: 'carta de presentación' },
      { en: 'apply', es: 'postularse' },
    ],
    questions: [
      q('rq-ja-1', 'A2+', 'Which language is NOT required?', ['Spanish', 'English', 'French', 'All are required'], 2, '"French is a plus" = deseable, no obligatorio.', 'reading_inference'),
      q('rq-ja-2', 'A2+', 'What do you need to have already?', ['Experience with their booking system', 'Customer service experience', 'A university degree', 'A car'], 1, '"Experience in customer service is required."'),
      q('rq-ja-3', 'A2+', 'What do you need to send?', ['A CV and a cover letter', 'Only a photo', 'A recommendation letter', 'Nothing, just call'], 0, '"Send your CV and a short cover letter."'),
    ],
    summaryPrompt: 'Would you apply for this job? Write 3 sentences explaining why or why not.',
  },
  {
    id: 'r-email-teacher', title: 'An email to a teacher', level: 'A2+', kind: 'Correo (estudios)',
    paragraphs: [
      'Dear Professor Martínez,',
      "I'm writing to let you know that I won't be able to attend class on Thursday because I have a medical appointment that I couldn't reschedule.",
      'Could you please tell me which pages I should read for next week? I would also like to know if it is possible to submit the essay on Monday instead of Friday.',
      'Thank you for your understanding. I look forward to hearing from you. Best regards, Daniela Gómez',
    ],
    glossary: [
      { en: "I'm writing to let you know…", es: 'Le escribo para informarle…' },
      { en: 'attend', es: 'asistir (falso amigo: no es "atender")' },
      { en: 'reschedule', es: 'reprogramar' },
      { en: 'submit', es: 'entregar' },
      { en: 'I look forward to hearing from you', es: 'Quedo atenta a su respuesta' },
    ],
    questions: [
      q('rq-et-1', 'A2+', 'Why will Daniela miss class?', ['She is traveling', 'She has a medical appointment', 'She is working', 'She is sick today'], 1, '"I have a medical appointment."'),
      q('rq-et-2', 'A2+', 'What does Daniela ask for?', ['A better grade', 'The pages to read and more time for the essay', 'A new professor', 'To change class'], 1, 'She asks which pages to read and to submit the essay on Monday.'),
      q('rq-et-3', 'A2+', 'What is the tone of the email?', ['Rude', 'Polite and formal', 'Very informal', 'Angry'], 1, '"Dear… Could you please… Best regards".', 'reading_inference'),
    ],
    summaryPrompt: 'Write a short formal email to a teacher or boss saying you will be absent and asking one question.',
  },
  {
    id: 'r-bogota-bike', title: 'Bogotá’s Ciclovía', level: 'A2+', kind: 'Texto informativo',
    paragraphs: [
      'Every Sunday and on public holidays, more than 120 kilometers of streets in Bogotá close to cars from 7 am to 2 pm. This is the Ciclovía, and it started in 1974.',
      'Around one and a half million people use it each week. They ride bikes, run, skate or just walk with their dogs. Along the way, there are stalls selling fresh juice and fruit, and in some parks there are free exercise classes.',
      'The idea has been so successful that cities in Mexico, the United States and many other countries have copied it. For many people in Bogotá, Sunday without the Ciclovía is hard to imagine.',
    ],
    glossary: [
      { en: 'public holiday', es: 'día festivo' },
      { en: 'along the way', es: 'por el camino' },
      { en: 'stall', es: 'puesto (de venta)' },
      { en: 'hard to imagine', es: 'difícil de imaginar' },
    ],
    questions: [
      q('rq-bb-1', 'A2+', 'When does the Ciclovía happen?', ['Every day', 'Sundays and public holidays', 'Only in December', 'Saturdays'], 1, '"Every Sunday and on public holidays."'),
      q('rq-bb-2', 'A2+', 'How many people use it each week?', ['120,000', 'About 1.5 million', '7 million', '1,974'], 1, '"Around one and a half million people."'),
      q('rq-bb-3', 'B1', 'What shows that the idea is successful?', ['It is free', 'Other countries have copied it', 'It started in 1974', 'It sells juice'], 1, '"Cities in… other countries have copied it."', 'reading_inference'),
    ],
    summaryPrompt: 'Describe a weekend activity that is popular in your city (3 sentences).',
  },
  {
    id: 'r-first-job', title: 'My first job', level: 'B1', kind: 'Historia personal',
    paragraphs: [
      "When I was nineteen, I got my first job at a call center. I had studied English at school for years, but I had never used it with real people. On my first day, a customer from Texas called, and I couldn't understand a single word. He was speaking fast and using expressions I had never heard.",
      "I was so embarrassed that I almost quit that afternoon. But my supervisor, Claudia, told me something I've never forgotten: 'Nobody understands everything at the beginning. Ask them to repeat. It's not a problem, it's part of the job.'",
      "So I started asking 'Sorry, could you say that again?' and writing down new expressions in a notebook. After three months, I could handle most calls without stress. That notebook is still on my desk.",
    ],
    glossary: [
      { en: 'embarrassed', es: 'avergonzado (falso amigo: no es "embarazada")' },
      { en: 'quit', es: 'renunciar' },
      { en: 'write down', es: 'anotar' },
      { en: 'handle', es: 'manejar, atender' },
    ],
    questions: [
      q('rq-fj-1', 'B1', 'Why couldn’t the writer understand the first customer?', ['The line was bad', 'He spoke fast and used unknown expressions', 'He spoke Spanish', 'He was angry'], 1, '"Speaking fast and using expressions I had never heard."'),
      q('rq-fj-2', 'B1', 'What was Claudia’s main message?', ['Study more grammar', 'It’s normal not to understand; ask people to repeat', 'Quit if it’s too hard', 'Speak faster'], 1, '"Nobody understands everything… Ask them to repeat."', 'reading_inference'),
      q('rq-fj-3', 'B1', 'What helped the writer improve?', ['Watching movies', 'Asking for repetition and noting expressions', 'Changing jobs', 'Taking a course in Texas'], 1, 'Asking to repeat + writing down new expressions.'),
    ],
    summaryPrompt: 'Write about a moment when English was difficult for you and what you learned (3–4 sentences).',
  },
  {
    id: 'r-sleep', title: 'Why sleep helps you learn', level: 'B1', kind: 'Artículo de ciencia',
    paragraphs: [
      'Many students stay up late before an exam, believing that more hours of study will lead to better results. However, research suggests that this strategy often backfires.',
      'While we sleep, the brain replays and organizes what we learned during the day. This process, called memory consolidation, moves information from short-term memory into long-term memory. Without enough sleep, much of what we studied is simply lost.',
      'Scientists recommend that adults get between seven and nine hours of sleep. Studying a little every day and sleeping well is more effective than studying for many hours the night before a test.',
    ],
    glossary: [
      { en: 'stay up late', es: 'trasnochar' },
      { en: 'backfire', es: 'salir al revés, ser contraproducente' },
      { en: 'replay', es: 'repetir, volver a reproducir' },
      { en: 'consolidation', es: 'consolidación' },
    ],
    questions: [
      q('rq-sl-1', 'B1', 'What does "backfires" mean in the first paragraph?', ['Works perfectly', 'Has the opposite result', 'Is very popular', 'Is expensive'], 1, 'The strategy produces the opposite of what you want.', 'reading_inference'),
      q('rq-sl-2', 'B1', 'What happens in the brain during sleep?', ['It stops working', 'It organizes what we learned', 'It forgets everything', 'It creates new words'], 1, '"Replays and organizes what we learned."'),
      q('rq-sl-3', 'B1', 'What is the best strategy according to the text?', ['Study all night before a test', 'Study a little every day and sleep well', 'Sleep 5 hours', 'Only study on weekends'], 1, 'Last paragraph.', 'reading_inference'),
    ],
    summaryPrompt: 'Summarize the article in 2–3 sentences, then say if you agree.',
  },
  {
    id: 'r-review', title: 'Online review: a hostel in Medellín', level: 'B1', kind: 'Opinión (reseña)',
    paragraphs: [
      '★★★★☆ "Great location, but bring earplugs." — Posted by Hannah, Germany',
      'I stayed at Casa Verde for five nights in March. The location is perfect: it’s a ten-minute walk from the metro and there are lots of cafés and restaurants nearby. The staff were incredibly helpful and organized a tour to Guatapé for us at a good price.',
      "The only downside was the noise. There's a bar on the rooftop that stays open until 1 am, so if you're a light sleeper, ask for a room on the first floor. Breakfast was simple but fresh. Overall, excellent value for money and I'd definitely stay here again.",
    ],
    glossary: [
      { en: 'earplugs', es: 'tapones para los oídos' },
      { en: 'nearby', es: 'cerca' },
      { en: 'downside', es: 'desventaja, lo malo' },
      { en: 'light sleeper', es: 'persona de sueño ligero' },
      { en: 'value for money', es: 'relación calidad-precio' },
    ],
    questions: [
      q('rq-rv-1', 'B1', 'What was the main problem?', ['The staff', 'The noise from the rooftop bar', 'The location', 'The price'], 1, '"The only downside was the noise."'),
      q('rq-rv-2', 'B1', 'What does Hannah advise light sleepers?', ['Stay somewhere else', 'Ask for a first-floor room', 'Go to the bar', 'Sleep during the day'], 1, '"Ask for a room on the first floor."'),
      q('rq-rv-3', 'B1', 'What is her overall opinion?', ['Negative', 'Positive, she would return', 'She is not sure', 'Only the breakfast was good'], 1, '"I\'d definitely stay here again."', 'reading_inference'),
    ],
    summaryPrompt: 'Write a short review (3–4 sentences) of a place you know: one positive point, one downside and your overall opinion.',
  },
  {
    id: 'r-ai-jobs', title: 'Will machines take our jobs?', level: 'B1', kind: 'Texto argumentativo',
    paragraphs: [
      'Every few years, a new technology makes people worry about losing their jobs. It happened with factory machines, with computers, and it is happening again with artificial intelligence.',
      "Some experts argue that many tasks, such as translating simple documents or answering basic customer questions, will soon be done automatically. Others point out that new technologies have also always created new types of jobs that nobody could imagine before.",
      'What seems clear is that skills like communication, creativity and the ability to keep learning will become even more valuable. In that sense, learning a language is not only useful for travel: it is an investment in your future.',
    ],
    glossary: [
      { en: 'argue', es: 'sostener, argumentar' },
      { en: 'point out', es: 'señalar' },
      { en: 'valuable', es: 'valioso' },
      { en: 'investment', es: 'inversión' },
    ],
    questions: [
      q('rq-ai-1', 'B1', 'What do some experts say will happen?', ['All jobs will disappear', 'Some simple tasks will be automatic', 'Nothing will change', 'Factories will close'], 1, '"Many tasks… will soon be done automatically."'),
      q('rq-ai-2', 'B1', 'What do other experts point out?', ['Technology always creates new jobs too', 'AI is dangerous', 'Computers are slow', 'Translation is hard'], 0, '"New technologies have also always created new types of jobs."'),
      q('rq-ai-3', 'B1', 'What is the writer’s conclusion?', ['Stop learning languages', 'Communication and learning skills will be more valuable', 'Only creativity matters', 'AI will translate everything'], 1, 'Last paragraph.', 'reading_inference'),
    ],
    summaryPrompt: 'Give your opinion in 3–4 sentences: will AI change your future job? Use "on the one hand / on the other hand".',
  },
]
