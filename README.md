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
- Si hay un error, se avisa qué campo está mal y no se muestra ningún importe.

## Pruebas realizadas
| Caso | Precio | Cantidad | Resultado |
|---|---|---|---|
| Compra 1 | 150000 | 3 | Gs. 450.000 |
| Compra 2 | 85.000 | 2 | Gs. 170.000 |
| Compra 3 | 1.250.000 | 1 | Gs. 1.250.000 |
| Campos vacíos | (vacío) | (vacío) | Error en ambos campos |
| Precio negativo | -5000 | 2 | "El precio no puede ser negativo." |
| Cantidad cero | 50000 | 0 | "La cantidad debe ser mayor a cero." |
| Cantidad decimal | 50000 | 1,5 | Error: debe ser entero |
| Cantidad decimal (punto) | 50000 | 1.5 | Error: debe ser entero |
| Letras | abc | 2 | Error: debe ser entero |
| Botón Limpiar | | | Campos vacíos y mensaje oculto |
