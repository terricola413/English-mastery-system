import type { Skill } from './types'

export interface Phase {
  n: number
  title: string
  cefr: string
  objectives: string[]
  /** Minimum rating per core skill (scale 0–100) required, plus evidence. */
  gate: number
  minEvidence: number
  units: string[]
  estimate: string
}

/** Core skills checked by phase gates (speaking/pronunciation added in Stage E with exams). */
export const GATE_SKILLS: Skill[] = ['listening', 'reading', 'vocabulary', 'grammar', 'writing']

export const PHASES: Phase[] = [
  {
    n: 1, title: 'Diagnóstico y consolidación A2', cefr: 'A2', gate: 30, minEvidence: 25,
    objectives: [
      'Entender frases y expresiones de uso frecuente (rutina, compras, familia, trabajo) a velocidad moderada.',
      'Construir preguntas y negativas en presente y pasado sin errores de auxiliar.',
      'Usar 300+ palabras de alta frecuencia en contexto.',
    ],
    units: ['Rutinas', 'Preguntas', 'Restaurantes y compras', 'Contar el fin de semana'],
    estimate: 'Orientativo: 4–8 semanas con 60 min/día.',
  },
  {
    n: 2, title: 'Desarrollo de habilidades A2+', cefr: 'A2+', gate: 40, minEvidence: 60,
    objectives: [
      'Seguir conversaciones cotidianas claras sobre temas conocidos.',
      'Hacer planes y comparar opciones (going to, will, comparativos).',
      'Escribir mensajes cortos con conectores básicos (and, but, so, because).',
    ],
    units: ['Viajes', 'Planes', 'Comparar y elegir', 'Mensajes'],
    estimate: 'Orientativo: 6–10 semanas.',
  },
  {
    n: 3, title: 'Transición A2 → B1', cefr: 'A2+/B1', gate: 47, minEvidence: 100,
    objectives: [
      'Entender las ideas principales de audios claros en lengua estándar.',
      'Hablar de experiencias (Present Perfect vs Past Simple).',
      'Resolver problemas comunes al viajar.',
    ],
    units: ['Experiencias', 'Problemas en viajes', 'Trabajo y estudios'],
    estimate: 'Orientativo: 2–3 meses.',
  },
  {
    n: 4, title: 'Consolidación B1', cefr: 'B1', gate: 56, minEvidence: 160,
    objectives: [
      'Entender conversaciones a velocidad natural sobre temas familiares.',
      'Narrar, describir y justificar opiniones de forma enlazada.',
      'Escribir textos sencillos y coherentes (correos, relatos).',
    ],
    units: ['Opiniones', 'Narraciones', 'Correos', 'Entrevistas'],
    estimate: 'Orientativo: 3–5 meses.',
  },
  {
    n: 5, title: 'Transición B1 → B2', cefr: 'B1+', gate: 66, minEvidence: 240,
    objectives: [
      'Seguir discusiones largas y argumentos complejos si el tema es conocido.',
      'Usar condicionales, pasiva y estilo indirecto con naturalidad.',
      'Participar en debates sencillos defendiendo un punto de vista.',
    ],
    units: ['Debates', 'Noticias', 'Problemas y soluciones'],
    estimate: 'Orientativo: 4–6 meses.',
  },
  {
    n: 6, title: 'Consolidación B2', cefr: 'B2', gate: 74, minEvidence: 320,
    objectives: [
      'Entender inglés natural en la mayoría de situaciones, con distintos acentos.',
      'Interactuar con fluidez y espontaneidad con hablantes nativos.',
      'Escribir textos claros y detallados con argumentos.',
    ],
    units: ['Inglés académico y laboral', 'Argumentación', 'Acentos y velocidad natural'],
    estimate: 'Orientativo: 6+ meses. Ninguna duración está garantizada.',
  },
]
