// ===== Carrito de BoutiqueControl =====
// Día 01: calcula precio x cantidad en guaraníes y avisa si los datos son inválidos.
// Día 02: Ana elige una prenda de la lista (prendas.js) y su precio se carga solo.
// Día 03: las prendas se agregan a un carrito, con subtotal por renglón y total de la compra.
// Día 04: Ana puede cambiar la cantidad de un renglón o quitarlo sin tocar los demás.
// Día 05: descuento en caja: un porcentaje para toda la compra, con el total antes y después.
// Día 06: comprobante interno (no fiscal) para ver en el celular o imprimir.
// Día 07: buscador de prendas mientras se escribe, y alta de prendas nuevas con foto.
// Día 08: catálogo con SKU, código de barras y stock de cada variante.
// Día 09: las prendas, el stock y las ventas están en una base en la nube (Supabase, ver nube.js).
//   La venta se confirma en la nube (todo o nada) y los cambios se ven en todos los equipos sin recargar.
// Día 12: versión piloto. Cada cuenta es una boutique con sus propios datos (ver boutique.js).

// Referencias a los elementos de la página
const formulario = document.getElementById("formulario");
const campoPrecio = document.getElementById("precio");
const campoCantidad = document.getElementById("cantidad");
const campoNombre = document.getElementById("nombre");
const botonLimpiar = document.getElementById("limpiar");
const mensaje = document.getElementById("mensaje");
const contenedorPrendas = document.getElementById("prendas");
const listaRenglones = document.getElementById("renglones");
const textoCarritoVacio = document.getElementById("carrito-vacio");
const textoTotal = document.getElementById("total");
const botonNuevaCompra = document.getElementById("nueva-compra");
const avisoCarrito = document.getElementById("aviso-carrito");
// Día 05: descuento
const formDescuento = document.getElementById("form-descuento");
const campoDescuento = document.getElementById("descuento");
const notaDescuento = document.getElementById("nota-descuento");
const textoTotalAntes = document.getElementById("total-antes");
const etiquetaDescuento = document.getElementById("etiqueta-descuento");
const textoMontoDescuento = document.getElementById("monto-descuento");
// Día 06: comprobante
const filasComprobante = document.getElementById("comprobante-renglones");
const textoFechaComprobante = document.getElementById("comprobante-fecha");
const textoSubtotalComprobante = document.getElementById("comprobante-subtotal");
const etiquetaDescuentoComprobante = document.getElementById("comprobante-etiqueta-descuento");
const textoDescuentoComprobante = document.getElementById("comprobante-descuento");
const textoTotalComprobante = document.getElementById("comprobante-total");
const botonImprimir = document.getElementById("imprimir");
// Día 07: buscador y alta de prendas
const campoBuscar = document.getElementById("buscar");
const textoResultados = document.getElementById("resultados-busqueda");
const formAlta = document.getElementById("form-alta");
const campoAltaNombre = document.getElementById("alta-nombre");
const campoAltaTalle = document.getElementById("alta-talle");
const campoAltaColor = document.getElementById("alta-color");
const campoAltaPrecio = document.getElementById("alta-precio");
const campoAltaFoto = document.getElementById("alta-foto");
const vistaPrevia = document.getElementById("alta-vista-previa");
const botonGuardarPrenda = document.getElementById("guardar-prenda");
const mensajeAlta = document.getElementById("mensaje-alta");
// Día 08: catálogo y campos nuevos del alta
const campoAltaCategoria = document.getElementById("alta-categoria");
const campoAltaSku = document.getElementById("alta-sku");
const campoAltaCodigo = document.getElementById("alta-codigo");
const campoAltaStockMinimo = document.getElementById("alta-stock-minimo");
const campoAltaStock = document.getElementById("alta-stock");
const filasCatalogo = document.getElementById("catalogo-filas");
const textoCantidadCatalogo = document.getElementById("catalogo-cantidad");
// Día 09: sesión, venta en la nube, historial y versión
const seccionAcceso = document.getElementById("acceso");
const formAcceso = document.getElementById("form-acceso");
const campoAccesoEmail = document.getElementById("acceso-email");
const campoAccesoClave = document.getElementById("acceso-clave");
const botonEntrar = document.getElementById("entrar");
const mensajeAcceso = document.getElementById("mensaje-acceso");
const contenedorApp = document.getElementById("app");
const barraSesion = document.getElementById("barra-sesion");
const textoEstadoConexion = document.getElementById("estado-conexion");
const textoUsuario = document.getElementById("usuario-sesion");
const botonSalir = document.getElementById("salir");
const botonConfirmarVenta = document.getElementById("confirmar-venta");
const estadoVenta = document.getElementById("estado-venta");
const textoNumeroComprobante = document.getElementById("comprobante-numero");
const listaHistorial = document.getElementById("historial-ventas");
const textoCantidadHistorial = document.getElementById("historial-cantidad");
const avisoVersion = document.getElementById("aviso-version");
const botonActualizarVersion = document.getElementById("actualizar-version");
const textoVersion = document.getElementById("version-app");

// Formateador de moneda paraguaya: 450000 -> "Gs. 450.000"
const formatoGuaranies = new Intl.NumberFormat("es-PY", {
  style: "currency",
  currency: "PYG",
});

// Formato con punto de miles, sin "Gs." (el campo ya lo muestra): 180000 -> "180.000"
const formatoMiles = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 });

