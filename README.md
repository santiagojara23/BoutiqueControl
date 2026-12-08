# BoutiqueControl · Caja rápida

Página que calcula el importe de una prenda (precio × cantidad) en guaraníes.
Clienta: Ana Lucía (boutique). Datos ficticios.

- **Desafío 01:** caja con precio y cantidad, validaciones y formato en guaraníes.
- **Desafío 02:** lista de prendas. Al elegir una, su precio se carga solo en la caja.

## Cómo abrirla
Abrí `index.html` con doble clic (Chrome, Edge o Firefox). No necesita instalar nada.

## Archivos
- `index.html`: estructura de la página (campos, botones, zona de resultado).
- `estilos.css`: diseño visual.
- `prendas.js`: lista de prendas ficticias (nombre, talle, color y precio). Para agregar una prenda, se suma una línea acá.
- `app.js`: arma las tarjetas de prendas, carga el precio, valida, calcula, formatea en guaraníes y maneja el botón Limpiar.
- `evidencias/`: capturas de las pruebas del día 01. Las del día 02 están en `evidencias/dia-02/`.

## Reglas
- Precio y cantidad: números enteros mayores a cero.
- Se acepta el punto como separador de miles (`150.000`), como escribe Ana.
- No se aceptan números que empiecen con 0 (ej: `0.500` o `007`), porque son ambiguos.
- Si hay un error, se avisa qué campo está mal, con un ejemplo propio de ese campo, y no se muestra ningún importe.
- Si se modifica un campo después de calcular, el resultado anterior desaparece hasta volver a presionar Calcular.

## Desafío 02: lista de prendas

### Lo que acordamos con Ana
Ana quería evitar confusiones entre dos jeans parecidos. Acordamos:
- **Distinguirlos por nombre, talle y color.** Cada tarjeta muestra el nombre y, abajo y resaltados, el talle y el color (ej: *Jean Recto · Talle 42 · Azul oscuro*). Así se diferencian dos "Jean Recto" o dos "Jean Mom" del mismo talle.
- **Ver todas las prendas a la vista, en tarjetas.** La elegida queda con borde celeste y una tilde ✓, y debajo de la lista dice cuál es: "Elegida: …".
- **El precio se carga solo, pero se puede modificar** (por ejemplo, para un descuento). Si se modifica, se siguen aplicando las validaciones del día 01.
- El resultado repite el nombre, talle y color de la prenda, para confirmar a qué jean corresponde el importe.

### Reglas nuevas
- Al elegir una prenda, el precio se carga con el punto de miles (`195.000`).
- Al elegir otra prenda, el resultado anterior desaparece hasta volver a presionar Calcular (porque el precio cambió).
- Si el precio estaba marcado en rojo, al elegir una prenda se quita el rojo, porque el precio nuevo es válido.
- Sin elegir prenda, se puede seguir escribiendo el precio a mano, como en el día 01.
- Limpiar también desmarca la prenda elegida.
- Se puede elegir con el mouse, con el dedo (celular) o con el teclado (Tab y flechas).

### Pruebas del día 02
| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Lista | Abrir la página | 6 prendas con nombre, talle, color y precio | ✅ | `lista.png` |
| Carga de precio | Elegir Jean Recto · Talle 38 · Azul claro | Precio: 180.000 | ✅ | `precio-cargado.png` |
| Mismo nombre, otro talle (1) | Jean Recto · 38 · Azul claro, cantidad 2 | Gs. 360.000 | ✅ | `recto-38.png` |
| Mismo nombre, otro talle (2) | Cambiar a Jean Recto · 42 · Azul oscuro, cantidad 2 | Precio 195.000 e importe Gs. 390.000 | ✅ | `recto-42.png` |
| Mismo nombre y talle, otro color (1) | Jean Mom · 36 · Celeste, cantidad 1 | Gs. 210.000 | ✅ | `mom-celeste.png` |
| Mismo nombre y talle, otro color (2) | Jean Mom · 36 · Negro, cantidad 1 | Gs. 220.000 | ✅ | `mom-negro.png` |
| Resultado viejo | Calcular y después elegir otra prenda | El resultado anterior desaparece | ✅ | `resultado-viejo-se-oculta.png` |
| Precio modificado | Jean Skinny · 40 (165.000), cambiar a 150.000, cantidad 3 | Gs. 450.000 | ✅ | `precio-editado.png` |
| Validaciones con prenda | Precio `abc` y cantidad `0` | Error en cada campo, sin importe | ✅ | `errores-con-prenda.png` |
| Sin prenda | Precio 85.000 a mano, cantidad 2 | Gs. 170.000 (como en el día 01) | ✅ | `sin-prenda.png` |
| Limpiar | Presionar Limpiar | Sin prenda elegida, campos vacíos, sin mensaje | ✅ | `limpiar.png` |
| Teclado | Flecha → sobre la lista | Se elige la prenda siguiente y se carga su precio | ✅ | — |

## Pruebas realizadas (día 01)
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
