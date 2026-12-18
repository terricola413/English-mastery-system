# English Mastery System — Etapa A: Planificación

Documento vivo. Describe qué se construye, por qué, y qué está implementado hoy.
Las secciones marcadas **[B]** ya existen en el código; **[C]–[G]** son etapas siguientes.

---

## 1. Decisiones de arquitectura

| Decisión | Elección | Motivo |
|---|---|---|
| Tipo de app | **PWA local-first** (sitio estático) | Se instala en iPhone desde Safari, funciona sin conexión, se aloja gratis en cualquier hosting estático. No depende de Claude ni de ningún servidor para lo básico. |
| Lenguaje / UI | React 19 + TypeScript + Vite | Ecosistema estable, tipado fuerte para un proyecto de años, build rápido. |
| Estilos | Tailwind CSS v4 | Mobile-first, modo oscuro por clase, sin CSS que mantener a mano. |
| Datos | **IndexedDB** vía Dexie 4 | Base de datos real del navegador, con índices y transacciones; capacidad de cientos de MB. |
| Respaldo | Exportar/Importar **JSON** + recordatorio de copia | El progreso nunca queda atado a un solo dispositivo o proveedor. |
| Nube (opcional, Etapa F) | Supabase (plan gratuito) o solo archivo JSON en iCloud/Drive | Se decidirá con el usuario; nada en el núcleo depende de ella. |
| Audio | **Web Speech API** (`speechSynthesis`) | Gratis, en el dispositivo, voces en-US / en-GB / en-AU / en-IN según el teléfono, control de velocidad real. |
| Reconocimiento de voz | `SpeechRecognition` / `webkitSpeechRecognition` cuando existe; **alternativa escrita** siempre | En iPhone funciona en Safari (requiere conexión y permiso de micrófono). |
| IA (opcional) | Interfaz `AIProvider` intercambiable; por defecto `NoAIProvider` | La conversación con IA (Etapa C/D) irá por un pequeño servidor propio (función serverless) que guarda la clave. **Nunca** claves en el navegador. |
| Enrutado | `HashRouter` | Funciona en cualquier hosting estático sin reglas de reescritura. |

### Capas del código

```
src/
  content/     Contenido pedagógico estático (vocabulario, gramática, listening, lecturas, diagnóstico, fases MCER)
  engine/      Lógica pura y testeable: repetición espaciada, estimación de nivel, corrección de respuestas, planificador de sesiones, estadísticas
  db/          Esquema IndexedDB, repositorio (registrar intentos, errores, repasos) y copia de seguridad
  speech/      Síntesis y reconocimiento de voz con detección de soporte
  ai/          Interfaz de proveedor de IA (desactivada por defecto)
  components/  UI reutilizable y actividades (opción múltiple, huecos, ordenar, traducir, dictado, shadowing, tarjetas)
  pages/       Pantallas: bienvenida, diagnóstico, hoy, sesión, repasos, progreso, ajustes
```

El contenido educativo está separado del motor: añadir una lección nueva es añadir datos, no código.

---

## 2. Sistema pedagógico (cómo se aplica cada método en el código)

| Método | Implementación real |
|---|---|
| **Spaced Repetition** | `engine/srs.ts`: algoritmo tipo SM-2 con pasos de aprendizaje, facilidad adaptativa y "lapsos". Cada palabra, expresión y ejercicio fallado es una tarjeta con fecha de repaso. **[B]** |
| **Active Recall** | Los repasos no son "voltear tarjeta": hay que **escribir** la palabra en una frase con hueco o rehacer el ejercicio. La nota (Again/Hard/Good/Easy) se calcula a partir de si acertaste y cuánto tardaste; solo "Easy" es elección tuya. **[B]** |
| **Comprehensible Input (i+1)** | El planificador elige audios y lecturas con dificultad ≈ tu nivel estimado + un pequeño margen. **[B]** |
| **Communicative / Task-based** | Lecciones y audios organizados por situaciones (pedir comida, viajar, trabajo, experiencias). **[B]** (ampliación en C) |
| **Shadowing** | Escuchar frase → repetir → comparación palabra por palabra si hay reconocimiento de voz; autoevaluación honesta si no. **[B]** |
| **Interleaved Practice** | Cada sesión mezcla repaso, listening, gramática+vocabulario, speaking y lectura/escritura. **[B]** |
| **Error-Based Learning** | Cada respuesta incorrecta con etiqueta (p. ej. `did + pasado`, `orden de pregunta`) se registra; los ejercicios fallados entran al repaso; el tema con más errores recientes se prioriza en la siguiente lección. **[B]** (análisis semanal en D) |

### Estimación de nivel (no es "puntos")

`engine/rating.ts` usa un modelo tipo **Elo/Rasch** por habilidad: cada ítem tiene una dificultad
(A1=15, A2=30, A2+=40, B1=52, B1+=64, B2=76 en escala 0–100). Acertar un ítem difícil sube más tu
estimación; fallar uno fácil la baja más. Completar actividades **no** sube el nivel por sí mismo:
solo lo hacen respuestas calificadas. Cada habilidad muestra también su cantidad de evidencia
(confianza). Habilidades sin datos se muestran como "Sin datos", nunca con un número inventado.

