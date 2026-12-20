# Desarrollo del MVP

Rama codex/dojo-mvp desde main. El prototipo dibujaba dos figuras desde arriba y repetía una barra. Espacio compartía foco con los botones.

## Plan

1. Migrar a Vite, TypeScript y Phaser. Separar reglas y guardado.
2. Integrar dojo y práctica en primera persona con teclado y tacto.
3. Añadir aldea, grupo, examen y seminario.
4. Verificar reglas, compilación y recorridos en navegador.

## 20 de diciembre de 2026 · Núcleo

- Referencia de partida 9592f30. Antes de cambiar el HTML, Chromium confirmó que clicar Ikkyo y pulsar Espacio lleva a la segunda fase. Se mantiene la clave anterior en el navegador y se importan los récords al primer ejercicio de cada técnica.
- Preparadas las dependencias, el motor Phaser, el lienzo 1280 × 720, los fondos originales y las piezas de personajes. La rama de desarrollo no publica nada.
- Implementadas las reglas independientes del renderizado. Cinco ejercicios de Katate-dori, tres técnicas, desbloqueo a 70/100, récord por variante. La prueba de grado necesita dos técnicas distintas y 10 méritos. El seminario concede una sola mejora de Kokyu.
- Expedición de tres oleadas con líder, automatismos del grupo, fatiga temporal, XP, dos formaciones y giro manual con recarga. Comprobación exploratoria con 60 semillas por configuración inicial. Con una técnica y sin moverse ni usar giro se perdieron 60/60 partidas por técnica. Al trazar círculos con giro se ganaron 60/60 por técnica. Esto comprueba que existe una ruta de victoria. La dificultad para una persona requiere una sesión de juego.
- Pasaron ocho pruebas de reglas con Node 24.24, y TypeScript sin emitir ficheros. Quedaba integrar la interfaz y validar el recorrido real del MVP en navegador.

## 20 de diciembre de 2026 · Integración

- El menú muestra el siguiente objetivo y permite consultar la ficha, las condiciones de examen y el seminario, incluso antes de cumplirlas. La preparación de la aldea enumera las técnicas que se activarán automáticamente.
- El agarre en primera persona sigue visible durante las tres fases. Se comprueba cada flecha antes de aceptar Espacio. El cuadro de resultados da notas separadas y orientación para el próximo intento. Todo el recorrido se puede completar con teclado o botones táctiles.
- El recorrido inicial de Chromium entrenó Shihonage e Ikkyo, completó la expedición con 22 controles, guardó 10 méritos, recargó el juego, ascendió y completó el seminario. En emulación táctil se verificaron las flechas, el movimiento, los botones, la rotación con pausa, la derrota y el retorno.
- Ajustes tras la inspección visual. Se amplió el texto en móvil y se actualizaron los indicadores de formación y giro en el mismo evento. En WebKit el menú se mostraba antes de que se dibujara el fondo. Ahora espera el primer fotograma y una prueba comprueba un píxel del sol. La pantalla completa se comprobó en Chromium.
- Arranque reducido de tres fondos (8,19 MB) a uno (2,45 MB). Los otros dos se cargan la primera vez que se necesitan. Phaser se empaqueta separado para conservarlo en caché.
- Ajustes de juego. Velocidad con objetivo numérico, precisión vertical oscilante, corrección según el lado del error y retroceso gradual de los rivales. Se alternan las vías de entrada de la aldea y se acortan los intervalos entre apariciones.

## Decisiones provisionales