// Día 06: fecha y hora del comprobante, con el reloj del dispositivo: "14/12/2026, 09:30 a. m."
const formatoFecha = new Intl.DateTimeFormat("es-PY", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Acepta solo enteros escritos así: "150000" o "150.000" (punto como separador de miles).
// - ^\d+$                 -> solo dígitos, ej: 150000
// - ^\d{1,3}(\.\d{3})+$   -> grupos de miles con punto, ej: 1.500 o 1.250.000
const PATRON_ENTERO = /^(\d+|\d{1,3}(\.\d{3})+)$/;

// Datos de cada campo para armar mensajes de error específicos
// "negativo" concuerda con el campo: "el precio ... negativo", "la cantidad ... negativa"
const CAMPO_PRECIO = { nombre: "el precio", ejemplo: "150.000", negativo: "negativo" };
const CAMPO_CANTIDAD = { nombre: "la cantidad", ejemplo: "3", negativo: "negativa" };

// Convierte el texto de un campo en un número entero mayor a cero.
// "campo" trae el nombre y un ejemplo propio de ese campo (precio o cantidad).
// Devuelve { valor } si es válido, o { error } con el motivo si no lo es.
function leerEnteroPositivo(texto, campo) {
  const limpio = texto.trim();
  const nombre = capitalizar(campo.nombre);
  const ejemplo = `(ej: ${campo.ejemplo})`;

  if (limpio === "") {
    return { error: `Falta completar ${campo.nombre} ${ejemplo}.` };
  }

  // Negativo: un "-" seguido de un número (ej: -5000). "-abc" cae en el error de formato.
  if (/^-[\d.,]+$/.test(limpio)) {
    return { error: `${nombre} no puede ser ${campo.negativo} ${ejemplo}.` };
  }

  // Un 0 adelante de otros dígitos (ej: 0.500 o 007) es ambiguo: lo rechazamos
  if (/^0[\d.]/.test(limpio)) {
    return { error: `${nombre} no puede empezar con 0 ${ejemplo}.` };
  }

  if (!PATRON_ENTERO.test(limpio)) {
    return {
      error: `${nombre} debe ser un número entero, sin decimales ni letras ${ejemplo}.`,
    };
  }

  // Sacamos los puntos de miles y lo convertimos a número
  const valor = Number(limpio.replaceAll(".", ""));

  if (valor === 0) {
    return { error: `${nombre} debe ser mayor a cero ${ejemplo}.` };
  }

  // Protección: números tan grandes que JavaScript ya no los representa con exactitud
  if (!Number.isSafeInteger(valor)) {
    return { error: `${nombre} es demasiado grande.` };
  }

  return { valor };
}

// Pone en mayúscula la primera letra: "el precio" -> "El precio"
function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Revisa el nombre escrito a mano (solo se usa si no hay prenda elegida).
// Quita espacios de más: "  Blusa   blanca " -> "Blusa blanca".
function leerNombre(texto) {
  const limpio = texto.trim().replace(/\s+/g, " ");
  if (limpio === "") {
    return { error: "Elegí una prenda de la lista o escribí el nombre de la prenda (ej: Blusa blanca)." };
  }
  return { valor: limpio };
}

// ===== Lista de prendas =====

// Texto que distingue una prenda de otra con el mismo nombre (acordado con Ana):
// "Jean Recto · Talle 38 · Azul claro"
function describirPrenda(prenda) {
  return `${prenda.nombre} · Talle ${prenda.talle} · ${prenda.color}`;
}

// ===== Prendas de la base en la nube (Día 09) =====

// Hasta el día 08 las prendas venían de prendas.js y del navegador (localStorage).
// Ahora vienen de la nube: es la MISMA lista en la computadora y en el celular.
// La llena cargarDatos() al iniciar sesión y cada vez que la nube avisa un cambio.
let prendasNube = [];

// Todas las prendas que se pueden vender
function todasLasPrendas() {
  return prendasNube;
}

// Día 10: cuántas unidades de esta prenda ya están en el carrito (suma todos sus renglones)
function unidadesEnCarrito(prendaId) {
  let unidades = 0;
  for (const renglon of carrito) {
    if (renglon.prendaId === prendaId) unidades = unidades + renglon.cantidad;
  }
  return unidades;
}

// Día 07: la miniatura de la tarjeta. Así el programa sabe qué imagen mostrar:
// cada prenda trae su propia foto en prenda.foto. Puede ser la ruta de un archivo
// ("fotos/mom-36-negro.jpg", prendas de fábrica), la foto guardada como texto
// ("data:image/jpeg;...", prendas dadas de alta) o null si no tiene foto.
function crearMiniatura(prenda) {
  if (prenda.foto) {
    const imagen = document.createElement("img");
    imagen.className = "prenda-foto";
    imagen.src = prenda.foto;
    imagen.alt = ""; // el nombre ya está escrito al lado: el lector de pantalla no lo repite
    return imagen;
  }
  // Sin foto: un recuadro con el texto "Sin foto", del mismo tamaño
  const sinFoto = document.createElement("span");
  sinFoto.className = "prenda-foto sin-foto";
  sinFoto.textContent = "Sin foto";
  return sinFoto;
}

// Arma la tarjeta de UNA prenda.
// Día 10: la tarjeta es un BOTÓN: cada toque suma 1 unidad al carrito.
// Antes era un radio para "elegir" la prenda y después había que bajar, escribir
// la cantidad y tocar "Agregar al carrito": 6 pasos por prenda. Ahora son 2: buscar y tocar.
function crearTarjetaPrenda(prenda) {
  const tarjeta = document.createElement("button");
  tarjeta.type = "button"; // no envía el formulario de "a mano"
  tarjeta.className = "tarjeta-prenda";
  tarjeta.dataset.id = prenda.id; // con el id se encuentra la prenda al tocar

  const nombre = document.createElement("span");
  nombre.className = "prenda-nombre";
  nombre.textContent = prenda.nombre;

  const detalle = document.createElement("span");
  detalle.className = "prenda-detalle";
  detalle.textContent = `Talle ${prenda.talle} · ${prenda.color}`;

  const precio = document.createElement("span");
  precio.className = "prenda-precio";
  precio.textContent = formatoGuaranies.format(prenda.precio);

  tarjeta.append(crearMiniatura(prenda), nombre, detalle, precio);

  // Día 08: el SKU también en la tarjeta, para no confundir dos variantes al cobrar
  if (prenda.sku) {
    const sku = document.createElement("span");
    sku.className = "prenda-sku";
    sku.textContent = `SKU ${prenda.sku}`;
    tarjeta.append(sku);
  }

  // Día 09: el stock que hay ahora en la nube (baja con cada venta, en todos los equipos)
  const stock = document.createElement("span");
  stock.className = prenda.stock === 0 ? "prenda-stock agotada" : "prenda-stock";
  stock.textContent = prenda.stock === 0 ? "Sin stock" : `Quedan ${prenda.stock}`;
  tarjeta.append(stock);

  // Día 10: marca "× N" arriba a la derecha: cuántas ya hay en el carrito.
  // Así Ana ve que el toque funcionó sin bajar hasta el carrito.
  const marca = document.createElement("span");
  marca.className = "prenda-en-carrito";
  tarjeta.append(marca);
  actualizarMarcaTarjeta(tarjeta, prenda);
  return tarjeta;
}

// Día 10: pone al día la marca "× N" y el texto que lee el lector de pantalla
function actualizarMarcaTarjeta(tarjeta, prenda) {
  const unidades = unidadesEnCarrito(prenda.id);
  const marca = tarjeta.querySelector(".prenda-en-carrito");
  marca.textContent = unidades > 0 ? `× ${unidades}` : "";
  marca.hidden = unidades === 0;
  tarjeta.classList.toggle("en-carrito", unidades > 0);
  tarjeta.setAttribute("aria-label",
    `Sumar 1 ${describirPrenda(prenda)}, ${formatoGuaranies.format(prenda.precio)}` +
    (unidades > 0 ? `. En el carrito: ${unidades}` : ""));
}

// Día 10: después de cada cambio del carrito, todas las tarjetas muestran su "× N"
function actualizarMarcasTarjetas() {
  for (const tarjeta of contenedorPrendas.querySelectorAll(".tarjeta-prenda")) {
    const prenda = todasLasPrendas().find((p) => p.id === tarjeta.dataset.id);
    if (prenda) actualizarMarcaTarjeta(tarjeta, prenda);
  }
}

// Arma una tarjeta por cada prenda (las de fábrica y las dadas de alta)
// Día 09: se vuelve a llamar cada vez que llegan datos nuevos de la nube.
// Respeta lo escrito en el buscador; las marcas "× N" salen del carrito.
function crearTarjetasPrendas() {
  contenedorPrendas.innerHTML = "";
  for (const prenda of todasLasPrendas()) {
    contenedorPrendas.append(crearTarjetaPrenda(prenda));
  }
  filtrarPrendas();
}

// Día 10: tocar una tarjeta = sumar 1 al carrito, al precio de lista.
// Un solo "escuchador" en el contenedor sirve para todas las tarjetas (también las
// que se vuelven a dibujar cuando llegan cambios de la nube).
// Se suma con agregarAlCarrito(), la MISMA función de siempre: si la prenda ya está
// al mismo precio, sube la cantidad de ese renglón en vez de crear otro.
contenedorPrendas.addEventListener("click", (evento) => {
  const tarjeta = evento.target.closest(".tarjeta-prenda");
  if (!tarjeta) return;
  if (ventaBloqueada()) return; // Día 09: la venta ya se cobró

  const prenda = todasLasPrendas().find((p) => p.id === tarjeta.dataset.id);
  if (!prenda) return;

  const nuevo = {
    clave: armarClave(prenda, describirPrenda(prenda), prenda.precio),
    prendaId: prenda.id,
    nombre: describirPrenda(prenda),
    precio: prenda.precio,
    cantidad: 1,
    precioLista: prenda.precio,
  };
  const error = agregarAlCarrito(nuevo);
  if (error) {
    mostrarErrores([error]);
    return;
  }
  mostrarCarrito(); // también pone al día las marcas "× N" y la barra de abajo
  ocultarAvisoCarrito();
  mostrarAgregado(nuevo);
  // El buscador NO se borra: para la misma prenda otra vez, Ana vuelve a tocar la tarjeta.
});

// ===== Catálogo (Día 08) =====

// Arma la fila de UNA variante. Cada dato del objeto va a una celda.
// data-titulo guarda el nombre de la columna: en el celular, CSS lo muestra al lado del dato.
function crearFilaCatalogo(prenda) {
  const fila = document.createElement("tr");
  fila.dataset.id = prenda.id; // el id estable queda en la fila (se ve con Inspeccionar)
  // Día 11: color según el stock (rojo agotada, amarillo en el mínimo). nivelStock está en compras.js
  const nivel = nivelStock(prenda);
  if (nivel) fila.classList.add(`stock-${nivel}`);

  // [título de la columna, texto que se muestra, clase CSS]
  const datos = [
    ["Categoría", prenda.categoria, ""],
    ["Talle", prenda.talle, ""],
    ["Color", prenda.color, ""],
    ["Precio", formatoGuaranies.format(prenda.precio), "numero"],
    ["SKU", prenda.sku ?? "—", "codigo"],                     // ?? : si es null, muestra «—»
    ["Código de barras", prenda.codigoBarras ?? "—", "codigo"],
    ["Stock mín.", String(prenda.stockMinimo), "numero"],
    ["Stock", String(prenda.stock), "numero"],
  ];

  // La primera celda es el modelo: un <th scope="row"> porque es el título de la fila
  const modelo = document.createElement("th");
  modelo.scope = "row";
  modelo.textContent = prenda.nombre;
  fila.append(modelo);

  for (const [titulo, texto, clase] of datos) {
    const celda = document.createElement("td");
    celda.dataset.titulo = titulo;
    celda.className = clase;
    celda.textContent = texto; // textContent: el código queda como texto, con sus ceros
    fila.append(celda);
  }
  return fila;
}

// Vuelve a dibujar todo el catálogo desde los objetos (las de fábrica y las dadas de alta)
function mostrarCatalogo() {
  filasCatalogo.innerHTML = "";
  const prendas = todasLasPrendas();
  for (const prenda of prendas) {
    filasCatalogo.append(crearFilaCatalogo(prenda));
  }
  textoCantidadCatalogo.textContent = `${prendas.length} variantes`;
}

// ===== Buscador (Día 07) =====

// Pasa un texto a una forma fácil de comparar:
// minúsculas, sin tildes y sin espacios de más. "  JEAN  Mom " -> "jean mom", "Clásico" -> "clasico"
function normalizar(texto) {
  return texto
    .normalize("NFD")                 // separa la letra de su tilde: "á" -> "a" + "´"
    .replace(/[\u0300-\u036f]/g, "") // borra las tildes sueltas
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

// ¿La prenda coincide con lo buscado? Se busca en el nombre, el talle y el color.
// Una búsqueda vacía coincide con todas.
function coincide(prenda, busqueda) {
  const textoPrenda = normalizar(`${prenda.nombre} talle ${prenda.talle} ${prenda.color}`);
  return textoPrenda.includes(busqueda);
}

// Muestra solo las tarjetas que coinciden con lo que está escrito en el buscador.
// No borra ni vuelve a crear tarjetas: solo las oculta (hidden).
function filtrarPrendas() {
  const busqueda = normalizar(campoBuscar.value);
  const prendas = todasLasPrendas();
  let cantidadVisibles = 0;

  for (const tarjeta of contenedorPrendas.children) {
    const id = tarjeta.dataset.id; // Día 10: el id va en la tarjeta (ya no hay radio)
    const prenda = prendas.find((p) => p.id === id);
    const seMuestra = coincide(prenda, busqueda);
    tarjeta.hidden = !seMuestra;
    if (seMuestra) cantidadVisibles = cantidadVisibles + 1;
  }

  // Día 12: cuenta nueva, todavía sin prendas
  if (prendas.length === 0) {
    textoResultados.hidden = false;
    textoResultados.textContent = errorDatos
      ? "No se pudieron leer tus prendas. No se borraron: revisá internet y volvé a abrir la app."
      : "Todavía no cargaste prendas. Andá a la pestaña «Inventario» → «Nueva prenda».";
    return;
  }

  // Aviso de resultados: solo cuando hay algo escrito
  if (busqueda === "") {
    textoResultados.hidden = true;
    textoResultados.textContent = "";
  } else if (cantidadVisibles === 0) {
    textoResultados.hidden = false;
    textoResultados.textContent = `Ninguna prenda coincide con «${campoBuscar.value.trim()}». Revisá lo escrito, o cargala a mano o como prenda nueva.`;
  } else {
    textoResultados.hidden = false;
    const palabra = cantidadVisibles === 1 ? "prenda coincide" : "prendas coinciden";
    textoResultados.textContent = `${cantidadVisibles} ${palabra} con «${campoBuscar.value.trim()}».`;
  }
}

// Cada vez que Ana escribe o borra una letra, se filtra de nuevo (sin apretar Enter)
campoBuscar.addEventListener("input", filtrarPrendas);

// Día 10: al tocar el buscador, lo escrito queda marcado: la próxima búsqueda
// lo reemplaza sin tener que borrar letra por letra.
campoBuscar.addEventListener("focus", () => campoBuscar.select());

// El buscador está dentro del formulario de venta: Enter ahí NO debe agregar al carrito
campoBuscar.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
  }
});

