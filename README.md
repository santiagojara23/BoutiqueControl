# BoutiqueControl · Caja rápida

Página para cobrar en la boutique: se agregan las prendas a un carrito y se ve el total de la compra en guaraníes.
Clienta: Ana Lucía (boutique). Datos ficticios.

- **Desafío 01:** caja con precio y cantidad, validaciones y formato en guaraníes.
- **Desafío 02:** lista de prendas. Al elegir una, su precio se carga solo en la caja.
- **Desafío 03:** carrito de compras con varias prendas, subtotal por renglón y total de la compra.
- **Desafío 04:** corregir la compra sin empezar de nuevo: cambiar la cantidad de un renglón o quitarlo, sin tocar los demás.
- **Desafío 05:** descuento en caja: un porcentaje para toda la compra, con el total antes del descuento, el descuento en guaraníes y el total a pagar.
- **Desafío 06:** comprobante interno de prueba (no fiscal) con la compra, para mostrar en el celular o imprimir.
- **Desafío 07:** buscador de prendas mientras se escribe, y alta de prendas nuevas con foto (quedan guardadas al recargar).
- **Desafío 08:** catálogo: una tabla con cada variante (modelo, categoría, talle, color, precio, SKU, código de barras, stock mínimo y stock de demostración).
- **Desafío 09:** ventas en la nube (Supabase): un solo stock para la computadora y el celular, que se actualiza solo; historial de ventas; app instalable desde Chrome y versiones nuevas sin reinstalar.
- **Desafío 10:** la misma venta de 12 prendas en la mitad del tiempo (de 2:00 a 0:57): tocar la tarjeta suma al carrito, botones − y + y una barra para ir a cobrar.
- **Desafío 11:** compras a proveedores que suben el stock (todo o nada, sin repetir), proveedores, historial de compras con filtros, alertas de reposición y pestañas.
- **Desafío 12:** versión piloto: cada persona crea su cuenta y su boutique, con sus datos separados; primeros pasos y guía de uso.

## Cómo abrirla
Desde el día 09 la caja se usa desde su dirección en internet, **https://boutiquecontrol.santiagojara23.workers.dev**, y pide iniciar sesión. Se puede instalar como app desde Chrome (ver «Desafío 09»).
Para probarla en la computadora sin publicar: `python3 -m http.server 8765` en esta carpeta y abrir `http://localhost:8765` (con doble clic en `index.html` no funciona el inicio de sesión ni la instalación).

## Archivos
- `index.html`: estructura de la página (campos, botones, zona de resultado).
- `estilos.css`: diseño visual.
- `compras.js`: pestañas, proveedores, compras, historial de compras y alertas (ver «Desafío 11»).
- `boutique.js`: configuración de la boutique y primeros pasos (ver «Desafío 12»).
- `guia.html`: guía para la persona que prueba el piloto.
- `supabase/migracion-dia-12.sql`: separa los datos por boutique (día 12; se corre después de la del día 11).
- `supabase/migracion-dia-11.sql`: tablas de proveedores y compras, y la compra todo-o-nada (día 11; se corre después de `esquema.sql`).
- `supabase/esquema.sql`: la base en la nube (día 09): tablas, las 7 variantes de fábrica, permisos y la venta todo-o-nada. Reemplaza a `prendas.js`.
- `nube.js`, `version.js`, `sw.js`, `manifest.webmanifest`, `_headers`, `iconos/` y `vendor/`: conexión con la nube, versión, instalación como app y publicación (ver «Desafío 09»).
- `fotos/`: una foto por cada prenda de fábrica (dibujos propios, sin derechos de terceros ni marcas de agua). Desde el día 09, las prendas nuevas se dan de alta desde la página y se guardan en la nube.
- `app.js`: arma las tarjetas de prendas, filtra con el buscador, da de alta prendas nuevas con foto, carga el precio, valida, maneja el carrito (agregar, juntar, cambiar cantidad, quitar, total, descuento), lo muestra en pantalla, arma el comprobante y maneja los botones.
- `evidencias/`: capturas de las pruebas del día 01. Las de cada día siguiente están en `evidencias/dia-02/`, `evidencias/dia-03/`, `evidencias/dia-04/`, `evidencias/dia-05/`, `evidencias/dia-06/`, `evidencias/dia-07/`, `evidencias/dia-08/`, `evidencias/dia-09/`, `evidencias/dia-10/`, `evidencias/dia-11/` y `evidencias/dia-12/`.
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

## Desafío 07: buscador y fotos

### El pedido (de la prueba con Ana del 14/12)
En la demostración del día 06, Santiago le propuso a Ana un buscador. Pedro lo pidió para hoy, junto con fotos:
1. **Buscador:** Ana escribe y ve las coincidencias debajo **mientras escribe**, sin apretar Enter. Al elegir una prenda, sigue la venta como siempre.
2. **Foto por producto:** al dar de alta una prenda se le puede cargar una foto, y se ve una **miniatura junto a su nombre** en los resultados. Una prenda puede no tener foto. Las fotos **siguen con su prenda al recargar** la página. Además, las 6 prendas de fábrica tienen su propia foto en `fotos/`.

### Cómo se usa
- **Buscar:** arriba de la lista hay un campo «Buscar prenda». Con cada letra, la lista muestra solo las prendas que coinciden y debajo dice cuántas («2 prendas coinciden con «mom»»). Si no coincide ninguna, lo avisa. Al borrar lo escrito, vuelven todas.
- Se busca en el **nombre, el talle y el color**, sin importar mayúsculas ni tildes: «negro», «NEGRO», «38» o «clasico» (para «Azul clásico») funcionan.
- **Vender:** se toca la tarjeta de un resultado y se sigue igual que antes (precio cargado, cantidad, Agregar al carrito). Después de agregar, el buscador queda vacío y con el cursor, listo para la próxima prenda.
- **Nueva prenda:** en la tarjeta «Nueva prenda» se completan nombre, talle, color y precio, y opcionalmente se elige una foto (se ve una vista previa antes de guardar). Con **Guardar prenda** aparece en la lista y ya se puede buscar y vender.

### Reglas
- Nombre, talle, color y precio son obligatorios (talle y color son los que distinguen dos prendas iguales, como se acordó con Ana el día 02). El precio sigue las mismas reglas que en la caja.
- En el alta, la foto es opcional. Si el archivo no es una imagen o no se puede abrir, se avisa y no se guarda nada. Sin foto, la tarjeta muestra un recuadro «Sin foto».
- La foto se **achica a 240 px** de lado antes de guardarla (una foto del celular puede pesar varios MB y el navegador guarda unos 5 MB en total).
- Enter en el buscador **no agrega** al carrito.
- Si la prenda elegida queda oculta por la búsqueda, **sigue elegida** (abajo dice «Elegida: …»).
- El carrito, el descuento y el comprobante funcionan igual que en el día 06. El alta y el buscador no salen al imprimir.

### Decisiones para confirmar con Ana en la demostración
- **Dónde se guardan las prendas nuevas:** en este navegador (localStorage). Si Ana abre la página en otro celular o borra los datos del navegador, no las ve. Cuando haya servidor y base de datos (semana 5 del plan), se guardan ahí.
- **No hay botón para borrar o editar una prenda dada de alta**, ni para cambiarle la foto: no se pidió. Preguntarle si lo necesita.
- **Las prendas de fábrica tienen una foto dibujada** (en `fotos/`), con su corte y su color, para la demostración. Cuando Ana tenga fotos reales de su mercadería, se reemplazan esos archivos.
- **Después de guardar una prenda no se elige sola** para la venta: se busca y se toca, como cualquier otra.
- **La búsqueda es por «contiene»:** «j» muestra todo lo que tenga una j en el nombre, el talle o el color.

### Cómo funciona por dentro
- **HTML (`index.html`):** el `<input id="buscar" type="search">` **recibe** lo que Ana escribe. Los resultados son las mismas tarjetas de siempre, dentro de `<div id="prendas">`, y `<p id="resultados-busqueda">` dice cuántas coinciden. El alta es otra `<section class="alta-prenda">` con su `<form id="form-alta">` y un `<input type="file" accept="image/*">` para la foto.
- **JavaScript (`app.js`):**
  - `campoBuscar.addEventListener("input", filtrarPrendas)`: el evento `input` se dispara con **cada letra** (y al borrar), por eso no hace falta Enter.
  - `filtrarPrendas()` pasa lo escrito por `normalizar()` (minúsculas, sin tildes ni espacios de más), recorre las tarjetas y a cada una le pone `hidden` si `coincide(prenda, busqueda)` da falso. No borra tarjetas: solo las oculta. Con el buscador vacío, `includes("")` es verdadero para todas, por eso vuelven todas.
  - **La foto queda vinculada a la prenda** porque es una propiedad del mismo objeto: `{ id, nombre, talle, color, precio, foto }`. `prepararFoto()` achica la imagen con un `<canvas>` y la convierte en texto (`data:image/jpeg;base64,…`). `crearMiniatura(prenda)` usa `prenda.foto` como `src` de la `<img>` (o pone «Sin foto» si es `null`).
  - **Guardado:** `guardarPrendasNuevas()` hace `localStorage.setItem(…, JSON.stringify(lista))`; al abrir la página, `leerPrendasNuevas()` hace `JSON.parse` y descarta lo que no tenga forma de prenda (`esPrendaValida`). `todasLasPrendas()` junta las de `prendas.js` con las nuevas.
  - El radio de cada tarjeta guarda solo el `id`; `prendaSeleccionada()` busca con ese id el objeto completo. Desde ahí, la venta sigue igual que antes.