| Aspecto              | Comportamiento del MVP                                                                                                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Currículo            | Katate-dori como agarre genérico. Ikkyo y Shihonage tienen Omote y Ura. Kotegaeshi se presenta como ejercicio base. Los tiempos, conceptos, variantes y flechas se definen en `src/curriculum.ts`.                                                                                     |
| Evaluación           | Cada medidor aporta un tercio de la media. El centro da 100 y el límite de la zona da 70. Equivocarse de dirección reinicia la secuencia y resta 5 puntos de sincronización, con un máximo de 15. No hay límite de pasadas.                                                            |
| Técnicas en la aldea | Se alternan las aprendidas, ordenadas por récord. Ikkyo reduce más la resistencia individual. Kotegaeshi puede proyectar a dos rivales y Shihonage a tres. Estas diferencias son reglas de juego.                                                                                      |
| Expedición           | Tres oleadas de 5, 8 y 9 rivales. Los avisos rojos preceden al impacto. Una victoria da 10 méritos. Una derrota da uno por cada tres controles, hasta 4. Retirarse no genera recompensas.                                                                                              |
| Alumnos              | Una intervención da 1 XP y una victoria da 1 XP adicional a cada alumno. El descanso inicial de 8 s se reduce medio segundo por cada 5 XP, hasta un mínimo de 6 s.                                                                                                                     |
| Atributos            | Maai aumenta el alcance por técnica aprendida. Tai Sabaki aumenta la velocidad cada diez controles. Zanshin reduce la recarga del giro por victoria. Tai Sabaki y Zanshin admiten hasta cuatro incrementos cada uno. El seminario concede +1 Kokyu y eleva de 5 a 6 la energía máxima. |
| Examen               | Los méritos son acumulativos. Se exige repetir las dos mejores técnicas distintas con al menos 70 puntos en cada una. Si se suspende, se puede reintentar sin perder los récords ni los méritos.                                                                                       |
| Persistencia         | `aikido-dojo-v2` guarda la ficha en el origen del navegador. Se vuelve al dojo al recargar. Los datos dañados o el almacenamiento bloqueado no impiden jugar. La partida del HTML anterior permanece intacta.                                                                          |

## Validación de la rama

- Node 24.24.0, npm 11.6.2 temporal, TypeScript, Vite 7 y Phaser 3.90. Instalación limpia con `npm ci` en una copia de revisión, `npm run typecheck`, 11/11 pruebas unitarias, `npm run format:check` y `npm run build` correctos. La copia generó los mismos ficheros que la compilación local.
- Vite advierte del tamaño del bloque de Phaser (1,21 MB minificado, 332 kB gzip). El código propio se distribuye aparte (unos 42 kB minificados). Los recursos de la compilación usan la base `/aikido-the-living-dojo/`.
- Chromium con teclado, ratón y perfil vacío. Espacio después de elegir técnica, tecla mantenida, secuencia incorrecta, desbloqueos, victoria de 22 controles, 10 méritos, experiencia individual, recarga, examen de dos ejercicios, ascenso, seminario, energía máxima de 6, retirada sin nueva recompensa y persistencia del sonido. Recorrido correcto.
- Chromium táctil emulado. Confirmación, comandos, desplazamiento arrastrando, cambio de formación, giro, paso de 844 × 390 a 390 × 844 con aviso y pausa, reanudación en 640 × 360, derrota y recuperación del perfil tras recargar. En un segundo intento se logró la victoria con dos dedos (mando y giro), el 5.º kyu y el seminario, y se volvieron a comprobar los datos tras recargar.
- Compatibilidad adicional con `npm run compat`. Pasaron Chromium y Firefox con teclado a 1366 × 768 y WebKit táctil a 568 × 320. Incluye la lectura de puntuaciones antiguas, primer fondo, aldea, salida sin recompensa y entrenamiento. WebKit usó bibliotecas temporales de Ubuntu, sin instalación global. Estas pruebas no sustituyen una partida en hardware móvil real.

## Revisión pendiente del propietario

- Revisar la fidelidad del agarre ilustrado, la terminología y la correspondencia entre ataques, técnicas y variantes. El currículo completo, otras regiones, más grados y la animación anatómica avanzada quedan fuera de este MVP.
- Probar el equilibrio y los gestos en teléfonos físicos. El arte de la primera persona es una ilustración estática con medidores interactivos. Los personajes de la aldea sí se animan.
- La rama se revisa localmente. `main` y la publicación no se han modificado. Para reproducir las pruebas y, solo tras aprobación, publicar el contenido de `dist/`, consultar el [README](../README.md).
