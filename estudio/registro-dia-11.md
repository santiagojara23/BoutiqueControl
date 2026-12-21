# Registro de estudio · Desafío 11 (Compras, proveedores y reposición)

Completá esta tabla con tus palabras a medida que estudiás. Marcá «comprendido» solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 10):** 4cee5af
**Commit del desafío:** (pegá acá el enlace)

**Lo que pidió papá (correo del 21/12):**
- proveedores;
- compras con varias prendas que suben el stock sin crear prendas nuevas;
- historial de compras con filtros;
- alertas de reposición;
- todo en Supabase y en tiempo real, sin cantidades inválidas, compras repetidas ni compras a medias, y sin perder datos.

**Prueba obligatoria:** 3 proveedores, 3 compras con 12 productos distintos, dos equipos, una venta después, una compra inválida y una doble confirmación (ver la tabla «Pruebas del día 11» del README).

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: venta todo-o-nada (día 09) | `registrar_venta()` · `idOperacionActual()` | | | | | | |
| Tablas relacionadas | dibujo «Las tablas y cómo se relacionan» del README | | | | | | |
| Clave primaria (PK) | `generated always as identity primary key` | | | | | | |
| Clave foránea (FK) | `references public.proveedores (id)` · `references public.prendas (id)` | | | | | | |
| Reglas en la base | `check (cantidad > 0)` · `unique (proveedor, factura)` · RUC `~ '^[0-9]{3,8}-[0-9]$'` | | | | | | |
| Transacción (todo o nada) | `registrar_compra()`: validar todo → INSERT → UPDATE | | | | | | |
| INSERT vs UPDATE | `insert into compras` · `update prendas set stock = stock + …` | | | | | | |
| Duplicados e idempotencia | `id_operacion` único · `idOperacionCompra()` · «repetida» | | | | | | |
| Migración sin perder datos | `supabase/migracion-dia-11.sql` (`if not exists`, `begin/commit`) | | | | | | |
| JS ↔ Supabase | `registrarCompraNube()` → `rpc()` · `leerComprasNube()` con `select` anidado | | | | | | |
| Tiempo real | `escucharCambios()`: `compras` y `proveedores` | | | | | | |
| Validar en la pantalla y en la base | `formCompra` (submit) · `raise exception` en la función | | | | | | |
| Filtros del historial | `compraCoincide()` · `<details>` | | | | | | |
| Alertas | `nivelStock()` · `mostrarAlertas()` | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
