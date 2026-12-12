# TUZZI TEG — especificación consolidada

Este documento reúne los requisitos acordados para la versión completa del juego.

## Juego y partidas
- Juego de estrategia futbolera para 2 jugadores.
- Partidas de 20 minutos; cuenta regresiva de 15 segundos al estar ambos listos.
- Crear sala, unirse mediante código/enlace y buscar salas disponibles.
- Turnos alternados; comienza el jugador azul.
- Tablero de 23 clubes agrupados por país. Sevilla queda excluido.
- Tres territorios especiales aleatorios por jugador; cada dos turnos propios, +2 puntos por cada especial que conserve.
- Pregunta escrita primero; el jugador puede solicitar cuatro opciones. No mostrar botones aceptar/cancelar.
- Respuesta escrita correcta: 4 puntos; por opciones: 2. En territorio especial: 8 y 4 respectivamente.
- Respuestas alternativas aceptadas. Respuestas raras verificadas dan +4 adicionales únicamente en modo escrito.
- Ranking histórico: victorias, partidas y puntos. Para persistencia entre reinicios de Render configurar disco persistente y RANKING_FILE.
- Disputa por territorio ocupado: ambos jugadores responden en secreto durante 60 segundos; gana quien se acerque más y el empate favorece al defensor.

## Banco de preguntas solicitado
- 100 preguntas generales por cada uno de los 23 clubes: 2.300 en total.
- 50 preguntas de proximidad por cada uno de los 23 clubes: 1.150 en total.
- Total objetivo: 3.450 preguntas distintas.
- Proximidad por club: goles de jugadores históricos, amarillas, rojas, copas/títulos y otras estadísticas numéricas verificables.
- En cada disputa ambos jugadores reciben la misma pregunta aleatoria del club disputado.
- Selección aleatoria evitando repetir preguntas hasta agotar el conjunto disponible.

## Estado real del banco incluido en este ZIP
El proyecto incluye actualmente 2 preguntas generales por club (46 en total) y 1 pregunta de proximidad por club (23 en total). Por lo tanto, todavía NO contiene las 3.450 preguntas solicitadas. Se deja explícito para no presentar preguntas inventadas o incompletas como datos históricos verificados.

## Archivos
- `server.js`: servidor Express y Socket.IO, salas, turnos, desafíos y ranking.
- `public/index.html`: interfaz del juego.
- `data/questions.json`: preguntas generales disponibles actualmente.
- `data/proximity.json`: preguntas de proximidad disponibles actualmente.
- `package.json`: dependencias y comandos Node.
- `render.yaml`: configuración de despliegue.

## Despliegue Render
Si el contenido de `tuzzi-teg-desde-cero` está directamente en la raíz del repositorio: Root Directory vacío, Build Command `npm install`, Start Command `npm start`. Si se conserva la carpeta contenedora en la raíz del repositorio, Root Directory debe ser `tuzzi-teg-desde-cero`.


## Jugadores actuales: goles y valor de mercado
Se incorporó `data/players.json` y preguntas asociadas al banco general. Los valores Transfermarkt tienen fecha de referencia 19/11/2026. Los goles se refieren a la liga 2025/26 según FBref. La cobertura está limitada a jugadores con datos respaldados en las fuentes consultadas; no extrapolar a los demás clubes.
