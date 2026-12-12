# TUZZI TEG — versión unificada

Proyecto Node.js + Express + Socket.IO para partidas de dos jugadores.

## Ejecutar
- Node.js 20 o superior
- `npm install`
- `npm start`

## Render
- Root Directory: `tuzzi-teg-desde-cero` si el repositorio contiene esta carpeta; si sus archivos están en la raíz, dejar vacío.
- Build Command: `npm install`
- Start Command: `npm start`

## Incluye
- 23 clubes agrupados por país en el tablero, sin Sevilla.
- Escudos/fotos cargados dinámicamente desde Wikipedia cuando están disponibles.
- Animaciones de entrada y estados de territorios.
- Salas privadas, búsqueda de partidas y turnos.
- Preguntas por club y preguntas de proximidad.
- Respuestas múltiples y bonus por respuesta rara cuando se marca en el banco.
- Ranking de victorias guardado en `data/ranking.json`.

## Persistencia del ranking
En Render, para conservarlo tras reinicios, crear un Persistent Disk y definir `RANKING_FILE` con una ruta dentro del disco, por ejemplo `/var/data/ranking.json`.

## Banco de preguntas
Las preguntas cargadas son una base inicial de dos preguntas por club. Ampliar y revisar el banco antes de usarlo como trivia competitiva exhaustiva. Las respuestas raras deben marcarse manualmente como `{ "text": "...", "rare": true }` en `acceptedAnswers`.