// ===== Carrito =====

// El carrito es un array (lista) de renglones. Cada renglón es un objeto:
// { id, clave, prendaId, nombre, precio, cantidad, precioLista }
// - prendaId (Día 09): el id de la variante, para que la nube baje SU stock (null si es a mano).
// - id (Día 04): número único del renglón (1, 2, 3...). Nunca se repite ni cambia,
//   por eso se usa para encontrar el renglón exacto al cambiar la cantidad o quitarlo.
//   No se busca por nombre: dos renglones pueden tener el mismo nombre
//   (el mismo jean a precio de lista y con descuento) y se cambiaría el equivocado.
// - clave: se arma con la prenda y el precio, y sirve para decidir si una prenda
//   nueva se junta con un renglón que ya está (mismo jean, mismo precio) o va
//   en un renglón aparte (otro precio, un descuento), como se acordó con Ana.
// - precioLista: el precio de la lista, para mostrar si se cambió (null si se escribió a mano).
let carrito = [];

// Próximo número de renglón. Solo aumenta: aunque se quite un renglón, su id no se reutiliza.
let siguienteId = 1;

// Arma la clave de un renglón: "recto-38-azul-claro|180000" o "a-mano:blusa blanca|85000"
function armarClave(prenda, nombre, precio) {
  const queEs = prenda ? prenda.id : `a-mano:${nombre.toLowerCase()}`;
  return `${queEs}|${precio}`;
}

// Recorre el carrito y suma los subtotales (precio x cantidad de cada renglón)
function calcularTotal(renglones) {
  let total = 0;
  for (const renglon of renglones) {
    total = total + renglon.precio * renglon.cantidad;
  }
  return total;
}

// Agrega un renglón al carrito, o suma la cantidad si ya hay uno con la misma clave.
// Devuelve un texto de error si el importe sería demasiado grande (y no agrega nada).
function agregarAlCarrito(nuevo) {
  const existente = carrito.find((renglon) => renglon.clave === nuevo.clave);
  const cantidadFinal = existente ? existente.cantidad + nuevo.cantidad : nuevo.cantidad;

  // Probamos el carrito como quedaría, antes de cambiarlo de verdad
  const otros = carrito.filter((renglon) => renglon.clave !== nuevo.clave);
  const totalNuevo = calcularTotal([...otros, { ...nuevo, cantidad: cantidadFinal }]);
  if (!Number.isSafeInteger(totalNuevo)) {
    return "El total sería demasiado grande para calcularlo con exactitud. No se agregó la prenda.";
  }

  if (existente) {
    existente.cantidad = cantidadFinal;
  } else {
    carrito.push({ ...nuevo, id: siguienteId }); // el renglón nuevo recibe su número único
    siguienteId = siguienteId + 1;
  }
  return null;
}

// Día 04: cambia la cantidad del renglón con ese id. Los demás renglones no se tocan.
// "texto" es lo que Ana escribió en el campo de cantidad del renglón.
// Devuelve { renglon } si se cambió, o { error } con el motivo si no se cambió nada.
function cambiarCantidad(id, texto) {
  const renglon = carrito.find((r) => r.id === id);
  if (!renglon) {
    return { error: "Esa prenda ya no está en el carrito." };
  }

  // Cero no es una cantidad válida: para sacar la prenda está el botón Quitar
  if (/^0+$/.test(texto.trim())) {
    return { error: "La cantidad debe ser mayor a cero. Para sacar la prenda, usá Quitar." };
  }

  // Las mismas reglas que al agregar: entero, mayor a cero, sin letras ni decimales
  const cantidad = leerEnteroPositivo(texto, CAMPO_CANTIDAD);
  if (cantidad.error) {
    return { error: cantidad.error };
  }

  // Probamos cómo quedaría el total antes de cambiar el carrito de verdad
  const comoQuedaria = carrito.map((r) => (r.id === id ? { ...r, cantidad: cantidad.valor } : r));
  if (!Number.isSafeInteger(calcularTotal(comoQuedaria))) {
    return { error: "El total sería demasiado grande para calcularlo con exactitud." };
  }

  renglon.cantidad = cantidad.valor; // solo cambia este renglón; precio y nombre quedan igual
  return { renglon };
}

// Saca del carrito el renglón con ese id (los demás quedan igual).
// Devuelve el renglón quitado, para poder avisar cuál fue.
function quitarDelCarrito(id) {
  const quitado = carrito.find((r) => r.id === id);
  carrito = carrito.filter((r) => r.id !== id);
  return quitado;
}

// ===== Venta confirmada (Día 09) =====

// Cuando la nube confirma la venta, se guarda acá { numero, total, creada }.
// Desde ese momento el carrito ya NO se puede cambiar: esa venta ya está cobrada.
// Para la próxima clienta: "Nueva venta" (botón #nueva-compra; desde el Día 11 dice "Nueva venta" para no confundir con las compras a proveedores).
let ventaConfirmada = null;

// true mientras se espera la respuesta de la nube (evita el doble clic)
let enviandoVenta = false;

// Si la venta ya está confirmada, avisa y devuelve true (y no se cambia nada)
function ventaBloqueada() {
  if (!ventaConfirmada) return false;
  mostrarEstadoVenta("error", `La venta N° ${ventaConfirmada.numero} ya está confirmada y no se puede cambiar. Tocá «Nueva venta» para la próxima clienta.`);
  return true;
}

function mostrarEstadoVenta(tipo, texto) {
  estadoVenta.className = `mensaje ${tipo}`;
  estadoVenta.textContent = texto;
  estadoVenta.hidden = false;
}

function ocultarEstadoVenta() {
  estadoVenta.hidden = true;
  estadoVenta.textContent = "";
}

// ===== Descuento (Día 05) =====

// Porcentaje de descuento que está aplicado ahora (0 = sin descuento).
// Solo cambia cuando Ana aplica un valor válido: si escribe algo inválido, queda el anterior.
// Vive aparte del carrito: los precios unitarios de los renglones nunca se tocan.
let descuentoVigente = 0;

// Convierte el texto del campo Descuento en un porcentaje entero de 0 a 100.
// Vacío = 0%. Se acepta con o sin "%" al final: "12" o "12%".
// Devuelve { valor } si es válido, o { error } con el motivo si no lo es.
function leerPorcentaje(texto) {
  const limpio = texto.trim().replace(/%$/, "").trim();

  // Campo vacío al aplicar: equivale a 0% (sin descuento)
  if (limpio === "") {
    return { valor: 0 };
  }

  // Negativo: un "-" seguido de un número (ej: -5). "-abc" cae en el error de formato.
  if (/^-[\d.,]+$/.test(limpio)) {
    return { error: "El descuento no puede ser negativo (de 0 a 100, ej: 10)." };
  }

  // Solo dígitos: rechaza letras, decimales (7,5) y otros signos
  if (!/^\d+$/.test(limpio)) {
    return { error: "El descuento debe ser un número entero de 0 a 100, sin letras ni decimales (ej: 10)." };
  }

  // Acá el texto "12" se convierte en el número 12, para poder calcular
  const valor = Number(limpio);

  // Rango: de 0 a 100, incluidos los dos (0 ya pasó: solo falta el tope)
  if (valor > 100) {
    return { error: "El descuento no puede ser mayor a 100% (de 0 a 100, ej: 10)." };
  }

  return { valor };
}

