# Registro de estudio · Desafío 09 (Ventas en la nube y app en el celular)

Completá esta tabla con tus palabras a medida que estudiás. Marcá "comprendido" solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 08):** b3830bd
**Commit del desafío:** (pegá acá el enlace)

**Lo que pidió papá (correo del 16/12):** una sola base en la nube para la PC y el celular, con el stock que se actualiza sin recargar; venta todo-o-nada; app instalable con versiones nuevas sin reinstalar; comparar 10 bases. Desde este desafío la explicación es en video.

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: catálogo (día 08) | `crearFilaCatalogo(prenda)` · `mostrarCatalogo()` | | | | | | |
| Tablas en SQL | `supabase/esquema.sql`: `create table prendas / ventas / venta_renglones` | | | | | | |
| Restricciones | `primary key` · `unique` · `check (stock >= 0)` · `references` | | | | | | |
| Permisos (RLS) | `enable row level security` · `create policy` · `grant` / `revoke` | | | | | | |
| Venta todo-o-nada | `registrar_venta()`: `update … where stock >= cantidad` · `if not found then raise exception` | | | | | | |
| Doble clic y reintento | `id_operacion uuid unique` · `idOperacionActual()` · `firmaDelCarrito()` | | | | | | |
| Pedir datos a la nube | `nube.js`: `leerPrendasNube()` · `await` · `{ data, error }` | | | | | | |
| `async` / `await` | handler de `#confirmar-venta` · `cargarDatos()` | | | | | | |
| Tiempo real | `escucharCambios()` · `postgres_changes` · `recargarPronto()` (`setTimeout` de 150 ms) | | | | | | |
| Sesión | `iniciarSesion()` · `entrarALaApp()` · `mostrarAcceso()` · `#salir` | | | | | | |
| Errores y sin internet | `explicarError()` · `navigator.onLine` · eventos `online` / `offline` | | | | | | |
| App instalable | `manifest.webmanifest` · `iconos/` · `sw.js` (`install`, `activate`, `fetch`) | | | | | | |
| Versiones | `version.js` · `updatefound` · `postMessage("activar")` · `skipWaiting()` · `controllerchange` | | | | | | |
| Datos vs programa | tabla «Dos clases de cambios» del README | | | | | | |
| Comparación de bases | tabla «Comparación de bases de datos en la nube» del README | | | | | | |
| Revisión de pruebas | tabla «Pruebas del día 09» del README | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
