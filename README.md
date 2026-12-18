# English Mastery System

Plataforma personal para aprender inglés de A2 a B2. Aplicación web independiente (PWA): no necesita Claude,
cuentas, servidores ni suscripciones. Tus datos se guardan en tu dispositivo y puedes respaldarlos en un archivo.

> Estado: **Etapas A (plan) y B (núcleo funcional) terminadas.** Ver `docs/ARQUITECTURA.md` para el diseño
> completo y qué llega en las etapas C–G.

## Qué funciona hoy

- **Bienvenida + diagnóstico adaptativo** (~12 min): vocabulario, gramática, lectura y listening (4 ítems
  cada uno, la dificultad se ajusta a tus respuestas), escritura, autoevaluación de speaking con descriptores
  MCER y lectura en voz alta opcional. Resultado por habilidad, fortalezas, debilidades y ruta.
- **Sesión diaria adaptativa** (20–90 min, por defecto 60): repaso → listening → gramática + vocabulario →
  speaking → lectura o escritura. Los minutos y contenidos se eligen según tus habilidades más débiles,
  tus errores recientes y tus repasos pendientes. Se puede salir y reanudar.
- **Listening en 8 pasos**: escuchar sin texto, preguntas, marcar lo no entendido, transcripción con
  traducción, vocabulario, volver a escuchar, shadowing y dictado. Voces por acento (EE. UU., Reino Unido,
  Australia) y control de velocidad (0.75×–1.15×).
- **Lecciones de gramática** con los 9 pasos pedidos y evaluación final: hay que sacar 80% para superar el tema.
- **Repetición espaciada con recuerdo activo**: escribes la palabra en contexto; la nota sale de tu acierto
  y tu tiempo. Los ejercicios que fallas también entran al repaso.
- **Registro de errores por tipo** (p. ej. "did + pasado", "orden de preguntas") que decide la siguiente lección.
- **Dashboard**: nivel estimado, 7 habilidades con nivel de confianza, tiempo real de estudio, racha,
  objetivos diario y semanal, calendario, gráfica de evolución, vocabulario por estado, temas de gramática,
  errores frecuentes, requisitos de fase e historial.
- **Ajustes**: duración, tema claro/oscuro, velocidad de voz, prueba de acentos, exportar/importar copia JSON,
  repetir diagnóstico, borrar datos.
- **Sin conexión**: toda la app funciona offline una vez abierta (excepto el reconocimiento de voz).

### Contenido incluido
40 entradas de vocabulario completas · 7 temas de gramática A2→B1 · 6 conversaciones con 3 acentos ·
4 lecturas graduadas · banco de diagnóstico de 35 ítems. El temario completo (pasiva, condicionales,
reported speech…) aparece como "Próximamente" en Progreso: llega en la Etapa C.

### Limitaciones honestas
- **Audio** = voces del sistema (Web Speech API). Calidad según el dispositivo; en iPhone puedes descargar
  voces mejores en Ajustes → Accesibilidad → Contenido leído → Voces. Si un acento no está instalado, se usa otra voz inglesa.
- **Reconocimiento de voz**: Safari/Chrome lo ofrecen; necesita internet y permiso de micrófono. Siempre hay alternativa escribiendo.
  La puntuación de pronunciación es una aproximación (palabras reconocidas), no un análisis fonético.
- **Speaking y escritura libre** no se corrigen automáticamente sin IA: se usa autoevaluación con listas de
  control y modelos. La IA opcional (con servidor propio para la clave) está prevista para etapas posteriores.

## Ejecutar en tu computador

Requisitos: [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install
npm run dev        # abre http://localhost:5173
npm test           # 29 pruebas automáticas (motor, contenido, base de datos, copias)
npm run build      # genera la versión de producción en dist/
npm run preview    # sirve dist/ en http://localhost:4173
```

Para probar en tu teléfono dentro de tu red: `npm run dev -- --host` y abre la IP que aparece.
(El micrófono y la instalación como app requieren HTTPS, es decir, publicarla.)

## Publicar en internet (gratis)

La app es un sitio estático: cualquier hosting estático sirve. Opciones con plan gratuito hoy (sus
condiciones pueden cambiar):

- **Netlify**: arrastra la carpeta `dist/` a https://app.netlify.com/drop. Listo.
- **Vercel / Cloudflare Pages**: conecta el repositorio; comando `npm run build`, carpeta `dist`.
- **GitHub Pages**: `BASE=/nombre-del-repo/ npm run build` y publica `dist/`.

No hay variables de entorno ni base de datos que configurar.

## Instalar en iPhone

1. Abre la URL publicada en **Safari**.
2. Compartir → **Añadir a pantalla de inicio**.
3. Abre la app desde el ícono. Importante: instalada, iOS no aplica la regla que borra datos de sitios
   no visitados en 7 días.

## Tus datos y copias de seguridad

- Se guardan en IndexedDB del navegador, en tu dispositivo. La app pide almacenamiento persistente.
- **Ajustes → Exportar copia de seguridad** descarga un `.json` con todo tu historial. Guárdalo en iCloud
  Drive o Google Drive. La pantalla de inicio te recuerda hacerlo cada 7 días.
- **Cambiar de teléfono**: exporta en el viejo, abre la app en el nuevo, Ajustes → Importar.
- Importar reemplaza los datos del dispositivo (pide confirmación y valida el archivo).
- Sincronización en la nube (Supabase u otra) es opcional y se evaluará en la Etapa F.

## Costes

| Componente | Coste |
|---|---|
| App, contenido, voces y reconocimiento del navegador | 0 |
| Hosting estático (Netlify/Vercel/Cloudflare/GitHub Pages) | 0 en planes gratuitos actuales |
| IA conversacional (futura, opcional) | Pago por uso; se explicará el coste antes de activarla |

## Estructura

```
src/content/   contenido pedagógico (añadir lecciones = añadir datos)
src/engine/    repetición espaciada, estimación de nivel, planificador, corrección de respuestas
src/db/        IndexedDB, registro de intentos/errores/repasos, sesiones, copias
src/speech/    síntesis y reconocimiento de voz
src/ai/        interfaz de IA intercambiable (desactivada)
src/components/ UI y actividades reutilizables
src/pages/     pantallas y bloques de sesión
tests/         pruebas automáticas
docs/          arquitectura y plan por etapas
```

## Manual de uso rápido

1. Haz el diagnóstico una vez (puedes repetirlo en Ajustes).
2. Cada día abre **Hoy**, elige la duración y pulsa **Empezar sesión**. La app explica por qué eligió cada bloque.
3. En listening, no leas antes de tiempo: el esfuerzo de escuchar sin texto es parte del aprendizaje.
4. En los repasos, escribe antes de mirar. "Fue fácil" solo si de verdad lo fue.
5. Revisa **Progreso** una vez por semana: tu nivel solo sube con respuestas correctas a tu nivel o superior.
