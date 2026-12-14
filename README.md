# BoutiqueControl · Caja rápida

Página para cobrar en la boutique: se agregan las prendas a un carrito y se ve el total de la compra en guaraníes.
Clienta: Ana Lucía (boutique). Datos ficticios.

- **Desafío 01:** caja con precio y cantidad, validaciones y formato en guaraníes.
- **Desafío 02:** lista de prendas. Al elegir una, su precio se carga solo en la caja.
- **Desafío 03:** carrito de compras con varias prendas, subtotal por renglón y total de la compra.
- **Desafío 04:** corregir la compra sin empezar de nuevo: cambiar la cantidad de un renglón o quitarlo, sin tocar los demás.
- **Desafío 05:** descuento en caja: un porcentaje para toda la compra, con el total antes del descuento, el descuento en guaraníes y el total a pagar.
- **Desafío 06:** comprobante interno de prueba (no fiscal) con la compra, para mostrar en el celular o imprimir.

## Cómo abrirla
Abrí `index.html` con doble clic (Chrome, Edge o Firefox). No necesita instalar nada.

## Archivos
- `index.html`: estructura de la página (campos, botones, zona de resultado).
- `estilos.css`: diseño visual.
- `prendas.js`: lista de prendas ficticias (nombre, talle, color y precio). Para agregar una prenda, se suma una línea acá.
- `app.js`: arma las tarjetas de prendas, carga el precio, valida, maneja el carrito (agregar, juntar, cambiar cantidad, quitar, total, descuento), lo muestra en pantalla, arma el comprobante y maneja los botones.
- `evidencias/`: capturas de las pruebas del día 01. Las de cada día siguiente están en `evidencias/dia-02/`, `evidencias/dia-03/`, `evidencias/dia-04/`, `evidencias/dia-05/` y `evidencias/dia-06/`.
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

## Desafío 04: Ana cambió de idea

### El pedido de Ana
Una clienta dejó una blusa y cambió la cantidad de jeans. Ana necesita **quitar o cambiar prendas sin perder las demás** y sin empezar la compra de nuevo.

### Lo que se conserva
- Las demás prendas del carrito, con sus cantidades y precios (también los precios con descuento).
- Todas las reglas de los días anteriores: validaciones, juntar la misma prenda al mismo precio, renglón aparte con descuento, prendas a mano, Limpiar y Nueva compra.

### Cómo se usa
- Cada renglón del carrito tiene un campo **Cantidad** con el número actual y un botón **Cambiar** (también funciona con Enter).
- El botón **Quitar** saca ese renglón (ya estaba desde el día 03).
- Después de cada cambio, el subtotal del renglón y el total se recalculan solos, y abajo del total aparece qué se cambió: "Cantidad cambiada: … → 4" o "Quitado: …".

### Decisiones para confirmar con Ana en la demostración
- **Cantidad 0 no quita la prenda:** se rechaza con el aviso "Para sacar la prenda, usá Quitar", para que no se borre una prenda por error al escribir.
- **Quitar no pide confirmación**, igual que en el día 03: es un toque y la prenda se puede volver a agregar.
- **El cambio se confirma con Cambiar o Enter.** Si Ana escribe otro número y no confirma, el renglón avisa "Sin guardar" y el total no cambia.

### Cómo funciona por dentro
- Cada renglón tiene un **id**: un número único (1, 2, 3…) que recibe al entrar al carrito y que nunca se repite ni cambia, aunque se quiten renglones.
- **Cambiar** y **Quitar** buscan el renglón por su `id`, no por el nombre. Esto importa porque dos renglones pueden tener el **mismo nombre**: "Jean Recto · Talle 38 · Azul claro" a Gs. 180.000 y el mismo jean con descuento a Gs. 150.000. Si se buscara por nombre, se cambiaría el renglón equivocado.
- La `clave` (prenda + precio) se sigue usando solo para decidir si una prenda nueva se junta con un renglón que ya está.
- `cambiarCantidad(id, texto)` encuentra el renglón con `find`, valida el texto con las mismas reglas de siempre (`leerEnteroPositivo`), prueba cómo quedaría el total y recién ahí cambia **solo** la cantidad de ese renglón. Si algo está mal, devuelve el error y no toca el carrito.
- `quitarDelCarrito(id)` arma un carrito nuevo con `filter`, dejando todos los renglones menos ese.
- Después de cada cambio, `mostrarCarrito()` vuelve a dibujar el carrito desde el array, así la pantalla siempre coincide con los datos.

