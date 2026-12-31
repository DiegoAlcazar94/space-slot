# Imágenes del juego

Guarda aquí cada imagen con el nombre exacto de la tabla. Con `npm run dev` abierto, el juego se
recarga solo y la muestra. Las que falten se ven con un dibujo provisional.

Sirven PNG, WebP y JPG, pero solo PNG y WebP admiten transparencia.

## Ya se usan

| Archivo | Qué es | Fondo |
| --- | --- | --- |
| `martian.png` | Marciano (x500) | Transparente |
| `saucer.png` | Platillo volante (x100) | Transparente |
| `ray-gun.png` | Pistola láser (x40) | Transparente |
| `ace.png` | Letra A (x32) | Transparente |
| `king.png` | Letra K (x20) | Transparente |
| `queen.png` | Letra Q (x12) | Transparente |
| `jack.png` | Letra J (x6) | Transparente |
| `wild.png` | Átomo, el comodín | Transparente |
| `portal.png` | Agujero negro, da las tiradas gratis | Transparente |
| `background-landscape.png` | Fondo horizontal | Opaco |
| `background-portrait.png` | Fondo vertical, para móvil | Opaco |
| `frame.png` | Marco de la máquina, con el hueco central vacío y un panel liso arriba para el bote | Transparente |
| `logo.png` | Título | Transparente |
| `character-alien.webp` | Alienígena, a la izquierda | Transparente |
| `character-astronaut.webp` | Astronauta, a la derecha | Transparente |
| `coin.png` | Moneda de los premios | Transparente |
| `big-win-banner.png` | Cartel de gran premio, con el centro libre para el texto | Transparente |
| `button-spin.png` | Botón ancho, sin texto. El juego lo alarga o acorta sin deformarlo | Transparente |
| `button-small.png` | Botón pequeño, sin texto | Transparente |

## Previstas, todavía sin colocar

Puedes guardarlas ya, pero aún no se verán: `side-panel`, `control-bar`,
`display` y `app-icon`.

## Qué hace el juego por ti

- Recorta los márgenes transparentes de símbolos, logo y personajes, y los ajusta a su sitio.
- Busca el hueco del marco y lo hace coincidir con las ruedas.
- Pone a los personajes a los lados de la máquina o, en una pantalla vertical, encima.
- Elige el fondo horizontal o vertical según la pantalla. Con uno solo, lo usa siempre.

## Si una imagen no aparece

- Revisa el nombre. Windows puede ocultar la extensión y dejar `martian.png.png`.
- Abre la consola del navegador (F12): los avisos empiezan por `[arte]`.
- Si se ve un rectángulo blanco o de cuadros alrededor, la imagen no tiene transparencia real.
