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
| Currículo            | Ikkyo Omote y Ura con Ai hanmi katate-dori. Kotegaeshi Base y Shihonage Omote y Ura con Gyaku hanmi katate-dori. El currículo y la dificultad se definen en `src/curriculum.ts`.                                                                                                       |
| Evaluación           | Cada medidor aporta un tercio de la media. El centro da 100 y el límite de la zona da 70. Un fallo detiene la técnica. Las fases pendientes no suman. No hay límite de pasadas.                                                                                                        |
| Técnicas en la aldea | Se alternan las aprendidas, ordenadas por récord. Ikkyo reduce más la resistencia individual. Kotegaeshi puede proyectar a dos rivales y Shihonage a tres. Estas diferencias son reglas de juego.                                                                                      |
| Expedición           | Tres oleadas de 5, 8 y 9 rivales. Los avisos rojos preceden al impacto. Una victoria da 10 méritos. Una derrota da uno por cada tres controles, hasta 4. Retirarse no genera recompensas.                                                                                              |
| Alumnos              | Una intervención da 1 XP y una victoria da 1 XP adicional a cada alumno. El descanso inicial de 8 s se reduce medio segundo por cada 5 XP, hasta un mínimo de 6 s.                                                                                                                     |
| Atributos            | Maai aumenta el alcance por técnica aprendida. Tai Sabaki aumenta la velocidad cada diez controles. Zanshin reduce la recarga del giro por victoria. Tai Sabaki y Zanshin admiten hasta cuatro incrementos cada uno. El seminario concede +1 Kokyu y eleva de 5 a 6 la energía máxima. |
| Examen               | Los méritos son acumulativos. Se exige repetir las dos mejores técnicas distintas con al menos 70 puntos en cada una. Si se suspende, se puede reintentar sin perder los récords ni los méritos.                                                                                       |
| Persistencia         | `aikido-dojo-v2` guarda la ficha en el origen del navegador. Se vuelve al dojo al recargar. Los datos dañados o el almacenamiento bloqueado no impiden jugar. La partida del HTML anterior permanece intacta.                                                                          |

## Primera validación de la rama · fe1f459

- Node 24.24.0, npm 11.6.2 temporal, TypeScript, Vite 7 y Phaser 3.90. Instalación limpia con `npm ci` en una copia de revisión, `npm run typecheck`, 11/11 pruebas unitarias, `npm run format:check` y `npm run build` correctos. La copia generó los mismos ficheros que la compilación local.
- Vite advierte del tamaño del bloque de Phaser (1,21 MB minificado, 332 kB gzip). El código propio se distribuye aparte (unos 42 kB minificados). Los recursos de la compilación usan la base `/aikido-the-living-dojo/`.
- Chromium con teclado, ratón y perfil vacío. Espacio después de elegir técnica, tecla mantenida, secuencia incorrecta, desbloqueos, victoria de 22 controles, 10 méritos, experiencia individual, recarga, examen de dos ejercicios, ascenso, seminario, energía máxima de 6, retirada sin nueva recompensa y persistencia del sonido. Recorrido correcto.
- Chromium táctil emulado. Confirmación, comandos, desplazamiento arrastrando, cambio de formación, giro, paso de 844 × 390 a 390 × 844 con aviso y pausa, reanudación en 640 × 360, derrota y recuperación del perfil tras recargar. En un segundo intento se logró la victoria con dos dedos (mando y giro), el 5.º kyu y el seminario, y se volvieron a comprobar los datos tras recargar.
- Compatibilidad adicional con `npm run compat`. Pasaron Chromium y Firefox con teclado a 1366 × 768 y WebKit táctil a 568 × 320. Incluye la lectura de puntuaciones antiguas, primer fondo, aldea, salida sin recompensa y entrenamiento. WebKit usó bibliotecas temporales de Ubuntu, sin instalación global. Estas pruebas no sustituyen una partida en hardware móvil real.

## Segunda iteración · entrenamiento en primera persona

El director confirmó que tori es el jugador, el gesto inicial de Ikkyo va hacia la cara de uke y es uke quien se inclina. Se conserva el resto del dojo y el recorrido del MVP.

1. Revisar postura y referencias de las cinco variantes. Separar el escenario, la cabeza de uke y los elementos articulados. Generar el saludo hablado en japonés.
2. Introducir la cuenta atrás, el avance, la desaceleración en cada decisión y una salida de recuperación al fallar. Separar la dificultad de las marcas y del grado.
3. Integrar las trayectorias de Ikkyo, Kotegaeshi y Shihonage en la práctica, el examen y el seminario.
4. Inspeccionar fotogramas de contacto y transiciones, probar los fallos y completar el recorrido otra vez con teclado y tacto.

