import type { Cefr } from './types'

export type VerbGroup = 'AAA' | 'ABB' | 'ABA' | 'ABC'

export interface IrregularVerb {
  base: string
  /** Accepted past forms, preferred first. */
  past: string[]
  /** Accepted past participles, preferred first. */
  pp: string[]
  es: string
  level: Cefr
  group: VerbGroup
  example: string
}

export const GROUP_INFO: Record<VerbGroup, { title: string; tip: string }> = {
  AAA: { title: 'Las tres iguales', tip: 'cut – cut – cut. Las más fáciles: no cambian nunca.' },
  ABB: { title: 'Pasado = participio', tip: 'buy – bought – bought. Aprendes una forma y te sirve para dos.' },
  ABA: { title: 'Participio = presente', tip: 'come – came – come. El participio vuelve a la forma base.' },
  ABC: { title: 'Las tres distintas', tip: 'go – went – gone. Las más difíciles: memorízalas en voz alta como una canción.' },
}

// base|past|participle|español|nivel|ejemplo   (alternativas separadas por "/")
const RAW = `
be|was/were|been|ser, estar|A1|I have been to Cartagena twice.
cut|cut|cut|cortar|A2|She cut her hair last week.
put|put|put|poner|A2|I have put the keys on the table.
let|let|let|dejar, permitir|A2|My boss let me leave early yesterday.
hit|hit|hit|golpear|A2|The ball hit the window.
cost|cost|cost|costar|A2|The tickets cost fifty dollars.
hurt|hurt|hurt|doler, lastimar|A2|I hurt my knee playing soccer.
shut|shut|shut|cerrar|B1|He shut the door quietly.
set|set|set|poner, fijar|B1|We have set a date for the meeting.
quit|quit|quit|renunciar, dejar|B1|She quit her job in March.
spread|spread|spread|extender, difundir|B1|The news spread very fast.
read|read|read|leer (pasado suena “red”)|A2|I read that book last summer.
have|had|had|tener|A1|We had a great time at the party.
make|made|made|hacer, fabricar|A1|I made dinner for my family.
buy|bought|bought|comprar|A1|I bought a new phone yesterday.
bring|brought|brought|traer|A2|She brought a cake to the office.
think|thought|thought|pensar|A2|I thought it was a good idea.
teach|taught|taught|enseñar|A2|My mother taught me to cook.
catch|caught|caught|atrapar, tomar (bus)|A2|We caught the last bus home.
find|found|found|encontrar|A2|I found my wallet under the bed.
tell|told|told|decir, contar|A2|He told me a funny story.
sell|sold|sold|vender|A2|They sold their car last month.
say|said|said|decir|A1|She said she was tired.
pay|paid|paid|pagar|A2|I have already paid the bill.
send|sent|sent|enviar|A2|I sent you an email this morning.
spend|spent|spent|gastar; pasar (tiempo)|A2|We spent two weeks in Peru.
lend|lent|lent|prestar|B1|Can you lend me your pen? I lent it to Ana.
build|built|built|construir|B1|They built a new hospital.
feel|felt|felt|sentir|A2|I felt nervous before the exam.
keep|kept|kept|mantener, guardar|A2|She kept all my letters.
sleep|slept|slept|dormir|A2|I slept badly last night.
leave|left|left|salir, irse; dejar|A2|He left the office at six.
meet|met|met|conocer, encontrarse|A2|We met at university.
lose|lost|lost|perder|A2|I lost my keys again.
hear|heard|heard|oír|A2|Have you heard the news?
hold|held|held|sostener; celebrar (reunión)|B1|The meeting was held on Monday.
stand|stood|stood|estar de pie|B1|We stood in line for an hour.
understand|understood|understood|entender|A2|I understood everything she said.
sit|sat|sat|sentarse|A2|She sat next to me on the bus.
win|won|won|ganar (competencia)|A2|Colombia won the match.
get|got|got/gotten|obtener, conseguir; llegar|A1|I got a message from my sister.
learn|learned/learnt|learned/learnt|aprender|A1|I have learned a lot this year.
lead|led|led|liderar, llevar a|B1|She led the team for five years.
mean|meant|meant|significar; querer decir|B1|Sorry, I meant Tuesday, not Thursday.
light|lit/lighted|lit/lighted|encender (fuego)|B1|He lit a candle.
feed|fed|fed|alimentar|B1|Have you fed the dog?
hang|hung|hung|colgar|B1|I hung my coat behind the door.
dig|dug|dug|cavar|B2|They dug a hole in the garden.
come|came|come|venir|A1|She came to my party.
become|became|become|llegar a ser, volverse|A2|He has become a doctor.
run|ran|run|correr|A2|I have run three kilometers today.
go|went|gone/been|ir|A1|They have gone to the beach.
do|did|done|hacer|A1|I did my homework last night.
see|saw|seen|ver|A1|Have you seen my phone?
eat|ate|eaten|comer|A1|We ate pizza on Friday.
drink|drank|drunk|beber|A2|I have drunk too much coffee.
take|took|taken|tomar, llevar|A1|It took two hours to get there.
give|gave|given|dar|A1|She gave me a present.
write|wrote|written|escribir|A2|He has written three books.
speak|spoke|spoken|hablar|A2|I spoke to the manager.
know|knew|known|saber, conocer|A2|I have known her for ten years.
begin|began|begun|comenzar|A2|The movie began at eight.
swim|swam|swum|nadar|A2|We swam in the sea.
sing|sang|sung|cantar|A2|She sang at the wedding.
drive|drove|driven|conducir|A2|I drove to work today.
ride|rode|ridden|montar (bici, caballo)|B1|Have you ever ridden a horse?
break|broke|broken|romper|A2|I broke my phone screen.
choose|chose|chosen|elegir|B1|She chose the red dress.
forget|forgot|forgotten/forgot|olvidar|A2|I forgot her birthday.
wake|woke|woken|despertar(se)|A2|I woke up late.
wear|wore|worn|llevar puesto, usar (ropa)|A2|She wore a blue coat.
steal|stole|stolen|robar|B1|Someone has stolen my bike.
fly|flew|flown|volar|A2|We flew to Miami.
grow|grew|grown|crecer; cultivar|B1|My son has grown a lot.
draw|drew|drawn|dibujar|B1|The kids drew a map.
throw|threw|thrown|lanzar, tirar|B1|He threw the ball to me.
show|showed|shown/showed|mostrar|B1|She showed me her photos.
fall|fell|fallen|caer|A2|I fell off my bike.
forgive|forgave|forgiven|perdonar|B1|She has forgiven him.
hide|hid|hidden|esconder|B1|The cat hid under the sofa.
rise|rose|risen|subir, elevarse|B2|Prices have risen this year.
shake|shook|shaken|sacudir; dar (la mano)|B1|We shook hands.
`

export const IRREGULARS: IrregularVerb[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [base, past, pp, es, level, example] = line.split('|')
    const P = past.split('/')
    const Q = pp.split('/')
    const group: VerbGroup = base === P[0] && P[0] === Q[0] ? 'AAA' : P[0] === Q[0] ? 'ABB' : base === Q[0] ? 'ABA' : 'ABC'
    return { base, past: P, pp: Q, es, level: level as Cefr, group, example }
  })

export const verbLine = (v: IrregularVerb) => `${v.base} – ${v.past[0]} – ${v.pp[0]}`
