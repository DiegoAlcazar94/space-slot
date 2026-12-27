# Space Slot 🚀

[![CI](https://github.com/DiegoAlcazar94/space-slot/actions/workflows/ci.yml/badge.svg)](https://github.com/DiegoAlcazar94/space-slot/actions/workflows/ci.yml)

Máquina slot de 3 ruedas con temática espacial, hecha con **TypeScript** y **PixiJS**.
Es un proyecto didáctico: se construye paso a paso y cada fase queda en el historial de commits.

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
| `npm run typecheck` | Comprueba los tipos |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de producción en local |

Para tirar, pulsa **GIRAR** o la barra espaciadora.

En desarrollo, añade `?seed=42` a la dirección para repetir siempre las mismas tiradas.

## Cómo se decide una tirada

1. El RNG elige una parada al azar para cada rueda, entre las 24 posiciones de su tira.
2. La parada y las dos posiciones siguientes son los símbolos que se ven.
3. La animación recibe las paradas ya decididas y solo las muestra.

El juego usa el generador criptográfico del navegador. El RNG con semilla es predecible y
se reserva para tests y simulaciones.

## Estructura

```text
src/
  main.ts      Arranque de PixiJS y adaptación a la pantalla
  config/      Medidas, símbolos, tiras, líneas, pagos y apuestas
  logic/       RNG, premios, saldo y apuesta (sin nada visual)
  reels/       Ruedas, movimiento del giro y dibujo de los símbolos
  scenes/      Fondo de estrellas, máquina y líneas de premio
  ui/          Botones, saldo y apuesta
```

## Premios

Hay 5 líneas: las 3 horizontales y las 2 diagonales. Ganan 3 símbolos iguales en una línea,
y el premio multiplica la apuesta de esa línea. Los valores son provisionales.

| Símbolo | Veces en cada tira | Premio |
| --- | --- | --- |
| Cohete | 2 de 24 | x250 |
| Ovni | 3 de 24 | x100 |
| Planeta | 4 de 24 | x40 |
| Cometa | 4 de 24 | x30 |
| Luna | 5 de 24 | x16 |
| Estrella | 6 de 24 | x9 |

Los créditos son ficticios: se empieza con 1.000 y se recargan gratis al agotarse.

## Hoja de ruta

- [x] 1. Base del proyecto, fondo espacial y 3 ruedas estáticas
- [x] 2. Giro de las ruedas y botón de tirada
- [x] 3. Resultado separado de la animación: RNG, tiras y tests
- [x] 4. Líneas de premio, tabla de pagos, saldo y apuesta
- [ ] 5. Matemáticas: RTP, volatilidad y simulación de millones de tiradas
- [ ] 6. Arte definitivo, animaciones de premio y sonido
- [ ] 7. Servidor que decide el resultado de cada tirada
- [ ] 8. Rendimiento, móviles, ampliar la integración continua y despliegue
