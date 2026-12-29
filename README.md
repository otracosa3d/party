# Sabes o Tomas

Trivia para fiestas. Quien no sabe la respuesta elige: shot o penitencia. Solo para mayores de 18.

## Publicarlo con GitHub Pages

1. Sube `index.html`, `preguntas.js` y `sonidos.js` a la raíz del repositorio.
2. En el repositorio, entra a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, luego la rama `main` y la carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la página queda en `https://otracosa3d.github.io/party/`.

## Cómo se juega

- **Crear una sala:** una persona la crea y deja esa pantalla abierta. El resto escanea el QR o escribe el código de 4 letras. Todos responden la misma pregunta desde su celular.
- **Un solo celular:** se agregan los nombres y el celular se va pasando.

Quien marca «Juego sin alcohol», o llega al máximo de shots, elige entre un vaso de agua y una penitencia.

## Cambiar preguntas y penitencias

Todo está en `preguntas.js`. En cada pregunta, la respuesta correcta va primero; el juego mezcla las opciones.

## Sonidos

Cada pregunta usa uno de los temas de `sonidos.js` al azar. La música sale del celular que creó la sala; los demás escuchan solo sus efectos. Se apaga con el botón «Sonido» de abajo.

## Si alguien no logra conectarse

La sala necesita internet en todos los celulares, pero no hace falta que estén en la misma red. Los mensajes pasan por servidores MQTT públicos y gratuitos (EMQX, HiveMQ y Eclipse): solo viajan los nombres y las jugadas, así que no pongan datos privados como nombre. Si el internet falla, usen el modo de un solo celular.
