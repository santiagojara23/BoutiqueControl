// ===== Carrito de BoutiqueControl =====
// Día 01: calcula precio x cantidad en guaraníes y avisa si los datos son inválidos.
// Día 02: Ana elige una prenda de la lista (prendas.js) y su precio se carga solo.
// Día 03: las prendas se agregan a un carrito, con subtotal por renglón y total de la compra.

// Referencias a los elementos de la página
const formulario = document.getElementById("formulario");
const campoPrecio = document.getElementById("precio");
const campoCantidad = document.getElementById("cantidad");
const campoNombre = document.getElementById("nombre");
const contenedorCampoNombre = document.getElementById("campo-nombre");
const botonLimpiar = document.getElementById("limpiar");
const mensaje = document.getElementById("mensaje");
const contenedorPrendas = document.getElementById("prendas");
const textoPrendaElegida = document.getElementById("prenda-elegida");
const TEXTO_SIN_PRENDA = textoPrendaElegida.textContent;
const listaRenglones = document.getElementById("renglones");
const textoCarritoVacio = document.getElementById("carrito-vacio");
const textoTotal = document.getElementById("total");
const botonNuevaCompra = document.getElementById("nueva-compra");

// Formateador de moneda paraguaya: 450000 -> "Gs. 450.000"
const formatoGuaranies = new Intl.NumberFormat("es-PY", {
  style: "currency",
  currency: "PYG",
});

// Formato con punto de miles, sin "Gs." (el campo ya lo muestra): 180000 -> "180.000"
const formatoMiles = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 });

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

// Busca la prenda que está marcada en la lista (o null si no hay ninguna)
function prendaSeleccionada() {
  const opcion = formulario.querySelector('input[name="prenda"]:checked');
  return opcion ? PRENDAS.find((prenda) => prenda.id === opcion.value) : null;
}

// Arma una tarjeta por cada prenda de PRENDAS.
// Cada tarjeta es un <label> con un radio adentro: al tocar la tarjeta se elige la prenda.
function crearTarjetasPrendas() {
  for (const prenda of PRENDAS) {
    const tarjeta = document.createElement("label");
    tarjeta.className = "tarjeta-prenda";

    const opcion = document.createElement("input");
    opcion.type = "radio";
    opcion.name = "prenda";
    opcion.value = prenda.id;

    const nombre = document.createElement("span");
    nombre.className = "prenda-nombre";
    nombre.textContent = prenda.nombre;

    const detalle = document.createElement("span");
    detalle.className = "prenda-detalle";
    detalle.textContent = `Talle ${prenda.talle} · ${prenda.color}`;

    const precio = document.createElement("span");
    precio.className = "prenda-precio";
    precio.textContent = formatoGuaranies.format(prenda.precio);

    tarjeta.append(opcion, nombre, detalle, precio);
    contenedorPrendas.append(tarjeta);
  }
}

// Al elegir una prenda: carga su precio, muestra cuál se eligió y oculta el nombre a mano
contenedorPrendas.addEventListener("change", () => {
  const prenda = prendaSeleccionada();
  if (!prenda) return;

  campoPrecio.value = formatoMiles.format(prenda.precio);
  textoPrendaElegida.textContent = `Elegida: ${describirPrenda(prenda)}`;

  // Con una prenda de la lista no hace falta escribir el nombre
  campoNombre.value = "";
  marcarCampo(campoNombre, false);
  contenedorCampoNombre.hidden = true;

  // El precio cambió: el aviso anterior ya no corresponde, y el error del precio tampoco
  ocultarMensaje();
  marcarCampo(campoPrecio, false);
});

crearTarjetasPrendas();

// ===== Carrito =====

// El carrito es un array (lista) de renglones. Cada renglón es un objeto:
// { clave, nombre, precio, cantidad, precioLista }
// - clave: identifica el renglón. Se arma con la prenda y el precio, así
//   el mismo jean al mismo precio se junta en un renglón, y con otro precio
//   (un descuento) queda en un renglón aparte (acordado con Ana).
// - precioLista: el precio de la lista, para mostrar si se cambió (null si se escribió a mano).
let carrito = [];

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
    carrito.push(nuevo);
  }
  return null;
}

// Saca del carrito el renglón con esa clave (los demás quedan igual)
function quitarDelCarrito(clave) {
  carrito = carrito.filter((renglon) => renglon.clave !== clave);
  ocultarMensaje(); // el aviso de "agregado" ya no corresponde
  mostrarCarrito();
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
    botonQuitar.addEventListener("click", () => quitarDelCarrito(renglon.clave));

    item.append(nombre, detalle, subtotal, botonQuitar);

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
  botonNuevaCompra.disabled = estaVacio;
  textoTotal.textContent = formatoGuaranies.format(calcularTotal(carrito)); // vacío -> Gs. 0
}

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
  formulario.reset(); // vacía los campos y desmarca la prenda elegida
  textoPrendaElegida.textContent = TEXTO_SIN_PRENDA;
  contenedorCampoNombre.hidden = false;
  for (const campo of [campoNombre, campoPrecio, campoCantidad]) {
    marcarCampo(campo, false);
  }
}

// Al presionar "Agregar al carrito" (o Enter)
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que la página se recargue

  const prenda = prendaSeleccionada();
  // El nombre solo se pide si no hay prenda elegida
  const nombre = prenda ? { valor: describirPrenda(prenda) } : leerNombre(campoNombre.value);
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
  mostrarAgregado(nuevo);
  contenedorPrendas.querySelector("input").focus(); // listo para elegir la próxima prenda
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
  contenedorPrendas.querySelector("input").focus(); // vuelve a la primera prenda
});

// "Nueva compra": vacía el carrito y el formulario para la siguiente clienta
botonNuevaCompra.addEventListener("click", () => {
  carrito = [];
  mostrarCarrito();
  limpiarFormulario();
  ocultarMensaje();
  contenedorPrendas.querySelector("input").focus();
});

mostrarCarrito(); // al abrir la página: carrito vacío y total Gs. 0