// Importe del descuento en guaraníes, redondeado al guaraní más cercano.
// Ej: Gs. 99.999 al 5% = 4.999,95 -> Gs. 5.000
// Primero se redondea el descuento y después se resta, así el total también es entero.
function calcularDescuento(totalAntes, porcentaje) {
  return Math.round((totalAntes * porcentaje) / 100);
}

// Nota debajo del campo Descuento: "error" (rojo) o "pendiente" (amarillo)
function mostrarNotaDescuento(tipo, texto) {
  notaDescuento.className = `renglon-nota ${tipo}`;
  notaDescuento.textContent = texto;
  notaDescuento.hidden = false;
}

function ocultarNotaDescuento() {
  notaDescuento.hidden = true;
  notaDescuento.textContent = "";
}

// Aviso debajo del total con el último cambio del carrito (ej: "Quitado: Jean Mom...")
function mostrarAvisoCarrito(texto) {
  avisoCarrito.textContent = texto;
  avisoCarrito.hidden = false;
}

function ocultarAvisoCarrito() {
  avisoCarrito.hidden = true;
  avisoCarrito.textContent = "";
}

// Dibuja el carrito en la página: un <li> por renglón y el total abajo.
// Se llama cada vez que el carrito cambia, así la pantalla siempre coincide con los datos.
function mostrarCarrito() {
  listaRenglones.innerHTML = "";

  for (const renglon of carrito) {
    const item = document.createElement("li");
    item.className = "renglon";

    const nombre = document.createElement("span");
    nombre.className = "renglon-nombre";
    nombre.textContent = renglon.nombre;

    const detalle = document.createElement("span");
    detalle.className = "renglon-detalle";
    detalle.textContent = `Cantidad: ${renglon.cantidad} · Precio unitario: ${formatoGuaranies.format(renglon.precio)}`;

    const subtotal = document.createElement("strong");
    subtotal.className = "renglon-subtotal";
    subtotal.textContent = formatoGuaranies.format(renglon.precio * renglon.cantidad);

    const botonQuitar = document.createElement("button");
    botonQuitar.type = "button";
    botonQuitar.className = "quitar";
    botonQuitar.textContent = "Quitar";
    botonQuitar.setAttribute("aria-label", `Quitar ${renglon.nombre}`);
    // Cada botón recuerda el id de SU renglón: así se quita exactamente ese
    botonQuitar.addEventListener("click", () => {
      if (ventaBloqueada()) return; // Día 09
      const quitado = quitarDelCarrito(renglon.id);
      ocultarMensaje(); // el aviso de "agregado" ya no corresponde
      mostrarCarrito();
      if (quitado) mostrarAvisoCarrito(`Quitado: ${quitado.nombre}`);
    });

    item.append(nombre, detalle, subtotal, botonQuitar, crearEdicionCantidad(renglon));

    // Si Ana cambió el precio de una prenda de la lista, lo mostramos para que lo vea
    if (renglon.precioLista !== null && renglon.precioLista !== renglon.precio) {
      const aviso = document.createElement("span");
      aviso.className = "renglon-aviso";
      aviso.textContent = `Precio cambiado (lista: ${formatoGuaranies.format(renglon.precioLista)})`;
      item.append(aviso);
    }

    listaRenglones.append(item);
  }

  const estaVacio = carrito.length === 0;
  textoCarritoVacio.hidden = !estaVacio;
  actualizarMarcasTarjetas(); // Día 10
  // Nueva venta también sirve para borrar un descuento aunque el carrito ya esté vacío
  botonNuevaCompra.disabled = estaVacio && descuentoVigente === 0 && !ventaConfirmada;
  // Día 09: se confirma solo si hay algo, no se confirmó ya y no se está enviando
  botonConfirmarVenta.disabled = estaVacio || Boolean(ventaConfirmada) || enviandoVenta;

  // Día 05: se recalcula todo desde el carrito y el porcentaje vigente.
  // Por eso, al cambiar una cantidad o quitar una prenda, el descuento se ajusta solo.
  const totalAntes = calcularTotal(carrito); // vacío -> 0
  const montoDescuento = calcularDescuento(totalAntes, descuentoVigente);
  const totalAPagar = totalAntes - montoDescuento;

  textoTotalAntes.textContent = formatoGuaranies.format(totalAntes);
  etiquetaDescuento.textContent = `Descuento (${descuentoVigente}%)`;
  // El descuento se resta: lo mostramos con un signo menos (si hay algo que restar)
  textoMontoDescuento.textContent = textoDescuento(montoDescuento);
  textoTotal.textContent = formatoGuaranies.format(totalAPagar);
  mostrarBarraCobrar(totalAPagar); // Día 10

  // Día 06: el comprobante recibe los MISMOS importes que se acaban de calcular,
  // así la pantalla de caja y el comprobante nunca pueden dar distinto.
  mostrarComprobante(totalAntes, montoDescuento, totalAPagar);
}

// El descuento se resta: lo mostramos con un signo menos (si hay algo que restar)
function textoDescuento(monto) {
  return monto > 0 ? `− ${formatoGuaranies.format(monto)}` : formatoGuaranies.format(0);
}

// ===== Comprobante (Día 06) =====

// Dibuja el comprobante desde el carrito: una fila <tr> por prenda y los totales abajo.
// No cambia nada del carrito: solo lee los datos y los muestra.
function mostrarComprobante(totalAntes, montoDescuento, totalAPagar) {
  filasComprobante.innerHTML = "";

  for (const renglon of carrito) {
    const fila = document.createElement("tr");
    // Una celda por columna: prenda, cantidad, precio unitario e importe
    const celdas = [
      renglon.nombre,
      String(renglon.cantidad),
      formatoGuaranies.format(renglon.precio),
      formatoGuaranies.format(renglon.precio * renglon.cantidad),
    ];
    celdas.forEach((texto, posicion) => {
      const celda = document.createElement("td");
      celda.textContent = texto; // textContent: el nombre escrito a mano no se interpreta como HTML
      if (posicion > 0) celda.className = "numero"; // los números van alineados a la derecha
      fila.append(celda);
    });
    filasComprobante.append(fila);
  }

  // Carrito vacío: una sola fila que lo avisa, y no hay nada para imprimir
  if (carrito.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 4;
    celda.className = "comprobante-vacio";
    celda.textContent = "Todavía no hay prendas en la compra.";
    fila.append(celda);
    filasComprobante.append(fila);
  }
  botonImprimir.disabled = carrito.length === 0;

  textoSubtotalComprobante.textContent = formatoGuaranies.format(totalAntes);
  etiquetaDescuentoComprobante.textContent = `Descuento (${descuentoVigente}%)`;
  textoDescuentoComprobante.textContent = textoDescuento(montoDescuento);
  textoTotalComprobante.textContent = formatoGuaranies.format(totalAPagar);
  // Día 09: el número lo da la nube; antes de confirmar dice "sin confirmar"
  textoNumeroComprobante.textContent = ventaConfirmada ? `N° ${ventaConfirmada.numero}` : "sin confirmar";
  actualizarFechaComprobante();
}

// Pone la fecha y hora de ahora en el comprobante
function actualizarFechaComprobante() {
  const ahora = new Date();
  textoFechaComprobante.textContent = formatoFecha.format(ahora);
  textoFechaComprobante.dateTime = ahora.toISOString(); // la fecha en formato de máquina, para <time>
}

