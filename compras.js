// ===== Compras, proveedores y reposición (Día 11) =====
// Hasta el día 10 el stock solo BAJABA (ventas). Ahora también SUBE: cuando llega
// mercadería de un proveedor, Ana carga la compra y la nube suma las unidades
// a las prendas que YA existen (5 + 10 = 15). No se crea ninguna prenda nueva.
//
// Este archivo se carga DESPUÉS de app.js y usa cosas de ahí: prendasNube,
// formatoGuaranies, leerEnteroPositivo, normalizar, describirPrenda y cargarDatos.
// Las funciones que hablan con la nube (leerComprasNube, registrarCompraNube, ...) están en nube.js.

// ===== Pestañas =====
// Cada sección del HTML tiene data-pestana="venta", "compra", etc.
// Mostrar una pestaña = ocultar (hidden) las secciones de las demás. No se recarga nada.

const botonesPestana = document.querySelectorAll(".pestana");
const PESTANAS = ["venta", "compra", "inventario", "proveedores", "ventas", "compras", "boutique"]; // Día 12: "boutique"

function mostrarPestana(nombre) {
  if (!PESTANAS.includes(nombre)) nombre = "venta";
  document.body.dataset.pestana = nombre; // CSS oculta la barra "Ir a cobrar" fuera de Venta
  for (const seccion of document.querySelectorAll("[data-pestana]")) {
    if (seccion === document.body) continue;
    seccion.hidden = seccion.dataset.pestana !== nombre;
  }
  for (const boton of botonesPestana) {
    boton.setAttribute("aria-pressed", String(boton.dataset.ir === nombre));
  }
  sessionStorage.setItem("pestana", nombre); // al recargar, vuelve a la misma pestaña
}

// Un solo "escuchador" para todos los botones con data-ir (las pestañas y los enlaces internos)
document.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-ir]");
  if (!boton) return;
  mostrarPestana(boton.dataset.ir);
  if (!boton.classList.contains("pestana")) window.scrollTo({ top: 0 });
});

mostrarPestana(sessionStorage.getItem("pestana") || "venta");

// ===== Datos de compras en memoria =====
// Son una COPIA de lo que hay en la nube; se vuelven a leer con cada cambio (tiempo real).
let proveedoresNube = [];
let comprasNube = [];
let comprasDisponibles = true; // false si la base todavía no tiene las tablas del día 11

// Lee proveedores y compras. La llama cargarDatos() (app.js) después de leer prendas y ventas.
// Si falla, la venta sigue funcionando: solo se avisa en las secciones de compras.
async function cargarDatosCompras() {
  const pedidaPor = numeroSesion; // Día 12 (app.js): no dibujar datos de una cuenta que ya salió
  const [proveedores, compras] = await Promise.all([leerProveedoresNube(), leerComprasNube()]);
  if (pedidaPor !== numeroSesion) return;
  const error = proveedores.error || compras.error;
  comprasDisponibles = !error;
  if (error) {
    const texto = /schema cache|does not exist|PGRST/i.test(error.texto)
      ? "La base todavía no tiene las tablas de compras: hay que correr supabase/migracion-dia-11.sql."
      : `No se pudieron leer las compras: ${error.texto}`;
    mostrarEstadoCompra("error", texto);
  } else {
    proveedoresNube = proveedores.proveedores;
    comprasNube = compras.compras;
  }
  mostrarOpcionesProveedores();
  mostrarOpcionesPrendasCompra();
  mostrarRenglonesCompra();
  mostrarProveedores();
  mostrarHistorialCompras();
  mostrarAlertas();
}

function vaciarDatosCompras() {
  proveedoresNube = [];
  comprasNube = [];
  renglonesCompra = [];
  // Día 12: además de la memoria, se limpia lo dibujado y lo escrito en los formularios
  operacionCompra = null;
  campoFacturaCompra.value = "";
  campoCantidadCompra.value = "";
  campoCostoCompra.value = "";
  mensajeCompra.hidden = true;
  estadoCompra.hidden = true;
  mensajeCompra.textContent = "";
  estadoCompra.textContent = "";
  formProveedor.reset();
  mensajeProveedor.hidden = true;
  mensajeProveedor.textContent = "";
  formFiltros.reset();
  mostrarOpcionesProveedores();
  mostrarOpcionesPrendasCompra();
  mostrarRenglonesCompra();
  mostrarProveedores();
  mostrarHistorialCompras();
  mostrarAlertas();
}

