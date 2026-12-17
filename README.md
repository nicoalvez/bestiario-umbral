# Crónicas del Umbral

Una aventura original de rol por turnos que corre en el navegador. Explora cinco regiones, forma un vínculo con un espíritu y decide el destino del Umbral. Hecho con HTML, CSS y JavaScript para aprender creando un juego.

## Jugar

1. Descarga el repositorio completo con **Code → Download ZIP** o clónalo con Git.
2. Si descargaste el ZIP, extrae la carpeta completa.
3. Abre `index.html` desde esa carpeta. `style.css` y `game.js` deben permanecer junto a `index.html`.
4. Elige un espíritu y pulsa **Partir**.
5. En el Sendero de los Susurros, decide cómo tratar al eco atrapado.
6. En el Santuario de la Marea, resuelve **agua → hoja → llama** y elige tu recompensa.
7. Entra en las Ruinas del Umbral y ayuda a Nácar a recordar su antiguo pacto.
8. Continúa por cinco capítulos: la Cantera de Cristal, el Valle de las Raíces, las Cumbres del Relámpago y el Santuario del Alba.
9. En cada región, explora dos lugares, resuelve el acertijo elemental y enfrenta a su guardián.
10. En el capítulo V, decide el destino del Umbral y completa la saga.

### Secuencias de los acertijos

- I: **agua → hoja → llama**
- II: **llama → agua → hoja**
- III: **hoja → agua → llama**
- IV: **agua → hoja → llama**
- V: **hoja → llama → agua**

No necesita instalar dependencias ni iniciar un servidor.

> Si ves la página sin diseño, abriste el HTML sin sus archivos auxiliares. No abras la vista `blob` de GitHub: descarga y extrae el repositorio completo antes de abrir `index.html`.

## Sistema de juego

- Explorar lugares completa objetivos y revela el camino al jefe.
- Tus decisiones cambian la pelea: liberar al eco protege del primer golpe; absorber su luz carga energía; estudiar el santuario potencia golpes eficaces o puedes llevar una poción extra.
- El acertijo del santuario enseña el ciclo de los tipos: el agua nutre la hoja y la hoja despierta la llama.
- La saga contiene cinco capítulos, cada uno con una región, acertijo elemental, decisiones y guardián propios.
- Cada victoria desbloquea el siguiente capítulo y conserva la experiencia, el nivel y el espíritu elegido.
- Brasa, Musgo y Nube son espíritus aliados originales con estadísticas y habilidades distintas.
- En combate, elige entre atacar, usar una habilidad, gastar una poción o protegerte. Cada guardián anuncia cuándo prepara su golpe especial para que puedas responder.
- Los turnos muestran animaciones de impacto, daño flotante, brillo elemental, curación y escudo; respeta la preferencia de movimiento reducido del dispositivo.
- Fuego vence a Naturaleza; Naturaleza vence a Agua; Agua vence a Fuego.
- Ganas experiencia y subes de nivel. Las victorias y el avance del capítulo se guardan en el navegador.

## Cómo está construido

- `index.html` contiene la historia, el mapa y los controles.
- `style.css` define la presentación, las animaciones y el diseño adaptable.
- `game.js` contiene los espíritus, el estado de la aventura y las reglas de combate.

### Ideas para aprender modificándolo

1. Agrega un espíritu al arreglo `creatures` en `game.js`.
2. Añade un lugar o un objetivo en `index.html` y conéctalo a `explorePlace`.
3. Ajusta las ventajas de tipo en `typeBeats` o el daño en `damageAmount`.
4. Cambia la presentación en `style.css`.

## Licencia

Este proyecto usa la licencia MIT. Consulta [`LICENSE`](LICENSE).