// Día 04: arma el campo para cambiar la cantidad de un renglón, con su botón "Cambiar"
// y un lugar para el error de ese renglón. Es un <form> chico, así Enter también cambia.
function crearEdicionCantidad(renglon) {
  const idCampo = `cantidad-renglon-${renglon.id}`;
  const idError = `error-renglon-${renglon.id}`;

  const form = document.createElement("form");
  form.className = "renglon-edicion";
  form.noValidate = true;

  const etiqueta = document.createElement("label");
  etiqueta.htmlFor = idCampo;
  etiqueta.textContent = "Cantidad";

  const campo = document.createElement("input");
  campo.id = idCampo;
  campo.type = "text";
  campo.inputMode = "numeric";
  campo.autocomplete = "off";
  campo.value = renglon.cantidad;
  campo.setAttribute("aria-describedby", idError);

  // Día 10: botones − y + al lado del número. Un toque cambia la cantidad en 1,
  // sin escribir ni tocar "Cambiar". Usan cambiarCantidad(), la misma regla de siempre
  // (por eso − no baja de 1: para sacar la prenda está "Quitar").
  const botonMenos = crearBotonPaso(renglon, -1);
  const botonMas = crearBotonPaso(renglon, +1);

  const botonCambiar = document.createElement("button");
  botonCambiar.type = "submit";
  botonCambiar.className = "cambiar";
  botonCambiar.textContent = "Cambiar";
  botonCambiar.setAttribute("aria-label", `Cambiar la cantidad de ${renglon.nombre}`);

  // Error o aviso propio de este renglón (no se mezcla con los de otros renglones)
  const nota = document.createElement("p");
  nota.id = idError;
  nota.className = "renglon-nota";
  nota.hidden = true;

  // Mientras Ana escribe: se quita el rojo y, si el número es distinto al guardado,
  // se avisa que falta confirmar (así no cree que ya cambió el subtotal).
  campo.addEventListener("input", () => {
    marcarCampo(campo, false);
    ocultarAvisoCarrito(); // el aviso del cambio anterior ya no corresponde
    const sinGuardar = campo.value.trim() !== String(renglon.cantidad);
    nota.className = "renglon-nota pendiente";
    nota.textContent = "Sin guardar: presioná Cambiar o Enter.";
    nota.hidden = !sinGuardar;
  });

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (ventaBloqueada()) return; // Día 09
    const resultado = cambiarCantidad(renglon.id, campo.value);

    if (resultado.error) {
      // No se cambió nada: el carrito y el total quedan como estaban
      marcarCampo(campo, true);
      nota.className = "renglon-nota error";
      nota.textContent = `${resultado.error} No se cambió: sigue en ${renglon.cantidad}.`;
      nota.hidden = false;
      return;
    }

    ocultarMensaje(); // el aviso de "agregado" ya no corresponde
    mostrarCarrito(); // vuelve a dibujar: subtotal y total recalculados
    mostrarAvisoCarrito(`Cantidad cambiada: ${renglon.nombre} → ${renglon.cantidad}`);
    // El renglón se volvió a dibujar: devolvemos el foco a su campo de cantidad
    document.getElementById(idCampo).focus();
  });

  form.append(etiqueta, botonMenos, campo, botonMas, botonCambiar, nota);
  return form;
}

// Día 10: arma el botón "−" (paso -1) o "+" (paso +1) de un renglón
function crearBotonPaso(renglon, paso) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "paso";
  boton.textContent = paso > 0 ? "+" : "−";
  boton.setAttribute("aria-label", `${paso > 0 ? "Sumar" : "Restar"} 1 a ${renglon.nombre}`);
  boton.disabled = paso < 0 && renglon.cantidad <= 1; // con 1, para sacarla está "Quitar"
  boton.addEventListener("click", () => {
    if (ventaBloqueada()) return; // Día 09
    const resultado = cambiarCantidad(renglon.id, String(renglon.cantidad + paso));
    if (resultado.error) {
      mostrarAvisoCarrito(resultado.error);
      return;
    }
    ocultarMensaje();
    mostrarCarrito();
    mostrarAvisoCarrito(`Cantidad cambiada: ${renglon.nombre} → ${renglon.cantidad}`);
    // El renglón se volvió a dibujar: el foco vuelve al mismo botón para tocar seguido
    document.getElementById(`cantidad-renglon-${renglon.id}`)
      ?.parentElement.querySelectorAll("button.paso")[paso > 0 ? 1 : 0]?.focus();
  });
  return boton;
}

// ===== Barra para ir a cobrar (Día 10) =====
// Queda fija abajo de la pantalla mientras hay algo en el carrito.
// Muestra cuántas prendas y el total, y con un toque baja directo al carrito:
// antes había que pasar a mano por todas las tarjetas y el formulario.
const barraCobrar = document.getElementById("barra-cobrar");
const textoBarraCobrar = document.getElementById("barra-cobrar-texto");

// true mientras "Confirmar venta" se ve en la pantalla (ahí la barra sobra y lo taparía)
let confirmarALaVista = false;

function mostrarBarraCobrar(totalAPagar) {
  let unidades = 0;
  for (const renglon of carrito) unidades = unidades + renglon.cantidad;
  barraCobrar.hidden = unidades === 0 || Boolean(ventaConfirmada) || confirmarALaVista;
  textoBarraCobrar.textContent =
    `${unidades} ${unidades === 1 ? "prenda" : "prendas"} · ${formatoGuaranies.format(totalAPagar)}`;
}

// IntersectionObserver avisa cuando "Confirmar venta" entra o sale de la pantalla
new IntersectionObserver((entradas) => {
  confirmarALaVista = entradas[0].isIntersecting;
  mostrarBarraCobrar(calcularTotal(carrito) - calcularDescuento(calcularTotal(carrito), descuentoVigente));
}).observe(botonConfirmarVenta);

document.getElementById("ir-a-cobrar").addEventListener("click", () => {
  // Con muchas prendas el carrito es largo: se baja hasta "Confirmar venta" (con el
  // total justo arriba), que es lo que sigue. Para revisar renglones se sube un poco.
  botonConfirmarVenta.scrollIntoView({ behavior: "smooth", block: "center" });
  botonConfirmarVenta.focus({ preventScroll: true });
});

// ===== Avisos y errores =====

// Aviso corto de lo que se acaba de agregar
function mostrarAgregado(renglon) {
  mensaje.className = "mensaje exito";
  mensaje.innerHTML = "";

  const texto = document.createElement("span");
  texto.textContent = `Agregado: ${renglon.cantidad} × ${renglon.nombre}`;
  mensaje.append(texto);
  mensaje.hidden = false;
}

// Muestra la lista de errores (y NO agrega nada al carrito)
function mostrarErrores(errores) {
  mensaje.className = "mensaje error";
  mensaje.innerHTML = "";

  const lista = document.createElement("ul");
  for (const textoError of errores) {
    const item = document.createElement("li");
    item.textContent = textoError; // textContent evita que se interprete como HTML
    lista.append(item);
  }

  mensaje.append(lista);
  mensaje.hidden = false;
}

// Marca o desmarca un campo en rojo
function marcarCampo(campo, esInvalido) {
  campo.classList.toggle("invalido", esInvalido);
  campo.setAttribute("aria-invalid", esInvalido ? "true" : "false");
}

// Oculta el aviso o los errores que estén en pantalla
function ocultarMensaje() {
  mensaje.hidden = true;
  mensaje.innerHTML = "";
}

// Deja el formulario listo para cargar otra prenda (no toca el carrito)
function limpiarFormulario() {
  formulario.reset(); // vacía los campos (también el buscador)
  filtrarPrendas(); // Día 07: con el buscador vacío se vuelven a ver todas las prendas
  for (const campo of [campoNombre, campoPrecio, campoCantidad]) {
    marcarCampo(campo, false);
  }
}

// Al presionar "Agregar al carrito" (o Enter).
// Día 10: este formulario queda para lo que NO está en la lista (nombre y precio a mano).
// Las prendas de la lista se suman tocando su tarjeta.
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que la página se recargue
  if (ventaBloqueada()) return; // Día 09: la venta ya se cobró

  const prenda = null; // a mano: no es una prenda de la lista
  const nombre = leerNombre(campoNombre.value);
  const precio = leerEnteroPositivo(campoPrecio.value, CAMPO_PRECIO);
  const cantidad = leerEnteroPositivo(campoCantidad.value, CAMPO_CANTIDAD);

  marcarCampo(campoNombre, Boolean(nombre.error));
  marcarCampo(campoPrecio, Boolean(precio.error));
  marcarCampo(campoCantidad, Boolean(cantidad.error));

  // Juntamos los errores de todos los campos para avisar todo de una vez
  const errores = [nombre.error, precio.error, cantidad.error].filter(Boolean);
  if (errores.length > 0) {
    mostrarErrores(errores);
    return; // un dato inválido no se agrega
  }

  const nuevo = {
    clave: armarClave(prenda, nombre.valor, precio.valor),
    prendaId: prenda ? prenda.id : null, // Día 09
    nombre: nombre.valor,
    precio: precio.valor,
    cantidad: cantidad.valor,
    precioLista: prenda ? prenda.precio : null,
  };

  const error = agregarAlCarrito(nuevo);
  if (error) {
    mostrarErrores([error]);
    return;
  }

  mostrarCarrito();
  limpiarFormulario();
  ocultarAvisoCarrito(); // el aviso de un cambio anterior ya no corresponde
  mostrarAgregado(nuevo);
  campoBuscar.focus(); // Día 07: listo para buscar la próxima prenda
});

// Si Ana modifica un campo, el aviso o los errores anteriores ya no corresponden
for (const campo of [campoNombre, campoPrecio, campoCantidad]) {
  campo.addEventListener("input", () => {
    ocultarMensaje();
    marcarCampo(campo, false); // quita el rojo del campo que está corrigiendo
  });
}

// "Limpiar": vacía el formulario, pero NO el carrito
botonLimpiar.addEventListener("click", () => {
  limpiarFormulario();
  ocultarMensaje();
  campoBuscar.focus(); // Día 07: vuelve al buscador
});

// Día 05: "Aplicar descuento" (o Enter en el campo)
formDescuento.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (ventaBloqueada()) return; // Día 09
  const porcentaje = leerPorcentaje(campoDescuento.value);

  if (porcentaje.error) {
    // No se cambia nada: descuentoVigente y el total quedan como estaban
    marcarCampo(campoDescuento, true);
    mostrarNotaDescuento("error", `${porcentaje.error} Sigue aplicado ${descuentoVigente}%.`);
    return;
  }

  descuentoVigente = porcentaje.valor;
  campoDescuento.value = String(descuentoVigente); // "12%" -> "12"; vacío -> "0"
  marcarCampo(campoDescuento, false);
  ocultarNotaDescuento();
  ocultarMensaje(); // el aviso de "agregado" ya no corresponde
  mostrarCarrito(); // recalcula el total antes, el descuento y el total a pagar
  mostrarAvisoCarrito(
    descuentoVigente === 0 ? "Sin descuento (0%)." : `Descuento aplicado: ${descuentoVigente}%`
  );
});