| Escala | Nivel |
|---|---|
| < 22 | A1 |
| 22–34 | A2 |
| 35–45 | A2+ |
| 46–57 | B1 |
| 58–69 | B1+ |
| 70–84 | B2 |
| ≥ 85 | B2+ |

Speaking y pronunciación sin IA solo pueden estimarse de forma aproximada (autoevaluación con
descriptores MCER + coincidencia del reconocimiento de voz). La app lo indica explícitamente.

---

## 3. Estructura de datos (IndexedDB, `db/db.ts`)

| Tabla | Contenido |
|---|---|
| `profile` | Preferencias: minutos diarios, tema, voz, fase actual, onboarding/diagnóstico completados. |
| `skills` | Estimación por habilidad: `rating`, `n` (evidencia), fecha. |
| `skillSnapshots` | Una foto diaria de las 7 habilidades → gráfica de evolución. |
| `attempts` | Cada respuesta calificada: habilidad, ítem, dificultad, acierto, tiempo de respuesta, sesión. |
| `errors` | Cada error con etiqueta, respuesta dada y esperada. |
| `cards` | Tarjetas de repetición espaciada (vocabulario, frases de audios, ejercicios fallados). |
| `reviews` | Historial de cada repaso (nota, intervalo antes/después). |
| `sessions` | Sesiones: plan de bloques, bloque actual (se puede reanudar), segundos activos reales. |
| `topicProgress` | Por tema de gramática: mejor nota en la evaluación final, dominado sí/no. |
| `contentProgress` | Por audio/lectura: veces hecho, mejor nota, frases no entendidas. |
| `diagnostics` | Resultado de cada diagnóstico. |
| `writings` | Producciones escritas propias (para revisión posterior y para IA opcional). |

Todas las tablas se exportan en un único JSON versionado (`schemaVersion`).

---

## 4. Módulos y etapas

| Módulo | Etapa B (hecho) | Siguiente |
|---|---|---|
| Dashboard | Nivel estimado, 7 habilidades con confianza, tiempo real, racha, palabras por estado, objetivos diario/semanal, evolución, historial | Informe semanal (D) |
| Diagnóstico | Adaptativo: 4 ítems por habilidad receptiva + escritura + autoevaluación de speaking + lectura en voz alta opcional | Re-diagnóstico mensual (E) |
| Smart Learning (sesión) | Plan de 60 min (ajustable 15–120) con pesos según debilidades; 5 tipos de bloque; reanudable | Más variedad de bloques (C/D) |
| Repasos | SRS con recuerdo activo; pantalla de repaso independiente | — |
| Listening Lab | Procedimiento de 8 pasos dentro de la sesión, voces por acento, control de velocidad, dictado, shadowing | Biblioteca completa, más audios (C) |
| Vocabulary Builder | 40 entradas completas (traducción, significado, contexto, estructura, colocaciones, 3 tipos de ejemplo, audio) | Explorador y más vocabulario (C) |
| Grammar in Context | 7 temas A2→B1 con los 8 componentes pedidos | Resto del temario (C) |
| Speaking Room | Shadowing + "dilo en inglés" con reconocimiento de voz o escritura | Conversación con IA opcional (C/D) |
| Reading & Writing | 4 lecturas graduadas + construcción de oraciones | Escritura larga con corrección (C/D) |
| Evaluaciones y fases | Fases MCER con objetivos y criterios visibles; progreso calculado con datos reales | Exámenes y desbloqueo por dominio (E) |

---

## 5. Persistencia y seguridad de datos

1. **IndexedDB** guarda todo en el teléfono. La app pide `navigator.storage.persist()` para que el navegador no borre los datos por falta de espacio.
2. **iPhone:** Safari puede borrar datos de sitios **no instalados** tras 7 días sin uso. **Instalar la PWA** ("Compartir → Añadir a pantalla de inicio") evita esa regla. La app lo recuerda.
3. **Copia de seguridad JSON** desde Ajustes. La app recuerda hacer copia si la última tiene más de 7 días. Guardar el archivo en iCloud Drive/Google Drive te protege al cambiar de teléfono.
4. **Importar** valida la versión y el formato antes de reemplazar datos.
5. Sin cuentas, sin servidor, sin claves: no hay datos personales fuera de tu dispositivo.

## 6. Funcionamiento sin conexión

El service worker (vite-plugin-pwa / Workbox) precachea toda la app y el contenido, que viaja dentro
del bundle. Sin internet funcionan: sesiones, lecciones, repasos, estadísticas, lecturas y el audio
(las voces de síntesis son del sistema). Requieren conexión: reconocimiento de voz en Safari y, en el
futuro, la IA opcional. La app muestra un indicador "Sin conexión".

## 7. Alojamiento (Etapa F, sin coste)

Build estático (`npm run build` → `dist/`). Compatible con Netlify, Vercel, Cloudflare Pages o GitHub
Pages (todos con plan gratuito hoy; sus límites pueden cambiar). No hay base de datos que pagar.
El manual de publicación se completa en la Etapa F; ver `README.md` para ejecutar en local.

## 8. Costes

| Función | Coste |
|---|---|
| Toda la app actual | 0 |
| Voces y reconocimiento del navegador | 0 |
| Hosting estático | 0 en planes gratuitos actuales |
| IA conversacional (futura, opcional) | De pago por uso según proveedor; se explicará antes de activarla |