### Pruebas del día 04
Comprobadas en el navegador (Chromium) con un script de Playwright: 53 comprobaciones, todas correctas. La compra de prueba es: Jean Recto 38 × 2, Jean Mom 36 Negro × 1, Jean Skinny 40 × 3 y Jean Recto 38 con descuento (150.000) × 1. Total: Gs. 1.225.000.

| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Antes (día 03) | Misma compra en la versión aprobada | No hay forma de cambiar la cantidad | ✅ | `antes-dia-03.png` |
| Después (día 04) | Misma compra en la versión nueva | Cada renglón con su campo Cantidad y botón Cambiar | ✅ | `despues-dia-04.png` |
| Cambiar cantidad | Jean Recto 38 (lista): 2 → 4 | Subtotal 720.000; total Gs. 1.585.000 | ✅ | `cambiar-cantidad.png` |
| Los demás no cambian | (después de cambiar) | Mom 1 × 220.000, Skinny 3 × 495.000 iguales | ✅ | `cambiar-cantidad.png` |
| Mismo nombre, otro renglón | (después de cambiar) | El Jean Recto 38 con descuento sigue en 1 × 150.000 | ✅ | `cambiar-cantidad.png` |
| Quitar | Quitar Jean Mom 36 Negro | Desaparece; los demás iguales; total Gs. 1.365.000 | ✅ | `quitar-prenda.png` |
| Cantidad 0 | Skinny: 3 → 0 | "Para sacar la prenda, usá Quitar… sigue en 3"; total igual | ✅ | `cantidad-cero.png` |
| Cantidad negativa | -1 | "No puede ser negativa… sigue en 3"; total igual | ✅ | `cantidad-negativa.png` |
| Cantidad decimal | 1,5 | Error de número entero; total igual | ✅ | `cantidad-decimal.png` |
| Cantidad con letras | dos | Error de número entero; total igual | ✅ | `cantidad-letras.png` |
| Cantidad vacía | (vacío) | "Falta completar la cantidad"; total igual | ✅ | `cantidad-vacia.png` |
| Empieza con 0 | 007 | "No puede empezar con 0"; total igual | ✅ | — |
| Corregir un error | Escribir en el campo marcado | Se quita el rojo | ✅ | — |
| Sin guardar | Escribir 5 sin confirmar | Aviso "Sin guardar"; el total no cambia | ✅ | `sin-guardar.png` |
| Enter | Enter en el campo | Skinny 5 × 825.000; total Gs. 1.695.000 | ✅ | — |
| Regresión: juntar | Agregar Jean Recto 38 × 1 (lista) | Se junta con el renglón editado: 4 + 1 = 5 | ✅ | — |
| Regresión: validaciones | Agregar con cantidad 0 desde el formulario | No se agrega, como en el día 03 | ✅ | — |
| Regresión: a mano | "Blusa blanca" × 2 + "blusa  BLANCA" × 1, después cambiar a 1 | Un renglón; se edita igual que los demás | ✅ | — |
| Total demasiado grande | Precio 9.000.000.000, cambiar cantidad a 9.000.000 | Error; no se cambia | ✅ | — |
| Quitar todo | Quitar todos los renglones | "El carrito está vacío", Gs. 0, Nueva compra desactivado | ✅ | — |
| Nueva compra | Después de editar | Carrito vacío y aviso oculto | ✅ | — |
| Celular | Pantalla de 375 px | Todo se lee sin desplazar de costado | ✅ | `celular.png` |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

