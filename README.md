# Bestiario Umbral

Un juego original de criaturas y combates por turnos para jugar en el navegador. Este proyecto está pensado para aprender HTML, CSS y JavaScript con algo interactivo.

## Jugar

1. Descarga el repositorio completo con **Code → Download ZIP** o clónalo con Git.
2. Si descargaste el ZIP, extrae la carpeta completa.
3. Abre `index.html` desde esa carpeta en un navegador moderno. `style.css` y `game.js` deben permanecer junto a `index.html`.
4. Elige una criatura y pulsa **Luchar**.
5. Ataca para cargar energía, usa una habilidad especial o gasta una poción.

No necesita instalar dependencias ni iniciar un servidor.

> Si ves la página sin diseño, abriste el HTML sin sus archivos auxiliares. No abras la vista `blob` de GitHub: descarga y extrae el repositorio completo antes de abrir `index.html`.

## Reglas

- Fuego tiene ventaja sobre Naturaleza; Naturaleza sobre Agua; Agua sobre Fuego.
- Un ataque básico genera energía. Con 2 puntos puedes usar la habilidad especial.
- Ganas experiencia y victorias al derrotar a un rival. El avance se guarda en el navegador.
- Puedes activar efectos de sonido desde el botón de la arena.

## Cómo está construido

- `index.html` contiene la estructura y los controles del juego.
- `style.css` define el aspecto, los colores, las animaciones y el diseño adaptable.
- `game.js` guarda las criaturas, las reglas de combate y el progreso.

### Ideas para aprender modificándolo

1. Agrega una criatura al arreglo `creatures` en `game.js`.
2. Ajusta el daño en la función `damageAmount`.
3. Crea una nueva habilidad cambiando `skill`, `skillPower` o las reglas de `playerAttack`.
4. Cambia la presentación en `style.css` y vuelve a abrir la página.

## Licencia

Este proyecto usa la licencia MIT. Consulta [`LICENSE`](LICENSE).

