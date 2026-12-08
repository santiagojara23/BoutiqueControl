// ===== Caja rápida de BoutiqueControl =====
// Calcula el importe (precio x cantidad) en guaraníes y avisa si los datos son inválidos.
// Día 02: Ana elige una prenda de la lista (prendas.js) y su precio se carga solo.

// Referencias a los elementos de la página
const formulario = document.getElementById("formulario");
const campoPrecio = document.getElementById("precio");
const campoCantidad = document.getElementById("cantidad");
const botonLimpiar = document.getElementById("limpiar");
const mensaje = document.getElementById("mensaje");
const contenedorPrendas = document.getElementById("prendas");
const textoPrendaElegida = document.getElementById("prenda-elegida");
const TEXTO_SIN_PRENDA = textoPrendaElegida.textContent;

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
const CAMPO_PRECIO = { nombre: "el precio", ejemplo: "150.000" };
const CAMPO_CANTIDAD = { nombre: "la cantidad", ejemplo: "3" };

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
    return { error: `${nombre} no puede ser negativo ${ejemplo}.` };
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

// Al elegir una prenda: carga su precio en la caja y muestra cuál se eligió
contenedorPrendas.addEventListener("change", () => {
  const prenda = prendaSeleccionada();
  if (!prenda) return;

  campoPrecio.value = formatoMiles.format(prenda.precio);
  textoPrendaElegida.textContent = `Elegida: ${describirPrenda(prenda)}`;

  // El precio cambió: el resultado anterior ya no corresponde, y el error del precio tampoco
  ocultarMensaje();
  marcarCampo(campoPrecio, false);
});

crearTarjetasPrendas();

// ===== Resultado y errores =====

// Muestra el importe calculado.
// Si hay una prenda elegida, la nombra para que Ana vea a qué jean corresponde el importe.
function mostrarResultado(precio, cantidad, importe, prenda) {
  mensaje.className = "mensaje exito";
  mensaje.innerHTML = "";

  if (prenda) {
    const nombrePrenda = document.createElement("span");
    nombrePrenda.className = "resultado-prenda";
    nombrePrenda.textContent = describirPrenda(prenda);
    mensaje.append(nombrePrenda);
  }

  const detalle = document.createElement("span");
  detalle.textContent = `${cantidad} × ${formatoGuaranies.format(precio)} =`;

  const total = document.createElement("strong");
  total.textContent = formatoGuaranies.format(importe);

  mensaje.append(detalle, total);
  mensaje.hidden = false;
}

// Muestra la lista de errores (y NO muestra ningún importe)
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

// Al presionar "Calcular" (o Enter)
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que la página se recargue

  const precio = leerEnteroPositivo(campoPrecio.value, CAMPO_PRECIO);
  const cantidad = leerEnteroPositivo(campoCantidad.value, CAMPO_CANTIDAD);

  marcarCampo(campoPrecio, Boolean(precio.error));
  marcarCampo(campoCantidad, Boolean(cantidad.error));

  // Juntamos los errores de ambos campos para avisar todo de una vez
  const errores = [precio.error, cantidad.error].filter(Boolean);
  if (errores.length > 0) {
    mostrarErrores(errores);
    return;
  }

  const importe = precio.valor * cantidad.valor;

  if (!Number.isSafeInteger(importe)) {
    mostrarErrores(["El importe es demasiado grande para calcularlo con exactitud."]);
    return;
  }

  mostrarResultado(precio.valor, cantidad.valor, importe, prendaSeleccionada());
});

// Oculta el resultado o los errores que estén en pantalla
function ocultarMensaje() {
  mensaje.hidden = true;
  mensaje.innerHTML = "";
}

// Si Ana modifica un campo después de calcular, el resultado anterior ya no
// corresponde a los datos: lo ocultamos hasta que vuelva a presionar "Calcular".
for (const campo of [campoPrecio, campoCantidad]) {
  campo.addEventListener("input", () => {
    ocultarMensaje();
    marcarCampo(campo, false); // quita el rojo del campo que está corrigiendo
  });
}

// Al presionar "Limpiar": vacía campos, desmarca la prenda, quita marcas y oculta el mensaje
botonLimpiar.addEventListener("click", () => {
  formulario.reset(); // también desmarca la prenda elegida
  textoPrendaElegida.textContent = TEXTO_SIN_PRENDA;
  marcarCampo(campoPrecio, false);
  marcarCampo(campoCantidad, false);
  ocultarMensaje();
  contenedorPrendas.querySelector("input").focus(); // vuelve a la primera prenda
});
