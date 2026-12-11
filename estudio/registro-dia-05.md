# Registro de estudio · Desafío 05 (Descuento en caja)

Completá esta tabla con tus palabras a medida que estudiás. Marcá "comprendido" solo si pudiste **ubicarlo, predecirlo, probarlo y explicarlo** vos, no si solo lo leíste.

**Commit anterior (día 04):** 17944e5
**Commit del desafío:** (pegá acá el enlace)

**Cómo estudiar (instrucciones de Pedro, 11/12):** con tu código abierto, una pregunta por vez. Por cada tema: **1) ubicá** el fragmento, **2) predecí** qué va a pasar, **3) probalo** en la página, **4) explicá por qué** con tus palabras. Si te trabás, primero una pista. Unos 25 a 30 minutos por desafío. En el oral podés mirar el código, sin IA ni guion.

| Concepto | Archivo o fragmento | Práctica que hice | Resultado | Nivel (0–4) | Estado | Dudas | Próximo repaso |
|---|---|---|---|---|---|---|---|
| Repaso: recálculo desde los datos (día 04) | `mostrarCarrito()` después de cada cambio | | | | | | |
| Campo HTML del descuento | `index.html`: `<form id="form-descuento">` e `<input id="descuento">` | | | | | | |
| Dónde se guarda el porcentaje | `let descuentoVigente = 0;` en `app.js` | | | | | | |
| De texto a número | `Number(limpio)` dentro de `leerPorcentaje` | | | | | | |
| Campo vacío = 0% | `if (limpio === "") return { valor: 0 }` | | | | | | |
| Validación del rango | `if (valor > 100)` y el patrón `/^\d+$/` | | | | | | |
| Error sin cambiar nada | `if (porcentaje.error) { … return; }` en el submit del descuento | | | | | | |
| Fórmula y redondeo | `calcularDescuento`: `Math.round((totalAntes * porcentaje) / 100)` | | | | | | |
| Los tres importes | `totalAntes`, `montoDescuento`, `totalAPagar` en `mostrarCarrito` | | | | | | |
| Recalcular al cambiar o quitar | por qué no hace falta código nuevo en `cambiarCantidad` ni en `quitarDelCarrito` | | | | | | |
| Nueva compra | `descuentoVigente = 0;` y `campoDescuento.value = "";` | | | | | | |
| Qué hace CSS y qué no | `.descuento`, `button.cambiar, button.aplicar`, `input.invalido` | | | | | | |
| Prueba de regresión | juntar la misma prenda con un descuento aplicado | | | | | | |
| Minipráctica: predecir un cambio | (en una copia) cambiar el tope de 100 a 50 | | | | | | |

**Niveles:** 0 = no estudiado · 1 = lo reconozco · 2 = lo explico · 3 = predigo y pruebo · 4 = lo justifico y lo uso en otro caso.
**Estados:** pendiente · enseñado · practicado · comprendido · verificado.

## Resumen de la sesión
- Qué aprendí:
- Qué tengo que reforzar:
- Temas habilitados para el oral:
