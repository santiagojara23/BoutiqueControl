# Registro de estudio · Desafío 07 (Buscador y fotos)

Completá esta tabla con tus palabras a medida que estudiás. Marcá "comprendido" solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 06):** d6acbb1
**Commit del desafío:** (pegá acá el enlace)

**Temario del día (plan técnico, D07):** Git (repositorio, commit, diff y rama), depuración de interfaz y revisión de pruebas. **Lo que pidió papá para el oral (correo del 14/12):** qué parte del HTML recibe lo que escribe Ana y cuál muestra los resultados; qué hace JavaScript al pasar de «j» a «je» y al borrar; dónde queda vinculada la foto con la prenda. Nivel: explicar y predecir.

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: comprobante = caja (día 06) | `mostrarCarrito` → `mostrarComprobante` | | | | | | |
| Qué recibe y qué muestra | `<input id="buscar">` · `<div id="prendas">` · `<p id="resultados-busqueda">` | | | | | | |
| Evento input (cada letra) | `campoBuscar.addEventListener("input", filtrarPrendas)` | | | | | | |
| Normalizar el texto | `normalizar()`: minúsculas, sin tildes, sin espacios de más | | | | | | |
| Filtrar sin borrar | `filtrarPrendas()`: `tarjeta.hidden = !coincide(...)` | | | | | | |
| Búsqueda vacía | `"jean".includes("")` es `true` | | | | | | |
| Enter no envía | `keydown` + `preventDefault()` | | | | | | |
| `hidden` y la cascada | `.tarjeta-prenda[hidden] { display: none; }` | | | | | | |
| Foto en el objeto | `{ id, nombre, talle, color, precio, foto }` · `crearMiniatura(prenda)` | | | | | | |
| Achicar la foto | `prepararFoto()`: canvas + `toDataURL` | | | | | | |
| Guardar y leer | `localStorage.setItem` + `JSON.stringify` · `getItem` + `JSON.parse` | | | | | | |
| Git: rama, commit y diff | `git log`, `git diff dia-06 dia-07 -- app.js` | | | | | | |
| Revisión de pruebas | tabla del README: qué prueba demuestra que lo anterior sigue andando | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