- **CSS (`estilos.css`):** la tarjeta pasa a `display: grid` con dos columnas (miniatura de 52 px y textos). `.tarjeta-prenda[hidden] { display: none; }` hace falta porque `display: grid` le ganaría al atributo `hidden`. `object-fit: cover` recorta la foto sin deformarla. En `@media print` se agregó `.alta-prenda`.

### Pruebas del día 07
Comprobadas en el navegador (Chromium) con un script de Playwright, servido por `http://` para probar la recarga: 54 comprobaciones, todas correctas. También se repitieron las 29 pruebas del día 06 (siguen igual).

| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Inicio | Abrir la página | 6 prendas, cada una con SU foto de `fotos/` (cargada), sin aviso de búsqueda | ✅ | `01-inicio.png` |
| Letra por letra | Escribir «j», después «je» | 6 coincidencias en cada paso, sin Enter | ✅ | — |
| Buscar | «mom» | Solo los 2 Jean Mom, «2 prendas coinciden» | ✅ | `02-buscar-mom.png` |
| Mayúsculas y tildes | «NEGRO», «clasico», «38», «  jean   recto » | 1, 1 (Azul clásico), 1, 2 | ✅ | — |
| Sin coincidencias | «xyz» | Ninguna tarjeta y aviso «Ninguna prenda coincide…» | ✅ | `03-sin-coincidencias.png` |
| Borrar la búsqueda | Borrar letra por letra | Vuelven las 6 y se oculta el aviso | ✅ | — |
| Enter | Enter en el buscador | No agrega ni muestra errores | ✅ | — |
| Vender desde resultados | Buscar «mom», elegir Negro, cantidad 1 | Precio 220.000, total Gs. 220.000, buscador vacío y con el cursor | ✅ | — |
| Elegida oculta | Elegir Recto 38 y buscar «mom» | Sigue «Elegida: Jean Recto…» y se agrega bien | ✅ | — |
| Alta vacía | Guardar sin datos | 4 errores (uno por campo), campos en rojo, nada guardado | ✅ | `04-alta-errores.png` |
| Alta inválida | Precio 230.5 · archivo .txt · imagen rota | Error del precio · «tiene que ser una imagen» · «No se pudo abrir la foto» | ✅ | — |
| Alta con foto | Jean Wide Leg, 40, Negro, 230.000, foto de 2000×1500 | Vista previa, «Guardada: …», tarjeta con miniatura; foto guardada a 240×180 | ✅ | `05-alta-con-vista-previa.png`, `07-lista-con-fotos.png` |
| Alta sin foto | Cinto de cuero, sin foto | Tarjeta con «Sin foto» | ✅ | `07-lista-con-fotos.png` |
| Buscar la nueva | «wide» | Solo Jean Wide Leg, con su miniatura | ✅ | `06-buscar-prenda-nueva.png` |
| Recargar | Recargar la página | Mismas 9 prendas, mismo orden, cada una con su foto; el Cinto sigue sin foto | ✅ | `08-despues-de-recargar.png` |
| Venta con la nueva | Wide Leg × 2 + Mom Celeste × 1, 10% | 670.000 − 67.000 = Gs. 603.000; comprobante igual a la caja | ✅ | `09-venta-prenda-nueva.png` |
| Editar y quitar (D04) | Wide Leg 2 → 1, quitar Mom | Gs. 396.000 y después Gs. 207.000; comprobante igual | ✅ | — |
| Impresión | Vista de impresión | Solo el comprobante (sin buscador ni alta) | ✅ | `10-comprobante-impreso.pdf` |
| Nombre con signos | `<img src=x onerror=alert(1)>` como nombre | Se ve como texto | ✅ | — |
| Alta con búsqueda escrita | Buscar «wide» y dar de alta una pollera | La pollera queda oculta hasta borrar la búsqueda | ✅ | — |
| Navegador lleno | Simular que no hay lugar | Aviso «no tiene más lugar» y no se agrega la tarjeta | ✅ | — |
| Guardado roto | Texto inválido en localStorage | Abre igual con las 6 de fábrica; una prenda mala se descarta sola | ✅ | — |
| Celular | 360 px con fotos | Sin desplazar de costado, una tarjeta por fila | ✅ | `11-celular-360.png` |
| Regresión | 29 pruebas del día 06 | Iguales | ✅ | — |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

## Desafío 08: diseño del catálogo

### El pedido
Partiendo de la caja del día 07, armar un **catálogo** con al menos 5 variantes ficticias. De cada una se ve: modelo, categoría, talle, color, precio en guaraníes, **SKU** único, **código de barras**, **stock mínimo** y **stock de demostración**. Cada variante tiene un **id estable**, los códigos **conservan los ceros del principio** y el stock es un **entero no negativo**. Todavía no hay movimientos de stock ni base de datos.

### Cómo se usa
- **Ver el catálogo:** abajo de todo de la página (o con el enlace «catálogo» del encabezado). Arriba dice cuántas variantes hay. En la computadora es una tabla; en el celular, cada variante es una ficha con el título de cada dato al lado.
- **Caja:** cada tarjeta de la lista ahora muestra también su SKU (ej: `SKU JM-38-NEG`). Todo lo demás (buscar, vender, descuento, comprobante) sigue igual.
- **Nueva prenda:** el alta pide además categoría, SKU, código de barras, stock mínimo y stock. Al guardar, la variante aparece en la lista de la caja **y** en el catálogo.

### Las 7 variantes de fábrica
| id (interno) | Modelo | Talle | Color | SKU | Código de barras | Stock mín. | Stock |
|---|---|---|---|---|---|---|---|
| `recto-38-azul-claro` | Jean Recto | 38 | Azul claro | JR-38-AZC | 0078910000014 | 2 | 4 |
| `recto-42-azul-oscuro` | Jean Recto | 42 | Azul oscuro | JR-42-AZO | 0078910000021 | 2 | 1 |
| `mom-36-celeste` | Jean Mom | 36 | Celeste | JM-36-CEL | 0078910000038 | 2 | 3 |
| `mom-36-negro` | Jean Mom | 36 | Negro | JM-36-NEG | 0078910000045 | 2 | 5 |
| `mom-38-negro` | Jean Mom | 38 | Negro | JM-38-NEG | 0078910000052 | 2 | 0 |
| `skinny-40-azul` | Jean Skinny | 40 | Azul clásico | JS-40-AZU | 0078910000069 | 3 | 6 |
| `skinny-44-gris` | Jean Skinny | 44 | Gris | JS-44-GRI | 0078910000076 | 1 | 2 |

Todos los códigos son ficticios. `mom-38-negro` es nueva: es el mismo Jean Mom Negro que `mom-36-negro`, pero en talle 38.

### Cómo distingue Ana dos variantes (y por qué el nombre no alcanza)
«Jean Mom» aparece en **tres** filas, y «Jean Mom Negro» en **dos**: el 36 y el 38 tienen el mismo nombre, el mismo color, la misma foto y el mismo precio. Si Ana busca por nombre, no sabe cuál vendió ni de cuál le queda stock (del 36 quedan 5, del 38 ninguno). Lo que las separa es el **talle**, y con él el **SKU** (`JM-36-NEG` / `JM-38-NEG`) y el **código de barras** (`…045` / `…052`). Por eso el SKU se ve en la tarjeta de la caja y el comprobante sigue mostrando el talle en cada renglón.

### Para qué sirve cada identificador
| Dato | Quién lo usa | Ejemplo | Por qué es distinto de los otros |
|---|---|---|---|
| **id** | El programa | `mom-38-negro` | Es la clave interna: el radio de la tarjeta y la fila del catálogo (`data-id`) guardan el id, y con él se busca el objeto. **No cambia nunca**, aunque cambie el precio, el nombre o el SKU. Ana no lo ve. |
| **SKU** | Ana y el personal | `JM-38-NEG` | Código interno de la boutique, corto y **legible**: se entiende modelo, talle y color. Es único. |
| **Código de barras** | El lector de códigos (y el proveedor) | `0078910000052` | Número de la etiqueta, para escanear. No lo inventa Ana: viene impreso en la prenda. Es único y **se guarda como texto**: como número, `0078910000052` pasaría a ser `78910000052`. |