// Mientras Ana escribe el descuento: se quita el rojo y, si el valor es distinto
// al aplicado, se avisa que falta confirmar (así no cree que el total ya cambió).
campoDescuento.addEventListener("input", () => {
  marcarCampo(campoDescuento, false);
  ocultarAvisoCarrito();
  const escrito = campoDescuento.value.trim();
  const esIgual = escrito === String(descuentoVigente) || (escrito === "" && descuentoVigente === 0);
  if (esIgual) {
    ocultarNotaDescuento();
  } else {
    mostrarNotaDescuento("pendiente", "Sin aplicar: presioná Aplicar descuento o Enter.");
  }
});

// "Nueva venta": vacía el carrito, el descuento y el formulario para la siguiente clienta
botonNuevaCompra.addEventListener("click", () => {
  if (enviandoVenta) return; // Día 09: esperar la respuesta de la nube
  empezarVentaNueva();
  campoBuscar.focus();
});

// Deja la caja lista para otra clienta. Día 12: también se usa al salir de la cuenta,
// para que la próxima persona que entre en este equipo no vea el carrito de la anterior.
function empezarVentaNueva() {
  ventaConfirmada = null; // Día 09: la próxima venta empieza sin confirmar
  operacionPendiente = null;
  ocultarEstadoVenta();
  carrito = [];
  descuentoVigente = 0; // Día 05: la próxima clienta empieza sin descuento
  campoDescuento.value = "";
  marcarCampo(campoDescuento, false);
  ocultarNotaDescuento();
  mostrarCarrito();
  limpiarFormulario();
  ocultarMensaje();
  ocultarAvisoCarrito();
}

// Día 06: "Imprimir comprobante" abre la ventana de impresión del navegador
// (ahí se puede elegir la impresora o "Guardar como PDF").
// Solo muestra lo que ya está en pantalla: no toca el carrito ni el descuento.
botonImprimir.addEventListener("click", () => {
  window.print();
});

// Justo antes de imprimir (con el botón o con Ctrl+P), la fecha se pone al momento actual
window.addEventListener("beforeprint", actualizarFechaComprobante);

// ===== Alta de prendas nuevas (Día 07) =====

// Datos de cada campo de texto del alta, para los mensajes de error
const CAMPO_ALTA_NOMBRE = { nombre: "el nombre", ejemplo: "Jean Wide Leg" };
const CAMPO_ALTA_TALLE = { nombre: "el talle", ejemplo: "40" };
const CAMPO_ALTA_COLOR = { nombre: "el color", ejemplo: "Negro" };
// Día 08
const CAMPO_ALTA_CATEGORIA = { nombre: "la categoría", ejemplo: "Jean" };
const CAMPO_STOCK_MINIMO = { nombre: "el stock mínimo", ejemplo: "2", negativo: "negativo" };
const CAMPO_STOCK = { nombre: "el stock", ejemplo: "5", negativo: "negativo" };

// Día 08: lee un stock: entero desde 0. Es igual que leerEnteroPositivo, pero acepta el 0
// (una prenda puede estar agotada). Devuelve { valor } o { error }.
function leerEnteroNoNegativo(texto, campo) {
  if (texto.trim() === "0") {
    return { valor: 0 };
  }
  return leerEnteroPositivo(texto, campo);
}

// Día 08: lee el SKU. Se guarda en MAYÚSCULAS y como texto. Letras, números y guiones.
// No se puede repetir: dos variantes nunca comparten SKU.
function leerSku(texto) {
  const limpio = texto.trim().toUpperCase();
  if (limpio === "") {
    return { error: "Falta completar el SKU (ej: JW-40-NEG)." };
  }
  if (!/^[A-Z0-9][A-Z0-9-]*$/.test(limpio)) {
    return { error: "El SKU solo puede tener letras sin tilde, números y guiones (ej: JW-40-NEG)." };
  }
  if (todasLasPrendas().some((p) => p.sku === limpio)) {
    return { error: `Ya hay una prenda con el SKU ${limpio}. Cada variante necesita uno distinto.` };
  }
  return { valor: limpio };
}

// Día 08: lee el código de barras. Es TEXTO hecho solo de dígitos (entre 8 y 14),
// así «0078910000083» conserva los ceros del principio. Tampoco se puede repetir.
// Día 12: es OPCIONAL (muchas boutiques no usan lector). Vacío = null en la base.
function leerCodigoBarras(texto) {
  const limpio = texto.trim();
  if (limpio === "") {
    return { valor: null };
  }
  if (!/^\d{8,14}$/.test(limpio)) {
    return { error: "El código de barras debe tener solo números, entre 8 y 14 (ej: 0078910000083)." };
  }
  if (todasLasPrendas().some((p) => p.codigoBarras === limpio)) {
    return { error: `Ya hay una prenda con el código de barras ${limpio}.` };
  }
  return { valor: limpio };
}

// Lado más largo de la foto guardada, en píxeles. Alcanza para la miniatura
// y ocupa poco lugar en el navegador (una foto del celular puede pesar 3 MB o más).
const LADO_MAXIMO_FOTO = 240;

// Lee un texto obligatorio (nombre, talle o color) y le quita espacios de más.
// Devuelve { valor } o { error }.
function leerTextoObligatorio(texto, campo) {
  const limpio = texto.trim().replace(/\s+/g, " ");
  if (limpio === "") {
    return { error: `Falta completar ${campo.nombre} (ej: ${campo.ejemplo}).` };
  }
  return { valor: limpio };
}

// Achica la foto elegida y la convierte en texto "data:image/jpeg;base64,...",
// que se puede guardar en localStorage junto con la prenda.
// Devuelve { valor } con ese texto, o { error } si el archivo no es una imagen que se pueda abrir.
async function prepararFoto(archivo) {
  if (!archivo.type.startsWith("image/")) {
    return { error: "La foto tiene que ser una imagen (JPG, PNG o WEBP)." };
  }
  try {
    const imagen = await createImageBitmap(archivo); // abre la imagen
    const escala = Math.min(1, LADO_MAXIMO_FOTO / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    return { valor: lienzo.toDataURL("image/jpeg", 0.8) };
  } catch {
    return { error: "No se pudo abrir la foto. Probá con otra imagen (JPG, PNG o WEBP)." };
  }
}

// Inventa un id que no use ninguna otra prenda: "nueva-1765800000000"
// Día 12: con muchas boutiques en la misma base, el id lleva un UUID (aleatorio, de 36 caracteres):
// dos personas que cargan una prenda en el mismo milisegundo no pueden chocar.
function crearIdPrenda() {
  return `nueva-${crypto.randomUUID()}`;
}

// Mensajes del alta (mismo estilo que los de la venta)
function mostrarMensajeAlta(tipo, textos) {
  mensajeAlta.className = `mensaje ${tipo}`;
  mensajeAlta.innerHTML = "";
  if (tipo === "error") {
    const lista = document.createElement("ul");
    for (const texto of textos) {
      const item = document.createElement("li");
      item.textContent = texto;
      lista.append(item);
    }
    mensajeAlta.append(lista);
  } else {
    const parrafo = document.createElement("span");
    parrafo.textContent = textos[0];
    mensajeAlta.append(parrafo);
  }
  mensajeAlta.hidden = false;
}

function ocultarMensajeAlta() {
  mensajeAlta.hidden = true;
  mensajeAlta.innerHTML = "";
}

// Vista previa de la foto elegida, antes de guardar (para ver que es la correcta)
let direccionVistaPrevia = null;

function mostrarVistaPrevia() {
  if (direccionVistaPrevia) URL.revokeObjectURL(direccionVistaPrevia); // libera la anterior
  direccionVistaPrevia = null;
  const archivo = campoAltaFoto.files[0];
  if (archivo && archivo.type.startsWith("image/")) {
    direccionVistaPrevia = URL.createObjectURL(archivo);
    vistaPrevia.src = direccionVistaPrevia;
    vistaPrevia.hidden = false;
  } else {
    vistaPrevia.removeAttribute("src");
    vistaPrevia.hidden = true;
  }
}

campoAltaFoto.addEventListener("change", () => {
  mostrarVistaPrevia();
  ocultarMensajeAlta();
});

// Al tocar un campo del alta, el mensaje anterior y el rojo de ese campo ya no corresponden
const CAMPOS_ALTA = [
  campoAltaNombre, campoAltaCategoria, campoAltaTalle, campoAltaColor, campoAltaPrecio,
  campoAltaSku, campoAltaCodigo, campoAltaStockMinimo, campoAltaStock,
];
for (const campo of CAMPOS_ALTA) {
  campo.addEventListener("input", () => {
    ocultarMensajeAlta();
    marcarCampo(campo, false);
  });
}

// "Guardar prenda": valida, prepara la foto, guarda y suma la tarjeta a la lista
formAlta.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const nombre = leerTextoObligatorio(campoAltaNombre.value, CAMPO_ALTA_NOMBRE);
  const talle = leerTextoObligatorio(campoAltaTalle.value, CAMPO_ALTA_TALLE);
  const color = leerTextoObligatorio(campoAltaColor.value, CAMPO_ALTA_COLOR);
  const precio = leerEnteroPositivo(campoAltaPrecio.value, CAMPO_PRECIO);
  // Día 08
  const categoria = leerTextoObligatorio(campoAltaCategoria.value, CAMPO_ALTA_CATEGORIA);
  const sku = leerSku(campoAltaSku.value);
  const codigo = leerCodigoBarras(campoAltaCodigo.value);
  const stockMinimo = leerEnteroNoNegativo(campoAltaStockMinimo.value, CAMPO_STOCK_MINIMO);
  const stock = leerEnteroNoNegativo(campoAltaStock.value, CAMPO_STOCK);

  // Cada campo con su resultado, en el orden del formulario
  const revisados = [
    [campoAltaNombre, nombre], [campoAltaCategoria, categoria], [campoAltaTalle, talle],
    [campoAltaColor, color], [campoAltaPrecio, precio], [campoAltaSku, sku],
    [campoAltaCodigo, codigo], [campoAltaStockMinimo, stockMinimo], [campoAltaStock, stock],
  ];
  for (const [campo, resultado] of revisados) {
    marcarCampo(campo, Boolean(resultado.error));
  }

  const errores = revisados.map(([, resultado]) => resultado.error).filter(Boolean);

  // Mientras se prepara la foto, el botón queda desactivado (evita guardar dos veces)
  botonGuardarPrenda.disabled = true;
  let foto = { valor: null }; // sin foto, si no eligió ninguna
  const archivo = campoAltaFoto.files[0];
  if (archivo) {
    foto = await prepararFoto(archivo);
    if (foto.error) errores.push(foto.error);
  }
  botonGuardarPrenda.disabled = false;

  if (errores.length > 0) {
    mostrarMensajeAlta("error", errores);
    return; // con un dato inválido no se guarda nada
  }

  // La prenda nueva tiene la misma forma que las de prendas.js, más la foto
  const prenda = {
    id: crearIdPrenda(),
    nombre: nombre.valor,
    categoria: categoria.valor,
    talle: talle.valor,
    color: color.valor,
    precio: precio.valor,
    foto: foto.valor, // acá queda vinculada la foto con ESTA prenda
    sku: sku.valor, // Día 08: texto
    codigoBarras: codigo.valor, // Día 08: texto, con sus ceros
    stockMinimo: stockMinimo.valor,
    stock: stock.valor,
  };

  // Día 09: se guarda en la nube. Si no se pudo, no se agrega nada.
  botonGuardarPrenda.disabled = true;
  const resultado = await altaPrendaNube(prenda);
  botonGuardarPrenda.disabled = false;
  if (resultado.error) {
    const texto = resultado.error.sinConexion
      ? "No hay conexión con la nube: la prenda NO se guardó. Probá de nuevo cuando vuelva internet."
      : `No se pudo guardar: ${resultado.error.texto}`;
    mostrarMensajeAlta("error", [texto]);
    return;
  }
  await cargarDatos(); // aparece en la caja y en el catálogo (y en los otros equipos, por tiempo real)

  formAlta.reset();
  mostrarVistaPrevia(); // sin archivo: oculta la vista previa
  mostrarMensajeAlta("exito", [`Guardada: ${describirPrenda(prenda)}. Ya podés buscarla y venderla.`]);
});

