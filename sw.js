// ===== Service worker de BoutiqueControl (Día 09) =====
// Un service worker es un programa chico que el navegador guarda aparte.
// Sirve para dos cosas:
// 1) que la app se pueda INSTALAR (Chrome lo pide para ofrecer "Instalar app");
// 2) que la app ABRA aunque no haya internet (guarda una copia de los archivos).
// Los DATOS (prendas, stock, ventas) NO se guardan acá: siempre se leen de la nube.

importScripts("version.js"); // trae self.VERSION_APP

const CAJON = `boutiquecontrol-${self.VERSION_APP}`; // una copia por versión del programa

// Archivos del programa (no los datos)
const ARCHIVOS = [
  "./",
  "index.html",
  "estilos.css",
  "app.js",
  "nube.js",
  "compras.js",
  "boutique.js", // Día 12
  "guia.html", // Día 12: guía para la persona que prueba el piloto
  "version.js",
  "vendor/supabase.js",
  "manifest.webmanifest",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "fotos/recto-38-azul-claro.jpg",
  "fotos/recto-42-azul-oscuro.jpg",
  "fotos/mom-36-celeste.jpg",
  "fotos/mom-36-negro.jpg",
  "fotos/mom-38-negro.jpg",
  "fotos/skinny-40-azul.jpg",
  "fotos/skinny-44-gris.jpg",
];

// Al instalarse: guarda la copia de esta versión
self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CAJON).then((cajon) => cajon.addAll(ARCHIVOS)));
});

// La página pide activar la versión nueva cuando Ana toca "Actualizar"
self.addEventListener("message", (evento) => {
  if (evento.data === "activar") self.skipWaiting();
});

// Al activarse: borra las copias de versiones viejas
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((cajones) => Promise.all(cajones.filter((c) => c !== CAJON).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

// Cada pedido de un archivo del programa: primero internet (así llega siempre la última
// versión publicada); si no hay internet, la copia guardada.
// Los pedidos a Supabase (otra dirección) no pasan por acá: van siempre a la nube.
self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET" || new URL(pedido.url).origin !== self.location.origin) return;

  evento.respondWith(
    fetch(pedido)
      .then((respuesta) => {
        if (respuesta.ok) {
          const copia = respuesta.clone();
          caches.open(CAJON).then((cajon) => cajon.put(pedido, copia));
        }
        return respuesta;
      })
      .catch(() => caches.match(pedido, { ignoreSearch: true }).then((guardada) => guardada || caches.match("index.html")).then(sinRedireccion))
  );
});

// Día 12: Cloudflare redirige guia.html a /guia, y el navegador no acepta abrir una página
// guardada que vino de una redirección. Se arma una respuesta nueva con el mismo contenido.
function sinRedireccion(respuesta) {
  if (!respuesta || !respuesta.redirected) return respuesta;
  return new Response(respuesta.body, { status: respuesta.status, headers: respuesta.headers });
}
