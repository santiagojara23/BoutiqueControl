// ===== Lista de prendas de BoutiqueControl (datos ficticios) =====
// Cada variante tiene un id único, porque puede haber varias prendas con el mismo nombre.
// Lo que las diferencia es el talle y el color (acordado con Ana).
// Día 07: estas son las prendas de fábrica. Su foto es un archivo de la carpeta fotos/
// (dibujos propios, sin derechos de terceros). Las que Ana da de alta desde la página
// se guardan en el navegador (localStorage) y app.js las suma a esta lista al abrir.
const PRENDAS = [
  { id: "recto-38-azul-claro", nombre: "Jean Recto", talle: "38", color: "Azul claro", precio: 180000, foto: "fotos/recto-38-azul-claro.jpg" },
  { id: "recto-42-azul-oscuro", nombre: "Jean Recto", talle: "42", color: "Azul oscuro", precio: 195000, foto: "fotos/recto-42-azul-oscuro.jpg" },
  { id: "mom-36-celeste", nombre: "Jean Mom", talle: "36", color: "Celeste", precio: 210000, foto: "fotos/mom-36-celeste.jpg" },
  { id: "mom-36-negro", nombre: "Jean Mom", talle: "36", color: "Negro", precio: 220000, foto: "fotos/mom-36-negro.jpg" },
  { id: "skinny-40-azul", nombre: "Jean Skinny", talle: "40", color: "Azul clásico", precio: 165000, foto: "fotos/skinny-40-azul.jpg" },
  { id: "skinny-44-gris", nombre: "Jean Skinny", talle: "44", color: "Gris", precio: 170000, foto: "fotos/skinny-44-gris.jpg" },
];
