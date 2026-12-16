# Bestiario Umbral

Un juego original de criaturas y combates por turnos para jugar en el navegador. Este proyecto está pensado para aprender HTML, CSS y JavaScript con algo interactivo.

## Jugar

1. Descarga o clona este repositorio.
2. Abre `index.html` en un navegador moderno.
3. Elige una criatura y pulsa **Luchar**.
4. Ataca para cargar energía, usa una habilidad especial o gasta una poción.

No necesita instalar dependencias ni iniciar un servidor.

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