### Reglas
- **SKU:** obligatorio, letras sin tilde, números y guiones; se guarda en **mayúsculas** («jw-40-neg» queda «JW-40-NEG»). No se puede repetir (tampoco cambiando mayúsculas).
- **Código de barras:** obligatorio, **solo dígitos, entre 8 y 14** (los largos de los códigos de barras de comercio). Se guarda como texto, con sus ceros. No se puede repetir.
- **Stock mínimo y stock:** enteros **desde 0** (0 = agotada). No se aceptan negativos, decimales ni letras.
- **Categoría:** obligatoria (ej: Jean, Blusa).
- El stock es **de demostración**: todavía no baja al vender (eso son los movimientos, más adelante).
- El catálogo no sale al imprimir el comprobante.

### Decisiones para confirmar con Ana en la demostración
- **Formato del SKU:** propuse `MODELO-TALLE-COLOR` (ej: `JM-38-NEG`). Preguntarle si ya usa algún código en sus etiquetas o cuadernos.
- **Código de barras:** usé códigos ficticios de 13 dígitos. Si sus prendas vienen con código del proveedor, se carga ese; si no tienen, hay que decidir quién los genera.
- **Prendas cargadas el día 07** (antes de que existieran estos datos): no se pierden. Se muestran con «Sin categoría», «—» en SKU y código, y stock 0. No hay forma de completarlas todavía (no hay botón de editar, igual que el día 07).
- **Stock por debajo del mínimo:** el catálogo solo muestra los números; todavía no avisa. Se puede marcar en otro desafío.
- **SKU en la caja:** lo agregué en chico en cada tarjeta para que Ana no confunda el 36 con el 38 al cobrar. Preguntarle si le sirve o le estorba.

### Cómo funciona por dentro
- **Datos (`prendas.js`):** cada variante es un objeto con `{ id, nombre, categoria, talle, color, precio, foto, sku, codigoBarras, stockMinimo, stock }`. `sku` y `codigoBarras` van **entre comillas** (texto); `precio`, `stockMinimo` y `stock` son números.
- **HTML (`index.html`):** `<section id="catalogo">` con una `<table>`: el `<thead>` tiene los 9 títulos (`<th scope="col">`) y el `<tbody id="catalogo-filas">` empieza vacío.
- **JavaScript (`app.js`), del objeto a la tabla:**
  1. `mostrarCatalogo()` vacía el `<tbody>` y recorre `todasLasPrendas()` (las de fábrica + las dadas de alta).
  2. Para cada variante llama a `crearFilaCatalogo(prenda)`, que crea un `<tr>` con `data-id` = id, un `<th scope="row">` con el modelo y un `<td>` por cada dato. Cada `<td>` lleva `data-titulo` con el nombre de su columna.
  3. Los textos se ponen con **`textContent`**: el código queda tal cual (con sus ceros) y un texto con `<` se ve como texto. El precio pasa por `formatoGuaranies`. Si el SKU es `null`, `??` muestra «—».
  4. Se llama al abrir la página y después de cada alta.
- **Validación del alta:** `leerSku()` y `leerCodigoBarras()` usan expresiones regulares (`/^[A-Z0-9][A-Z0-9-]*$/` y `/^\d{8,14}$/`) y `todasLasPrendas().some(...)` para no repetir. `leerEnteroNoNegativo()` acepta el `0` y para lo demás usa el mismo `leerEnteroPositivo()` del precio.
- **Prendas viejas:** `esPrendaValida()` acepta que falten los datos nuevos, pero si están deben servir (un stock negativo guardado se descarta). `completarDatosCatalogo()` les pone los valores por defecto sin pisar lo que ya tienen (`{ ...valores, ...prenda }`).
- **CSS (`estilos.css`):** `border-collapse`, números alineados a la derecha (`.numero`), SKU y código en letra de **ancho fijo** y sin cortar (`.codigo`, `white-space: nowrap`). El catálogo es más ancho que la caja (hasta 1000 px). En pantallas de hasta 760 px, `@media` cambia la tabla a `display: block`: cada `<tr>` es una ficha, el `<thead>` se oculta (pero lo sigue leyendo un lector de pantalla) y `td::before { content: attr(data-titulo); }` escribe el título al lado de cada dato. El HTML es el mismo: solo cambia cómo se ve.

### Pruebas del día 08
Comprobadas en Chromium con un script de Playwright, servido por `http://`: **43 comprobaciones, todas correctas**. Además se repitieron las 54 pruebas del día 07 (ajustadas a 7 variantes de fábrica y a los campos nuevos del alta) y las 29 del día 06: todas siguen bien.

| Caso | Acción | Resultado esperado | Resultado obtenido | Captura |
|---|---|---|---|---|
| Catálogo | Abrir la página | 7 variantes, 9 columnas, ningún dato vacío, precios en Gs., SKU y códigos únicos, cada fila con su `data-id` | ✅ | `01-catalogo-escritorio.png` |
| Código con 0 | Mirar Jean Recto 38 | Se ve `0078910000014` (13 dígitos); en `prendas.js` es texto. Como número sería `78910000014` | ✅ | `01-catalogo-escritorio.png` |
| Stock | Mirar Jean Mom 38 | Stock `0` (agotada); todos los stocks son enteros desde 0 | ✅ | — |
| Dos talles del mismo modelo | Jean Mom Negro 36 y 38 | Mismo modelo y color; distinto talle, SKU (`JM-36-NEG` / `JM-38-NEG`) y código | ✅ | `02-dos-talles-mismo-modelo.png` (marco amarillo agregado solo para la captura) |
| Caja con SKU | Buscar «negro» | Aparecen las dos y se distinguen por talle y SKU | ✅ | `03-caja-dos-talles-con-sku.png` |
| Venta de las dos | Mom 36 × 1 + Mom 38 × 2, 10 % | 660.000 − 66.000 = Gs. 594.000; comprobante con dos renglones (Talle 36 y Talle 38) | ✅ | `04-venta-dos-talles.png` |
| SKU repetido | «jm-36-neg» | «Ya hay una prenda con el SKU JM-36-NEG» | ✅ | — |
| SKU inválido | «JW 40 NEG» | «solo puede tener letras…» | ✅ | — |
| Código inválido | `00789100000AB` · `12345` · `0078910000014` (repetido) | «solo números» · «entre 8 y 14» · «Ya hay una prenda con el código…» | ✅ | — |
| Stock inválido | Stock `-1` · mínimo `1,5` | «no puede ser negativo» · «debe ser un número entero» | ✅ | — |
| Faltan datos | Sin categoría ni mínimo | Esos dos campos en rojo; no se guarda nada; siguen 7 filas | ✅ | `05-alta-errores.png` |
| Alta correcta | Jean Wide Leg, SKU «jw-40-neg», código `0078910000083`, stock 0 | 8 variantes; SKU `JW-40-NEG`; código con sus ceros (texto en localStorage); stock 0 (número); id `nueva-…` | ✅ | `06-catalogo-con-prenda-nueva.png` |
| Recargar | Recargar la página | Mismo catálogo; el código nuevo sigue sin poder repetirse | ✅ | — |
| Texto con HTML | Categoría `<b>Blusa</b>` | Se ve como texto | ✅ | — |
| Prenda del día 07 | Guardada sin los datos nuevos | Aparece con «Sin categoría», «—» y stock 0; una guardada con stock negativo se descarta | ✅ | `07-prenda-del-dia-07.png` |
| Celular | 360 px | Cada variante es una ficha con títulos; sin desplazar de costado | ✅ | `08-catalogo-celular-360.png` |
| Impresión | Vista de impresión | El catálogo no sale | ✅ | — |
| Enlace | Tocar «catálogo» en el encabezado | Baja hasta la tabla | ✅ | — |
| Regresión | 54 pruebas del día 07 + 29 del día 06 | Todas bien | ✅ | — |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

## Desafío 09: ventas en la nube y app en el celular

### El pedido
Ana quiere usar la caja en la computadora y en el celular a la vez, con un solo stock: lo que se vende en un equipo tiene que verse en el otro sin recargar. Además quiere instalar la caja en el celular como una app y recibir las versiones nuevas sin reinstalar ni perder datos.

### Cómo se usa
1. Abrir **https://boutiquecontrol.santiagojara23.workers.dev** (Cloudflare, con HTTPS) e iniciar sesión con el usuario de prueba. La contraseña se le pasa a Ana por mensaje aparte: no está en el repositorio ni en el video.
2. Elegir prendas como siempre y tocar **Confirmar venta**. La nube responde «Venta N° X confirmada» y el stock baja en todos los equipos abiertos.
3. **Nueva compra** deja la caja lista para la próxima clienta. Una venta confirmada ya no se puede cambiar.
4. **Instalar en el celular (Android, Chrome):** abrir la dirección → menú ⋮ → **Agregar a la pantalla principal** → **Instalar**. Aparece el ícono «BoutiqueControl»; se abre desde ahí, sin barra del navegador. En la computadora: el ícono de instalar en la barra de direcciones de Chrome.
5. **Versión nueva:** cuando se publica, al abrir la app aparece «Hay una versión nueva del programa» → **Actualizar**. La versión se ve al pie de la página («Versión 9.0.0»).