### Desarrollo y comprobaciones de la segunda iteración

- Se ha sustituido el fondo fijo de agarre por el mismo dojo vacío, una hoja de nueve vistas de la cabeza y dibujo articulado de los practicantes. La primera versión de la animación compartía una sola guardia. Tras la revisión del director se separaron los agarres, con la derecha de uke y el pulgar por encima en los dos casos. La escena está compartida entre entrenamiento, examen y seminario.
- El saludo dura tres segundos. La voz procede de un WAV japonés incluido en el juego. Tras el avance se muestra la primera barra. Cada acierto permite el movimiento siguiente. Una dirección errónea o una confirmación fuera de la zona verde lleva a la recuperación de uke. Las fases pendientes se muestran con una raya y aportan cero a la media. Dos fases perfectas y un fallo dan 67/100 como máximo.
- Se han definido tres dificultades locales. Suave multiplica el tiempo del recorrido por 1,32 y el margen por 1,35. Normal conserva las cifras de cada ejercicio. Exigente usa 0,77 y 0,72 respectivamente. El examen se juega en Normal para mantener las mismas condiciones de ascenso. El grado y las marcas anteriores se conservan.
- Revisión inicial de fotogramas de las cinco variantes. Se ha despejado la cara al elevar la mano en Ikkyo, separado el codo de la cabeza en Shihonage y corregido el control en el suelo. Se revisaron la continuidad de las manos y el escorzo de los brazos.
- Pasaron 16 pruebas de Node, TypeScript y la compilación, y el ejercicio de Shihonage en Chromium, Firefox y WebKit. En el recorrido inicial de teclado se comprobó el saludo con audio, silencio, persistencia de dificultad, fallo de velocidad, rechazo de flechas incorrectas, bloqueo de Espacio mantenido, victoria, ascenso, seminario y recarga. El proceso combinado terminó con señal 15 durante la segunda expedición táctil, tras pasar la comprobación de derrota y recarga. Se repitieron las dos partidas por separado con el dibujo actualizado y ambas finalizaron correctamente.

### Revisión del 20 de diciembre de 2026 · guardias y referencias

El director precisó que en este Ikkyo se empieza en **Ai hanmi katate-dori**, con guardias cruzadas. Uke adelanta pie y mano derechos y toma la muñeca derecha de tori. Para las otras dos técnicas se ha elegido **Gyaku hanmi katate-dori**, en espejo, con la derecha de uke sobre la izquierda de tori. Son las entradas del currículo de este juego. Pueden existir otras combinaciones en la práctica.

Se examinaron a velocidad reducida las demostraciones de la FFAB Île-de-France, con varias pausas en las entradas, los giros y los desenlaces. Los enlaces apuntan a los pasajes empleados como referencia visual. Las trayectorias del juego se han construido para la cámara de tori.