## Desafío 05: descuento en caja

### El pedido de Ana
Ana quiere aplicar un descuento a **toda la compra** y ver cuánto se ahorra la clienta antes de cobrar.

### Cómo se usa
- Debajo de los renglones del carrito está el campo **Descuento (%)** con el botón **Aplicar descuento** (también funciona con Enter).
- Abajo se ven tres importes por separado: **Total antes del descuento**, **Descuento (X%)** en guaraníes y **Total a pagar**.
- Si Ana escribe otro número y no lo aplica, aparece "Sin aplicar" y el total no cambia.

### Reglas
- Se acepta un número **entero de 0 a 100**, incluidos los dos. También con `%` al final (`12%`).
- **Campo vacío al aplicar = 0%** (sin descuento). El campo muestra `0` para que se vea qué quedó aplicado.
- Si el dato no es un número entero (`abc`, `7,5`), es negativo (`-5`) o pasa de 100 (`101`), aparece un aviso en rojo y **sigue aplicado el último descuento válido**; el total no cambia.
- El descuento se **redondea al guaraní más cercano** antes de restarlo (Gs. 99.999 al 5% = 4.999,95 → Gs. 5.000).
- El **precio unitario de las prendas no cambia**: el descuento se calcula sobre el total.
- Si Ana cambia una cantidad o quita una prenda, todo se recalcula con el porcentaje vigente.
- **Nueva compra** borra el carrito y el descuento. Si el carrito quedó vacío pero hay un descuento, el botón sigue activo para poder borrarlo.

### Decisión para confirmar con Ana en la demostración
- **Solo porcentajes enteros** (sin `7,5%`). Así es más difícil equivocarse al escribir y la cuenta es fácil de verificar a mano.

### Cómo funciona por dentro
- `descuentoVigente` guarda el porcentaje aplicado (empieza en 0). Vive aparte del carrito, así los renglones no se tocan.
- `leerPorcentaje(texto)` revisa lo que escribió Ana y lo convierte en número con `Number(limpio)`. Devuelve `{ valor }` o `{ error }`, igual que `leerEnteroPositivo`.
- Al aplicar: si hay error, se marca el campo y se avisa, **sin cambiar** `descuentoVigente`. Si es válido, se guarda y se llama a `mostrarCarrito()`.
- `calcularDescuento(totalAntes, porcentaje)` hace `Math.round(totalAntes * porcentaje / 100)`.
- `mostrarCarrito()` calcula el total antes, el descuento y el total a pagar cada vez que se dibuja el carrito. Por eso cambiar o quitar una prenda recalcula solo.

