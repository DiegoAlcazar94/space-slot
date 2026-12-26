# Space Slot 🚀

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
| `npm run typecheck` | Comprueba los tipos |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de producción en local |

Para tirar, pulsa **GIRAR** o la barra espaciadora.

## Estructura

```text
src/
  main.ts      Arranque de PixiJS y adaptación a la pantalla
  config/      Medidas, símbolos y ajustes del giro
  logic/       Azar provisional de los símbolos
  reels/       Ruedas, movimiento del giro y dibujo de los símbolos
  scenes/      Fondo de estrellas y máquina
  ui/          Botón de tirada
```

## Hoja de ruta

- [x] 1. Base del proyecto, fondo espacial y 3 ruedas estáticas
- [x] 2. Giro de las ruedas y botón de tirada
- [ ] 3. Resultado separado de la animación: RNG, tiras y tests
- [ ] 4. Líneas de premio, tabla de pagos, saldo y apuesta
- [ ] 5. Matemáticas: RTP, volatilidad y simulación de millones de tiradas
- [ ] 6. Arte definitivo, animaciones de premio y sonido
- [ ] 7. Servidor que decide el resultado de cada tirada
- [ ] 8. Rendimiento, móviles, integración continua y despliegue