// ===== Fechas =====

// La fecha de HOY en este equipo, como la escribe <input type="date">: "2026-12-21"
function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "2026-12-21" -> "21/12/2026"
function fechaCorta(texto) {
  const [anio, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${anio}`;
}

// ===== Alertas de reposición =====

// "agotada" (stock 0), "bajo" (en el mínimo o debajo) o null (está bien).
// La usan las alertas, el catálogo (app.js) y la lista de prendas de la compra.
function nivelStock(prenda) {
  if (prenda.stock === 0) return "agotada";
  if (prenda.stock <= prenda.stockMinimo) return "bajo";
  return null;
}

const listaAlertas = document.getElementById("alertas-lista");
const resumenAlertas = document.getElementById("alertas-resumen");
const marcaPestanaAlertas = document.getElementById("pestana-alertas");

function mostrarAlertas() {
  // Primero las agotadas, después las que están en el mínimo (de menos a más stock)
  const conAlerta = prendasNube
    .filter((prenda) => nivelStock(prenda))
    .sort((a, b) => a.stock - b.stock || a.nombre.localeCompare(b.nombre));
  const agotadas = conAlerta.filter((prenda) => prenda.stock === 0).length;
  const bajas = conAlerta.length - agotadas;

  listaAlertas.innerHTML = "";
  for (const prenda of conAlerta) {
    const nivel = nivelStock(prenda);
    const item = document.createElement("li");
    item.className = `alerta ${nivel}`;
    item.dataset.id = prenda.id;

    const estado = document.createElement("strong");
    estado.className = "alerta-estado";
    estado.textContent = nivel === "agotada" ? "Agotada" : `Quedan ${prenda.stock}`;

    const nombre = document.createElement("span");
    nombre.className = "alerta-prenda";
    nombre.textContent = `${describirPrenda(prenda)} · SKU ${prenda.sku ?? "—"} · mínimo ${prenda.stockMinimo}`;

    // Atajo: abre Nueva compra con esta prenda ya elegida
    const reponer = document.createElement("button");
    reponer.type = "button";
    reponer.className = "secundario reponer";
    reponer.textContent = "Reponer";
    reponer.addEventListener("click", () => {
      mostrarPestana("compra");
      selectPrendaCompra.value = prenda.id;
      campoCantidadCompra.focus();
    });

    item.append(estado, nombre, reponer);
    listaAlertas.append(item);
  }

  if (conAlerta.length === 0) {
    resumenAlertas.textContent = "Todo el stock está por encima del mínimo.";
  } else {
    resumenAlertas.textContent =
      `${agotadas} ${agotadas === 1 ? "agotada" : "agotadas"} · ${bajas} en el mínimo o por debajo`;
  }
  // El número en la pestaña "Inventario", para verlo desde cualquier pestaña
  marcaPestanaAlertas.hidden = conAlerta.length === 0;
  marcaPestanaAlertas.textContent = String(conAlerta.length);
  marcaPestanaAlertas.classList.toggle("hay-agotadas", agotadas > 0);
}

// ===== Proveedores =====

const formProveedor = document.getElementById("form-proveedor");
const campoProveedorNombre = document.getElementById("proveedor-nombre");
const campoProveedorRuc = document.getElementById("proveedor-ruc");
const campoProveedorTelefono = document.getElementById("proveedor-telefono");
const campoProveedorContacto = document.getElementById("proveedor-contacto");
const campoProveedorObs = document.getElementById("proveedor-observaciones");
const botonGuardarProveedor = document.getElementById("guardar-proveedor");
const mensajeProveedor = document.getElementById("mensaje-proveedor");
const listaProveedores = document.getElementById("proveedores-lista");
const textoCantidadProveedores = document.getElementById("proveedores-cantidad");

// Quita espacios de más: "  Textiles   del Este " -> "Textiles del Este"
function textoLimpio(texto) {
  return texto.trim().replace(/\s+/g, " ");
}

// RUC de Paraguay: número, guion y dígito verificador (80012345-6). La base exige lo mismo.
const PATRON_RUC = /^\d{3,8}-\d$/;

function mostrarMensaje(caja, tipo, textos) {
  caja.className = `mensaje ${tipo}`;
  caja.innerHTML = "";
  if (textos.length === 1) {
    caja.textContent = textos[0];
  } else {
    const lista = document.createElement("ul");
    for (const texto of textos) {
      const item = document.createElement("li");
      item.textContent = texto;
      lista.append(item);
    }
    caja.append(lista);
  }
  caja.hidden = false;
}

let rucRecienCargado = null; // para elegirlo solo en "Nueva compra" después de guardarlo

formProveedor.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nombre = textoLimpio(campoProveedorNombre.value);
  const ruc = campoProveedorRuc.value.trim();
  const telefono = textoLimpio(campoProveedorTelefono.value);

  const errores = [];
  if (nombre === "") errores.push("Falta el nombre o la razón social (ej: Textiles del Este S.A.).");
  if (ruc === "") errores.push("Falta el RUC (ej: 80012345-6).");
  else if (!PATRON_RUC.test(ruc)) errores.push("El RUC va con números, un guion y el dígito verificador (ej: 80012345-6).");
  else if (proveedoresNube.some((p) => p.ruc === ruc)) errores.push(`Ya hay un proveedor con el RUC ${ruc}.`);
  if (telefono !== "" && !/^[\d\s+()-]{6,30}$/.test(telefono)) errores.push("El teléfono solo lleva números, espacios, + o guiones (ej: 0981 123 456).");
  if (errores.length > 0) {
    mostrarMensaje(mensajeProveedor, "error", errores);
    return;
  }
  if (!navigator.onLine) {
    mostrarMensaje(mensajeProveedor, "error", ["Sin conexión: el proveedor NO se guardó."]);
    return;
  }

  botonGuardarProveedor.disabled = true;
  const resultado = await altaProveedorNube({
    nombre,
    ruc,
    telefono,
    contacto: textoLimpio(campoProveedorContacto.value),
    observaciones: textoLimpio(campoProveedorObs.value),
  });
  botonGuardarProveedor.disabled = false;
  if (resultado.error) {
    mostrarMensaje(mensajeProveedor, "error", [`El proveedor NO se guardó: ${resultado.error.texto}`]);
    return;
  }
  formProveedor.reset();
  rucRecienCargado = ruc;
  mostrarMensaje(mensajeProveedor, "exito", [`Proveedor guardado: ${nombre}. Ya se puede elegir en «Nueva compra».`]);
  await cargarDatos();
});

function mostrarProveedores() {
  listaProveedores.innerHTML = "";
  for (const proveedor of proveedoresNube) {
    // Cuántas compras y cuánto se le compró (con las compras que ya están en memoria)
    const suyas = comprasNube.filter((c) => c.proveedor === proveedor.id);
    const total = suyas.reduce((suma, c) => suma + Number(c.total), 0);

    const item = document.createElement("li");
    item.className = "proveedor";
    item.dataset.id = proveedor.id;

    const nombre = document.createElement("strong");
    nombre.textContent = proveedor.nombre;

    const datos = document.createElement("span");
    datos.className = "venta-fecha";
    datos.textContent = [
      `RUC ${proveedor.ruc}`,
      proveedor.telefono && `Tel. ${proveedor.telefono}`,
      proveedor.contacto && `Contacto: ${proveedor.contacto}`,
    ].filter(Boolean).join(" · ");

    const compras = document.createElement("span");
    compras.className = "venta-detalle";
    compras.textContent = suyas.length === 0
      ? "Sin compras todavía"
      : `${suyas.length} ${suyas.length === 1 ? "compra" : "compras"} · ${formatoGuaranies.format(total)}`;

    item.append(nombre, datos, compras);
    if (proveedor.observaciones) {
      const obs = document.createElement("span");
      obs.className = "venta-fecha";
      obs.textContent = proveedor.observaciones;
      item.append(obs);
    }
    listaProveedores.append(item);
  }
  textoCantidadProveedores.textContent = proveedoresNube.length === 0
    ? "Todavía no hay proveedores: cargá el primero arriba."
    : `${proveedoresNube.length} ${proveedoresNube.length === 1 ? "proveedor" : "proveedores"}`;
}

// ===== Nueva compra =====

const formCompra = document.getElementById("form-compra");
const selectProveedorCompra = document.getElementById("compra-proveedor");
const campoFechaCompra = document.getElementById("compra-fecha");
const campoFacturaCompra = document.getElementById("compra-factura");
const selectPrendaCompra = document.getElementById("compra-prenda");
const campoCantidadCompra = document.getElementById("compra-cantidad");
const campoCostoCompra = document.getElementById("compra-costo");
const mensajeCompra = document.getElementById("mensaje-compra");
const filasCompra = document.getElementById("compra-renglones");
const textoTotalCompra = document.getElementById("compra-total");
const textoCompraVacia = document.getElementById("compra-vacia");
const estadoCompra = document.getElementById("estado-compra");
const botonConfirmarCompra = document.getElementById("confirmar-compra");
const botonLimpiarCompra = document.getElementById("limpiar-compra");

const CAMPO_COSTO = { nombre: "el costo unitario", ejemplo: "95.000", negativo: "negativo" };
const CANTIDAD_MAXIMA_COMPRA = 10000; // la misma regla que la base

// Los renglones de la compra que Ana está armando: { prendaId, cantidad, costo }
let renglonesCompra = [];
let enviandoCompra = false;

campoFechaCompra.value = hoyLocal();
campoFechaCompra.max = hoyLocal(); // el calendario no deja elegir días futuros

function mostrarEstadoCompra(tipo, texto) {
  mostrarMensaje(estadoCompra, tipo, [texto]);
}

// Vuelve a llenar la lista de proveedores sin perder el que estaba elegido
function mostrarOpcionesProveedores() {
  const elegido = selectProveedorCompra.value;
  selectProveedorCompra.innerHTML = "";
  selectProveedorCompra.append(new Option("Elegí un proveedor", ""));
  for (const proveedor of proveedoresNube) {
    selectProveedorCompra.append(new Option(`${proveedor.nombre} (RUC ${proveedor.ruc})`, proveedor.id));
  }
  const recien = proveedoresNube.find((p) => p.ruc === rucRecienCargado);
  selectProveedorCompra.value = recien ? recien.id : elegido;
  rucRecienCargado = null;

  // El filtro del historial usa los mismos proveedores
  const filtrado = selectFiltroProveedor.value;
  selectFiltroProveedor.innerHTML = "";
  selectFiltroProveedor.append(new Option("Todos", ""));
  for (const proveedor of proveedoresNube) {
    selectFiltroProveedor.append(new Option(proveedor.nombre, proveedor.id));
  }
  selectFiltroProveedor.value = filtrado;
}

// Las prendas del catálogo, agrupadas por categoría. Muestra el stock de cada una.
function mostrarOpcionesPrendasCompra() {
  const elegida = selectPrendaCompra.value;
  selectPrendaCompra.innerHTML = "";
  selectPrendaCompra.append(new Option("Elegí una prenda", ""));
  const grupos = new Map();
  for (const prenda of prendasNube) {
    if (!grupos.has(prenda.categoria)) {
      const grupo = document.createElement("optgroup");
      grupo.label = prenda.categoria;
      grupos.set(prenda.categoria, grupo);
    }
    const nivel = nivelStock(prenda);
    const aviso = nivel === "agotada" ? " ⚠ agotada" : nivel === "bajo" ? " ⚠ stock bajo" : "";
    grupos.get(prenda.categoria).append(
      new Option(`${describirPrenda(prenda)} · ${prenda.sku ?? "sin SKU"} · stock ${prenda.stock}${aviso}`, prenda.id),
    );
  }
  for (const grupo of [...grupos.values()].sort((a, b) => a.label.localeCompare(b.label))) {
    selectPrendaCompra.append(grupo);
  }
  selectPrendaCompra.value = elegida;
}

function buscarPrenda(id) {
  return prendasNube.find((prenda) => prenda.id === id);
}

// "Agregar a la compra": revisa la prenda, la cantidad y el costo, y suma un renglón
formCompra.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensajeCompra.hidden = true;
  const prenda = buscarPrenda(selectPrendaCompra.value);
  const cantidad = leerEnteroPositivo(campoCantidadCompra.value, CAMPO_CANTIDAD);
  const costo = leerEnteroPositivo(campoCostoCompra.value, CAMPO_COSTO);

  const errores = [];
  if (!prenda) errores.push("Elegí la prenda que llegó (tiene que estar en el catálogo).");
  if (cantidad.error) errores.push(cantidad.error);
  else if (cantidad.valor > CANTIDAD_MAXIMA_COMPRA) errores.push(`La cantidad no puede pasar de ${formatoMiles.format(CANTIDAD_MAXIMA_COMPRA)} por prenda.`);
  if (costo.error) errores.push(costo.error);
  if (errores.length > 0) {
    mostrarMensaje(mensajeCompra, "error", errores);
    return;
  }

  // Si la prenda ya está en la compra AL MISMO COSTO, se suman las cantidades.
  // Día 12 (corrección del día 11): si llega a OTRO costo, va en un renglón aparte.
  // Antes se sumaba y el costo nuevo pisaba al anterior: 5 a 100.000 + 3 a 110.000
  // quedaba como 8 a 110.000 y el total de la compra salía mal.
  const existente = renglonesCompra.find((r) => r.prendaId === prenda.id && r.costo === costo.valor);
  if (existente) {
    const nuevaCantidad = existente.cantidad + cantidad.valor;
    if (nuevaCantidad > CANTIDAD_MAXIMA_COMPRA) {
      mostrarMensaje(mensajeCompra, "error", [`Con esto serían ${nuevaCantidad}: no puede pasar de ${formatoMiles.format(CANTIDAD_MAXIMA_COMPRA)}.`]);
      return;
    }
    existente.cantidad = nuevaCantidad;
    mostrarMensaje(mensajeCompra, "exito", [`${describirPrenda(prenda)} ya estaba a ${formatoGuaranies.format(costo.valor)}: ahora son ${nuevaCantidad}.`]);
  } else {
    const aOtroCosto = renglonesCompra.some((r) => r.prendaId === prenda.id);
    renglonesCompra.push({ prendaId: prenda.id, cantidad: cantidad.valor, costo: costo.valor });
    mostrarMensaje(mensajeCompra, "exito", [aOtroCosto
      ? `Agregado: ${cantidad.valor} × ${describirPrenda(prenda)} a ${formatoGuaranies.format(costo.valor)}, en otro renglón porque cambia el costo.`
      : `Agregado: ${cantidad.valor} × ${describirPrenda(prenda)}.`]);
  }
  estadoCompra.hidden = true;
  selectPrendaCompra.value = "";
  campoCantidadCompra.value = "";
  campoCostoCompra.value = "";
  mostrarRenglonesCompra();
  selectPrendaCompra.focus();
});

function totalCompra() {
  return renglonesCompra.reduce((suma, r) => suma + r.cantidad * r.costo, 0);
}

// Dibuja la tabla de la compra. La columna Stock muestra "ahora → después": 5 → 15
function mostrarRenglonesCompra() {
  // Si otra sesión borró la prenda del catálogo (reinicio de la demo), se quita el renglón
  renglonesCompra = renglonesCompra.filter((r) => buscarPrenda(r.prendaId));
  filasCompra.innerHTML = "";
  // Día 12: si la misma prenda viene a dos costos, el segundo renglón sigue desde donde dejó el primero
  const yaSumado = new Map(); // prendaId -> unidades de los renglones anteriores
  for (const renglon of renglonesCompra) {
    const prenda = buscarPrenda(renglon.prendaId);
    const desde = prenda.stock + (yaSumado.get(prenda.id) ?? 0);
    yaSumado.set(prenda.id, (yaSumado.get(prenda.id) ?? 0) + renglon.cantidad);
    const fila = document.createElement("tr");
    fila.dataset.id = prenda.id;

    const nombre = document.createElement("th");
    nombre.scope = "row";
    nombre.textContent = `${describirPrenda(prenda)} · ${prenda.sku ?? ""}`;

    const celdas = [
      ["Cant.", String(renglon.cantidad)],
      ["Costo", formatoGuaranies.format(renglon.costo)],
      ["Subtotal", formatoGuaranies.format(renglon.cantidad * renglon.costo)],
      ["Stock", `${desde} → ${desde + renglon.cantidad}`],
    ].map(([titulo, texto]) => {
      const celda = document.createElement("td");
      celda.className = "numero";
      celda.dataset.titulo = titulo;
      celda.textContent = texto;
      return celda;
    });

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "quitar";
    quitar.textContent = "Quitar";
    quitar.setAttribute("aria-label", `Quitar ${describirPrenda(prenda)} de la compra`);
    quitar.disabled = enviandoCompra;
    quitar.addEventListener("click", () => {
      renglonesCompra = renglonesCompra.filter((r) => r !== renglon);
      mostrarRenglonesCompra();
    });
    const celdaQuitar = document.createElement("td");
    celdaQuitar.append(quitar);

    fila.append(nombre, ...celdas, celdaQuitar);
    filasCompra.append(fila);
  }
  textoTotalCompra.textContent = formatoGuaranies.format(totalCompra());
  textoCompraVacia.hidden = renglonesCompra.length > 0;
  botonConfirmarCompra.disabled = renglonesCompra.length === 0 || enviandoCompra || !comprasDisponibles;
  botonLimpiarCompra.disabled = enviandoCompra;
}

botonLimpiarCompra.addEventListener("click", () => {
  renglonesCompra = [];
  mensajeCompra.hidden = true;
  estadoCompra.hidden = true;
  mostrarRenglonesCompra();
});

// Igual que en las ventas: cada intento de compra lleva un idOperacion creado acá.
// Si se toca dos veces o se reintenta después de un corte, la nube reconoce el id
// y NO suma el stock otra vez. Si la compra cambia (otra factura, otra cantidad), es otra operación.
let operacionCompra = null; // { firma, id }

function idOperacionCompra(datos) {
  const firma = JSON.stringify(datos);
  if (!operacionCompra || operacionCompra.firma !== firma) {
    operacionCompra = { firma, id: crypto.randomUUID() };
  }
  return operacionCompra.id;
}

botonConfirmarCompra.addEventListener("click", async () => {
  if (renglonesCompra.length === 0 || enviandoCompra) return;
  mensajeCompra.hidden = true;

  const proveedor = Number(selectProveedorCompra.value);
  const fecha = campoFechaCompra.value;
  const factura = textoLimpio(campoFacturaCompra.value).toUpperCase();

  const errores = [];
  if (!proveedor) errores.push("Elegí el proveedor.");
  if (fecha === "") errores.push("Falta la fecha de la compra.");
  else if (fecha > hoyLocal()) errores.push("La fecha no puede ser futura.");
  if (factura === "") errores.push("Falta el número de factura (ej: 001-001-0001234).");
  else if (comprasNube.some((c) => c.proveedor === proveedor && c.factura === factura)) {
    errores.push(`La factura ${factura} de este proveedor ya está cargada (mirá el Historial de compras).`);
  }
  if (errores.length > 0) {
    mostrarMensaje(estadoCompra, "error", errores);
    return;
  }
  if (!navigator.onLine) {
    mostrarEstadoCompra("error", "Sin conexión: la compra NO se registró y el stock no cambió. Confirmala cuando vuelva internet.");
    return;
  }

  // Lo que se manda a la nube: solo id, cantidad y costo. El subtotal y el total los calcula la base.
  const renglones = renglonesCompra.map((r) => ({ prenda_id: r.prendaId, cantidad: r.cantidad, costo_unitario: r.costo }));
  const idOperacion = idOperacionCompra([proveedor, fecha, factura, renglones]);
  // Para el aviso final: cómo estaba el stock ANTES. Día 12: una línea por PRENDA
  // (si vino a dos costos, se suman sus cantidades: 0 → 8, no 0 → 5 y 0 → 3).
  const antes = [];
  for (const r of renglonesCompra) {
    const ya = antes.find((a) => a.prenda.id === r.prendaId);
    if (ya) ya.cantidad += r.cantidad;
    else antes.push({ prenda: buscarPrenda(r.prendaId), cantidad: r.cantidad });
  }

  enviandoCompra = true;
  mostrarRenglonesCompra(); // desactiva los botones mientras se espera
  mostrarEstadoCompra("pendiente", "Confirmando la compra en la nube…");
  const resultado = await registrarCompraNube(idOperacion, proveedor, fecha, factura, renglones);
  enviandoCompra = false;

  if (resultado.error) {
    const texto = resultado.error.sinConexion
      ? "Se cortó la conexión: la compra NO está confirmada y el stock no cambió. Tocá «Confirmar compra» de nuevo (no se va a cargar dos veces)."
      : `La compra NO se registró y el stock no cambió: ${resultado.error.texto}`;
    mostrarEstadoCompra("error", texto);
    mostrarRenglonesCompra();
    return;
  }

  const compra = resultado.compra;
  if (compra.repetida) {
    mostrarEstadoCompra("exito", `Esta compra ya estaba registrada como N° ${compra.numero}: no se cargó dos veces ni se sumó stock de nuevo.`);
  } else {
    const cambios = antes.map((a) => `${a.prenda.nombre} (talle ${a.prenda.talle}) ${a.prenda.stock} → ${a.prenda.stock + a.cantidad}`);
    mostrarEstadoCompra("exito", `Compra N° ${compra.numero} confirmada: ${formatoGuaranies.format(compra.total)}. Stock: ${cambios.join(" · ")}.`);
  }
  renglonesCompra = [];
  operacionCompra = null;
  campoFacturaCompra.value = "";
  await cargarDatos(); // stock, alertas e historial al día (los otros equipos se enteran solos)
});

// ===== Historial de compras =====

const formFiltros = document.getElementById("filtros-compras");
const campoFiltroDesde = document.getElementById("filtro-desde");
const campoFiltroHasta = document.getElementById("filtro-hasta");
const selectFiltroProveedor = document.getElementById("filtro-proveedor");
const campoFiltroProducto = document.getElementById("filtro-producto");
const campoFiltroFactura = document.getElementById("filtro-factura");
const contenedorCompras = document.getElementById("compras-lista");
const textoCantidadCompras = document.getElementById("compras-cantidad");

// Para comparar facturas: "001-001-0001234" y "0010010001234" son la misma
function soloLetrasYNumeros(texto) {
  return normalizar(texto).replace(/[^a-z0-9]/g, "");
}

// ¿La compra cumple TODOS los filtros escritos? (un filtro vacío no filtra)
function compraCoincide(compra) {
  const desde = campoFiltroDesde.value;
  const hasta = campoFiltroHasta.value;
  // Las fechas "AAAA-MM-DD" se pueden comparar como texto: "2026-12-01" < "2026-12-21"
  if (desde && compra.fecha < desde) return false;
  if (hasta && compra.fecha > hasta) return false;
  if (selectFiltroProveedor.value && compra.proveedor !== Number(selectFiltroProveedor.value)) return false;

  const factura = soloLetrasYNumeros(campoFiltroFactura.value);
  if (factura && !soloLetrasYNumeros(compra.factura).includes(factura)) return false;

  // Producto: cada palabra tiene que aparecer en ALGUNA prenda de la compra
  const palabras = normalizar(campoFiltroProducto.value).split(" ").filter(Boolean);
  if (palabras.length > 0) {
    const algunaPrenda = compra.compra_renglones.some((r) => {
      const p = r.prendas;
      const texto = normalizar(`${p.nombre} ${p.talle} ${p.color} ${p.sku ?? ""}`);
      return palabras.every((palabra) => texto.includes(palabra));
    });
    if (!algunaPrenda) return false;
  }
  return true;
}

// Una compra = un <details>: el resumen se ve siempre; el detalle se abre al tocarlo
function crearCompraHistorial(compra) {
  const caja = document.createElement("details");
  caja.className = "compra-item";
  caja.dataset.numero = compra.numero;

  const resumen = document.createElement("summary");
  const titulo = document.createElement("strong");
  titulo.textContent = `N° ${compra.numero} · ${formatoGuaranies.format(compra.total)}`;
  const datos = document.createElement("span");
  datos.className = "venta-fecha";
  const unidades = compra.compra_renglones.reduce((suma, r) => suma + r.cantidad, 0);
  datos.textContent = `${fechaCorta(compra.fecha)} · ${compra.proveedores.nombre} · Factura ${compra.factura} · ${unidades} unidades`;
  resumen.append(titulo, datos);

  const tabla = document.createElement("table");
  tabla.className = "tabla-detalle-compra";
  const cabecera = tabla.createTHead().insertRow();
  for (const [texto, clase] of [["Prenda", ""], ["Cant.", "numero"], ["Costo", "numero"], ["Subtotal", "numero"]]) {
    const th = document.createElement("th");
    th.scope = "col";
    th.className = clase;
    th.textContent = texto;
    cabecera.append(th);
  }
  const cuerpo = tabla.createTBody();
  for (const r of compra.compra_renglones) {
    const fila = cuerpo.insertRow();
    const p = r.prendas;
    const valores = [
      [`${p.nombre} · Talle ${p.talle} · ${p.color} · ${p.sku ?? ""}`, ""],
      [String(r.cantidad), "numero"],
      [formatoGuaranies.format(r.costo_unitario), "numero"],
      [formatoGuaranies.format(r.subtotal), "numero"],
    ];
    for (const [texto, clase] of valores) {
      const celda = fila.insertCell();
      celda.className = clase;
      celda.textContent = texto;
    }
  }

  const pie = document.createElement("p");
  pie.className = "venta-fecha";
  pie.textContent = `RUC ${compra.proveedores.ruc} · cargada el ${formatoFecha.format(new Date(compra.creada))}`;

  caja.append(resumen, tabla, pie);
  return caja;
}

function mostrarHistorialCompras() {
  // Los <details> abiertos siguen abiertos después de una actualización en tiempo real
  const abiertas = new Set([...contenedorCompras.querySelectorAll("details[open]")].map((d) => d.dataset.numero));
  contenedorCompras.innerHTML = "";
  const visibles = comprasNube.filter(compraCoincide);
  for (const compra of visibles) {
    const caja = crearCompraHistorial(compra);
    caja.open = abiertas.has(String(compra.numero));
    contenedorCompras.append(caja);
  }
  const total = visibles.reduce((suma, c) => suma + Number(c.total), 0);
  if (comprasNube.length === 0) {
    textoCantidadCompras.textContent = "Todavía no hay compras confirmadas.";
  } else if (visibles.length === 0) {
    textoCantidadCompras.textContent = "Ninguna compra coincide con los filtros.";
  } else {
    textoCantidadCompras.textContent =
      `${visibles.length} ${visibles.length === 1 ? "compra" : "compras"} · ${formatoGuaranies.format(total)}`;
  }
}

// Cada cambio en un filtro vuelve a dibujar la lista (sin pedir nada a la nube)
formFiltros.addEventListener("input", mostrarHistorialCompras);
formFiltros.addEventListener("submit", (evento) => evento.preventDefault());
// "Quitar filtros" es un botón reset: primero se vacían los campos y después se redibuja
formFiltros.addEventListener("reset", () => setTimeout(mostrarHistorialCompras));