### Pruebas del día 05
| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Inicio | Abrir la página | Total antes Gs. 0, Descuento (0%) Gs. 0, Total a pagar Gs. 0 | ✅ | `inicio.png` |
| Compra al 10% | Remera básica 50.000 × 5 = 250.000, aplicar 10 | Descuento − Gs. 25.000; total Gs. 225.000 | ✅ | `compra-250000-al-10.png` |
| Cambiar la compra | Cantidad 5 → 6 (Gs. 300.000) | Sigue 10%: − Gs. 30.000; total Gs. 270.000 | ✅ | `cambiar-a-300000.png` |
| 0% | Aplicar 0 | Descuento Gs. 0; total Gs. 300.000 | ✅ | `descuento-0.png` |
| 100% | Aplicar 100 | − Gs. 300.000; total Gs. 0 | ✅ | `descuento-100.png` |
| 101% | Aplicar 101 (con 100% aplicado) | Aviso "no puede ser mayor a 100%… Sigue aplicado 100%"; sin cambios | ✅ | `descuento-101.png` |
| Vacío | Aplicar con el campo vacío | Igual que 0%; el campo muestra 0 | ✅ | `descuento-vacio.png` |
| 105% (ejemplo del correo) | Con 10% aplicado, aplicar 105 | Aviso; sigue 10%; total Gs. 270.000 | ✅ | `descuento-105.png` |
| Letras | abc | Aviso de número entero; sigue el anterior | ✅ | `descuento-letras.png` |
| Decimal | 7,5 y 7.5 | Aviso de número entero; sigue el anterior | ✅ | — |
| Negativo | -5 | "No puede ser negativo"; sigue el anterior | ✅ | — |
| Otros | 1e2, -- | Aviso de número entero; sigue el anterior | ✅ | — |
| Sin aplicar | Escribir 20 sin confirmar | Aviso "Sin aplicar"; el total no cambia | ✅ | `sin-aplicar.png` |
| Enter | Enter en el campo | Se aplica 20%: total Gs. 240.000 | ✅ | — |
| Con % | 12% | Se aplica 12%; el campo queda en 12 | ✅ | — |
| Precio unitario | Con descuento aplicado | El renglón sigue diciendo Gs. 50.000 | ✅ | — |
| Redondeo | Pañuelo 99.999 × 1 al 5% | − Gs. 5.000; total Gs. 94.999 | ✅ | `redondeo-99999-al-5.png` |
| Redondeo (ejemplo del correo) | Cartera 123.456 × 1 al 7% | 8.641,92 → − Gs. 8.642; total Gs. 114.814 | ✅ | `redondeo-123456-al-7.png` |
| Quitar | Jean Recto 38 + Jean Mom Negro al 10%, quitar el Mom | 400.000 → 180.000; − Gs. 18.000; total Gs. 162.000 | ✅ | `quitar-prenda.png` |
| Quitar todo | Quitar el último renglón | Gs. 0 con 10% vigente; Nueva compra activo | ✅ | — |
| Nueva compra | Presionar Nueva compra | Carrito vacío, Descuento (0%), campo vacío, todo Gs. 0 | ✅ | `nueva-compra.png` |
| Regresión: juntar | Jean Recto 38 × 2 al 10%, agregar × 1 | Un renglón de 3: 540.000; total Gs. 486.000 | ✅ | — |
| Regresión: validaciones | Cantidad 0 en un renglón y en el formulario | No se cambia ni se agrega nada | ✅ | — |
| Celular | Pantalla de 375 px | Todo se lee sin desplazar de costado | ✅ | `celular.png` |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

## Desafío 06: comprobante de demostración

### El pedido de Ana
«Quiero mostrarle a la clienta un resumen prolijo que pueda imprimir o ver desde su teléfono. Que no parezca una factura legal si todavía no tenemos ese sistema.»

### Cómo se usa
- Debajo del carrito está el **comprobante**: se arma solo con la compra actual y se actualiza con cada cambio (agregar, cambiar una cantidad, quitar, aplicar un descuento).
- Muestra la **fecha y hora**, una tabla con **prenda, cantidad, precio unitario e importe**, y abajo el **subtotal**, el **descuento** y el **total a pagar**.
- Arriba dice bien visible **«Comprobante interno de prueba - no fiscal»**, y abajo: «Documento interno sin validez fiscal. No reemplaza a la factura.»
- **Imprimir comprobante** abre la ventana de impresión del navegador (también sirve para «Guardar como PDF»). En el papel sale **solo el comprobante**: sin botones, campos ni el resto de la caja.

### Reglas
- El comprobante usa **los mismos importes** que la caja: `mostrarCarrito()` los calcula una sola vez y se los pasa a `mostrarComprobante()`.
- **Imprimir no cambia nada:** no toca el carrito ni el descuento, no guarda ventas y no mueve stock. Si se cancela la impresión, todo queda igual.
- La fecha es la del **reloj del dispositivo** y se vuelve a poner justo antes de imprimir (`beforeprint`), así el papel tiene la hora real.
- Con el carrito vacío, el comprobante dice «Todavía no hay prendas en la compra.» y el botón Imprimir está desactivado.
- **Nueva compra** deja el comprobante vacío y en Gs. 0.
- En el celular (360 px) entra entero, sin desplazar de costado: los nombres largos pasan a otra línea.

