🎰 Paso 2 de mi slot espacial: las ruedas ya giran.

Lo más curioso de programarlo es que el resultado se decide ANTES de que la rueda empiece a moverse. La animación no elige nada: solo lleva al jugador hasta un resultado que ya existe.

Cómo funciona por dentro:
🔹 Al pulsar el botón, cada rueda recibe una cinta de símbolos que termina en el resultado
🔹 La posición depende del tiempo y no de los fotogramas, así que para en el sitio exacto a 60 o a 144 Hz
🔹 Cada rueda usa solo 4 casillas que se reciclan sin parar, en lugar de crear decenas de símbolos
🔹 Cada rueda recorre más filas que la anterior: por eso paran de izquierda a derecha

Y un detalle pequeño que cambia mucho la sensación: al frenar, la rueda se pasa un poco y vuelve a su sitio. Ese rebote le da peso.

De momento el azar es provisional y no hay premios. Lo siguiente es el generador de números aleatorios (RNG), con sus tests.

Código: https://github.com/DiegoAlcazar94/space-slot

Es un proyecto educativo, sin dinero real.

¿Sabías que el resultado se decide antes del giro?

#PixiJS #TypeScript #GameDev #iGaming