### Dos clases de cambios
| Qué cambia | Ejemplo | Cómo le llega a Ana |
|---|---|---|
| **Datos** (stock, ventas, prendas) | Se vendieron 2 en la PC | Solo, en menos de un segundo, en todos los equipos con la app abierta. No hay que tocar nada. |
| **Programa** (pantallas, botones, reglas) | Pasar de la versión 9.0.0 a la 9.0.1 | Se publica en la misma dirección. Al abrir la app aparece el aviso y Ana toca **Actualizar**. No se reinstala nada y no se pierden ventas, porque las ventas no están en el celular: están en la nube. |

### Qué pasa cuando Ana confirma una venta
1. La caja arma la venta (prendas, cantidades, precios y descuento) y le pone un **número de operación único**.
2. La envía a la nube (Supabase). La nube revisa que la sesión tenga permiso.
3. En **un solo paso** (una transacción), por cada variante: «si hay stock suficiente, restá». Si falta stock de **una** variante, se deshace **todo**: no hay venta a medias ni stock descontado a medias.
4. Si todo alcanzó, guarda la venta con su número y responde «Venta N° X confirmada».
5. La nube avisa por **tiempo real** a los otros equipos que cambió el stock y que hay una venta nueva. Esos equipos vuelven a leer los datos y actualizan la pantalla (en la prueba tardó menos de medio segundo).

**Si falta stock:** la venta no se registra, el carrito queda igual y el mensaje dice cuánto queda (ej: «No alcanza el stock de Jean Mom · Talle 36 · Negro (SKU JM-36-NEG): pediste 4, queda 3.»).
**Si no hay internet:** la caja no confirma. Si se cortó justo al enviar, avisa «la venta NO está confirmada»: al volver internet se toca **Confirmar venta** de nuevo y, como lleva el mismo número de operación, no se cobra dos veces.
**Doble clic o dos cajas por la última unidad:** la nube atiende una por vez esa variante; la segunda recibe «No alcanza el stock». El stock nunca queda negativo.

### Decisiones para confirmar con Ana
- **Ventas anteriores:** hasta el día 08 las ventas no se guardaban en ningún lado (el carrito se borraba al recargar). No había historial que importar, así que el historial empieza vacío en la nube. Las prendas dadas de alta en el navegador (días 07 y 08) eran de prueba y no se pasan; en la nube están las 7 variantes con su ID, SKU, código de barras (con sus ceros), precio y stock.
- **Quién puede usarla:** solo usuarios creados por el dueño en Supabase (no se puede crear una cuenta desde la página). Sin sesión no se puede leer ni vender. Con sesión, el stock **solo** baja vendiendo: no se puede cambiar a mano desde la app.
- **Precio de cada renglón:** lo envía la caja, porque Ana puede cambiar el precio al cobrar (día 02). La nube revisa que sea mayor a cero.
- **Prenda nueva:** se da de alta desde la página y aparece sola en los otros equipos.
- **Volver a empezar la demostración:** desde el SQL Editor de Supabase, `select public.reiniciar_demo();` (la app no tiene permiso para hacerlo).

### Cómo funciona por dentro
- `supabase/esquema.sql`: tablas `prendas`, `ventas` y `venta_renglones`, las 7 variantes, permisos (RLS) y la función `registrar_venta`, que hace la venta todo-o-nada.
- `nube.js`: la conexión con Supabase (iniciar sesión, leer, vender, dar de alta y escuchar cambios). La «clave pública» que aparece ahí está hecha para ir en la página: sola no deja hacer nada, porque los permisos se revisan en la base con la sesión de cada usuario. La clave secreta y la contraseña de la base **no** están en el código.
- `version.js`: el número de versión. `sw.js` (service worker): guarda la app en el equipo para abrirla rápido y detecta las versiones nuevas. `manifest.webmanifest` e `iconos/`: lo que Chrome necesita para instalarla.
- `_headers`: le dice a Cloudflare (Workers, sitio estático) que no guarde en caché `sw.js` ni `version.js`, para que la versión nueva se note enseguida.
- `vendor/supabase.js`: la librería oficial de Supabase (licencia MIT, en `vendor/supabase-LICENSE.txt`), guardada en el repositorio para no depender de otro sitio.

### Publicar una versión nueva
1. Cambiar el número en `version.js` (ej: `9.0.0` → `9.0.1`) junto con el cambio del programa, y hacer commit y push.
2. Publicar con la herramienta de Cloudflare (`cf`), desde una carpeta con los archivos de la página (sin `evidencias/`, `estudio/`, `supabase/` ni el README): `cf deploy .` Se publica en la misma dirección, como una versión nueva del mismo sitio.
3. En el celular, al abrir la app aparece **Actualizar**. Las ventas y el stock siguen iguales.

### Comparación de bases de datos en la nube
Planes gratis revisados en las páginas oficiales de precios el 17/12/2026. No se contrató nada pago.

