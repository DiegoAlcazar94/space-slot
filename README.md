# Space Slot 🚀

[![CI](https://github.com/DiegoAlcazar94/space-slot/actions/workflows/ci.yml/badge.svg)](https://github.com/DiegoAlcazar94/space-slot/actions/workflows/ci.yml)

Máquina slot de 3 ruedas con temática espacial, hecha con **TypeScript** y **PixiJS**.
Es un proyecto didáctico: se construye paso a paso y cada fase queda en el historial de commits.

**[Jugar ahora](https://diegoalcazar94.github.io/space-slot/)** en el navegador, sin instalar nada.

> Proyecto educativo, sin dinero real.

## Empezar

Necesitas Node.js 22.12 o superior.

```bash
npm install
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Ejecuta los tests |
| `npm run simulate` | Calcula el retorno y simula 5 millones de tiradas |
| `npm run typecheck` | Comprueba los tipos |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de producción en local |

El juego abre con una portada: **JUGAR**, la barra espaciadora o Intro llevan a la máquina.
Desde ella también se puede quitar la música y leer la información.

Para tirar, pulsa **GIRAR** o la barra espaciadora.
Los premios importantes abren un cartel, que otra pulsación adelanta:

| Nivel | Desde | Por ejemplo |
| --- | --- | --- |
| Gran premio | 8 veces la apuesta | 3 pistolas |
| Mega premio | 20 veces la apuesta | 3 platillos |
| Premio épico | 100 veces la apuesta | 3 marcianos |

Los valores están en `src/config/celebration.ts`.

Si aciertas varias líneas, se enseñan una a una con su importe y al final quedan todas a la vista.
Puedes tirar sin esperar; el automático y las tiradas gratis sí esperan.

**AUTO** deja elegir 10, 20, 50 o infinitas tiradas seguidas. Se detiene con **PARAR**, con la barra espaciadora, al salir un
premio mega o épico, o si no queda saldo para la apuesta. Las opciones están en `src/config/autoSpin.ts`.

El altavoz de la esquina, o la tecla **M**, quita y pone todo el sonido.
La nota musical, a su lado, quita solo la música. El navegador no deja sonar nada hasta la primera
pulsación, así que la música empieza entonces.

El botón de información, o la tecla **I**, abre la tabla de pagos con las líneas y las reglas.

La estrella de la esquina, o la tecla **B**, abre la sección de bonos.

En desarrollo, añade `?seed=42` a la dirección para repetir siempre las mismas tiradas.

## Publicación

Cada cambio en `main` pasa los tests y, si todo va bien, se publica solo en GitHub Pages. Si algo
falla, sigue en línea la versión anterior.

## Cómo se decide una tirada

1. El RNG elige una parada al azar para cada rueda, entre las 24 posiciones de su tira.
2. La parada y las dos posiciones siguientes son los símbolos que se ven.
3. La animación recibe las paradas ya decididas y solo las muestra.

Si las dos primeras ruedas dejan a tiro un premio de ×100 o más, o el tercer agujero negro, la última
frena y se hace esperar: pasa en una de cada 7 tiradas. Solo se miran las ruedas ya paradas, así
que la espera no adelanta el resultado. Los valores están en `src/config/spin.ts`.

El juego usa el generador criptográfico del navegador. El RNG con semilla es predecible y
se reserva para tests y simulaciones.

## Estructura

```text
src/
  main.ts      Arranque de PixiJS y adaptación a la pantalla
  art/         Carga y medida de las imágenes
  audio/       Efectos de sonido y música, creados por código
  assets/art/  Imágenes del juego (ver su propio README)
  config/      Medidas, símbolos, tiras, líneas, pagos y apuestas
  logic/       RNG, premios, saldo, apuesta y bonos (sin nada visual)
  math/        Cálculo exacto del retorno y simulador
  reels/       Ruedas, movimiento del giro y símbolos
  scenes/      Fondo, carga, portada, máquina, tabla de pagos, bonos, celebraciones y líneas de premio
  ui/          Botones, saldo y apuesta
```

## Imágenes

Guarda cada imagen en [`src/assets/art/`](src/assets/art/README.md) con el nombre acordado y el
juego la usará. Mientras falte, se ve un dibujo provisional hecho por código.

## Premios

Hay 5 líneas: las 3 horizontales y las 2 diagonales. Ganan 3 símbolos iguales en una línea,
y el premio multiplica la apuesta de esa línea.

| Símbolo | Veces en cada tira | Premio |
| --- | --- | --- |
| Marciano | 1 de 24 | x500 |
| Platillo volante | 2 de 24 | x100 |
| Pistola láser | 3 de 24 | x40 |
| A | 2 de 24 | x32 |
| K | 3 de 24 | x20 |
| Q | 4 de 24 (3 en la central) | x12 |
| J | 7 de 24 (6 en la central) | x6 |
| Átomo | 2 de 24, solo en la central | Comodín |
| Agujero negro | 2 de 24 | Tiradas gratis |

El **átomo** es el comodín: vale por cualquier símbolo para completar una línea.

Los créditos son ficticios: se empieza con 1.000 y se recargan gratis al agotarse.

## Partida guardada

El saldo, la apuesta, las estrellas, los bonos, las tiradas gratis y el bote se guardan en el
navegador y siguen ahí al volver. Cada dispositivo tiene su partida, y borrar los datos del
navegador la borra.

- Se guarda al decidir cada resultado, antes de la animación: recargar no deshace una tirada.
- Si se cierra a mitad de los platillos, se cobran los disparos que faltan. A mitad de la fuga, se
  sale con lo ganado o, si no se había abierto ninguna escotilla, se devuelve el bono.
- Con `?seed=` no se lee ni se guarda nada.

## Tiradas gratis

Un **agujero negro** en cada rueda, en cualquier fila, da 6 tiradas gratis: de media, una vez cada 64
tiradas. Salen solas, con la misma apuesta, y sus premios se multiplican por 2. Si salen otros 3
agujeros negros durante la ronda, se suman 6 más. Los valores están en `src/config/freeSpins.ts`.

## Bote progresivo

El bote empieza en 500 créditos y crece un 1,5 % de cada apuesta. Puede tocar en cualquier tirada
pagada, aunque no haya línea: de media, una vez por cada 20.000 créditos apostados. Apostar más da
más opciones en la misma proporción, así que ninguna apuesta sale mejor que otra. De momento es un
bote de cada partida; compartirlo entre jugadores necesita el servidor. Los valores están en
`src/config/jackpot.ts`.

## Doblar o nada

Tras un premio de línea aparece **DOBLAR** (o la tecla **D**): hay dos cartas y una esconde un
platillo. Acertarla dobla el premio y fallar lo pierde. Se puede repetir hasta 5 veces, y cobrar
antes de cada una. La carta buena se decide antes de elegir y la probabilidad es del 50 % exacto:
a la larga ni da ni quita, así que no cambia el retorno. El bote y las tiradas gratis no se doblan.

## Bonos

Cada tirada con premio da una estrella, y 10 estrellas dan un bono: de media, uno cada 49 tiradas.
Cada bono se gasta en uno de los dos minijuegos, a elegir. También se juegan con las teclas de los
números. De media dan lo mismo, 3,33 veces la apuesta total, pero uno es más tranquilo que el otro.

**Caza de platillos**: hay 9 platillos, se dispara a 3 y se cobra lo que escondan.

- Los premios se barajan antes del primer disparo y no se mueven: la elección es real. Al terminar
  se enseña lo que había en los demás.
- Siempre se gana algo: entre 0,4 y 8 veces la apuesta total.

**Fuga de la nave**: 5 pisos con 3 escotillas, y el marciano detrás de una.

- Cada piso superado sube el premio: 4,4, 6, 8,4, 12 y 17,4 veces la apuesta total. Se puede salir
  con él o seguir. Si aparece el marciano, quedan 1,2.
- Los premios están calculados para que seguir o plantarse valga lo mismo de media: la decisión es
  cuánto riesgo se quiere, no hay una jugada mejor.

En los dos, el bono vale la apuesta **media** de sus 10 estrellas. Así no sirve reunirlas apostando poco y
  subir la apuesta en la última.

Los valores están en `src/config/bonus.ts` y `src/config/escape.ts`.

## Matemáticas

| | |
| --- | --- |
| Retorno al jugador (RTP) | 95,53 %: 69,62 % en líneas, 14,40 % en tiradas gratis, 7,51 % en bonos y 4 % en el bote |
| Tiradas con premio | 20,4 % (1 de cada 4,9) |
| Volatilidad de las líneas (desviación típica) | 3,86 apuestas |
| Premio máximo de una tirada, sin el bote | 101,2 veces la apuesta total (1 de cada 6.912 tiradas); 202,4 en una gratis |

El cálculo es exacto: recorre las 13.824 combinaciones de paradas. La simulación juega
millones de tiradas con la misma lógica que el juego y sirve para confirmarlo:

```bash
npm run simulate                  # 5 millones de tiradas
npm run simulate -- 20000000 7    # número de tiradas y semilla
```

El RTP es una media a muy largo plazo. En una partida de 200 tiradas con saldo para 100,
unas 33 de cada 100 personas terminan ganando y el resto, perdiendo o igual.

## Hoja de ruta

- [x] 1. Base del proyecto, fondo espacial y 3 ruedas estáticas
- [x] 2. Giro de las ruedas y botón de tirada
- [x] 3. Resultado separado de la animación: RNG, tiras y tests
- [x] 4. Líneas de premio, tabla de pagos, saldo y apuesta
- [x] 5. Matemáticas: RTP, volatilidad y simulación de millones de tiradas
- [ ] 6. Arte definitivo, animaciones de premio y sonido
- [ ] 7. Servidor que decide el resultado de cada tirada
- [ ] 8. Rendimiento, móviles, ampliar la integración continua y despliegue
