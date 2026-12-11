// ===== Carrito de BoutiqueControl =====
// Día 01: calcula precio x cantidad en guaraníes y avisa si los datos son inválidos.
// Día 02: Ana elige una prenda de la lista (prendas.js) y su precio se carga solo.
// Día 03: las prendas se agregan a un carrito, con subtotal por renglón y total de la compra.
// Día 04: Ana puede cambiar la cantidad de un renglón o quitarlo sin tocar los demás.
// Día 05: descuento en caja: un porcentaje para toda la compra, con el total antes y después.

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
// ════════════════════════════════════════════════════════════
// PREGUNTA 1 · Acá JavaScript «agarra» el <ul id="renglones"> del HTML y lo guarda
// en la variable listaRenglones, para poder meterle renglones después.
// ════════════════════════════════════════════════════════════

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
// { id, clave, nombre, precio, cantidad, precioLista }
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

// ════════════════════════════════════════════════════════════
// PREGUNTA 3 · Paso 1: la clave se arma con la prenda + el PRECIO.
// La misma prenda a dos precios distintos da dos claves distintas:
// por eso NO se juntan y quedan en dos renglones separados.
// ════════════════════════════════════════════════════════════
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
    // ════════════════════════════════════════════════════════════
    // PREGUNTA 3 · Paso 2: cada renglón nuevo recibe su id (1, 2, 3...).
    // Ese número es único y nunca cambia: es lo que identifica al renglón.
    // ════════════════════════════════════════════════════════════

    siguienteId = siguienteId + 1;
  }
  return null;
}

// Día 04: cambia la cantidad del renglón con ese id. Los demás renglones no se tocan.
// "texto" es lo que Ana escribió en el campo de cantidad del renglón.
// Devuelve { renglon } si se cambió, o { error } con el motivo si no se cambió nada.
// ════════════════════════════════════════════════════════════
// PREGUNTA 2 y PREGUNTA 3 · cambiarCantidad(id, texto)
// Recibe el id del renglón que Ana tocó y el texto que escribió en su campo Cantidad.
// ════════════════════════════════════════════════════════════
function cambiarCantidad(id, texto) {
  // ════════════════════════════════════════════════════════════
  // PREGUNTA 3 · Paso 3: find recorre el carrito y se queda con el renglón cuyo id
  // es IGUAL al que llegó. Busca por id, no por nombre: los dos renglones se llaman
  // igual, así que por nombre encontraría el PRIMERO y cambiaría el equivocado.
  // ════════════════════════════════════════════════════════════
  const renglon = carrito.find((r) => r.id === id);
  if (!renglon) {
    return { error: "Esa prenda ya no está en el carrito." };
  }

  // Cero no es una cantidad válida: para sacar la prenda está el botón Quitar
  // ════════════════════════════════════════════════════════════
  // PREGUNTA 2 · JavaScript: ACÁ se rechaza el 0. Si el texto son solo ceros,
  // devuelve un error y sale de la función sin tocar el carrito.
  // Esto pasa siempre, se vea el aviso en rojo o no: es lógica, no estilo.
  // ════════════════════════════════════════════════════════════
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

  // ════════════════════════════════════════════════════════════
  // PREGUNTA 3 · Paso 4: se cambia la cantidad SOLO de ese renglón (el que encontró find).
  // Los otros renglones del array no se tocan.
  // ════════════════════════════════════════════════════════════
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

// ===== Descuento (Día 05) =====

// Porcentaje de descuento que está aplicado ahora (0 = sin descuento).
// Solo cambia cuando Ana aplica un valor válido: si escribe algo inválido, queda el anterior.
// Vive aparte del carrito: los precios unitarios de los renglones nunca se tocan.
let descuentoVigente = 0;

// Convierte el texto del campo Descuento en un porcentaje entero de 0 a 100.
// Vacío = 0%. Se acepta con o sin "%" al final: "12" o "12%".
// Devuelve { valor } si es válido, o { error } con el motivo si no lo es.
// ════════════════════════════════════════════════════════════
// PREGUNTA 4 y PREGUNTA 6 · leerPorcentaje(texto)
// Recibe el TEXTO del campo Descuento y devuelve { valor } (un número) o { error }.
// ════════════════════════════════════════════════════════════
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
  // ════════════════════════════════════════════════════════════
  // PREGUNTA 6 · ACÁ se rechaza «once»: /^\d+$/ solo acepta dígitos (0 a 9).
  // «once» tiene letras, entonces devuelve un error y el porcentaje no se lee.
  // ════════════════════════════════════════════════════════════
  if (!/^\d+$/.test(limpio)) {
    return { error: "El descuento debe ser un número entero de 0 a 100, sin letras ni decimales (ej: 10)." };
  }

  // Acá el texto "12" se convierte en el número 12, para poder calcular
  // ════════════════════════════════════════════════════════════
  // PREGUNTA 4 · ACÁ el texto se convierte en número: Number("6") -> 6.
  // Antes de esta línea era texto; desde acá se puede comparar y calcular.
  // ════════════════════════════════════════════════════════════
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
// ════════════════════════════════════════════════════════════
// PREGUNTA 5 · La fórmula: total × porcentaje ÷ 100, y Math.round lo redondea
// al guaraní más cercano (,5 o más sube; menos de ,5 baja). Se redondea ANTES de restar.
// ════════════════════════════════════════════════════════════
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
  // ════════════════════════════════════════════════════════════
  // PREGUNTA 1 · mostrarCarrito() dibuja los renglones en el <ul id="renglones">:
  // 1) borra lo que había (innerHTML = "")
  // 2) recorre el carrito con for (una vuelta por prenda)
  // 3) crea un <li> por prenda (createElement)
  // 4) lo pega en el <ul> (listaRenglones.append, más abajo)
  // ════════════════════════════════════════════════════════════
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

    // ════════════════════════════════════════════════════════════
    // PREGUNTA 1 · ACÁ cada <li> se pega dentro del <ul id="renglones">.
    // Con dos prendas, el for da dos vueltas y se pegan dos <li>.
    // ════════════════════════════════════════════════════════════
    listaRenglones.append(item);
  }

  const estaVacio = carrito.length === 0;
  textoCarritoVacio.hidden = !estaVacio;
  // Nueva compra también sirve para borrar un descuento aunque el carrito ya esté vacío
  botonNuevaCompra.disabled = estaVacio && descuentoVigente === 0;

  // Día 05: se recalcula todo desde el carrito y el porcentaje vigente.
  // Por eso, al cambiar una cantidad o quitar una prenda, el descuento se ajusta solo.
  // ════════════════════════════════════════════════════════════
  // PREGUNTA 5 · Los tres importes del desglose, en orden:
  // 1) totalAntes: la suma de los subtotales del carrito
  // 2) montoDescuento: calcularDescuento (fórmula + redondeo)
  // 3) totalAPagar: totalAntes − montoDescuento
  // Abajo, textContent los escribe en el HTML (total-antes, monto-descuento, total).
  // PREGUNTA 3 · Paso 6: acá también se recalcula el total después de cambiar una cantidad.
  // ════════════════════════════════════════════════════════════
  const totalAntes = calcularTotal(carrito); // vacío -> 0
  const montoDescuento = calcularDescuento(totalAntes, descuentoVigente);
  const totalAPagar = totalAntes - montoDescuento;

  textoTotalAntes.textContent = formatoGuaranies.format(totalAntes);
  etiquetaDescuento.textContent = `Descuento (${descuentoVigente}%)`;
  // El descuento se resta: lo mostramos con un signo menos (si hay algo que restar)
  textoMontoDescuento.textContent =
    montoDescuento > 0 ? `− ${formatoGuaranies.format(montoDescuento)}` : formatoGuaranies.format(0);
  textoTotal.textContent = formatoGuaranies.format(totalAPagar);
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
    // ════════════════════════════════════════════════════════════
    // PREGUNTA 3 · Paso 0: cada form de renglón recuerda el id de SU renglón (renglon.id).
    // Al tocar Cambiar en el segundo renglón, se llama cambiarCantidad con el id del segundo.
    // ════════════════════════════════════════════════════════════
    const resultado = cambiarCantidad(renglon.id, campo.value);

    // ════════════════════════════════════════════════════════════
    // PREGUNTA 2 · Si hubo error (por ejemplo el 0): JavaScript marca el campo
    // (clase «invalido»), pone el texto del aviso con clase «error» y hace return:
    // NO llama a mostrarCarrito, así que el total no cambia.
    // CSS después pinta de rojo esas clases; si no hubiera CSS, el rechazo sería igual.
    // ════════════════════════════════════════════════════════════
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

  form.append(etiqueta, campo, botonCambiar, nota);
  return form;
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
  ocultarAvisoCarrito(); // el aviso de un cambio anterior ya no corresponde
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

