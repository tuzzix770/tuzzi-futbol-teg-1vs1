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


## Banco de preguntas (actualización)
- 50 preguntas generales por club (23 clubes: 1.150 entradas).
- 25 preguntas de proximidad por club (23 clubes: 575 entradas).
- La selección se realiza al azar desde el banco del club atacado/disputado.
- Nota editorial: las preguntas de proximidad de esta entrega se basan en el año de fundación con distintas formulaciones; no representan aún una mezcla de goles, tarjetas y títulos. Las preguntas generales también tienen variaciones de formulación sobre dos datos base por club. Conviene ampliar y verificar estadísticas históricas antes de tratarlas como banco definitivo.


## Datos de jugadores y preguntas de actualidad
- `data/players.json` incluye valores de mercado con fecha de corte 19/11/2026 y goles de liga 2025/26 para jugadores de algunos clubes europeos.
- `data/questions.json` incorpora preguntas de valor de mercado y goles con sus fuentes.
- Los valores de mercado son estimaciones de Transfermarkt, no precios de transferencia.
- Los goles están fechados por temporada (2025/26); no deben interpretarse como goles de la temporada 2026/27.
- La cobertura actual de datos de jugadores es parcial: Manchester City, Barcelona, Inter, Bayern y PSG. No se inventaron cifras para los demás clubes ni para los clubes argentinos.
