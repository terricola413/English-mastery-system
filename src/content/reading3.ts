import type { McExercise, ReadingItem } from './types'

const q = (id: string, level: McExercise['level'], prompt: string, options: string[], answer: number, explain: string, tag = 'reading_detail'): McExercise => ({
  kind: 'mc', id, level, prompt, options, answer, explain, tag,
})

/** B1+ and B2 reading: longer texts, opinion, inference and vocabulary in context. */
export const READING_3: ReadingItem[] = [
  {
    id: 'r-remote-work', title: 'Remote work: freedom or isolation?', level: 'B1+', kind: 'Artículo de opinión',
    paragraphs: [
      'When offices closed during the pandemic, millions of people discovered that they could do their jobs from the kitchen table. Years later, many of them have no intention of going back full-time. They point to the hours saved on commuting, the flexibility to look after children, and the freedom to live outside expensive cities.',
      'Yet the picture is not entirely positive. Surveys suggest that remote workers are more likely to feel lonely and to work longer hours, partly because the boundary between work and home has disappeared. Younger employees, in particular, say they miss learning from more experienced colleagues simply by sitting next to them.',
      'For this reason, a growing number of companies have adopted a hybrid model, in which staff spend two or three days in the office and the rest at home. Supporters argue that it combines the best of both worlds. Critics reply that it often combines the worst: long commutes on some days and isolation on others.',
      'Perhaps the real lesson is that there is no single solution. What works for a parent in a small town may not work for a graduate in their first job. The challenge for employers will be to offer real choice rather than imposing one model on everyone.',
    ],
    glossary: [
      { en: 'commuting', es: 'desplazarse al trabajo' },
      { en: 'boundary', es: 'límite, frontera' },
      { en: 'hybrid model', es: 'modelo mixto (presencial y remoto)' },
      { en: 'the best of both worlds', es: 'lo mejor de ambas opciones' },
      { en: 'impose', es: 'imponer' },
    ],
    questions: [
      q('rq-rw-1', 'B1+', 'Which is NOT mentioned as an advantage of remote work?', ['Saving time on commuting', 'Higher salaries', 'Flexibility to care for children', 'Living outside expensive cities'], 1, 'El texto no menciona salarios más altos.'),
      q('rq-rw-2', 'B1+', 'Why do younger employees miss the office?', ['They earn less at home', 'They learn by sitting near experienced colleagues', 'They have smaller homes', 'They prefer long commutes'], 1, '"Learning from more experienced colleagues simply by sitting next to them."'),
      q('rq-rw-3', 'B1+', 'What do critics say about the hybrid model?', ['It is perfect', 'It can combine long commutes and isolation', 'It is too expensive for companies', 'It is illegal in some countries'], 1, '"It often combines the worst…"', 'reading_inference'),
      q('rq-rw-4', 'B1+', 'What is the writer’s conclusion?', ['Everyone should return to the office', 'Remote work is always better', 'Employers should offer real choice', 'Hybrid work is the only solution'], 2, '"Offer real choice rather than imposing one model."', 'reading_inference'),
    ],
    summaryPrompt: 'Resume en 2–3 oraciones en inglés las ventajas, las desventajas y la conclusión del autor.',
  },
  {
    id: 'r-fast-fashion', title: 'The hidden cost of cheap clothes', level: 'B1+', kind: 'Artículo informativo',
    paragraphs: [
      'A T-shirt for five dollars seems like a bargain. But the true cost of "fast fashion" is often paid by someone else. To keep prices so low, many brands rely on factories where workers earn very little and conditions can be dangerous.',
      'The environment pays too. The fashion industry is responsible for a significant share of global water use and carbon emissions, and a huge amount of clothing ends up in landfills after being worn only a few times. Many garments are made from synthetic materials that take hundreds of years to break down.',
      'Some consumers are starting to change their habits. Second-hand shops and clothing swaps have become popular, especially among young people, and repair workshops are appearing in many cities. A few brands now offer to take back old clothes and recycle them.',
      'Experts say the most effective step, however, is also the simplest: buy fewer items, choose better quality, and keep clothes for longer. As one designer put it, "The most sustainable garment is the one already in your wardrobe."',
    ],
    glossary: [
      { en: 'bargain', es: 'ganga' },
      { en: 'rely on', es: 'depender de' },
      { en: 'landfill', es: 'relleno sanitario, botadero' },
      { en: 'garment', es: 'prenda de vestir' },
      { en: 'clothing swap', es: 'intercambio de ropa' },
      { en: 'wardrobe', es: 'clóset, armario' },
    ],
    questions: [
      q('rq-ff-1', 'B1+', 'According to the text, who often pays the real cost of cheap clothes?', ['The brands', 'Factory workers and the environment', 'Shop owners', 'Designers'], 1, 'Los trabajadores mal pagados y el medio ambiente.'),
      q('rq-ff-2', 'B1+', 'Why are synthetic materials a problem?', ['They are expensive', 'They take hundreds of years to break down', 'They are uncomfortable', 'They use no water'], 1, '"Take hundreds of years to break down."'),
      q('rq-ff-3', 'B1+', 'Which trend is mentioned among young people?', ['Buying more new clothes', 'Second-hand shops and clothing swaps', 'Making clothes at home', 'Wearing uniforms'], 1, '"Second-hand shops and clothing swaps have become popular."'),
      q('rq-ff-4', 'B1+', 'What does the designer’s quote mean?', ['You should buy sustainable brands', 'Using clothes you already have is the greenest option', 'Wardrobes should be bigger', 'Old clothes should be thrown away'], 1, 'La prenda más sostenible es la que ya tienes.', 'reading_inference'),
    ],
    summaryPrompt: 'Explica en inglés, en 2–3 oraciones, por qué la ropa barata tiene un costo oculto y qué puedes hacer tú.',
  },
  {
    id: 'r-email-complaint-formal', title: 'A formal complaint email', level: 'B1+', kind: 'Correo formal',
    paragraphs: [
      'Dear Customer Service Team,',
      'I am writing to complain about a laptop I ordered from your website on 3 March (order number 48213). Although the delivery was promised within three working days, the package did not arrive until 17 March, two weeks later than expected.',
      'Furthermore, when I opened the box, I discovered that the screen was cracked. I contacted your helpline twice, but on both occasions I was told that someone would call me back, and nobody did.',
      'I would therefore like to request either a replacement laptop or a full refund, as well as compensation for the delay. I have attached photographs of the damaged screen and the delivery receipt.',
      'I look forward to your prompt reply. If I have not heard from you within seven days, I will have no choice but to take the matter further.',
      'Yours faithfully, Andrés Rojas',
    ],
    glossary: [
      { en: 'working days', es: 'días hábiles' },
      { en: 'furthermore', es: 'además (formal)' },
      { en: 'replacement', es: 'reemplazo' },
      { en: 'prompt', es: 'rápido, pronto' },
      { en: 'take the matter further', es: 'llevar el asunto más lejos (reclamar formalmente)' },
      { en: 'Yours faithfully', es: 'Atentamente (cuando no sabes el nombre del destinatario)' },
    ],
    questions: [
      q('rq-ec-1', 'B1+', 'How late was the delivery?', ['Three days', 'One week', 'About two weeks', 'One month'], 2, '"Two weeks later than expected."'),
      q('rq-ec-2', 'B1+', 'What was wrong with the laptop?', ['It was the wrong model', 'The screen was cracked', 'The battery did not work', 'It had no charger'], 1, '"The screen was cracked."'),
      q('rq-ec-3', 'B1+', 'What does Andrés ask for?', ['Only an apology', 'A replacement or a refund, plus compensation', 'A discount on his next order', 'A phone call from the manager'], 1, '"Either a replacement laptop or a full refund, as well as compensation."'),
      q('rq-ec-4', 'B1+', 'What does "I will have no choice but to take the matter further" suggest?', ['He will forget the problem', 'He may make a formal complaint elsewhere', 'He will buy another laptop', 'He will visit the shop'], 1, 'Insinúa que reclamará ante otra instancia.', 'reading_inference'),
    ],
    summaryPrompt: 'Escribe en inglés 2 oraciones: qué problema tuvo Andrés y qué pide.',
  },
  {
    id: 'r-social-media-teens', title: 'Should teenagers be on social media?', level: 'B2', kind: 'Ensayo argumentativo',
    paragraphs: [
      'Few issues divide parents as sharply as social media. On one side are those who see platforms such as Instagram and TikTok as a threat to their children’s mental health. On the other are those who argue that banning them would cut teenagers off from their friends and from an important part of modern culture.',
      'There is growing evidence that heavy use is associated with anxiety, poor sleep and low self-esteem, particularly among girls. Constant comparison with carefully edited images can make young people feel that their own lives are inadequate. Moreover, the platforms are designed to be addictive: endless scrolling and notifications keep users coming back.',
      'Nevertheless, it would be misleading to blame social media for every problem. For many teenagers, especially those who feel isolated in their local community, online spaces provide support and a sense of belonging. Researchers also point out that the way young people use these apps matters more than the number of hours they spend on them.',
      'Rather than an outright ban, then, a more realistic approach might combine stronger regulation of platforms with education. If teenagers understand how algorithms work and how images are manipulated, they are better equipped to use social media critically rather than being used by it.',
    ],
    glossary: [
      { en: 'sharply', es: 'marcadamente' },
      { en: 'cut someone off from', es: 'aislar a alguien de' },
      { en: 'self-esteem', es: 'autoestima' },
      { en: 'inadequate', es: 'insuficiente, inadecuado' },
      { en: 'misleading', es: 'engañoso' },
      { en: 'a sense of belonging', es: 'sentido de pertenencia' },
      { en: 'outright ban', es: 'prohibición total' },
      { en: 'equipped', es: 'preparado' },
    ],
    questions: [
      q('rq-sm-1', 'B2', 'Which negative effect is NOT mentioned?', ['Anxiety', 'Poor sleep', 'Low self-esteem', 'Poor eyesight'], 3, 'No se menciona la vista.'),
      q('rq-sm-2', 'B2', 'Why can social media be positive for some teenagers?', ['It helps them get better grades', 'It gives support to those who feel isolated', 'It makes them more famous', 'It reduces screen time'], 1, '"Online spaces provide support and a sense of belonging."'),
      q('rq-sm-3', 'B2', 'According to researchers, what matters most?', ['How many hours teenagers spend online', 'How teenagers use the apps', 'Which country they live in', 'Which phone they have'], 1, '"The way young people use these apps matters more than the number of hours."', 'reading_inference'),
      q('rq-sm-4', 'B2', 'What does the writer propose?', ['A complete ban', 'Regulation of platforms plus education', 'Letting teenagers decide alone', 'Only allowing social media at school'], 1, '"Stronger regulation of platforms with education."', 'reading_inference'),
      q('rq-sm-5', 'B2', 'In the last sentence, "being used by it" suggests that…', ['social media can control users if they are not critical', 'teenagers use social media for work', 'algorithms are easy to understand', 'images are always real'], 0, 'Juego de palabras: usar las redes vs. ser usado por ellas.', 'reading_inference'),
    ],
    summaryPrompt: 'Resume en inglés (3 oraciones) los argumentos a favor, en contra y la propuesta del autor.',
  },
  {
    id: 'r-bilingual-brain', title: 'What happens in a bilingual brain?', level: 'B2', kind: 'Artículo de divulgación científica',
    paragraphs: [
      'For much of the twentieth century, parents were warned that raising children with two languages would confuse them and delay their development. Today, that view has been largely abandoned. Instead, a substantial body of research suggests that speaking more than one language may bring a range of cognitive benefits.',
      'Because bilingual people constantly have to choose which language to use and suppress the other, their brains get regular practice in controlling attention. Some studies have found that bilinguals perform slightly better at tasks that require switching between activities or ignoring distractions.',
      'Perhaps the most striking claim is that bilingualism may delay the symptoms of dementia by several years. However, scientists urge caution: not all studies have reproduced this effect, and it is difficult to separate the influence of language from other factors such as education, income or lifestyle.',
      'What seems clear is that it is never too late to benefit. Learning a language as an adult may not produce exactly the same effects as growing up bilingual, but it still challenges the brain, opens doors professionally and, perhaps most importantly, connects us with other people and cultures.',
    ],
    glossary: [
      { en: 'raise (children)', es: 'criar (hijos)' },
      { en: 'a substantial body of research', es: 'una cantidad importante de investigaciones' },
      { en: 'suppress', es: 'suprimir, contener' },
      { en: 'striking', es: 'llamativo, sorprendente' },
      { en: 'urge caution', es: 'pedir cautela' },
      { en: 'reproduce (an effect)', es: 'reproducir, replicar (un resultado)' },
    ],
    questions: [
      q('rq-bil-1', 'B2', 'What did people believe in the twentieth century?', ['Bilingualism made children smarter', 'Two languages would confuse children', 'Only adults should learn languages', 'Children could not learn two languages'], 1, '"Raising children with two languages would confuse them."'),
      q('rq-bil-2', 'B2', 'Why might bilinguals be better at controlling attention?', ['They sleep more', 'They constantly choose one language and suppress the other', 'They read more books', 'They travel more'], 1, '"Choose which language to use and suppress the other."'),
      q('rq-bil-3', 'B2', 'Why do scientists urge caution about the dementia claim?', ['The effect has not always been reproduced and other factors interfere', 'Bilinguals get dementia earlier', 'There is no research at all', 'Dementia is not a real disease'], 0, 'No todos los estudios lo replican y hay otros factores.', 'reading_inference'),
      q('rq-bil-4', 'B2', 'What is the writer’s message for adult learners?', ['It is too late to benefit', 'Learning a language still brings real benefits', 'Adults get exactly the same benefits as children', 'Adults should only learn for work'], 1, '"It is never too late to benefit."', 'reading_inference'),
    ],
    summaryPrompt: 'Explica en inglés (2–3 oraciones) qué beneficios puede tener ser bilingüe y qué precaución mencionan los científicos.',
  },
  {
    id: 'r-short-story-train', title: 'Short story: the last train', level: 'B2', kind: 'Relato corto',
    paragraphs: [
      'By the time Lucía reached the station, the clock above the platform read 11:58. The last train to the city was due to leave at midnight, and she could already hear the doors beeping. She ran, her bag banging against her legs, and threw herself through the closing doors just as they shut behind her.',
      'Breathless, she collapsed into the only empty seat. Opposite her sat an old man in a grey coat, holding a small wooden box on his knees. He smiled as if he had been expecting her. "You nearly missed it," he said. "People usually do, the first time."',
      'Lucía frowned. "The first time?" she asked. But the man only tapped the box and looked out of the window, where the lights of the town were sliding away into the dark. She noticed, with a strange feeling in her stomach, that none of the other passengers were moving. They sat perfectly still, staring straight ahead.',
      'When the train finally stopped, the man stood up and handed her the box. "It\'s your turn now," he said, and stepped onto the platform. Lucía looked down. On the lid, carved in small, neat letters, was her own name.',
    ],
    glossary: [
      { en: 'be due to', es: 'estar previsto que' },
      { en: 'breathless', es: 'sin aliento' },
      { en: 'collapse into a seat', es: 'dejarse caer en un asiento' },
      { en: 'frown', es: 'fruncir el ceño' },
      { en: 'slide away', es: 'alejarse deslizándose' },
      { en: 'stare', es: 'mirar fijamente' },
      { en: 'carved', es: 'tallado' },
    ],
    questions: [
      q('rq-st-1', 'B2', 'What time did Lucía reach the station?', ['11:50', '11:58', 'Midnight', '12:05'], 1, '"The clock… read 11:58."'),
      q('rq-st-2', 'B2', 'What did the old man say that surprised Lucía?', ['That the train was late', 'That people usually nearly miss it "the first time"', 'That she was in the wrong seat', 'That he knew her family'], 1, '"People usually do, the first time."'),
      q('rq-st-3', 'B2', 'What strange detail did Lucía notice about the other passengers?', ['They were all asleep', 'They were completely still, staring ahead', 'They were talking loudly', 'They had the same box'], 1, '"None of the other passengers were moving."'),
      q('rq-st-4', 'B2', 'What does the ending suggest?', ['Lucía will now take the old man’s role', 'Lucía bought a box at the station', 'The old man was her grandfather', 'The train was going to the wrong city'], 0, '"It\'s your turn now" y su nombre en la caja sugieren que ella ocupa su lugar.', 'reading_inference'),
      q('rq-st-5', 'B2', 'What is the overall atmosphere of the story?', ['Mysterious', 'Comic', 'Romantic', 'Sad and angry'], 0, 'Detalles extraños y final abierto: misterio.', 'reading_inference'),
    ],
    summaryPrompt: 'Cuenta en inglés, en 3 oraciones, qué pasa en la historia y cómo interpretas el final.',
  },
]
