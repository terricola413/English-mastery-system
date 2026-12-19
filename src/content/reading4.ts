import type { McExercise, ReadingItem } from './types'

const q = (id: string, level: McExercise['level'], prompt: string, options: string[], answer: number, explain: string, tag = 'reading_detail'): McExercise => ({
  kind: 'mc', id, level, prompt, options, answer, explain, tag,
})

/** Extra B1–B2 readings (improvement 25). */
export const READING_4: ReadingItem[] = [
  {
    id: 'r-coffee-farm', title: 'A day on a coffee farm', level: 'B1', kind: 'Reportaje',
    paragraphs: [
      'Don Ramiro has grown coffee in the mountains of Quindío for almost forty years. His day starts at five in the morning, before the sun is too hot. During the harvest season, he and a small team of pickers walk up and down steep hills, choosing only the red, ripe cherries by hand.',
      'It is hard work, and the pay depends on the weight of the coffee collected. A good picker can collect more than a hundred kilos in a day, but beginners are lucky to reach thirty. "You need strong legs and a lot of patience," Ramiro says with a smile.',
      'After picking, the cherries are washed, the beans are separated, and they are left to dry in the sun for several days. Ramiro sells most of his coffee to a local cooperative, which exports it to Europe and the United States. In recent years, he has also started selling a small amount directly to tourists who visit the farm.',
      'Climate change worries him. Rain no longer arrives when it used to, and higher temperatures bring new insects. Even so, he hopes his granddaughter, who is studying agriculture in Armenia, will take over the farm one day. "Coffee is not just my job," he explains. "It is my family\'s history."',
    ],
    glossary: [
      { en: 'harvest', es: 'cosecha' },
      { en: 'ripe', es: 'maduro' },
      { en: 'picker', es: 'recolector' },
      { en: 'take over', es: 'hacerse cargo de' },
      { en: 'patience', es: 'paciencia' },
    ],
    questions: [
      q('rq4-cf-1', 'B1', 'Why does Ramiro start work so early?', ['To sell coffee at the market', 'Because it gets too hot later', 'To meet tourists', 'Because the pickers prefer it'], 1, '"Before the sun is too hot."'),
      q('rq4-cf-2', 'B1', 'How are pickers paid?', ['By the hour', 'By the weight of coffee they collect', 'With coffee', 'A fixed monthly salary'], 1, '"The pay depends on the weight of the coffee collected."'),
      q('rq4-cf-3', 'B1', 'What new way of selling coffee has Ramiro started?', ['Selling online', 'Selling to supermarkets', 'Selling directly to tourists', 'Exporting it himself'], 2, '"Selling a small amount directly to tourists."'),
      q('rq4-cf-4', 'B1', 'How does Ramiro feel about the future of the farm?', ['He wants to sell it', 'He is hopeful his granddaughter will continue', 'He thinks coffee has no future', 'He does not care'], 1, '"He hopes his granddaughter… will take over the farm."', 'reading_inference'),
    ],
    summaryPrompt: 'Describe en 3 oraciones en inglés el trabajo de Ramiro y una preocupación que tiene.',
  },
  {
    id: 'r-saving-money', title: 'Five small habits that help you save money', level: 'B1', kind: 'Artículo práctico',
    paragraphs: [
      'Most people want to save more money, but few know where their money actually goes. The first habit is simple: write down everything you spend for one month. Many people are surprised to discover how much they spend on small things like snacks, taxis or apps they never use.',
      'The second habit is to pay yourself first. As soon as you receive your salary, move a fixed amount — even a small one — to a savings account. If you wait until the end of the month, there is usually nothing left.',
      'Third, before you buy something that is not essential, wait 48 hours. If you still want it after two days, buy it. Often, the desire disappears. Fourth, cook at home more often and take lunch to work. It is healthier and much cheaper than eating out every day.',
      'Finally, set a clear goal. Saving "some money" is hard to stay motivated about, but saving for a trip to Cartagena in December or a new laptop gives you a reason to keep going. Small changes may not seem important, but after a year, they can make a real difference.',
    ],
    glossary: [
      { en: 'pay yourself first', es: 'ahorrar primero (antes de gastar)' },
      { en: 'savings account', es: 'cuenta de ahorros' },
      { en: 'eating out', es: 'comer fuera' },
      { en: 'stay motivated', es: 'mantenerse motivado' },
      { en: 'make a difference', es: 'marcar la diferencia' },
    ],
    questions: [
      q('rq4-sm-1', 'B1', 'What is the purpose of writing down your spending for a month?', ['To pay less tax', 'To find out where your money goes', 'To show your bank', 'To stop using apps'], 1, '"Few know where their money actually goes."'),
      q('rq4-sm-2', 'B1', 'What does "pay yourself first" mean here?', ['Buy something nice for yourself', 'Save money as soon as you are paid', 'Ask for a higher salary', 'Pay your bills early'], 1, '"Move a fixed amount… to a savings account."', 'reading_inference'),
      q('rq4-sm-3', 'B1', 'Why should you wait 48 hours before buying?', ['Prices go down', 'You might not want it anymore', 'Shops are closed', 'To compare brands'], 1, '"Often, the desire disappears."'),
      q('rq4-sm-4', 'B1', 'Why is a clear goal helpful?', ['It makes saving easier to stay motivated about', 'Banks require it', 'It earns more interest', 'It is cheaper'], 0, '"Gives you a reason to keep going."'),
    ],
    summaryPrompt: '¿Cuál de los cinco hábitos te parece más útil para ti? Explica por qué en 3 oraciones en inglés.',
  },
  {
    id: 'r-volunteering', title: 'My summer as a volunteer', level: 'B1', kind: 'Historia personal',
    paragraphs: [
      'Last year, I spent two months volunteering at an animal shelter near Bucaramanga. I had just finished university and I didn\'t know what to do next, so a friend suggested it. I thought it would be easy — playing with dogs all day. I was wrong.',
      'The work started at seven. We cleaned the cages, prepared food for more than eighty animals and took the dogs for walks. Some of them had been hurt or abandoned, so they were afraid of people at first. It took weeks before a small black dog called Luna let me touch her.',
      'The hardest part was saying goodbye. When a family adopted one of "my" dogs, I felt happy and sad at the same time. But the best moment was when Luna, who had been at the shelter for over a year, finally found a home with a retired teacher.',
      'Volunteering didn\'t pay anything, but it taught me more than any job. I learned to be patient, to work in a team and to stay calm in difficult situations. It also helped me decide what I want to do: I have just started studying to become a vet.',
    ],
    glossary: [
      { en: 'animal shelter', es: 'refugio de animales' },
      { en: 'cage', es: 'jaula' },
      { en: 'abandoned', es: 'abandonado' },
      { en: 'adopt', es: 'adoptar' },
      { en: 'vet', es: 'veterinario' },
    ],
    questions: [
      q('rq4-vo-1', 'B1', 'Why did the writer decide to volunteer?', ['A teacher told them to', 'They didn\'t know what to do after university', 'They needed money', 'They wanted to adopt a dog'], 1, '"I didn\'t know what to do next, so a friend suggested it."'),
      q('rq4-vo-2', 'B1', 'Why was Luna difficult at first?', ['She was sick', 'She was afraid of people', 'She bit other dogs', 'She didn\'t eat'], 1, 'Muchos perros tenían miedo de la gente; Luna tardó semanas en dejarse tocar.'),
      q('rq4-vo-3', 'B1', 'How did the writer feel when a dog was adopted?', ['Only happy', 'Only sad', 'Happy and sad at the same time', 'Angry'], 2, '"I felt happy and sad at the same time."'),
      q('rq4-vo-4', 'B1', 'What was the long-term result of the experience?', ['They opened a shelter', 'They started studying to be a vet', 'They adopted Luna', 'They got a paid job at the shelter'], 1, '"I have just started studying to become a vet."'),
    ],
    summaryPrompt: 'Cuenta en 3–4 oraciones en inglés (en pasado) una experiencia que te enseñó algo importante.',
  },
  {
    id: 'r-interview-tips', title: 'How to prepare for a job interview in English', level: 'B1', kind: 'Guía práctica',
    paragraphs: [
      'An interview in a foreign language can feel frightening, but good preparation makes a huge difference. Start by researching the company: what it does, who its customers are and what its values are. Interviewers notice immediately when a candidate has done their homework.',
      'Next, prepare answers to the most common questions, such as "Tell me about yourself", "Why do you want this job?" and "What is your biggest weakness?" Don\'t memorize long texts word by word — you will sound like a robot. Instead, prepare key points and practice saying them out loud in different ways.',
      'Use real examples. Instead of saying "I am a good team player", describe a specific situation: what the problem was, what you did and what the result was. This shows your skills much better than general adjectives.',
      'Finally, remember that it is fine to ask the interviewer to repeat a question. Phrases like "Sorry, could you say that again?" or "Do you mean…?" show that you are careful, not that your English is weak. And always prepare one or two questions of your own for the end of the interview.',
    ],
    glossary: [
      { en: 'do your homework', es: 'prepararse bien, investigar' },
      { en: 'weakness', es: 'debilidad' },
      { en: 'word by word', es: 'palabra por palabra' },
      { en: 'out loud', es: 'en voz alta' },
      { en: 'team player', es: 'persona que trabaja bien en equipo' },
    ],
    questions: [
      q('rq4-it-1', 'B1', 'Why should you research the company?', ['Interviewers notice when you are prepared', 'It is required by law', 'To ask for more money', 'To avoid difficult questions'], 0, '"Interviewers notice immediately when a candidate has done their homework."'),
      q('rq4-it-2', 'B1', 'What does the writer say about memorizing answers?', ['Memorize everything word by word', 'Prepare key points instead of long texts', 'Never prepare anything', 'Write answers on your hand'], 1, '"Prepare key points and practice saying them out loud."'),
      q('rq4-it-3', 'B1', 'What is better than saying "I am a good team player"?', ['Saying it twice', 'Describing a real situation', 'Using more adjectives', 'Showing your diploma'], 1, '"Describe a specific situation."'),
      q('rq4-it-4', 'B1', 'According to the text, asking the interviewer to repeat a question…', ['shows your English is weak', 'shows you are careful', 'is rude', 'is not allowed'], 1, '"Show that you are careful, not that your English is weak."', 'reading_inference'),
    ],
    summaryPrompt: 'Responde en inglés a "Tell me about yourself" en 3–4 oraciones (estudios, trabajo, un logro).',
  },
  {
    id: 'r-digital-nomads', title: 'Medellín and the digital nomads', level: 'B1+', kind: 'Artículo de opinión',
    paragraphs: [
      'Walk through El Poblado on any weekday and you will hear English, German and French in almost every café. Medellín has become one of the most popular destinations in the world for "digital nomads" — people who work online for foreign companies while living abroad.',
      'For many local businesses, this has been good news. Restaurants, gyms and coworking spaces are full, and some residents have found well-paid jobs teaching Spanish or organizing tours. The city\'s image abroad has also changed dramatically in the last twenty years.',
      'However, not everyone is happy. Because nomads earn in dollars or euros, they can pay much more for housing than local families. In some neighborhoods, rents have risen so quickly that people who have lived there all their lives can no longer afford to stay. Critics also point out that some short-term rentals operate without proper regulation.',
      'The challenge for the city is to keep the benefits of international visitors while protecting residents. Some experts suggest limiting short-term rentals in certain areas or asking nomads to pay local taxes. What seems clear is that ignoring the problem will only make it worse.',
    ],
    glossary: [
      { en: 'abroad', es: 'en el extranjero' },
      { en: 'coworking space', es: 'espacio de trabajo compartido' },
      { en: 'afford', es: 'poder pagar, permitirse' },
      { en: 'short-term rental', es: 'alquiler por pocos días' },
      { en: 'make it worse', es: 'empeorarlo' },
    ],
    questions: [
      q('rq4-dn-1', 'B1+', 'Who are "digital nomads"?', ['Tourists on holiday', 'People who work online while living abroad', 'Local business owners', 'Spanish teachers'], 1, '"People who work online for foreign companies while living abroad."'),
      q('rq4-dn-2', 'B1+', 'Which is a positive effect mentioned?', ['Lower rents', 'New jobs for some residents', 'Less traffic', 'Cheaper restaurants'], 1, '"Some residents have found well-paid jobs…"'),
      q('rq4-dn-3', 'B1+', 'Why are some local families leaving their neighborhoods?', ['They prefer other cities', 'Rents have risen too much', 'There is too much noise', 'They found jobs abroad'], 1, '"Rents have risen so quickly that people… can no longer afford to stay."'),
      q('rq4-dn-4', 'B1+', 'What is the writer\'s position?', ['Nomads should be banned', 'The problem will solve itself', 'The city must act to protect residents while keeping the benefits', 'Only the benefits matter'], 2, '"Ignoring the problem will only make it worse."', 'reading_inference'),
    ],
    summaryPrompt: 'Escribe en inglés una ventaja y una desventaja de los nómadas digitales, usando "however".',
  },
  {
    id: 'r-urban-gardens', title: 'Gardens on the rooftops', level: 'B1+', kind: 'Artículo informativo',
    paragraphs: [
      'In big cities, space is expensive and green areas are often rare. But in recent years, a growing number of people have started growing vegetables in unexpected places: on rooftops, balconies and even abandoned parking lots.',
      'Supporters say urban gardens bring several benefits. Plants help reduce the temperature of buildings, which can lower the need for air conditioning. They also absorb rainwater, reducing the risk of flooding during heavy storms. And for many residents, growing their own tomatoes or herbs is a way to eat fresher food and spend less money.',
      'There are social benefits too. Community gardens bring neighbors together who might otherwise never talk. In some projects in Bogotá and Mexico City, older residents teach children how to plant seeds and care for them, passing on knowledge that might otherwise be lost.',
      'Of course, urban gardens cannot feed a whole city, and starting one requires time, effort and sometimes permission from the building owners. But as one volunteer said, "It\'s not about producing tons of food. It\'s about changing how people think about the city they live in."',
    ],
    glossary: [
      { en: 'rooftop', es: 'azotea' },
      { en: 'flooding', es: 'inundación' },
      { en: 'herbs', es: 'hierbas aromáticas' },
      { en: 'seed', es: 'semilla' },
      { en: 'pass on', es: 'transmitir' },
    ],
    questions: [
      q('rq4-ug-1', 'B1+', 'How can plants on buildings save energy?', ['They produce electricity', 'They reduce the temperature, so less air conditioning is needed', 'They block the wind', 'They make buildings smaller'], 1, '"Reduce the temperature of buildings… lower the need for air conditioning."'),
      q('rq4-ug-2', 'B1+', 'How do gardens help during storms?', ['They absorb rainwater', 'They protect windows', 'They stop the wind', 'They produce food'], 0, '"They also absorb rainwater, reducing the risk of flooding."'),
      q('rq4-ug-3', 'B1+', 'What social benefit is mentioned?', ['Higher salaries', 'Neighbors meet and older people teach children', 'Less crime', 'More tourists'], 1, 'Los jardines comunitarios unen vecinos y generaciones.'),
      q('rq4-ug-4', 'B1+', 'What does the volunteer mean in the final quote?', ['Gardens should produce more food', 'The main value is changing how people see the city', 'Gardens are a waste of time', 'Cities should ban cars'], 1, '"It\'s about changing how people think about the city."', 'reading_inference'),
    ],
    summaryPrompt: 'Resume en 3 oraciones en inglés los beneficios de los jardines urbanos y un límite que tienen.',
  },
  {
    id: 'r-habits-science', title: 'Why new habits are so hard to keep', level: 'B1+', kind: 'Artículo de ciencia',
    paragraphs: [
      'Every January, millions of people promise to exercise more, eat better or learn a language. By February, most of them have given up. According to psychologists, the problem is not a lack of willpower but the way habits are formed.',
      'A habit works like a loop with three parts: a cue, a routine and a reward. The cue is a trigger, such as finishing breakfast. The routine is the behavior itself — for example, studying vocabulary for ten minutes. The reward is the positive feeling that comes afterwards, which tells the brain that the loop is worth repeating.',
      'One common mistake is starting too big. Someone who has never exercised decides to go to the gym for two hours every day, finds it exhausting and stops after a week. Researchers recommend beginning with a version so small that it feels almost silly: one push-up, one page, one new word. Once the routine is automatic, it can grow.',
      'Another useful strategy is "habit stacking": linking a new habit to something you already do. "After I make coffee, I will review my flashcards" is much more effective than "I will study more". How long does it take for a habit to become automatic? Studies suggest an average of about two months — longer than most people expect, but much shorter than a lifetime.',
    ],
    glossary: [
      { en: 'give up', es: 'rendirse, abandonar' },
      { en: 'willpower', es: 'fuerza de voluntad' },
      { en: 'cue', es: 'señal, detonante' },
      { en: 'reward', es: 'recompensa' },
      { en: 'habit stacking', es: 'encadenar hábitos' },
    ],
    questions: [
      q('rq4-hs-1', 'B1+', 'According to psychologists, why do people give up new habits?', ['They lack willpower', 'Because of how habits are formed', 'They are too busy', 'They choose the wrong habits'], 1, '"Not a lack of willpower but the way habits are formed."'),
      q('rq4-hs-2', 'B1+', 'In the habit loop, what is the "reward"?', ['The trigger', 'The behavior', 'The positive feeling afterwards', 'The time of day'], 2, '"The positive feeling that comes afterwards."'),
      q('rq4-hs-3', 'B1+', 'What do researchers recommend when starting a habit?', ['Start very small', 'Exercise for two hours', 'Wait until January', 'Do several habits at once'], 0, '"A version so small that it feels almost silly."'),
      q('rq4-hs-4', 'B1+', 'Which is an example of "habit stacking"?', ['Studying when you feel like it', 'After making coffee, reviewing flashcards', 'Going to the gym every day for two hours', 'Promising to study more'], 1, 'Vincular un hábito nuevo a algo que ya haces.', 'reading_inference'),
    ],
    summaryPrompt: 'Usa "habit stacking" para tu inglés: escribe 2 oraciones con "After I…, I will…".',
  },
  {
    id: 'r-ultra-processed', title: 'Ultra-processed food: what we know', level: 'B2', kind: 'Artículo de divulgación',
    paragraphs: [
      'Breakfast cereals, packaged bread, soft drinks, instant noodles: a large proportion of what many people eat every day is classified as "ultra-processed". These products are made mostly from industrial ingredients, such as modified starches, sweeteners and emulsifiers, that you would rarely find in a home kitchen.',
      'A growing body of research links diets high in ultra-processed food to a higher risk of obesity, type 2 diabetes and heart disease. In one widely cited experiment, volunteers who ate an ultra-processed diet consumed around 500 more calories a day than when they ate unprocessed meals, even though both diets offered the same amount of sugar, fat and fiber.',
      'Why this happens is still debated. Some scientists believe these foods are designed to be eaten quickly, so the body has less time to signal that it is full. Others point to the way processing changes the physical structure of food. Critics of the category argue that it is too broad: a wholemeal loaf from a supermarket and a sugary fizzy drink are both labeled ultra-processed, yet their effects on health are hardly comparable.',
      'For consumers, the practical advice is fairly consistent. Rather than eliminating these products entirely, which is unrealistic for many families, experts suggest cooking simple meals from basic ingredients whenever possible and reading labels carefully: the longer the list of unfamiliar ingredients, the more processed the product is likely to be.',
    ],
    glossary: [
      { en: 'a growing body of research', es: 'cada vez más estudios' },
      { en: 'link to', es: 'relacionar con' },
      { en: 'full', es: 'lleno, saciado' },
      { en: 'broad', es: 'amplio' },
      { en: 'hardly comparable', es: 'difícilmente comparables' },
    ],
    questions: [
      q('rq4-up-1', 'B2', 'What defines ultra-processed food in the text?', ['Food with a lot of sugar', 'Products made mainly from industrial ingredients', 'Any food sold in packets', 'Food cooked at high temperatures'], 1, '"Made mostly from industrial ingredients… you would rarely find in a home kitchen."'),
      q('rq4-up-2', 'B2', 'What was surprising about the experiment?', ['Volunteers ate more calories on the ultra-processed diet despite similar nutrients', 'Volunteers lost weight', 'Both diets had different amounts of sugar', 'Nobody finished the experiment'], 0, '"About 500 more calories a day… even though both diets offered the same amount of sugar, fat and fiber."', 'reading_inference'),
      q('rq4-up-3', 'B2', 'What criticism of the "ultra-processed" category is mentioned?', ['It is too narrow', 'It groups very different products together', 'It was invented by supermarkets', 'It ignores sugar'], 1, '"A wholemeal loaf… and a sugary fizzy drink are both labeled ultra-processed."'),
      q('rq4-up-4', 'B2', 'What do experts recommend?', ['Never eat any processed food', 'Cook simple meals when possible and read labels', 'Only eat at restaurants', 'Count every calorie'], 1, '"Cooking simple meals… and reading labels carefully."'),
    ],
    summaryPrompt: 'En 3–4 oraciones en inglés: ¿qué sabemos y qué no sabemos todavía sobre la comida ultraprocesada?',
  },
  {
    id: 'r-misinformation', title: 'Why we believe fake news', level: 'B2', kind: 'Ensayo',
    paragraphs: [
      'It is tempting to think that only gullible people fall for fake news. In reality, research shows that almost anyone can be misled, especially when a story confirms what they already believe. Psychologists call this "confirmation bias": we accept information that supports our views and question information that challenges them.',
      'Social media makes the problem worse. Posts that provoke strong emotions — anger, fear or outrage — are shared far more often than calm, accurate reporting. Since platforms reward engagement, misleading content can reach millions of people before anyone has had time to check it.',
      'Interestingly, studies suggest that people often share false stories not because they believe them, but because they are not paying attention to accuracy at that moment. When users are simply asked to consider whether a headline is true before sharing it, the amount of misinformation they spread drops noticeably.',
      'There is no single solution, but a few habits help. Before sharing, check who published the story and whether other reliable sources report the same thing. Be particularly suspicious of headlines that make you feel furious. And remember that saying "I\'m not sure this is true" is not a weakness — it is exactly the kind of thinking that fake news depends on us forgetting.',
    ],
    glossary: [
      { en: 'gullible', es: 'crédulo, ingenuo' },
      { en: 'fall for', es: 'dejarse engañar por' },
      { en: 'confirmation bias', es: 'sesgo de confirmación' },
      { en: 'outrage', es: 'indignación' },
      { en: 'reliable', es: 'confiable' },
    ],
    questions: [
      q('rq4-mi-1', 'B2', 'What is "confirmation bias"?', ['Checking every source', 'Accepting information that supports what we already believe', 'Distrusting all news', 'Sharing news quickly'], 1, '"We accept information that supports our views…"'),
      q('rq4-mi-2', 'B2', 'Why does misleading content spread fast on social media?', ['It is shorter', 'Emotional posts are shared more and platforms reward engagement', 'Journalists share it', 'It is always funny'], 1, '"Posts that provoke strong emotions… are shared far more often."'),
      q('rq4-mi-3', 'B2', 'What happens when people are asked to consider whether a headline is true?', ['They share more', 'They share less misinformation', 'They stop using social media', 'Nothing changes'], 1, '"The amount of misinformation they spread drops noticeably."'),
      q('rq4-mi-4', 'B2', 'What does the writer suggest in the last sentence?', ['Doubt is a useful habit that protects us', 'We should never read the news', 'Being unsure is a weakness', 'Fake news is harmless'], 0, 'Dudar es justo lo que las noticias falsas necesitan que olvidemos.', 'reading_inference'),
    ],
    summaryPrompt: 'Da en inglés dos consejos para no compartir noticias falsas, usando "before" y "unless".',
  },
  {
    id: 'r-story-wrong-message', title: 'Short story: the wrong message', level: 'B2', kind: 'Relato corto',
    paragraphs: [
      'Mariana realized what she had done about three seconds after pressing "send". The message — a long, slightly sarcastic description of her manager\'s presentation — had been meant for her best friend, Carla. Instead, it had gone to the team group chat. All fourteen members. Including her manager.',
      'Her first instinct was to delete it, but the app showed that six people had already read it. Her phone buzzed. Then buzzed again. She turned it face down on the desk and stared at the wall, trying to remember exactly what she had written. "Forty slides about a project nobody understands" was definitely in there. So was a joke about his tie.',
      'She spent the next hour drafting apologies, each one worse than the last. Finally, she decided that the only thing to do was to talk to him in person. She knocked on his door, her heart pounding, and began a speech she had rehearsed several times. He raised a hand to stop her.',
      '"Mariana," he said, "you\'re not the first person to tell me my presentations are too long. You\'re just the first one to do it by accident." Then, to her astonishment, he laughed. The next week, his presentation had twelve slides. He wore the same tie.',
    ],
    glossary: [
      { en: 'sarcastic', es: 'sarcástico' },
      { en: 'buzz', es: 'vibrar (el teléfono)' },
      { en: 'draft', es: 'redactar un borrador' },
      { en: 'rehearse', es: 'ensayar' },
      { en: 'to her astonishment', es: 'para su asombro' },
    ],
    questions: [
      q('rq4-wm-1', 'B2', 'Who was the message meant for?', ['Her manager', 'The team group', 'Her best friend Carla', 'Her mother'], 2, '"Had been meant for her best friend, Carla."'),
      q('rq4-wm-2', 'B2', 'Why couldn\'t Mariana simply delete the message?', ['The app didn\'t allow it', 'Several people had already read it', 'Her phone was broken', 'Her manager deleted it'], 1, '"Six people had already read it."'),
      q('rq4-wm-3', 'B2', 'How did the manager react?', ['He was furious', 'He laughed and accepted the criticism', 'He fired her', 'He ignored her'], 1, '"To her astonishment, he laughed."', 'reading_inference'),
      q('rq4-wm-4', 'B2', 'What does the last line suggest?', ['He changed everything', 'He took the advice about slides but kept his tie', 'He stopped giving presentations', 'He bought a new tie'], 1, 'Doce diapositivas, pero la misma corbata: humor del final.', 'reading_inference'),
    ],
    summaryPrompt: 'Cuenta en 3–4 oraciones en inglés (en pasado) qué pasó en la historia y cómo terminó.',
  },
]
