🎲 Paso 3 de mi slot espacial: ¿quién decide lo que sale?

No es la animación. Es un generador de números aleatorios (RNG), y elige algo muy simple: en qué posición se para cada rueda.

Cada rueda es una tira fija de 24 símbolos. Todas las posiciones tienen la misma probabilidad, pero los símbolos no: en cada tira hay 6 estrellas y solo 2 cohetes. Por eso el cohete es más raro, sin ningún truco en el azar.

Lo que he aprendido por el camino:
🔹 Hacer "número al azar % 24" tiene un sesgo minúsculo: unas posiciones salen un poco más que otras. Se corrige descartando unos pocos valores
🔹 Un RNG con semilla repite siempre la misma secuencia: perfecto para tests, pero no para jugar, porque se puede predecir
🔹 Separar el azar de la animación permite probar cientos de miles de resultados sin dibujar nada

Además, el proyecto ya tiene 27 tests y GitHub los ejecuta solo en cada cambio.

Siguiente paso: líneas de premio, tabla de pagos, saldo y apuesta.

Código: https://github.com/DiegoAlcazar94/space-slot

Es un proyecto educativo, sin dinero real.

¿Conocías el sesgo del módulo?

#TypeScript #Testing #GameDev #iGaming
