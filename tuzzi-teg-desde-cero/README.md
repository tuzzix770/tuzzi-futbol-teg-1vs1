# TUZZI TEG — Edición Campeón

Juego web de estrategia futbolera para dos personas. Proyecto Node.js + Express + Socket.IO, preparado para ejecutar localmente o desplegar en Render.

## Requisitos y ejecución
- Node.js 20 o superior.
- En la carpeta del proyecto: `npm install` y luego `npm start`.
- Abrir `http://localhost:3000`.
- Comprobación del servidor: `GET /health`.

## Contenido del juego
- 23 clubes: Argentina (5), España (3), Italia (5), Inglaterra (6), Alemania (2), Francia (2). Sevilla no está incluido.
- Salas privadas de dos jugadores, código y enlace para invitar, búsqueda de salas.
- Turnos alternados, 15 segundos de cuenta regresiva y partidas de 20 minutos.
- 3 territorios especiales aleatorios por jugador.
- Ataque a territorios libres con respuesta escrita o cuatro opciones.
- Respuesta escrita correcta: 4 puntos; opciones: 2. En territorio especial: 8 y 4.
- Respuestas alternativas aceptadas y bonus de rareza (+4) si el banco marca explícitamente la respuesta como rara.
- Disputa por territorio rival: ambos responden en secreto a una pregunta numérica durante 60 segundos; gana quien queda más cerca; empate favorece al defensor.
- Ranking de victorias, partidas y puntos.
- Efectos sonoros opcionales, animaciones, contadores de territorios y tablero responsive.

## Banco de preguntas
- `data/questions.json`: 100 tarjetas generales por club (2.300 entradas asignadas).
- `data/proximity.json`: 50 tarjetas numéricas por club (1.150 entradas asignadas).
- Las tarjetas se mezclan de forma independiente por club y la sala evita repetir una pregunta hasta agotar el mazo de ese club.
- **Importante sobre el alcance:** los mazos contienen trivia general de fútbol (Mundiales, torneos continentales, clubes, estadios, reglas, entrenadores y jugadores). Para mantener el juego variado, la misma colección base de 100/50 tarjetas se asigna a los 23 territorios y se mezcla por separado. Por tanto, hay 3.450 asignaciones de tarjetas, no 3.450 hechos independientes ni 2.300 preguntas exclusivamente específicas de cada club.
- Las preguntas son una primera curaduría de hechos históricos y reglas; no se afirma que cada respuesta haya sido verificada individualmente en las diez plataformas solicitadas. Los datos actuales de temporada y valores de mercado no se presentan como cifras al 12/12/2026.
- `data/FUENTES-Y-CRITERIOS.json` describe alcance, fuentes de referencia y limitaciones. `data/AUDITORIA-BANCO.json` contiene controles automáticos de cantidad y duplicados.

## Imágenes y derechos
- Todos los recursos gráficos se sirven desde `public/assets/`; el juego no descarga imágenes externas al abrirse.
- Los PNG de escudos son emblemas ilustrativos originales para identificar cada territorio, no escudos oficiales de los clubes.
- Los PNG de hinchadas son ilustraciones genéricas en colores de cada club, no fotografías documentales de hinchas reales.
- No se usan imágenes de Wikipedia en la interfaz. Para publicar o comercializar el juego con escudos/fotografías oficiales, reemplazar los recursos por material autorizado/licenciado.

## Ranking persistente en Render
El ranking se guarda por defecto en `data/ranking.json`. En Render Free el sistema de archivos puede no ser persistente. Para conservar el ranking, crear un Persistent Disk y definir `RANKING_FILE=/var/data/ranking.json`.

## Despliegue en Render
- Si la carpeta `tuzzi-teg-desde-cero` está en la raíz del repositorio, usarla como Root Directory.
- Build Command: `npm install`.
- Start Command: `npm start`.
- Health Check Path: `/health`.
- El plan gratuito puede suspender el servicio por inactividad; las salas activas están en memoria y se pierden si el proceso se reinicia.

## API informativa
- `GET /health`
- `GET /api/clubs`
- `GET /api/bank-stats`
