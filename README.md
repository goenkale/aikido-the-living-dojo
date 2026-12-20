# AIKIDO · The Living Dojo

Juego de acción no letal para navegador, con entrenamiento en primera persona y expediciones cenitales. El MVP se juega en español, en horizontal y con teclado o pantalla táctil. El progreso se guarda localmente. No requiere cuentas ni servicios de pago.

## Jugar en local

Usa Node 24 LTS y npm. Desde la raíz del proyecto, instala las dependencias del archivo de bloqueo y arranca Vite.

```sh
npm ci
npm run dev
```

Abre la dirección que indique Vite, normalmente [el dojo en el puerto 5173](http://localhost:5173/aikido-the-living-dojo/). Para revisar exactamente la compilación de producción, usa los siguientes comandos.

```sh
npm run build
npm run preview
```

La vista previa suele estar en [el puerto 4173](http://127.0.0.1:4173/aikido-the-living-dojo/). Si ya están instaladas las dependencias y existe `dist/`, también puedes iniciar la vista previa con `node node_modules/vite/bin/vite.js preview --host 127.0.0.1`. Usa un servidor HTTP para cargar los módulos y los recursos de Vite.

## Primer recorrido

1. En **Entrenamiento**, elige una técnica de Katate-dori. Confirma la velocidad en la zona verde, ajusta la precisión en el medidor vertical y completa las flechas de la tercera fase. Vuelve a confirmar en verde. Para Shihonage Omote, la secuencia es **↑ ↓ ↓ ↑** y después **Espacio**.
2. Con **70/100** de media desbloqueas esa técnica en **Expedición**. Las variantes tienen récords separados. Para el examen, aprende dos técnicas distintas.
3. En **La aldea abandonada**, el triángulo dorado marca a tu maestro. Acércate a los bandidos para emplear automáticamente las técnicas aprendidas. Evita las zonas rojas antes de que se cierren los círculos. Usa el giro si te rodean. Los tres alumnos intervienen, se reagrupan y recuperan fuerzas.
4. Resuelve tres oleadas, incluido el líder, para ganar **10 méritos**. La derrota concede hasta 4 según los controles realizados. La retirada desde la pausa no otorga recompensas.
5. Con 10 méritos y dos técnicas, supera ambas pruebas del **Examen de grado** para pasar del 6.º al 5.º kyu. El **Seminario** de Hana Mori concede una sola vez +1 a Kokyu y a la energía máxima.
6. Revisa las marcas, atributos y experiencia del grupo en el dojo. Los grados y comandos son abstracciones de juego. No acreditan competencias reales ni sustituyen la práctica presencial.

| Acción               | Teclado                 | Táctil                           |
| -------------------- | ----------------------- | -------------------------------- |
| Elegir en los menús  | Flechas y Entrar, o Tab | Tocar una opción                 |
| Medidores            | Espacio                 | Confirmar                        |
| Comandos             | Flechas o WASD          | Flechas en pantalla              |
| Moverse en la aldea  | Flechas o WASD          | Arrastrar en el campo o el mando |
| Cambiar de formación | F                       | Círculo o Rombo                  |
| Giro                 | Espacio                 | Giro                             |
| Volver o pausar      | Esc                     | Botón de regreso o Pausa         |

En vertical aparece una indicación para girar el dispositivo. La expedición se pausa al pasar a vertical o perder el foco. La pantalla completa aparece cuando el navegador la admite.

## Partida y pruebas

El guardado usa `localStorage` con la clave `aikido-dojo-v2`. Se conservan las marcas, méritos, grado, seminario, contadores, experiencia y sonido al terminar las actividades. Una recarga vuelve al dojo. No se guarda una oleada o un examen a medias. Si aún no hay partida nueva, se leen las mejores puntuaciones de `aikido-training-v1` sin modificar la clave anterior.

Cada origen tiene su propio guardado. Cambiar de servidor, puerto o navegador puede mostrar otra partida. Si el almacenamiento está bloqueado, el juego sigue funcionando durante la sesión.

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium --only-shell
npm run smoke
```

La prueba de recorrido crea un servidor temporal con `dist/` y perfiles de navegador aislados. Juega en tiempo real con teclado y tacto. Para comprobar también la migración del prototipo y la compatibilidad con otros motores, instala Firefox y WebKit de Playwright y sus bibliotecas de sistema.

```sh
npx playwright install firefox webkit
npm run compat
```

## Revisión y publicación

Los cambios se preparan en `codex/dojo-mvp`. Para comparar con la versión publicada usa `git diff main...codex/dojo-mvp`. La revisión debe incluir el agarre, los nombres, las variantes y el equilibrio de puntuación.

Después de que el propietario apruebe los cambios, se podrá integrar la rama y configurar GitHub Pages para servir **el contenido de `dist/`** creado con `npm ci` y `npm run build`. Vite ya usa la base `/aikido-the-living-dojo/`. El HTML fuente depende del proceso de compilación. No hay publicación automática en esta rama.

Consulta el [diseño](docs/GAME_DESIGN.md), la [bitácora y criterios de revisión](docs/PROGRESS.md) y el [origen del arte y las licencias](docs/ART.md).
