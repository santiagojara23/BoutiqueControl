# Registro de estudio · Desafío 08 (Diseño del catálogo)

Completá esta tabla con tus palabras a medida que estudiás. Marcá "comprendido" solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 07):** 298209c
**Commit del desafío:** (pegá acá el enlace)

**Lo que pidió papá para estudiar (correo del 16/12):** cómo JavaScript lleva una variante desde el objeto hasta la tabla HTML; qué agrega CSS; por qué id, SKU y código de barras cumplen funciones distintas. Además: cómo distingue Ana dos variantes y por qué el nombre no alcanza.

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: buscador y foto (día 07) | `filtrarPrendas()` · `crearMiniatura(prenda)` | | | | | | |
| Variante = un objeto | `prendas.js`: `{ id, nombre, categoria, talle, color, precio, foto, sku, codigoBarras, stockMinimo, stock }` | | | | | | |
| Texto vs número | `"0078910000014"` vs `Number("0078910000014")` | | | | | | |
| La tabla en HTML | `<table>`, `<thead>`, `<th scope="col">`, `<tbody id="catalogo-filas">` | | | | | | |
| Del objeto a la fila | `mostrarCatalogo()` → `crearFilaCatalogo(prenda)` → `<tr>`, `<th scope="row">`, `<td>` | | | | | | |
| `textContent` y `??` | `celda.textContent = texto` · `prenda.sku ?? "—"` | | | | | | |
| `data-id` y `data-titulo` | `fila.dataset.id` · `celda.dataset.titulo` | | | | | | |
| id, SKU y código de barras | tabla «Para qué sirve cada identificador» del README | | | | | | |
| Dos talles del mismo modelo | `mom-36-negro` / `mom-38-negro` | | | | | | |
| Validar SKU y código | `leerSku()` · `leerCodigoBarras()` · `/^\d{8,14}$/` · `.some(...)` | | | | | | |
| Stock desde 0 | `leerEnteroNoNegativo()` | | | | | | |
| Prendas del día 07 | `completarDatosCatalogo()`: `{ ...valores, ...prenda }` | | | | | | |
| Lo que agrega CSS | `.numero`, `.codigo`, `@media (max-width: 760px)`, `td::before { content: attr(data-titulo) }` | | | | | | |
| Revisión de pruebas | tabla «Pruebas del día 08» del README | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
