# Registro de estudio · Desafío 06 (Comprobante de demostración)

Completá esta tabla con tus palabras a medida que estudiás. Marcá "comprendido" solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 05):** 573545a
**Commit del desafío:** (pegá acá el enlace)

**Temario del día (correo de Pedro, 14/12):** HTML semántico y tablas · CSS: selectores, cascada, diseño adaptable y reglas de impresión · JavaScript: fecha, formato de guaraníes y renderizado del comprobante desde el carrito y el descuento vigente. Nivel: explicar y predecir. Entre 25 y 35 minutos.

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: descuento vigente (día 05) | `descuentoVigente` y `calcularDescuento` | | | | | | |
| Estructura semántica | `index.html`: `<section id="comprobante">`, `<header>`, `<time>` | | | | | | |
| Tabla: encabezados y filas | `<thead>` con `<th scope="col">`, `<tbody id="comprobante-renglones">`, `<tfoot>` | | | | | | |
| Qué genera JavaScript | `mostrarComprobante`: un `<tr>` con 4 `<td>` por prenda | | | | | | |
| Mismo cálculo en las dos vistas | `mostrarCarrito` le pasa `totalAntes`, `montoDescuento`, `totalAPagar` | | | | | | |
| Formato de guaraníes | `formatoGuaranies.format(...)` | | | | | | |
| Fecha | `formatoFecha`, `actualizarFechaComprobante`, evento `beforeprint` | | | | | | |
| Selectores y cascada | `.comprobante` gana sobre `.tarjeta`; la fila del total gana sobre `tfoot` | | | | | | |
| Diseño adaptable | `@media (max-width: 380px)`: 360 px sin desplazar | | | | | | |
| Reglas de impresión | `@media print`: qué se oculta y qué queda | | | | | | |
| Imprimir no cambia los datos | `window.print()` no toca `carrito` ni `descuentoVigente` | | | | | | |
| Minipráctica (PDF de Pedro) | en una copia, cambiar una regla de `@media print` y predecir si cambia el importe | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