| Movimiento revisado                                                                         | Aplicación en el juego                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Ai hanmi katate-dori, Ikkyo Omote, 0:03](https://www.youtube.com/watch?v=z7GwbWAxzIg&t=3s) | Al primer acierto, la derecha de tori se eleva hacia el rostro de uke. Tras el segundo, la izquierda apoya el codo que asciende junto a la oreja de uke. Uke se inclina. El último acierto conduce al control en el tatami. |
| [Ikkyo Ura, 0:13](https://www.youtube.com/watch?v=z7GwbWAxzIg&t=13s)                        | Se conserva el agarre cruzado. Cambian el desplazamiento de tori, el giro hacia el exterior, la vista de la espalda de uke y el arco de descenso.                                                                           |
| [Katate-dori, Kotegaeshi, 1:06](https://www.youtube.com/watch?v=uqoB4MD9fBI&t=66s)          | Entrada baja, giro, cambio de agarre, retorno de la muñeca y proyección.                                                                                                                                                    |
| [Shihonage, 1:31](https://www.youtube.com/watch?v=uqoB4MD9fBI&t=91s)                        | La entrada varía según Omote o Ura. Las manos se elevan, tori gira bajo el brazo, el codo se pliega y la muñeca se aproxima al hombro de uke. La caída incluye flexión de rodilla.                                          |

- Se separaron los recorridos de ataque y la posición de las dos manos de tori. El pulgar se dibuja sobre la muñeca y los otros dedos la rodean por debajo. La rotación de la cadera en el dibujo de contacto es de 54° en Ai hanmi y 64° en Gyaku hanmi. Son parámetros de representación, sin valor prescriptivo.
- La selección indica la guardia en cada fila y la muñeca en el texto de la vista previa. Se corrigió una discrepancia al alternar teclado y ratón. El foco, la imagen y la técnica que inicia Entrar corresponden a la misma fila. Se conservan los identificadores de las marcas anteriores.
- El reloj de [routine.ts](../src/training/routine.ts) separa el saludo, el ataque, las decisiones, la entrada, el desequilibrio y la resolución. En [poses.ts](../src/training/poses.ts) las trayectorias se frenan al llegar a cada decisión. Las barras no avanzan durante el movimiento. Las órdenes anticipadas no consumen la fase siguiente.
- [joints.ts](../src/training/joints.ts) comparte el cálculo de las muñecas, hombros y cabeza entre dibujo y pruebas. Al fallar, las manos se abren en el último punto de contacto antes de retirarse. Se corrigieron un cierre involuntario durante la suelta y el antebrazo que ocultaba el rostro en Ikkyo Omote.
- La voz de «Onegai shimasu» se detiene al salir o silenciar el juego. La cuenta y el audio se suspenden al pasar a vertical o al ocultarse la pestaña. La [ficha de arte y sonido](ART.md) identifica la procedencia y la licencia.

### Comprobaciones de la segunda iteración

- Formato, TypeScript y compilación correctos. Las **17 pruebas** de Node pasan. Se muestrean las posiciones a 60 pasos por segundo en las cinco variantes. Se comprueban los lados, la mano junto a la cara, el codo, los límites del dibujo, las tres decisiones, las salidas por fallo de fase y por flecha errónea y la persistencia.
- `npm run smoke -- desktop` completó una partida nueva. Se comprobaron los tres ajustes de dificultad, la locución y el silencio, la tecla Espacio mantenida, los fallos, el reintento, una victoria con 22 controles y 10 méritos, experiencia de los tres alumnos, examen, seminario, recarga y retirada sin premio.
- `npm run smoke -- mobile` completó una partida nueva en emulación táctil. Se verificaron la suspensión de la voz y la cuenta al girar a vertical durante el saludo, la derrota con guardado, el mando y el giro con dos dedos, la victoria, el 5.º kyu y el seminario tras recargar.
- `npm run compat -- <motor> --all` completó los cinco ejercicios y conservó sus marcas en Chromium y Firefox con teclado a 1366 × 768 y WebKit táctil a 568 × 320. También se verificaron la importación de marcas del HTML anterior, la salida de la aldea y la pantalla completa de Chromium. Se cargaron bibliotecas temporales de Ubuntu para el navegador WebKit.
- Se revisaron las hojas de fotogramas de `npm run poses`, la interfaz con las barras y una grabación local con audio de los cinco ejercicios en la compilación real. El vídeo de revisión se entrega fuera del repositorio. La aplicación no graba al jugador.
- La base de Vite sigue siendo `/aikido-the-living-dojo/`. El bloque de Phaser sigue generando un aviso de tamaño con 1,21 MB minificado y 332 kB gzip. El código del juego ocupa unos 75 kB minificado. El dojo inicial solo requiere el primer fondo. El tatami y la cabeza se cargan al entrar por primera vez en la práctica.
- Se extrajo el contenido preparado en Git a una carpeta vacía y se ejecutó `npm ci`. Formato, tipos, pruebas y compilación pasaron también en esa copia. Ambos directorios `dist/` coincidieron archivo por archivo. En la vista previa del puerto 4173 se mantuvo pulsada la fila de Kotegaeshi para ver el agarre y se consiguió 88/100 en Exigente con controles táctiles. Todas las solicitudes HTTP de esa partida usaron la ruta local del juego. Phaser también crea texturas temporales con URL `blob:` del mismo origen.

### Revisión pendiente

- El MVP permite el recorrido completo. La animación 2D es provisional. Conviene revisar con el director el detalle del agarre, el ritmo, el paso exterior, los cambios de mano y las caídas. Los tiempos, los indicadores y las secuencias de flechas son mecánicas de juego. Nikyo, Sankyo, Yonkyo y los demás ataques quedan para el currículo posterior.
- Faltan pruebas con personas en teléfonos físicos. La emulación no mide la comodidad del gesto ni el rendimiento de cada dispositivo.
- La rama de revisión es `codex/dojo-mvp`. `main` y la publicación siguen intactas en `9592f30`. El [README](../README.md) indica cómo probar en local, comparar los cambios y publicar después de la aprobación.