// ===== Confirmar la venta en la nube (Día 09) =====

// Cada intento de venta lleva un identificador único (idOperacion), creado en la caja.
// Si la misma venta se envía dos veces (doble clic, o se cortó internet y se reintenta),
// la nube reconoce el identificador y NO la registra de nuevo.
// Se guarda junto con una "firma" del carrito: si el carrito cambia, es otra operación.
let operacionPendiente = null; // { firma, id }

function firmaDelCarrito() {
  return JSON.stringify([descuentoVigente, carrito.map((r) => [r.prendaId, r.nombre, r.precio, r.cantidad])]);
}

function idOperacionActual() {
  const firma = firmaDelCarrito();
  if (!operacionPendiente || operacionPendiente.firma !== firma) {
    operacionPendiente = { firma, id: crypto.randomUUID() };
  }
  return operacionPendiente.id;
}

botonConfirmarVenta.addEventListener("click", async () => {
  if (carrito.length === 0 || ventaConfirmada || enviandoVenta) return;

  // Sin internet no se intenta: la venta NO puede darse por confirmada
  if (!navigator.onLine) {
    mostrarEstadoVenta("error", "Sin conexión: la venta NO se registró. El carrito queda igual; confirmala cuando vuelva internet.");
    return;
  }

  enviandoVenta = true;
  mostrarCarrito(); // desactiva el botón mientras se espera
  mostrarEstadoVenta("pendiente", "Confirmando la venta en la nube…");

  const renglones = carrito.map((r) => ({ prenda_id: r.prendaId, nombre: r.nombre, precio: r.precio, cantidad: r.cantidad }));
  const resultado = await registrarVentaNube(idOperacionActual(), descuentoVigente, renglones);
  enviandoVenta = false;

  if (resultado.error) {
    // No se confirmó: el carrito queda igual y el stock no se tocó (la nube deshace todo)
    const texto = resultado.error.sinConexion
      ? "Se cortó la conexión: la venta NO está confirmada. El carrito queda igual; tocá «Confirmar venta» de nuevo cuando vuelva internet (no se va a cobrar dos veces)."
      : `La venta NO se registró: ${resultado.error.texto}`;
    mostrarEstadoVenta("error", texto);
    mostrarCarrito();
    return;
  }

  ventaConfirmada = resultado.venta;
  mostrarCarrito(); // el comprobante ahora muestra el número de venta
  mostrarEstadoVenta("exito", `Venta N° ${ventaConfirmada.numero} confirmada: ${formatoGuaranies.format(ventaConfirmada.total)}. El stock ya bajó. Tocá «Nueva venta» para la próxima clienta.`);
  await cargarDatos(); // stock e historial al día (los otros equipos se enteran solos)
});

// ===== Historial de ventas (Día 09) =====

let ventasNube = [];

function mostrarHistorial() {
  listaHistorial.innerHTML = "";
  for (const venta of ventasNube) {
    const item = document.createElement("li");
    item.className = "venta";
    item.dataset.numero = venta.numero;

    const titulo = document.createElement("strong");
    titulo.textContent = `N° ${venta.numero} · ${formatoGuaranies.format(venta.total)}`;

    const fecha = document.createElement("span");
    fecha.className = "venta-fecha";
    fecha.textContent = formatoFecha.format(new Date(venta.creada)) +
      (venta.descuento_pct > 0 ? ` · descuento ${venta.descuento_pct}%` : "");

    const detalle = document.createElement("span");
    detalle.className = "venta-detalle";
    detalle.textContent = venta.venta_renglones.map((r) => `${r.cantidad} × ${r.nombre}`).join(" · ");

    item.append(titulo, fecha, detalle);
    listaHistorial.append(item);
  }
  textoCantidadHistorial.textContent = ventasNube.length === 0
    ? "Todavía no hay ventas confirmadas."
    : `Últimas ${ventasNube.length} ventas`;
}

// ===== Datos de la nube (Día 09) =====

// Lee prendas y ventas de la nube y vuelve a dibujar la caja, el catálogo y el historial.
// Día 11: después lee también proveedores y compras (cargarDatosCompras, en compras.js).
// El carrito NO se toca: es la venta que Ana está armando en ESTE equipo.
let errorDatos = null; // Día 12: texto del último error al leer los datos (null = se leyeron bien)
let numeroSesion = 0; // Día 12: cambia al salir; sirve para descartar respuestas de la cuenta anterior
let ultimaLectura = 0; // Día 12: si dos lecturas se cruzan, solo vale la más nueva
async function cargarDatos() {
  const pedidaPor = numeroSesion;
  ultimaLectura = ultimaLectura + 1;
  const estaLectura = ultimaLectura;
  const [prendas, ventas] = await Promise.all([leerPrendasNube(), leerVentasNube()]);
  if (pedidaPor !== numeroSesion) return; // se cerró la sesión mientras llegaban los datos
  if (estaLectura !== ultimaLectura) return; // hay otra lectura más nueva en camino: esta trae datos viejos
  if (prendas.error || ventas.error) {
    errorDatos = (prendas.error || ventas.error).texto;
    mostrarConexion(false, errorDatos);
    filtrarPrendas(); // Día 12: que no parezca que las prendas se borraron
    return;
  }
  errorDatos = null;
  mostrarConexion(navigator.onLine);
  // Día 12: si al abrir no se pudo leer la boutique (sin internet), se lee ahora
  if (!boutiqueActual && !primeraConfiguracion) {
    await cargarBoutique();
    if (pedidaPor !== numeroSesion) return;
  }
  prendasNube = prendas.prendas;
  ventasNube = ventas.ventas;
  crearTarjetasPrendas();
  mostrarCatalogo();
  mostrarHistorial();
  await cargarDatosCompras(); // Día 11: proveedores, compras y alertas (compras.js)
  if (pedidaPor !== numeroSesion) return;
  mostrarPrimerosPasos(); // Día 12: qué le falta hacer a una boutique nueva (boutique.js)
}