### Decisiones para confirmar con Ana en la demostración
- **El comprobante está siempre a la vista** debajo de la caja (no hay que tocar un botón para verlo).
- **Qué datos muestra:** fecha, prendas, cantidades, precios, subtotal, descuento y total. No tiene número de comprobante, datos de la clienta ni datos de la boutique (RUC, dirección), para que no parezca una factura. Hay que preguntarle a Ana qué más necesita ver.
- **Cómo se evita la confusión con una factura:** el rótulo «no fiscal» arriba, en un recuadro de color, y la leyenda abajo. Ver con Ana si le alcanza.

### Cómo funciona por dentro
- **HTML (`index.html`):** una `<section id="comprobante">` con un `<header>` (rótulo, título y `<time>` para la fecha) y una `<table>`: los encabezados van en `<thead>` (`<th scope="col">`), las prendas en `<tbody id="comprobante-renglones">` (vacío: lo llena JavaScript) y los totales en `<tfoot>`.
- **JavaScript (`app.js`):** `mostrarComprobante(totalAntes, montoDescuento, totalAPagar)` recorre el carrito, crea un `<tr>` con cuatro `<td>` por prenda y escribe los totales. Los importes usan `formatoGuaranies` («Gs. 180.000») y la fecha `formatoFecha` («14/12/2026, 09:30 a. m.»). El botón llama a `window.print()`.
- **CSS (`estilos.css`):** `.comprobante` lo muestra como un papel blanco. `@media (max-width: 380px)` achica la letra y los márgenes en el celular. `@media print` oculta el encabezado, el formulario, el carrito, el pie y el botón del comprobante, y deja el comprobante sin bordes ni sombra.

### Pruebas del día 06
Comprobadas en el navegador (Chromium) con un script de Playwright: 29 comprobaciones, todas correctas. También se repitieron las pruebas del día 05 (siguen igual).

| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Inicio | Abrir la página | «Todavía no hay prendas…», todo en Gs. 0, Imprimir desactivado, rótulo no fiscal y fecha de hoy | ✅ | `comprobante-vacio.png` |
| Dos prendas con descuento | Jean Recto 38 × 2 + Jean Mom 36 Negro × 1, aplicar 10% | Filas 360.000 y 220.000; subtotal 580.000; − 58.000; total Gs. 522.000 | ✅ | `dos-prendas-al-10.png` |
| Caja = comprobante | (después de aplicar) | Los tres importes de la caja y del comprobante son iguales | ✅ | `pantalla-completa.png` |
| Cambiar una cantidad | Jean Mom 1 → 2 | Fila 2 × 220.000 = 440.000; subtotal 800.000; − 80.000; total Gs. 720.000; caja igual | ✅ | `cambiar-cantidad.png` |
| Descuento inválido | Aplicar 105 | El comprobante no cambia | ✅ | — |
| Imprimir y cancelar | Tocar Imprimir comprobante | Se abre la impresión; carrito, descuento y totales iguales antes y después | ✅ | — |
| Vista de impresión | Vista previa / Guardar como PDF | Solo el comprobante; ningún botón ni campo | ✅ | `vista-impresion.png`, `comprobante-impreso.pdf` |
| Nombre con signos | `<b>Blusa</b>` escrito a mano | Se ve tal cual, como texto | ✅ | — |
| Quitar | Quitar una prenda | El comprobante se recalcula | ✅ | — |
| Celular | Pantalla de 360 px | Entra entero, sin desplazar de costado | ✅ | `celular-360.png` |
| Nueva compra | Presionar Nueva compra | Comprobante vacío, Descuento (0%), Gs. 0, Imprimir desactivado | ✅ | — |
| Regresión | Pruebas del día 05 (descuento, redondeo, editar, quitar) | Igual que antes | ✅ | — |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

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
