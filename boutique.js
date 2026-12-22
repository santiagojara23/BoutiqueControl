// ===== Mi boutique y primeros pasos (Día 12: versión piloto) =====
// Cada cuenta es UNA boutique. La base separa los datos con la columna "dueno"
// y las reglas RLS (supabase/migracion-dia-12.sql): cada cuenta ve y carga solo lo suyo.
//
// Este archivo se carga al final y usa cosas de los otros:
//   nube.js:    leerBoutiqueNube, guardarBoutiqueNube, sesionActual
//   app.js:     entrarALaApp, mostrarConexion, prendasNube, ventasNube, marcarCampo, textoUsuario
//   compras.js: mostrarPestana, mostrarMensaje, PATRON_RUC, proveedoresNube, comprasNube

const formBoutique = document.getElementById("form-boutique");
const campoBoutiqueNombre = document.getElementById("boutique-nombre");
const campoBoutiqueRuc = document.getElementById("boutique-ruc");
const campoBoutiqueTelefono = document.getElementById("boutique-telefono");
const campoBoutiqueDireccion = document.getElementById("boutique-direccion");
const botonGuardarBoutique = document.getElementById("guardar-boutique");
const mensajeBoutique = document.getElementById("mensaje-boutique");
const tituloBoutique = document.getElementById("titulo-boutique");
const introBoutique = document.getElementById("boutique-intro");
const textoNombreBoutique = document.getElementById("nombre-boutique");
const textoBoutiqueComprobante = document.getElementById("comprobante-boutique");
const navPestanas = document.querySelector(".pestanas");
const seccionPrimerosPasos = document.getElementById("primeros-pasos");
const listaPrimerosPasos = document.getElementById("lista-primeros-pasos");
const botonOcultarPasos = document.getElementById("ocultar-primeros-pasos");

let boutiqueActual = null;     // { nombre, ruc, telefono, direccion } de la cuenta que entró
let primeraConfiguracion = false; // true mientras una cuenta nueva todavía no guardó su boutique

// Lee la boutique de la cuenta. Devuelve true si ya está configurada (se puede usar la app)
// y false si es una cuenta nueva (se muestra solo "Mi boutique" para completarla).
async function cargarBoutique() {
  const resultado = await leerBoutiqueNube();
  if (resultado.error) {
    // Sin internet, o la base todavía sin la migración del día 12: la app sigue
    // con lo que pueda leer y avisa arriba (no se bloquea a la persona).
    mostrarConexion(false, resultado.error.texto);
    return true;
  }
  if (!resultado.boutique) {
    empezarPrimeraConfiguracion();
    return false;
  }
  primeraConfiguracion = false;
  boutiqueActual = resultado.boutique;
  mostrarDatosBoutique();
  return true;
}

// Cuenta nueva: se ocultan las pestañas y queda solo el formulario de la boutique
function empezarPrimeraConfiguracion() {
  primeraConfiguracion = true;
  boutiqueActual = null;
  navPestanas.hidden = true;
  seccionPrimerosPasos.hidden = true;
  tituloBoutique.textContent = "Bienvenida: configurá tu boutique";
  introBoutique.textContent = "Es el primer paso. Tu boutique empieza vacía: después cargás tus prendas, proveedores, compras y ventas. Solo el nombre es obligatorio.";
  botonGuardarBoutique.textContent = "Guardar y empezar";
  formBoutique.reset();
  mensajeBoutique.hidden = true;
  mostrarPestana("boutique");
  campoBoutiqueNombre.focus();
}

// Pone el nombre en el encabezado, en el comprobante y en el formulario
function mostrarDatosBoutique() {
  const b = boutiqueActual;
  navPestanas.hidden = false;
  tituloBoutique.textContent = "Mi boutique";
  introBoutique.textContent = "Estos datos salen en el comprobante. Solo el nombre es obligatorio.";
  botonGuardarBoutique.textContent = "Guardar cambios";
  textoNombreBoutique.textContent = ` / ${b.nombre}`;
  document.title = `${b.nombre} · BoutiqueControl`;
  const partes = [b.nombre];
  if (b.ruc) partes.push(`RUC ${b.ruc}`);
  if (b.telefono) partes.push(`Tel. ${b.telefono}`);
  if (b.direccion) partes.push(b.direccion);
  textoBoutiqueComprobante.textContent = partes.join(" · ");
  campoBoutiqueNombre.value = b.nombre;
  campoBoutiqueRuc.value = b.ruc;
  campoBoutiqueTelefono.value = b.telefono;
  campoBoutiqueDireccion.value = b.direccion;
}

// Al salir de la cuenta: no queda nada de esta boutique en pantalla
function vaciarBoutique() {
  boutiqueActual = null;
  primeraConfiguracion = false;
  navPestanas.hidden = false;
  seccionPrimerosPasos.hidden = true;
  textoNombreBoutique.textContent = "";
  textoBoutiqueComprobante.textContent = "BoutiqueControl";
  document.title = "BoutiqueControl · Versión piloto";
  formBoutique.reset();
  mensajeBoutique.hidden = true;
}

