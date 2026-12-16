// ===== Catálogo de BoutiqueControl (datos ficticios) =====
// Cada objeto es una VARIANTE: un modelo en un talle y un color.
// Lo que las diferencia es el talle y el color (acordado con Ana).
// Día 07: la foto es un archivo de la carpeta fotos/ (dibujos propios, sin derechos de terceros).
//   Las prendas que Ana da de alta se guardan en el navegador (localStorage) y app.js las suma.
// Día 08: cada variante tiene tres identificadores con funciones distintas:
//   - id: la clave interna del programa. Es estable: nunca cambia aunque cambie el precio o el nombre.
//   - sku: el código interno de la boutique, que Ana puede leer (modelo-talle-color).
//   - codigoBarras: el número de la etiqueta, para un lector de códigos.
//   SKU y código de barras van ENTRE COMILLAS (texto): como número, 0078910000014 perdería los ceros.
//   stockMinimo y stock son enteros no negativos (0 está permitido). El stock es solo de demostración:
//   todavía no baja al vender.
const PRENDAS = [
  { id: "recto-38-azul-claro", nombre: "Jean Recto", categoria: "Jean", talle: "38", color: "Azul claro", precio: 180000, foto: "fotos/recto-38-azul-claro.jpg", sku: "JR-38-AZC", codigoBarras: "0078910000014", stockMinimo: 2, stock: 4 },
  { id: "recto-42-azul-oscuro", nombre: "Jean Recto", categoria: "Jean", talle: "42", color: "Azul oscuro", precio: 195000, foto: "fotos/recto-42-azul-oscuro.jpg", sku: "JR-42-AZO", codigoBarras: "0078910000021", stockMinimo: 2, stock: 1 },
  { id: "mom-36-celeste", nombre: "Jean Mom", categoria: "Jean", talle: "36", color: "Celeste", precio: 210000, foto: "fotos/mom-36-celeste.jpg", sku: "JM-36-CEL", codigoBarras: "0078910000038", stockMinimo: 2, stock: 3 },
  { id: "mom-36-negro", nombre: "Jean Mom", categoria: "Jean", talle: "36", color: "Negro", precio: 220000, foto: "fotos/mom-36-negro.jpg", sku: "JM-36-NEG", codigoBarras: "0078910000045", stockMinimo: 2, stock: 5 },
  // Día 08: mismo modelo y mismo color que la anterior; solo cambia el talle (y por eso el SKU y el código)
  { id: "mom-38-negro", nombre: "Jean Mom", categoria: "Jean", talle: "38", color: "Negro", precio: 220000, foto: "fotos/mom-38-negro.jpg", sku: "JM-38-NEG", codigoBarras: "0078910000052", stockMinimo: 2, stock: 0 },
  { id: "skinny-40-azul", nombre: "Jean Skinny", categoria: "Jean", talle: "40", color: "Azul clásico", precio: 165000, foto: "fotos/skinny-40-azul.jpg", sku: "JS-40-AZU", codigoBarras: "0078910000069", stockMinimo: 3, stock: 6 },
  { id: "skinny-44-gris", nombre: "Jean Skinny", categoria: "Jean", talle: "44", color: "Gris", precio: 170000, foto: "fotos/skinny-44-gris.jpg", sku: "JS-44-GRI", codigoBarras: "0078910000076", stockMinimo: 1, stock: 2 },
];
