# Registro de estudio · Desafío 12 (Versión piloto)

Completá esta tabla con tus palabras a medida que estudiás. Marcá «comprendido» solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 11):** 8da1274
**Commit del desafío:** (pegá acá el enlace)

**Desde esta semana:** la parte teórica es una vez por semana, los sábados a la tarde: 10 preguntas (2 por desafío), respondidas en video, con tus palabras y mostrando el código. Podés mirar tu código, pero no usar IA.

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: idempotencia y transacción | `registrar_compra()` · `id_operacion` | | | | | | |
| Autenticación (quién sos) | `crearCuenta()` · `iniciarSesion()` en `nube.js` | | | | | | |
| Autorización (qué podés hacer) | políticas RLS `using (dueno = auth.uid())` | | | | | | |
| `using` y `with check` | políticas de `boutiques` y `prendas` | | | | | | |
| Valor por defecto en la base | `dueno … default auth.uid()` | | | | | | |
| `security definer` y por qué revisa `dueno` | `registrar_venta()`: `where id = … and dueno = v_yo` | | | | | | |
| Único por boutique | `unique (dueno, sku)` | | | | | | |
| Migración en 3 pasos | columna vacía → UPDATE → `not null` | | | | | | |
| Clave interna y número visible | `numero` y `nro` · `select("numero:nro")` | | | | | | |
| Dos costos en una compra | `renglonesCompra.find(… && r.costo === costo.valor)` | | | | | | |
| Estado que se limpia al salir | `mostrarAcceso()` · `vaciarDatosCompras()` | | | | | | |
| Lecturas cruzadas | `ultimaLectura` en `cargarDatos()` | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