// Espacios de más afuera y adentro: "  Boutique   Aurora " -> "Boutique Aurora"
function limpiarEspacios(texto) {
  return texto.trim().replace(/\s+/g, " ");
}

// Revisa el formulario. Devuelve { datos } o { errores } (un texto por campo con problema).
function leerFormularioBoutique() {
  const datos = {
    nombre: limpiarEspacios(campoBoutiqueNombre.value),
    ruc: campoBoutiqueRuc.value.trim(),
    telefono: limpiarEspacios(campoBoutiqueTelefono.value),
    direccion: limpiarEspacios(campoBoutiqueDireccion.value),
  };
  const errores = [];
  const nombreMal = datos.nombre === "";
  const rucMal = datos.ruc !== "" && !PATRON_RUC.test(datos.ruc);
  if (nombreMal) errores.push("Falta el nombre de la boutique (ej: Boutique Aurora).");
  if (rucMal) errores.push("El RUC va con números, un guion y el dígito verificador (ej: 80012345-6). Si no lo tenés a mano, dejalo vacío.");
  marcarCampo(campoBoutiqueNombre, nombreMal);
  marcarCampo(campoBoutiqueRuc, rucMal);
  return errores.length > 0 ? { errores } : { datos };
}

formBoutique.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeBoutique.hidden = true;
  const leido = leerFormularioBoutique();
  if (leido.errores) {
    mostrarMensaje(mensajeBoutique, "error", leido.errores);
    return;
  }
  botonGuardarBoutique.disabled = true; // un doble toque no la guarda dos veces
  const resultado = await guardarBoutiqueNube(leido.datos, primeraConfiguracion);
  botonGuardarBoutique.disabled = false;
  if (resultado.error) {
    const texto = resultado.error.sinConexion
      ? "No hay conexión: los datos NO se guardaron. Probá de nuevo cuando vuelva internet."
      : `No se pudo guardar: ${resultado.error.texto}`;
    mostrarMensaje(mensajeBoutique, "error", [texto]);
    return;
  }
  if (primeraConfiguracion) {
    // Ahora sí entra a la app (lee la boutique, los datos y empieza el tiempo real)
    await entrarALaApp(await sesionActual());
    mostrarPestana("inventario");
    return;
  }
  boutiqueActual = leido.datos;
  mostrarDatosBoutique();
  mostrarMensaje(mensajeBoutique, "exito", ["Datos guardados. Ya salen así en el comprobante."]);
});

// Si cambia un campo, el aviso anterior ya no corresponde
formBoutique.addEventListener("input", () => {
  mensajeBoutique.hidden = true;
  marcarCampo(campoBoutiqueNombre, false);
  marcarCampo(campoBoutiqueRuc, false);
});

// ===== Primeros pasos =====
// Una lista con lo que hay que hacer para empezar. Cada paso se marca solo,
// mirando los datos que ya hay en la nube (no hace falta guardar nada aparte).

function clavePasosOcultos() {
  return `primeros-pasos-ocultos:${textoUsuario.textContent}`;
}

function mostrarPrimerosPasos() {
  if (!boutiqueActual) {
    seccionPrimerosPasos.hidden = true;
    return;
  }
  const pasos = [
    { hecho: true, texto: "Configurar tu boutique", ir: "boutique" },
    { hecho: prendasNube.length > 0, texto: "Cargar tus prendas (nombre, talle, color, precio y stock)", ir: "inventario", destino: "titulo-alta" },
    { hecho: proveedoresNube.length > 0, texto: "Cargar un proveedor", ir: "proveedores" },
    { hecho: comprasNube.length > 0, texto: "Registrar una compra: suma stock a tus prendas", ir: "compra" },
    { hecho: ventasNube.length > 0, texto: "Hacer tu primera venta y abrir el comprobante", ir: "venta" },
  ];
  const todosHechos = pasos.every((p) => p.hecho);
  seccionPrimerosPasos.hidden = todosHechos || localStorage.getItem(clavePasosOcultos()) === "si";
  listaPrimerosPasos.innerHTML = "";
  for (const paso of pasos) {
    const item = document.createElement("li");
    item.className = paso.hecho ? "hecho" : "";
    const texto = document.createElement("span");
    texto.textContent = paso.texto;
    item.append(texto);
    if (!paso.hecho) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "secundario ir-paso";
      boton.textContent = "Ir";
      boton.dataset.ir = paso.ir; // compras.js se encarga de cambiar de pestaña
      if (paso.destino) boton.dataset.destino = paso.destino;
      item.append(boton);
    }
    listaPrimerosPasos.append(item);
  }
}

// Algunos pasos llevan a una parte de la pestaña (ej.: el formulario "Nueva prenda", abajo del catálogo)
listaPrimerosPasos.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-destino]");
  if (!boton) return;
  setTimeout(() => document.getElementById(boton.dataset.destino)?.scrollIntoView({ behavior: "smooth" }), 0);
});

botonOcultarPasos.addEventListener("click", () => {
  localStorage.setItem(clavePasosOcultos(), "si");
  seccionPrimerosPasos.hidden = true;
});
