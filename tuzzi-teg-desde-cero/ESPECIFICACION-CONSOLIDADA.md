# TUZZI TEG — especificación consolidada

## Reglas
- Dos jugadores; partidas de 20 minutos y cuenta regresiva de 15 segundos.
- El jugador azul comienza. Turnos alternados.
- 23 territorios agrupados por país; Sevilla excluido.
- Cada jugador recibe tres territorios especiales al azar.
- Cada dos turnos propios, suma 2 puntos por cada territorio especial que conserve.
- Ataque a territorio libre: primero respuesta escrita; opcionalmente se pueden pedir cuatro opciones.
- Respuesta escrita correcta: 4 puntos; por opciones: 2. Territorio especial: 8 y 4.
- Las respuestas alternativas se aceptan si aparecen en `acceptedAnswers`. Una respuesta rara suma 4 puntos extra solo si está marcada como rara y se respondió por escrito.
- Territorio rival: desafío numérico secreto de 60 segundos. Gana quien se acerque más; empate favorece al defensor.
- Ranking de victorias, partidas y puntos; persistencia en Render mediante Persistent Disk y `RANKING_FILE`.

## Contenido de preguntas de esta edición
- 100 tarjetas generales por cada club y 50 tarjetas numéricas de aproximación por cada club.
- 23 clubes: 2.300 entradas generales y 1.150 entradas de proximidad.
- Los mazos base son compartidos entre territorios para que el juego tenga trivia futbolera aleatoria y no se reduzca a datos de fundación del club. Las listas se barajan de forma independiente; no se deben interpretar como 3.450 hechos independientes.
- Las preguntas de aproximación usan valores históricos cerrados. La distancia al valor correcto decide el resultado; no se usa una tolerancia mínima para declarar empate.
- Los datos de temporadas en curso y valores de mercado al 12/12/2026 requieren una actualización específica antes de incorporarlos.

## Recursos visuales
- Tablero con 23 territorios, animaciones, efectos sonoros opcionales y diseño responsive.
- PNG locales de emblemas ilustrativos y tribunas/hinchadas genéricas. No son escudos oficiales ni fotografías de hinchas reales.
- Ningún recurso visual de la interfaz se descarga desde Wikipedia ni desde sitios externos al abrir el juego.

## Límites operativos
- Las salas se guardan en memoria y desaparecen si el servidor se reinicia.
- El ranking se guarda en `data/ranking.json`; en Render requiere disco persistente para sobrevivir reinicios.
- La instalación de dependencias requiere acceso al registro npm (`npm install`).

## Tablero geográfico (actualización 2026-12-12)
- Se reemplazó la cuadrícula de tarjetas por seis mapas SVG: Inglaterra, Argentina, Italia, España, Alemania y Francia.
- Cada silueta se subdivide en regiones poligonales asociadas a los 23 clubes existentes.
- Cada región muestra el escudo, nombre y estado de posesión; al conquistar cambia a azul o rojo.
- Los escudos y territorios permanecen estáticos, sin parpadeo ni animación de entrada/pulso.
- Las siluetas son una representación gráfica estilizada para el tablero, no cartografía oficial ni límites administrativos reales.