// Día 05: "Aplicar descuento" (o Enter en el campo)
// ════════════════════════════════════════════════════════════
// PREGUNTA 4 y PREGUNTA 6 · Esto corre al tocar «Aplicar descuento» (o Enter).
// ════════════════════════════════════════════════════════════
formDescuento.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const porcentaje = leerPorcentaje(campoDescuento.value);

  // ════════════════════════════════════════════════════════════
  // PREGUNTA 6 · Si hay error (como con «once»): marca el campo, muestra el aviso
  // «... Sigue aplicado X%» y hace return. El return sale ANTES de la línea que
  // guarda el porcentaje: por eso el descuento anterior no se reemplaza.
  // ════════════════════════════════════════════════════════════
  if (porcentaje.error) {
    // No se cambia nada: descuentoVigente y el total quedan como estaban
    marcarCampo(campoDescuento, true);
    mostrarNotaDescuento("error", `${porcentaje.error} Sigue aplicado ${descuentoVigente}%.`);
    return;
  }

  // ════════════════════════════════════════════════════════════
  // PREGUNTA 4 · ESTE es el momento en que el descuento queda aplicado:
  // se guarda en descuentoVigente y después mostrarCarrito() recalcula todo.
  // PREGUNTA 6 · con un error, esta línea nunca se ejecuta.
  // ════════════════════════════════════════════════════════════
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
// ════════════════════════════════════════════════════════════
// PREGUNTA 4 · Mientras Ana ESCRIBE (sin aplicar) solo aparece el aviso «Sin aplicar».
// No cambia descuentoVigente ni el total.
// ════════════════════════════════════════════════════════════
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

// "Nueva compra": vacía el carrito, el descuento y el formulario para la siguiente clienta
botonNuevaCompra.addEventListener("click", () => {
  carrito = [];
  descuentoVigente = 0; // Día 05: la próxima clienta empieza sin descuento
  campoDescuento.value = "";
  marcarCampo(campoDescuento, false);
  ocultarNotaDescuento();
  mostrarCarrito();
  limpiarFormulario();
  ocultarMensaje();
  ocultarAvisoCarrito();
  contenedorPrendas.querySelector("input").focus();
});

mostrarCarrito(); // al abrir la página: carrito vacío y total Gs. 0
