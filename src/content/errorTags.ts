/** Error taxonomy. Each tag points to the grammar topic that fixes it. */
export const ERROR_TAGS: Record<string, { label: string; topic?: string }> = {
  third_person_s: { label: 'Olvidar la -s en tercera persona (he/she/it)', topic: 'g-present-simple' },
  do_does_aux: { label: 'Usar mal do/does en preguntas y negativas', topic: 'g-present-simple' },
  be_vs_do: { label: 'Mezclar "be" con "do" (Are you like…? / I am agree)', topic: 'g-questions' },
  question_order: { label: 'Orden de palabras en preguntas', topic: 'g-questions' },
  wh_question: { label: 'Preguntas con What/Where/When…', topic: 'g-questions' },
  simple_vs_continuous: { label: 'Present Simple vs Present Continuous', topic: 'g-present-continuous' },
  stative_continuous: { label: 'Verbos de estado en -ing (I am knowing)', topic: 'g-present-continuous' },
  ing_form: { label: 'Formar el -ing / falta del verbo be', topic: 'g-present-continuous' },
  past_irregular: { label: 'Pasado de verbos irregulares', topic: 'g-past-simple' },
  did_plus_past: { label: 'Did + verbo en pasado (did went)', topic: 'g-past-simple' },
  past_regular: { label: 'Pasado regular (-ed)', topic: 'g-past-simple' },
  comparative_form: { label: 'Forma del comparativo (more bigger / more cheap)', topic: 'g-comparatives' },
  superlative_form: { label: 'Superlativo (the + -est / the most)', topic: 'g-comparatives' },
  than_that: { label: '"than" para comparar (no "that"/"of")', topic: 'g-comparatives' },
  going_to_vs_will: { label: 'Going to vs will', topic: 'g-future' },
  future_form: { label: 'Forma del futuro (will + base, be going to + base)', topic: 'g-future' },
  pp_vs_past: { label: 'Present Perfect vs Past Simple', topic: 'g-present-perfect' },
  pp_participle: { label: 'Participio pasado (have went → have gone)', topic: 'g-present-perfect' },
  for_since: { label: 'For vs since', topic: 'g-present-perfect' },
  spanish_calque: { label: 'Traducción literal del español (I have 20 years)' },
  subject_omission: { label: 'Omitir el sujeto (Is raining → It is raining)' },
  vocab_recall: { label: 'Recordar vocabulario' },
  listening_detail: { label: 'Captar detalles al escuchar (números, nombres, horas)' },
  listening_gist: { label: 'Entender la idea general al escuchar' },
  reading_detail: { label: 'Detalles en lectura' },
  reading_inference: { label: 'Inferir significado en lectura' },
}

export function tagLabel(tag: string): string {
  return ERROR_TAGS[tag]?.label ?? tag
}
