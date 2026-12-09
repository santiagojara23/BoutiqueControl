# BoutiqueControl · Caja rápida

Página para cobrar en la boutique: se agregan las prendas a un carrito y se ve el total de la compra en guaraníes.
Clienta: Ana Lucía (boutique). Datos ficticios.

- **Desafío 01:** caja con precio y cantidad, validaciones y formato en guaraníes.
- **Desafío 02:** lista de prendas. Al elegir una, su precio se carga solo en la caja.
- **Desafío 03:** carrito de compras con varias prendas, subtotal por renglón y total de la compra.

## Cómo abrirla
Abrí `index.html` con doble clic (Chrome, Edge o Firefox). No necesita instalar nada.

## Archivos
- `index.html`: estructura de la página (campos, botones, zona de resultado).
- `estilos.css`: diseño visual.
- `prendas.js`: lista de prendas ficticias (nombre, talle, color y precio). Para agregar una prenda, se suma una línea acá.
- `app.js`: arma las tarjetas de prendas, carga el precio, valida, maneja el carrito (agregar, juntar, quitar, total), lo muestra en pantalla y maneja los botones.
- `evidencias/`: capturas de las pruebas del día 01. Las del día 02 están en `evidencias/dia-02/` y las del día 03 en `evidencias/dia-03/`.
- `estudio/`: registro de estudio de cada desafío.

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

## Desafío 03: carrito de compras

### Lo que acordamos con Ana (por correo, 09/12)
- **Ir agregando prendas** y ver, por cada renglón, nombre, cantidad, precio unitario y subtotal, y abajo el **total de la compra**. Con el carrito vacío, el total dice **Gs. 0**.
- **Misma prenda, mismo talle y mismo precio → una sola línea** (se suma la cantidad).
- **Misma prenda con otro precio (descuento) → línea aparte**, para ver cuánto se cobró por cada una. Esa línea avisa "Precio cambiado (lista: …)".
- **El precio se puede cambiar antes de agregar** la prenda.
- **Algo que no está en la lista:** sin elegir prenda, se escribe el nombre y el precio a mano.
- **Cantidad sin máximo**, pero no se acepta cero, negativos ni decimales (como en el día 01).
- **Quitar** una prenda del carrito sin cargar todo de nuevo.
- **Nueva compra:** vacía el carrito para la siguiente clienta.
- Las prendas y precios son los mismos del día 02.

### Cómo funciona por dentro
- El carrito es un **array** (lista) llamado `carrito`. Cada renglón es un **objeto** con `clave`, `nombre`, `precio`, `cantidad` y `precioLista`.
- La `clave` es la prenda + el precio (ej: `recto-38-azul-claro|180000`). Si ya hay un renglón con esa clave, se suma la cantidad; si no, se agrega uno nuevo.
- `calcularTotal()` **recorre** el carrito y **suma** precio × cantidad de cada renglón.
- `mostrarCarrito()` dibuja la lista en la página (DOM) cada vez que el carrito cambia.

### Reglas nuevas
- Un dato inválido **no se agrega**: se avisa qué campo está mal y el carrito queda igual.
- Después de agregar, el formulario se limpia para cargar la próxima prenda y aparece un aviso "Agregado: …".
- Si la prenda es de la lista, el campo del nombre se oculta (el nombre sale de la lista).
- Los nombres escritos a mano se juntan sin importar mayúsculas ni espacios de más ("Blusa blanca" = "blusa  BLANCA").
- **Limpiar** vacía el formulario, pero **no** el carrito. **Nueva compra** vacía el carrito (está desactivado si el carrito ya está vacío).
- Si el total fuera tan grande que no se puede calcular con exactitud, no se agrega la prenda.
- Corrección: el mensaje de cantidad negativa ahora dice "no puede ser negativa" (antes decía "negativo").

### Pruebas del día 03
Comprobadas en el navegador (Chromium) con un script de Playwright: 38 comprobaciones, todas correctas.

| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Carrito vacío | Abrir la página | "El carrito está vacío", total Gs. 0, Nueva compra desactivado | ✅ | `carrito-vacio.png` |
| Una prenda | Jean Recto 38 × 2 | Renglón con subtotal Gs. 360.000; total Gs. 360.000 | ✅ | `una-prenda.png` |
| Varias prendas | + Jean Mom 36 Negro × 1 + Jean Skinny 40 × 3 | Subtotales 360.000, 220.000 y 495.000; total Gs. 1.075.000 | ✅ | `varias-prendas.png` |
| Misma prenda, mismo precio | Jean Recto 38 × 1 otra vez | Se junta: cantidad 3, subtotal 540.000; total Gs. 1.255.000 | ✅ | `misma-prenda-se-junta.png` |
| Misma prenda con descuento | Jean Recto 38 a 150.000 × 1 | Renglón aparte con "Precio cambiado (lista: Gs. 180.000)"; total Gs. 1.405.000 | ✅ | `descuento-renglon-aparte.png` |
| A mano sin nombre | Sin prenda, precio 85.000, cantidad 2 | Error de nombre, no se agrega | ✅ | `a-mano-sin-nombre.png` |
| A mano | "Blusa blanca" 85.000 × 2, después "blusa BLANCA" × 1 | Un solo renglón, cantidad 3, subtotal 255.000 | ✅ | `a-mano.png` |
| Cantidad cero | 0 | "La cantidad debe ser mayor a cero", no se agrega | ✅ | `cantidad-cero.png` |
| Cantidad negativa | -2 | "La cantidad no puede ser negativa", no se agrega | ✅ | `cantidad-negativa.png` |
| Cantidad decimal | 1,5 | Error de número entero, no se agrega | ✅ | `cantidad-decimal.png` |
| Cantidad vacía | (vacío) | "Falta completar la cantidad", no se agrega | ✅ | `cantidad-vacia.png` |
| Cantidad con letras | dos | Error de número entero, no se agrega | ✅ | `cantidad-letras.png` |
| Precio inválido | abc | Error de precio, no se agrega | ✅ | `precio-invalido.png` |
| Corregir un error | Escribir en el campo marcado | Se oculta el error y se quita el rojo | ✅ | — |
| Quitar | Quitar Jean Mom 36 Negro | Desaparece ese renglón; total baja de 1.660.000 a 1.440.000 | ✅ | `quitar-prenda.png` |
| Limpiar | Presionar Limpiar | Formulario vacío, el carrito no cambia | ✅ | — |
| Total demasiado grande | 9.000.000.000 × 9.000.000 | Error, no se agrega | ✅ | — |
| Nueva compra | Presionar Nueva compra | Carrito vacío y total Gs. 0 | ✅ | `nueva-compra.png` |
| Teclado | Enter en la cantidad | Agrega la prenda | ✅ | — |
| Celular | Pantalla de 375 px | Todo se lee sin desplazar de costado | ✅ | `celular.png` |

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
