# BoutiqueControl · Desafío 01: Caja rápida

Página que calcula el importe de una prenda (precio × cantidad) en guaraníes.
Clienta: Ana Lucía (boutique). Datos ficticios.

## Cómo abrirla
Abrí `index.html` con doble clic (Chrome, Edge o Firefox). No necesita instalar nada.

## Archivos
- `index.html`: estructura de la página (campos, botones, zona de resultado).
- `estilos.css`: diseño visual.
- `app.js`: validación, cálculo, formato en guaraníes y botón Limpiar.
- `evidencias/`: capturas de las pruebas.

## Reglas
- Precio y cantidad: números enteros mayores a cero.
- Se acepta el punto como separador de miles (`150.000`), como escribe Ana.
- No se aceptan números que empiecen con 0 (ej: `0.500` o `007`), porque son ambiguos.
- Si hay un error, se avisa qué campo está mal, con un ejemplo propio de ese campo, y no se muestra ningún importe.
- Si se modifica un campo después de calcular, el resultado anterior desaparece hasta volver a presionar Calcular.

## Pruebas realizadas
| Caso | Precio | Cantidad | Resultado |
|---|---|---|---|
| Compra 1 | 150000 | 3 | Gs. 450.000 |
| Compra 2 | 85.000 | 2 | Gs. 170.000 |
| Compra 3 | 1.250.000 | 1 | Gs. 1.250.000 |
| Campos vacíos | (vacío) | (vacío) | Error en ambos campos |
| Precio negativo | -5000 | 2 | "El precio no puede ser negativo." |
| Cantidad cero | 50000 | 0 | "La cantidad debe ser mayor a cero." |
| Cantidad decimal | 50000 | 1,5 | "La cantidad debe ser un número entero, sin decimales ni letras (ej: 3)." |
| Cantidad decimal (punto) | 50000 | 1.5 | Mismo error de cantidad (ej: 3) |
| Letras | abc | 2 | Error de precio (ej: 150.000) |
| Precio que empieza con 0 | 0.500 | 2 | "El precio no puede empezar con 0 (ej: 150.000)." |
| Cantidad que empieza con 0 | 50000 | 007 | "La cantidad no puede empezar con 0 (ej: 3)." |
| Guion y letras | -abc | 2 | Error de formato (no dice "negativo") |
| Resultado viejo | 150.000 | 3 → 35 | Al modificar la cantidad, el resultado desaparece |
| Corregir un error | | | Al escribir en un campo marcado, se quita el rojo |
| Botón Limpiar | | | Campos vacíos y mensaje oculto |