| Base | Tipo | Cómo se conectaría BoutiqueControl | Plan gratis (página oficial) | Ventaja o dificultad |
|---|---|---|---|---|
| **Supabase** ✔ | PostgreSQL (SQL) | Directo desde la página con su librería: inicio de sesión, lectura, función de venta y tiempo real | 500 MB de base, 50.000 usuarios activos por mes, 2 millones de mensajes de tiempo real; el proyecto se pausa tras 1 semana sin uso; máximo 2 proyectos ([supabase.com/pricing](https://supabase.com/pricing)) | Trae todo lo que pide el desafío (base, usuarios, permisos y tiempo real) sin programar un servidor |
| Neon | PostgreSQL (SQL) | Con su API de datos y su sistema de usuarios, o con un servidor propio (ej: un Worker) | 100 horas de cómputo por proyecto, 1 GB por proyecto; se apaga a los 5 min sin uso; tiempo real en beta ([neon.com/pricing](https://neon.com/pricing)) | Muy buena base Postgres; el tiempo real todavía está en prueba |
| Aiven | PostgreSQL (SQL) | Solo con un servidor propio que guarde la contraseña de la base | 1 GB de disco, 1 GB de RAM, 1 CPU, sin tarjeta; los servicios sin uso se detienen ([aiven.io](https://aiven.io/free-postgresql-database)) | Base dedicada, pero sin usuarios ni tiempo real: habría que programarlos |
| Prisma Postgres | PostgreSQL (SQL) | Desde un servidor con Prisma (no desde la página) | 200.000 operaciones por mes, sin tarjeta ([prisma.io/pricing](https://www.prisma.io/pricing)) | Cómodo si se programa con Prisma; agrega un servidor que hoy no tenemos |
| CockroachDB | SQL distribuido (compatible con PostgreSQL) | Desde un servidor propio | **No tiene plan gratis permanente:** prueba de 30 días con USD 400 de crédito; después se pausa ([cockroachlabs.com/pricing](https://www.cockroachlabs.com/pricing/)) | Pensada para empresas grandes; se descarta para no pagar |
| TiDB Cloud | SQL distribuido (compatible con MySQL) | Desde un servidor o su API de datos | Starter: 25 GiB y 250 millones de unidades de pedido por mes, por organización ([pingcap.com](https://www.pingcap.com/tidb-cloud-pricing/)) | Mucho espacio gratis; sin usuarios ni tiempo real incluidos |
| Turso | SQLite en la nube (libSQL) | Desde un servidor o Worker con un token (el token no puede ir en la página) | 100 bases, 5 GB, 500 millones de filas leídas y 10 millones escritas por mes ([turso.tech/pricing](https://turso.tech/pricing)) | Rápida y liviana; sin tiempo real ni usuarios |
| Cloudflare D1 | SQLite (SQL) | Desde un Worker de Cloudflare (la misma empresa que publica la página) | 5 millones de filas leídas y 100.000 escritas por día, 500 MB por base, 10 bases ([developers.cloudflare.com](https://developers.cloudflare.com/d1/platform/pricing/)) | Todo en Cloudflare; pero hay que programar el Worker, los usuarios y el aviso en tiempo real |
| Firebase Firestore | Documentos (NoSQL) | Directo desde la página con su librería; avisa cambios en tiempo real | 1 GiB, 50.000 lecturas y 20.000 escrituras por día, sin tarjeta ([firebase.google.com/pricing](https://firebase.google.com/pricing)) | Tiempo real muy bueno; pero no es SQL: los códigos únicos y las ventas todo-o-nada se arman distinto |
| MongoDB Atlas | Documentos (NoSQL) | Desde un servidor propio | Free: 512 MB, gratis para siempre ([mongodb.com/pricing](https://www.mongodb.com/pricing)) | Flexible; sin usuarios para la página y con poco espacio |

**Por qué Supabase:** es la única de la lista que da, en el plan gratis y sin programar un servidor, las cuatro cosas que pide Ana: una base SQL con códigos únicos y ventas todo-o-nada, inicio de sesión, permisos por usuario y aviso en tiempo real a los otros equipos. Firestore era la otra opción con tiempo real, pero no es SQL y el control de stock queda más difícil de explicar y probar. **Cuidado:** en el plan gratis el proyecto se pausa si pasa una semana sin uso; se reactiva desde el panel de Supabase.

### Pruebas del día 09
Contra la base real, con dos equipos a la vez (PC 1100 px y celular Pixel 7), con Playwright.

| Caso | Qué se hizo | Resultado esperado | ¿Bien? | Captura |
|---|---|---|---|---|
| Acceso | Entrar sin sesión / contraseña mal / contraseña bien | Solo se ve el acceso / «Email o contraseña incorrectos.» / se ve la caja | ✅ | — |
| Datos de la nube | Leer el catálogo | 7 variantes; `0078910000014` con sus ceros; SKU y precios bien | ✅ | — |
| Vender 2 de 5 | PC: Jean Mom Negro 36 × 2 → Confirmar | PC: «Venta N° 1 confirmada»; celular: stock 5 → 3 **sin recargar** (58 ms en la última prueba), venta en el historial, tarjeta «Quedan 3» | ✅ | `01-celular-stock-3-sin-recargar.jpg` |
| Venta confirmada | Agregar otra prenda después de confirmar | No deja: «ya está confirmada» | ✅ | — |
| Venta de 4 | Skinny Gris × 1 + Mom Negro × 4 (quedan 3) | «No alcanza… pediste 4, queda 3»; **ningún** stock cambia; no se crea venta; el carrito queda igual | ✅ | `02-pc-no-alcanza-stock.png` |
| Doble clic | Doble clic en Confirmar | Una sola venta; el stock baja 1 vez | ✅ | — |
| Mismo envío dos veces a la vez | Misma operación enviada 2 veces en paralelo | Mismo número de venta, la segunda marcada «repetida»; el stock baja 1 vez | ✅ | — |
| Última unidad | PC y celular confirman a la vez el Recto 42 (stock 1) | Una vende, la otra «No alcanza»; stock 0, nunca negativo | ✅ | `03-ultima-unidad-la-otra-caja.png` |
| Sin internet | Confirmar sin conexión | «Sin conexión: la venta NO se registró»; nada cambia | ✅ | `04-sin-internet-no-confirma.png` |
| Corte al enviar | Se corta justo al confirmar, después se reintenta | «la venta NO está confirmada»; al reintentar se confirma una sola vez | ✅ | — |
| Sin permiso | Sin sesión: leer, vender y cambiar stock. Con sesión: cambiar stock a mano | Todo rechazado (error 42501); el stock no cambia | ✅ | — |
| Alta | Prenda nueva en la PC | Aparece sola en el celular; el mismo SKU otra vez se rechaza | ✅ | — |
| Salir | Tocar «Salir» y recargar | Vuelve a pedir sesión | ✅ | — |
| Instalable | Manifest, service worker y revisión de Chrome | Chrome no encuentra impedimentos para instalarla | ✅ | — |
| Sin internet al abrir | Abrir la app sin conexión | Abre igual (desde el equipo) | ✅ | — |
| Versión nueva | Instalada la 9.0.0 → se publica la 9.0.1 | Aviso «Hay una versión nueva» → Actualizar → «Versión 9.0.1», misma sesión, mismo stock y mismo historial | ✅ | `05-version-9.0.0.png`, `06-aviso-version-nueva.png`, `07-version-9.0.1.png` |
| Código clave | Las líneas que hacen la venta segura | — | — | `08-lineas-clave-del-codigo.png` |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

## Desafío 10: la misma venta en la mitad del tiempo

### El pedido
Hacer **la misma venta en la mitad del tiempo o menos**, sin perder exactitud. La venta tiene 12 prendas distintas y se cronometra desde la venta vacía hasta que se abre el PDF del comprobante. Primero se graba el «antes» con el programa como estaba. Después se elige qué mejorar, se programa y se graba el «después» con las mismas prendas, el mismo orden, las mismas cantidades y el mismo celular.

### Preparación (no cuenta en el tiempo)
- **30 prendas de prueba** con nombres distintos: blusas, remeras, vestidos, polleras, medias, bombachas, anatómicos, abrigos, accesorios, etc. Todas tienen 20 unidades. Están en `supabase/prendas-prueba-d10.sql`; si se corre `reiniciar_demo()`, se vuelven a cargar con ese archivo.
- **Fotos:** son dibujos propios, hechos con `herramientas/dibujar_fotos_d10.py`, con el mismo estilo que las de los jeans. No tienen derechos de terceros.
- **Tarjetas en el celular (versión 9.0.2):** la foto va grande arriba y los datos abajo. Antes el texto quedaba apretado y el precio se salía de la tarjeta. Es un cambio de cómo se ve, no de los pasos para vender, y con esta versión se grabó el «antes».

### Las 12 prendas de la venta
| # | Prenda | Cant. | Importe |
|---|---|---|---|
| 1 | Blusa Seda · Talle S · Marfil | 1 | Gs. 140.000 |
| 2 | Remera Básica · Talle M · Negro | 2 | Gs. 90.000 |
| 3 | Vestido Floreado · Talle M · Azul | 1 | Gs. 230.000 |
| 4 | Pollera Plisada · Talle M · Beige | 1 | Gs. 120.000 |
| 5 | Short Jean · Talle 36 · Azul | 1 | Gs. 115.000 |
| 6 | Medias Soquete x3 · Talle Única · Surtido | 2 | Gs. 50.000 |
| 7 | Bombacha Encaje · Talle S · Negro | 3 | Gs. 84.000 |
| 8 | Anatómico Nocturno · Talle Única · Blanco | 2 | Gs. 36.000 |
| 9 | Pijama Corto · Talle M · Lila | 1 | Gs. 105.000 |
| 10 | Buzo Canguro · Talle L · Azul marino | 1 | Gs. 150.000 |
| 11 | Gorra Visera · Talle Única · Negro | 1 | Gs. 50.000 |
| 12 | Bikini Triángulo · Talle M · Turquesa | 1 | Gs. 125.000 |
| | **Total (17 unidades, sin descuento)** | **17** | **Gs. 1.295.000** |

### Dónde se perdía tiempo
Antes, por **cada** prenda había que hacer 6 pasos:
1. Buscarla.
2. Tocar la tarjeta para elegirla.
3. **Bajar** hasta «Cantidad».
4. Escribir la cantidad, aunque fuera 1.
5. Tocar «Agregar al carrito».
6. **Volver a subir** hasta el buscador.

Con las tarjetas nuevas, más altas, la lista ocupa mucho y el ir y venir era lo más lento. Al final también había que bajar por toda la lista para llegar a «Confirmar venta».

### Qué se cambió (versión 10)
- **Tocar la tarjeta suma 1 al carrito.** Tocarla otra vez suma otra: Bombacha Encaje × 3 son 3 toques. Ya no hay que bajar, escribir la cantidad ni tocar «Agregar».
- **Marca «× N» en la tarjeta**, con cuántas hay en el carrito, para ver que el toque funcionó sin ir al carrito.
- **Botones − y + en cada renglón del carrito**, para corregir una cantidad con un toque.
- **Barra fija abajo** con «17 prendas · Gs. 1.295.000» y el botón **Ir a cobrar**, que baja directo a «Confirmar venta». La barra se esconde cuando «Confirmar venta» ya está a la vista y cuando la venta está cobrada.
- **Buscador:** al tocarlo, lo escrito queda marcado y lo nuevo lo reemplaza, sin borrar letra por letra.
- El formulario de abajo queda para lo que **no** está en la lista (nombre y precio a mano).

### Resultado
| Video | Versión | Tiempo | Pasos por prenda |
|---|---|---|---|
| Antes | 9.0.2 | **2:00** | 6 (buscar, elegir, bajar, cantidad, Agregar, subir) |
| Después, primer intento | 10.0.0 | 1:06 | 2 (buscar y tocar; 1 toque más por cada unidad extra) |
| **Después** | 10.1.1 | **0:57** | 2, buscando con 2 o 3 letras |

**Ahorro: 63 segundos, el 52 % del tiempo.** La meta era 1:00 o menos.

En el primer intento (1:06) faltaban 6 segundos, y lo más lento era escribir en el buscador. Se probaron **botones de categoría** (versión 10.1.0), pero en el celular resultaron más lentos que escribir y se sacaron (versión 10.1.1). Lo que sí funcionó fue **escribir menos letras**: el buscador encuentra cualquier parte del nombre, sin tildes ni mayúsculas, así que con «enc» aparece solo Bombacha Encaje. Las palabras que dejan una sola tarjeta para cada prenda de la venta son: sed, bas, fl, pli, sh, so, enc, noc, pij, bu, gor, bi.

### Decisiones para confirmar con Ana en la demostración
- **Precio especial para una prenda de la lista:** antes se elegía la tarjeta y se cambiaba el precio en el formulario. Ahora la tarjeta suma al precio de lista. Para un precio especial se carga a mano, con el nombre y el precio, y va en un renglón aparte, como siempre. ¿Le sirve así a Ana, o lo usa seguido?
- **Tocar de más:** cada toque suma 1. Si se toca una vez de más, se corrige con − en el carrito. La marca «× N» de la tarjeta ayuda a notarlo.

### Cómo funciona por dentro
- `crearTarjetaPrenda(prenda)`: la tarjeta ahora es un `<button>` con `data-id` (antes era un `<label>` con un radio).
- `contenedorPrendas.addEventListener("click", …)`: **un solo escuchador** para todas las tarjetas. Con `evento.target.closest(".tarjeta-prenda")` sabe qué tarjeta se tocó. Así sigue funcionando cuando la nube vuelve a dibujar las tarjetas.
- La prenda se suma con `agregarAlCarrito(nuevo)`, **la misma función de siempre**: si ya hay un renglón con la misma clave (prenda y precio), sube su cantidad en vez de crear otro. Por eso el total y el comprobante salen de las mismas cuentas de antes.
- `crearBotonPaso(renglon, paso)`: los botones − y + llaman a `cambiarCantidad()`, la misma regla del día 04. Por eso − no baja de 1 y para sacar la prenda está «Quitar».
- `unidadesEnCarrito()` y `actualizarMarcasTarjetas()`: arman las marcas «× N» desde el carrito, cada vez que se llama a `mostrarCarrito()`.
- `mostrarBarraCobrar()` y un `IntersectionObserver`: muestran u ocultan la barra según lo que hay en el carrito y si «Confirmar venta» ya se ve en pantalla.
- `coincide()` y `normalizar()` (día 07): por eso alcanza con escribir parte del nombre.

### Pruebas del día 10
Hechas con Playwright en un Pixel 7 simulado, contra la base real y contra la página publicada.

| Caso | Qué se hizo | Resultado esperado | ¿Bien? | Captura |
|---|---|---|---|---|
| Venta de 12 prendas | Buscar con 2 o 3 letras y tocar la tarjeta (29 toques en total) | Cada palabra deja 1 sola tarjeta; cada tarjeta muestra su «× N» | ✅ | `01-tocar-tarjeta-suma-x3.png` |
| Barra | Después de cargar | «17 prendas · Gs. 1.295.000»; con el carrito vacío no aparece | ✅ | `02-barra-ir-a-cobrar.png` |
| Ir a cobrar | Tocar «Ir a cobrar» | «Confirmar venta» y el total quedan a la vista | ✅ | `03-ir-a-cobrar-total-y-confirmar.png` |
| Exactitud | Revisar el carrito | 12 renglones en orden, con la prenda, la cantidad y el precio pedidos; total Gs. 1.295.000 | ✅ | — |
| − y + | + en Bombacha Encaje, después − | 3 → 4 (Gs. 1.323.000) → 3 (Gs. 1.295.000); la tarjeta acompaña | ✅ | `04-carrito-botones-menos-mas.png` |
| − con 1 | Renglón con cantidad 1 | − desactivado: para sacarla está «Quitar» | ✅ | — |
| A mano | «Arreglo de ruedo» Gs. 10.000 × 1, y después Quitar | Se suma (1.305.000) y se saca (1.295.000) como antes | ✅ | — |
| Comprobante | Mirar el comprobante | 12 filas y el mismo total que la caja | ✅ | `05-comprobante-12-prendas-1295000.png` |
| Venta en la nube | Confirmar | «Venta N° X confirmada»; en la nube, 12 renglones con las mismas cantidades y total 1.295.000; el stock de cada una bajó exactamente lo vendido | ✅ | — |
| Después de cobrar | Tocar una tarjeta con la venta ya confirmada | No cambia el carrito; la barra se oculta | ✅ | — |
| Versión | Pie de la página | «Versión 10.1.1» | ✅ | `06-version-10.1.1.png` |
| Código clave | Las líneas que hacen la venta más rápida | — | — | `07-lineas-clave-del-codigo.png` |
| Consola | Todas las pruebas | Sin errores de JavaScript | ✅ | — |

## Desafío 11: compras, proveedores y reposición de mercadería

### El pedido
Hasta el día 10 el stock solo **bajaba** con las ventas. Ana necesita cargar la mercadería que le llega:
- **Proveedores:** nombre o razón social, RUC, teléfono, contacto comercial y observaciones.
- **Compras:** proveedor, fecha, factura y varias prendas, cada una con cantidad, costo unitario y subtotal, más el total.
- Al confirmar, el stock **sube** en la prenda que ya existe (5 + 10 = 15). Nunca se crea una prenda repetida.
- **Historial de compras** con filtros por fecha, proveedor, producto y factura, y el detalle de cada compra.
- **Alertas de reposición:** prendas agotadas y prendas en el stock mínimo, con colores.
- Todo queda en Supabase y se ve en tiempo real en todos los equipos. No se aceptan cantidades negativas, compras repetidas ni compras a medias, y no se pierde nada de lo que ya funcionaba ni ningún dato.

### Cómo se usa (versión 11.0.0)
Arriba hay **pestañas**: Venta · Compra · Inventario · Proveedores · Historial ventas · Historial compras. En el celular pasan a dos o tres filas, para que se vean todas sin deslizar.

1. **Proveedores:** se carga el proveedor una sola vez. El RUC va con guion y dígito verificador (80012345-6) y no se puede repetir.
2. **Compra:** se elige el proveedor, la fecha (hoy por defecto, no se aceptan fechas futuras) y el número de factura. Después se agrega cada prenda que llegó, con cantidad y costo unitario. La tabla muestra el subtotal y **cómo va a quedar el stock** (por ejemplo «5 → 15»). Al final se toca **Confirmar compra**.
3. **Inventario:** arriba están las **alertas**: rojo para agotada, amarillo para «en el mínimo o por debajo». Cada alerta tiene el botón **Reponer**, que abre Compra con esa prenda ya elegida. La pestaña muestra cuántas alertas hay, en rojo si alguna está agotada. El catálogo pinta las filas con los mismos colores. Debajo sigue el alta de prendas nuevas.
4. **Historial compras:** filtros Desde/Hasta, Proveedor, Producto (por ejemplo «jean 38») y Factura (alcanzan los últimos números, con o sin guiones). Al tocar una compra se abre su detalle.

El botón del carrito que antes decía «Nueva compra» (para la próxima clienta) ahora dice **«Nueva venta»**, para no confundirlo con las compras a proveedores.

### Las tablas y cómo se relacionan
```
proveedores                 compras                          compra_renglones              prendas (día 09)
───────────                 ───────                          ────────────────              ────────────────
id  (PK) ◄─────────────┐    numero (PK) ◄──────────────┐     id (PK)                  ┌──► id (PK)
nombre                 └─── proveedor (FK)             └──── compra (FK)              │    nombre, talle, color
ruc (único)                 id_operacion (único)             prenda_id (FK) ──────────┘    stock  ◄── sube con la compra
telefono, contacto          fecha, factura                   cantidad, costo_unitario      stock_minimo
observaciones               total, usuario                   subtotal
                            único (proveedor, factura)       único (compra, prenda_id)
```
- **PK (clave primaria):** identifica cada fila. La pone la base (`generated always as identity`), no la pantalla.
- **FK (clave foránea):** `compras.proveedor` apunta a un proveedor que existe, y `compra_renglones.prenda_id` a una prenda que existe. Por eso una compra **no puede crear** una prenda nueva ni usar un proveedor inventado: la base lo rechaza.
- **Una compra, muchos renglones:** es la misma forma que ventas y venta_renglones (día 09).
- **Reglas en la base** (`check` y `unique`): cantidad y costo mayores a 0, RUC con formato válido, RUC único, factura única por proveedor y una sola línea por prenda en cada compra.

### Qué pasa cuando Ana confirma una compra (JavaScript ↔ Supabase)
1. **Pantalla (`compras.js`):** revisa proveedor, fecha, factura y que haya prendas. Si algo falta, lo dice y **no manda nada**.
2. Arma un **`id_operacion`**, un identificador único de ese intento, con `crypto.randomUUID()`. Mientras la compra no cambie, se reusa el mismo.
3. **`nube.js` → `registrarCompraNube()`** llama con `clienteNube.rpc("registrar_compra", …)` a una **función de la base**. Viaja por internet como un pedido HTTP, con la sesión de Ana.
4. **En la base (`registrar_compra`, una sola transacción):**
   1. ¿Hay sesión?
   2. ¿Ya existe ese `id_operacion`? Si existe, devuelve la compra de antes y no hace nada más (**idempotencia**).
   3. ¿El proveedor existe, la fecha no es futura y la factura no está repetida?
   4. Revisa **todos** los renglones: que la prenda exista, que la cantidad esté entre 1 y 10.000, que el costo sea mayor a 0 y que no haya prendas repetidas.
   5. Recién entonces hace un **INSERT** en compras, un **INSERT** en compra_renglones y un **UPDATE** de prendas con `stock = stock + cantidad`.
   6. Si cualquier paso falla, Postgres **deshace todo**: ni la compra ni el stock cambian.
5. La base responde `{ numero, total, repetida }`. La pantalla muestra «Compra N° 3 confirmada… Stock: Bombacha Encaje 5 → 15…» y vuelve a leer los datos.
6. **Tiempo real:** al cambiar `prendas` y `compras`, Supabase avisa a todos los equipos conectados con `escucharCambios()`. Cada uno vuelve a leer y se actualizan el stock, las alertas y el historial **sin recargar**.

**¿INSERT o UPDATE?** La compra y sus renglones son datos **nuevos**: INSERT. El stock es un dato que **ya existe** y cambia: UPDATE de la misma fila. Por eso la Bombacha Encaje sigue siendo una sola prenda, con 15.

**¿Por qué una función y no varios pedidos desde JavaScript?** Si la pantalla mandara primero la compra y después cada UPDATE, un corte de internet en el medio dejaría la compra a medias. Además, la app **no tiene permiso** de cambiar el stock directamente; las reglas RLS del día 09 lo impiden. La única puerta es la función, que hace todo o nada.

### La migración (sin perder datos)
`supabase/migracion-dia-11.sql` se corrió **una vez** en el SQL Editor de Supabase, después de `esquema.sql`.
- Solo **agrega**: tres tablas, sus reglas RLS, la función `registrar_compra` y el aviso en tiempo real.
- **No borra ni cambia** prendas, ventas ni stock. Usa `create table if not exists` y `drop policy if exists`, y va entre `begin; … commit;`: si algo falla, no queda nada a medias.
- Se puede correr dos veces sin romper nada (se probó).
- También actualiza `reiniciar_demo()`: ahora vacía las compras junto con las ventas, pero deja los proveedores.
- Antes de usarla en la base real, se probó en un Postgres 16 local con las mismas reglas. Se contaron las prendas, las ventas y el stock total antes y después de migrar, y quedaron iguales: 37 prendas, 1 venta, 619 unidades.

### Decisiones para confirmar con Ana en la demostración
- **Misma prenda dos veces en una compra:** se juntan en un solo renglón (se suman las cantidades) y queda el **último costo** escrito. ¿Le pasa que la misma prenda viene con dos costos distintos en una factura?
- **Factura:** se guarda en mayúsculas y sin espacios de más. La misma factura del **mismo** proveedor no se puede cargar dos veces; con otro proveedor sí, porque cada proveedor numera sus facturas.
- **Compras confirmadas no se editan ni se borran,** igual que las ventas. Si hubo un error, por ahora se corrige con otra compra o con el SQL Editor. ¿Necesita «anular compra»? Sería otro desafío, con su propio control.
- **Costo:** se guarda en cada compra, pero todavía no cambia el precio de venta ni calcula ganancia. ¿Lo quiere ver más adelante?
- **Alerta «bajo»:** aparece cuando el stock es **igual o menor** al mínimo. Con mínimo 2 y quedan 2, ya avisa.

### Cómo funciona por dentro
- `compras.js` (nuevo):
  - `mostrarPestana()`;
  - proveedores: `formProveedor` y `mostrarProveedores()`;
  - compra: `formCompra` (agregar renglón), `mostrarRenglonesCompra()`, `idOperacionCompra()` y el clic de `botonConfirmarCompra`;
  - historial: `compraCoincide()` (filtros) y `crearCompraHistorial()` (`<details>`);
  - alertas: `nivelStock()` y `mostrarAlertas()`.
- `nube.js`: `leerProveedoresNube()`, `leerComprasNube()`, `altaProveedorNube()` y `registrarCompraNube()`.
  - `leerComprasNube()` trae en **un solo pedido** la compra, su proveedor y sus renglones con la prenda: `select("…, proveedores(nombre, ruc), compra_renglones(…, prendas(…))")`. Supabase sigue las FK, como un JOIN de SQL.
  - `escucharCambios()` ahora también escucha `compras` y `proveedores`.
- `app.js`: `cargarDatos()` también llama a `cargarDatosCompras()`, y `crearFilaCatalogo()` pinta las filas con alerta.
  - Arreglo: la sesión ahora arranca en `DOMContentLoaded`. Así se espera a que el navegador lea todos los scripts, también `compras.js`.
- `supabase/migracion-dia-11.sql`: tablas, reglas y `registrar_compra()`.

### Pruebas del día 11
**En la base local (Postgres 16, antes de tocar la real):** 17 casos.
- La migración no pierde datos y se puede correr dos veces.
- 5 + 10 = 15.
- El mismo `id_operacion` devuelve «repetida».
- La misma factura del mismo proveedor se rechaza; la misma factura de otro proveedor se acepta.
- Se rechazan: cantidad negativa junto a otra prenda válida, costo 0, prenda inexistente, prenda repetida, compra sin prendas, proveedor inexistente, fecha futura y factura vacía. En todos esos casos el stock no cambió.
- Sin sesión: permiso denegado. Con sesión, INSERT directo en compras o UPDATE del stock: permiso denegado.
- La venta después de la compra baja bien el stock.
- `reiniciar_demo()` deja los proveedores.
- Tiempo real activo para compras y proveedores.

**En la base real:** la prueba obligatoria se hizo con Playwright, con **dos equipos a la vez**: un celular (Pixel 7 simulado) carga todo y una compu mira. El script está en `evidencias/dia-11/prueba11.js`.

| Caso | Qué se hizo | Resultado | ¿Bien? | Captura |
|---|---|---|---|---|
| Stock antes | Se anotó el stock de 12 productos distintos | Blusa Seda 15, Remera Básica 10, Bombacha Encaje 5, Medias Soquete 10, … | ✅ | `01-stock-antes-compu.png` |
| 3 proveedores | Textiles del Este S.A., Confecciones Asunción SRL, Lencería Guaraní | Aparecen en la lista y **en la compu sin recargar** | ✅ | `02-proveedores-celu.png` |
| RUC mal / repetido | «8001234» y un RUC ya cargado | «El RUC va con… guion» / «Ya hay un proveedor con el RUC…» | ✅ | — |
| Renglón inválido | Cantidad −3 y costo 0 | La pantalla no lo agrega y explica los dos errores | ✅ | `03-renglon-invalido-celu.png` |
| Compra N° 1 | Textiles del Este, factura 001-001-0001101: Blusa Seda 10, Vestido Floreado 6, Pollera Plisada 8, Short Jean 12 | Gs. 2.310.000 · 15→25, 15→21, 15→23, 15→27 | ✅ | — |
| Compra N° 2 | Confecciones Asunción, factura 002-001-0000457: Remera Básica 15, Buzo Canguro 5, Pijama Corto 7, Gorra Visera 9 | Gs. 1.176.000 · 10→25, 15→20, 15→22, 15→24 | ✅ | — |
| Compra N° 3 | Lencería Guaraní, factura 001-003-0000088: Bombacha Encaje 10, Anatómico Nocturno 12, Medias Soquete 20, Bikini Triángulo 6 | Gs. 782.000 · **Bombacha Encaje 5 → 15**, 10→22, 10→30, 15→21 | ✅ | `04-compra-armada-celu.png`, `05-compra-confirmada-celu.png` |
| Doble confirmación | **Doble clic** en «Confirmar compra» | Un solo envío a la nube | ✅ | — |
| Reintento | Se reenvió el mismo pedido, como después de un corte | La base responde «repetida, N° 3»; en la base hay **exactamente 3** compras (0 → 3) | ✅ | — |
| Otro equipo | La compu, sin recargar | Muestra el stock nuevo de los 12 productos | ✅ | `06-stock-despues-compu.png` |
| Compras inválidas | Directo a la nube: (a) una prenda válida + una con −3, (b) una prenda que no existe, (c) una factura repetida | Las tres rechazadas. **Short Jean siguió en 27** aunque su renglón era válido: no quedó nada a medias | ✅ | — |
| Factura repetida en la pantalla | Volver a cargar la 001-001-0001101 | «ya está cargada (mirá el Historial de compras)» | ✅ | — |
| Historial | Filtros por proveedor, producto («pollera»), factura («0000457») y fecha (20/12/2026); Quitar filtros; abrir el detalle | Cada filtro muestra solo lo que corresponde; el detalle trae las 4 prendas | ✅ | `07-historial-filtro-compu.png` |
| Venta después | Bombacha Encaje 2, Blusa Seda 1, Remera Básica 3 (venta N° 6) | Stock final en la compu: **Bombacha Encaje 13**, Blusa Seda 24, Remera Básica 22 | ✅ | — |
| Alertas | Inventario | Jean Mom agotado (rojo) y Jean Recto 42 con 1, mínimo 2 (amarillo); la pestaña muestra «2» | ✅ | `08-alertas-celu.png` |
| Lo de antes | Prueba del día 10 (venta de 12 prendas con toques) | Pasa igual | ✅ | — |
| Consola | Todas las pruebas | Sin errores de JavaScript. Solo aparecen las respuestas 400/409 de la nube a los rechazos que la prueba provoca a propósito | ✅ | — |

La captura `05` es de la primera corrida. El mensaje decía «Bombacha Encaje TS 5 → 15»; después se cambió a «Bombacha Encaje (talle S) 5 → 15», que se entiende mejor.

### Tiempo
- **Programación, pruebas y documentación:** alrededor de 1 h, de las 14:07 a las 15:30 (hora de Paraguay) del 21/12.
- Incluye unos minutos de espera mientras se corría la migración en Supabase.
- La meta era 3 h.

## Desafío 12: versión piloto para una boutique real

### Lo que pidió
Que una persona que trabaja en una boutique pueda entrar con su propia cuenta, cargar los datos de su negocio desde cero y usar la app sin ayuda, con sus datos separados de los de desarrollo y de los de otros usuarios. Es una prueba piloto: no es facturación fiscal ni reemplaza el sistema de la boutique.

**Entrar:** https://boutiquecontrol.santiagojara23.workers.dev · **Guía para el usuario:** https://boutiquecontrol.santiagojara23.workers.dev/guia.html

### Cómo se usa
1. **Crear una cuenta** con email y contraseña (mínimo 8 caracteres).
2. **Configurar la boutique:** nombre (obligatorio), RUC, teléfono y dirección. Salen en el comprobante.
3. **Inventario → Nueva prenda:** una por cada talle y color, con su precio y stock.
4. **Proveedores:** cargar al menos uno.
5. **Compra:** proveedor, factura y prendas con cantidad y costo. Al confirmar, sube el stock.
6. **Venta:** tocar las prendas, confirmar, y «Imprimir comprobante» → Guardar como PDF.
7. **Historiales y alertas:** qué se compró, qué se vendió y qué hay que reponer.

La tarjeta «Primeros pasos» muestra qué falta y se marca sola. Con la misma cuenta en el celular y la computadora, los cambios se ven en los dos sin recargar.

### Cómo se separan los datos
Todas las boutiques comparten las mismas tablas, pero cada fila tiene una columna **`dueno`** con el id de la cuenta que la cargó.

```
auth.users (cuentas, las maneja Supabase)
   └── boutiques (dueno = clave primaria: una boutique por cuenta)
   └── prendas · proveedores · compras · compra_renglones · ventas · venta_renglones   (dueno)
```

- **La separación la hace la base, no la pantalla.** Las reglas RLS dicen `using (dueno = auth.uid())`: aunque alguien modifique el JavaScript y pida «todas las prendas», la base solo devuelve las suyas.
- **`dueno` no lo manda la pantalla:** es `default auth.uid()`, o sea, lo completa la base con la cuenta que inició sesión.
- **Las funciones `registrar_venta` y `registrar_compra` son `security definer`**, así que RLS no las frena. Por eso revisan ellas mismas `dueno = v_yo` en cada consulta.
- **Lo que no se puede repetir (SKU, código de barras, RUC de proveedor) ahora es por boutique:** `unique (dueno, sku)`. Dos boutiques pueden usar el mismo SKU.
- **Numeración propia:** `numero` sigue siendo la clave interna y `nro` es el que se ve. La primera venta de cada boutique es la N° 1.

### Migración sin perder datos
`supabase/migracion-dia-12.sql` agrega la columna vacía, le asigna los datos que ya existían a la cuenta demo (UPDATE) y recién ahí la hace obligatoria (`not null`). Va entre `begin` y `commit`, y se puede correr dos veces. Además, en Supabase hay que activar «Allow new users to sign up» y desactivar «Confirm email».

### Agregado en la 12.0.1: ver la contraseña
Cada contraseña tiene un botón «Ver» / «Ocultar», al entrar y al crear la cuenta. Cambia el `type` del campo entre `password` y `text`: el texto es el mismo, solo cambia si se tapa. Al enviar el formulario, cambiar de modo o salir, vuelve a taparse.

### Errores corregidos
| Error | Qué pasaba | Arreglo |
|---|---|---|
| **Costos distintos (día 11)** | La misma prenda agregada a dos costos quedaba en un renglón y el segundo costo pisaba al primero: 5 a 100.000 + 3 a 110.000 daba 880.000 en vez de 830.000 | Un renglón por prenda **y costo**; el stock suma los dos |
| **Datos en pantalla al salir** | Al cambiar de cuenta en el mismo equipo podían quedar datos de la anterior | «Salir» vacía la memoria, lo dibujado y los formularios, y descarta respuestas en camino |
| **Salir cerraba todos los equipos** | «Salir» en el celular también cerraba la sesión de la compu | `signOut({ scope: "local" })` |
| **Lecturas cruzadas** | Una lectura vieja que llegaba tarde podía pisar el stock nuevo | Solo se usa la última lectura pedida |
| **Falla al leer** | Decía «En línea» y la lista vacía parecía una pérdida de datos | Dice «Sin conexión» y aclara que las prendas no se borraron |

### Decisiones para confirmar con el cliente en la demostración
- **Una cuenta = una boutique.** Los empleados comparten la cuenta; no hay usuarios con permisos distintos.
- **El código de barras es opcional**, porque no todas las prendas lo traen. El SKU sigue siendo obligatorio.
- **Las cuentas se crean sin confirmar el email**, porque el correo gratuito de Supabase no llega a otras personas. Consecuencias: quien tenga el enlace puede crear una cuenta, y la contraseña olvidada no se puede recuperar por correo.
- **Las prendas no se editan ni se borran desde la app** (igual que antes): un precio mal cargado se corrige escribiéndolo en la venta.

### Pruebas del día 12
Base real, dos cuentas nuevas, celular (Pixel 7 simulado) y computadora: **48 controles, todos bien** (`prueba12.js`). Regresión del día 10: 17 de 17. La migración se probó antes en una base local (`prueba-sql.sh`): mismas cantidades de prendas, ventas, compras y stock antes y después.

| Caso | Resultado obtenido | Captura |
|---|---|---|
| Contraseña corta, contraseñas distintas, email mal escrito | ✅ Un mensaje claro para cada uno | `02-crear-cuenta-compu.png` |
| Cuenta nueva | ✅ Pide configurar la boutique y empieza con 0 prendas, ventas, proveedores y compras | `03-configurar-boutique-compu.png`, `04-primeros-pasos-compu.png` |
| Prenda sin código de barras; SKU igual a uno de la demo | ✅ Se aceptan | — |
| SKU repetido en la misma boutique | ✅ Rechazado | — |
| Compra: Vestido 7 a 100.000 + 3 a 110.000, Blusa 4 a 60.000 | ✅ 3 renglones, Gs. 1.270.000, Vestido 0 → 10, Blusa 1 → 5 | `05-compra-dos-costos-celu.png` |
| Doble clic en «Confirmar compra» y reenvío del mismo pedido | ✅ Un solo envío; el reenvío vuelve «repetida» | — |
| Stock en el otro equipo después de la compra | ✅ Sin recargar | `06-inventario-despues-compra-compu.png` |
| Venta con 10% de descuento y doble clic | ✅ Venta N° 1, Gs. 612.000, una sola; Vestido 10 → 8 en el celular | `07-venta-y-comprobante-compu.png` |
| Comprobante en PDF | ✅ Con los datos de la boutique | `08-comprobante-venta-1.pdf` |
| Historial filtrado y alertas | ✅ | `09-historial-compras-compu.png`, `10-alertas-compu.png` |
| La boutique B pide todas las prendas directo a la base | ✅ 0 filas | `11-boutique-b-vacia-compu.png` |
| B intenta vender o cambiar el stock de una prenda de A | ✅ Rechazado; el stock de A no cambia | — |
| Cuenta demo después de migrar | ✅ Conserva sus 37 prendas | — |
| Salir de A y entrar con B en el mismo equipo | ✅ No queda ningún dato de A, ni oculto | — |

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