// Cuando la nube avisa varios cambios seguidos (una venta cambia stock y ventas),
// se espera un instante y se lee una sola vez.
let esperaRecarga = null;
function recargarPronto() {
  clearTimeout(esperaRecarga);
  esperaRecarga = setTimeout(cargarDatos, 150);
}

let tiempoRealActivo = false;
function mostrarConexion(enLinea, detalle) {
  // Día 12: si los datos no se pudieron leer, no decir "En línea" aunque haya internet
  if (enLinea && errorDatos) {
    enLinea = false;
    detalle = errorDatos;
  }
  if (!enLinea || !navigator.onLine) {
    textoEstadoConexion.className = "estado-conexion sin-conexion";
    textoEstadoConexion.textContent = `● Sin conexión${detalle ? ` (${detalle})` : ""}: no se pueden confirmar ventas`;
    return;
  }
  textoEstadoConexion.className = tiempoRealActivo ? "estado-conexion en-linea" : "estado-conexion";
  textoEstadoConexion.textContent = tiempoRealActivo ? "● En línea · cambios en tiempo real" : "● En línea · conectando tiempo real…";
}

window.addEventListener("online", async () => {
  mostrarConexion(true);
  if (await sesionActual()) await cargarDatos();
});
window.addEventListener("offline", () => mostrarConexion(false));
// Al volver a la app (por ejemplo, desde otra app del celular), se lee todo de nuevo
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !contenedorApp.hidden) cargarDatos();
});

// ===== Sesión (Día 09) =====

let canalCambios = null;

async function entrarALaApp(sesion) {
  seccionAcceso.hidden = true;
  contenedorApp.hidden = false;
  barraSesion.hidden = false;
  textoUsuario.textContent = sesion.user.email;
  mostrarConexion(navigator.onLine);
  // Día 12: primero la boutique. Una cuenta nueva solo ve "Mi boutique" hasta guardarla.
  const configurada = await cargarBoutique(); // boutique.js
  if (!configurada) return;
  await cargarDatos();
  dejarDeEscuchar(canalCambios);
  canalCambios = escucharCambios(recargarPronto, (conectado) => {
    tiempoRealActivo = conectado;
    mostrarConexion(navigator.onLine);
    if (conectado) recargarPronto(); // por si algo cambió mientras estaba desconectado
  }, sesion.user.id);
}

function mostrarAcceso() {
  numeroSesion = numeroSesion + 1;
  errorDatos = null;
  clearTimeout(esperaRecarga);
  dejarDeEscuchar(canalCambios);
  canalCambios = null;
  contenedorApp.hidden = true;
  barraSesion.hidden = true;
  seccionAcceso.hidden = false;
  prendasNube = [];
  ventasNube = [];
  vaciarDatosCompras(); // Día 11 (compras.js)
  // Día 12: no dejar nada de la cuenta anterior en pantalla (otra persona puede entrar después)
  // Primero las tarjetas: limpiar el buscador las recorre y busca cada prenda en prendasNube, ya vacía.
  crearTarjetasPrendas();
  empezarVentaNueva();
  formAlta.reset();
  mostrarVistaPrevia();
  ocultarMensajeAlta();
  mostrarCatalogo();
  mostrarHistorial();
  vaciarBoutique(); // boutique.js
}

// Día 12: el formulario de acceso tiene dos modos: "entrar" (cuenta que ya existe)
// y "crear" (cuenta nueva = boutique nueva, empieza sin datos).
const campoAccesoClave2 = document.getElementById("acceso-clave2");
const campoClave2 = document.getElementById("campo-acceso-clave2");
const tituloAcceso = document.getElementById("titulo-acceso");
const textoPreguntaAcceso = document.getElementById("acceso-pregunta");
const botonModoAcceso = document.getElementById("acceso-modo");
let modoAcceso = "entrar";

function cambiarModoAcceso(modo) {
  modoAcceso = modo;
  const crear = modo === "crear";
  tituloAcceso.textContent = crear ? "Crear cuenta" : "Iniciar sesión";
  botonEntrar.textContent = crear ? "Crear cuenta" : "Entrar";
  campoClave2.hidden = !crear;
  campoAccesoClave.autocomplete = crear ? "new-password" : "current-password";
  textoPreguntaAcceso.textContent = crear ? "¿Ya tenés cuenta?" : "¿Primera vez?";
  botonModoAcceso.textContent = crear ? "Ya tengo cuenta" : "Crear una cuenta";
  mensajeAcceso.hidden = true;
  campoAccesoClave.value = "";
  campoAccesoClave2.value = "";
  ocultarClaves();
}
botonModoAcceso.addEventListener("click", () => cambiarModoAcceso(modoAcceso === "crear" ? "entrar" : "crear"));

// Botón «Ver» / «Ocultar» de cada contraseña: cambia el tipo del campo.
// Con type="password" el navegador tapa las letras; con type="text" se leen. El valor es el mismo.
const botonesVerClave = document.querySelectorAll(".ver-clave");
function mostrarClave(boton, visible) {
  document.getElementById(boton.dataset.ver).type = visible ? "text" : "password";
  boton.textContent = visible ? "Ocultar" : "Ver";
  boton.setAttribute("aria-label", visible ? "Ocultar la contraseña" : "Mostrar la contraseña");
}
function ocultarClaves() {
  botonesVerClave.forEach((boton) => mostrarClave(boton, false));
}
botonesVerClave.forEach((boton) => {
  boton.addEventListener("click", () => {
    mostrarClave(boton, document.getElementById(boton.dataset.ver).type === "password");
  });
});

function mostrarMensajeAcceso(tipo, texto) {
  mensajeAcceso.className = `mensaje ${tipo}`;
  mensajeAcceso.textContent = texto;
  mensajeAcceso.hidden = false;
}

// Revisa el formulario antes de mandarlo. Devuelve el texto del error o null.
function revisarAcceso(email, clave) {
  if (email === "" || clave === "") return "Completá el email y la contraseña.";
  if (modoAcceso !== "crear") return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Revisá el email: tiene que ser como nombre@gmail.com.";
  if (clave.length < 8) return "La contraseña tiene que tener al menos 8 caracteres.";
  if (clave !== campoAccesoClave2.value) return "Las dos contraseñas no son iguales.";
  return null;
}

formAcceso.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeAcceso.hidden = true;
  const email = campoAccesoEmail.value.trim();
  const clave = campoAccesoClave.value;
  const problema = revisarAcceso(email, clave);
  if (problema) {
    mostrarMensajeAcceso("error", problema);
    return;
  }
  ocultarClaves(); // ya no hace falta verla mientras se envía
  botonEntrar.disabled = true; // evita crear la cuenta dos veces con un doble toque
  const resultado = modoAcceso === "crear" ? await crearCuenta(email, clave) : await iniciarSesion(email, clave);
  botonEntrar.disabled = false;
  if (resultado.error) {
    mostrarMensajeAcceso("error", resultado.error);
    return;
  }
  if (!resultado.sesion) {
    // Solo pasa si en Supabase está activado "Confirm email"
    cambiarModoAcceso("entrar");
    mostrarMensajeAcceso("exito", "Cuenta creada. Revisá tu correo y tocá el enlace para confirmarla; después iniciá sesión.");
    return;
  }
  campoAccesoClave.value = "";
  campoAccesoClave2.value = "";
  cambiarModoAcceso("entrar");
  await entrarALaApp(resultado.sesion);
});

botonSalir.addEventListener("click", async () => {
  await cerrarSesion();
  mostrarAcceso();
});

// ===== Versión e instalación (Día 09) =====

textoVersion.textContent = self.VERSION_APP;

// El service worker (sw.js) permite instalar la app y abrirla sin internet.
// Cuando se publica una versión nueva, el navegador la descarga sola y aparece el aviso "Actualizar".
if ("serviceWorker" in navigator) {
  // updateViaCache "none": al buscar versión nueva, pide sw.js y version.js de nuevo al servidor
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((registro) => {
    const avisarSiHayNueva = (trabajador) => {
      if (trabajador && navigator.serviceWorker.controller) {
        avisoVersion.hidden = false;
        botonActualizarVersion.onclick = () => trabajador.postMessage("activar");
      }
    };
    avisarSiHayNueva(registro.waiting); // una versión nueva ya descargada
    registro.addEventListener("updatefound", () => {
      const nuevo = registro.installing;
      nuevo.addEventListener("statechange", () => {
        if (nuevo.state === "installed") avisarSiHayNueva(nuevo);
      });
    });
    // Al volver a la app, pregunta si hay una versión nueva publicada
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") registro.update();
    });
  });
  // Cuando la versión nueva toma el control, se recarga UNA vez para usarla.
  // Los datos (stock, ventas) no se pierden: están en la nube.
  let recargando = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    // Solo si Ana tocó "Actualizar" (en la primera instalación no hace falta recargar)
    if (recargando || avisoVersion.hidden) return;
    recargando = true;
    location.reload();
  });
}

// ===== Al abrir la página =====

mostrarCarrito(); // carrito vacío y total Gs. 0
// Día 11: se espera a que el navegador termine de leer TODOS los scripts (también compras.js)
// antes de entrar: si no, la sesión podía responder antes de que existieran sus funciones.
document.addEventListener("DOMContentLoaded", () => {
  sesionActual().then((sesion) => (sesion ? entrarALaApp(sesion) : mostrarAcceso()));
});
