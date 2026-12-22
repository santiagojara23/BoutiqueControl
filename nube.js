// ===== Conexión con la base en la nube (Día 09) =====
// Todo lo que habla con Supabase está acá. app.js solo llama a estas funciones.
// La base guarda las prendas, el stock y las ventas: la computadora y el celular
// leen y escriben en el MISMO lugar.

// Dirección del proyecto y clave PÚBLICA. No son secretas: sin iniciar sesión
// no dejan leer ni cambiar nada (lo controlan las reglas de supabase/esquema.sql).
const SUPABASE_URL = "https://jghhgtwacawoesgyufsb.supabase.co";
const SUPABASE_CLAVE_PUBLICA = "sb_publishable_gHxnNAae-lugr650ZFG5IA_IhBB9mXc";

// "supabase" viene de vendor/supabase.js (la librería oficial, copiada en el proyecto
// para que la app abra aunque no haya internet).
const clienteNube = supabase.createClient(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
  auth: { persistSession: true, autoRefreshToken: true }, // la sesión queda guardada en el celular
});

// La base usa nombres con guion bajo (codigo_barras); el programa, los del día 08 (codigoBarras).
function filaAPrenda(fila) {
  return {
    id: fila.id,
    nombre: fila.nombre,
    categoria: fila.categoria,
    talle: fila.talle,
    color: fila.color,
    precio: Number(fila.precio),
    foto: fila.foto,
    sku: fila.sku,
    codigoBarras: fila.codigo_barras, // texto: conserva los ceros
    stockMinimo: fila.stock_minimo,
    stock: fila.stock,
  };
}

// Traduce un error de Supabase a un texto para Ana.
// sinConexion: true si el pedido no llegó o no volvió (internet cortado).
function explicarError(error) {
  const texto = String(error?.message ?? error ?? "");
  const sinConexion = !navigator.onLine || /fetch|network|Load failed|NetworkError/i.test(texto);
  if (sinConexion) {
    return { sinConexion: true, texto: "No hay conexión con la nube." };
  }
  if (error?.code === "42501" || /JWT|permission denied|autorizaci/i.test(texto)) {
    return { sinConexion: false, texto: "La sesión no tiene permiso. Volvé a iniciar sesión." };
  }
  return { sinConexion: false, texto };
}

// ----- Sesión -----

async function sesionActual() {
  const { data } = await clienteNube.auth.getSession();
  return data.session; // null si no inició sesión
}

async function iniciarSesion(email, clave) {
  const { data, error } = await clienteNube.auth.signInWithPassword({ email, password: clave });
  if (error) {
    const explicado = explicarError(error);
    if (explicado.sinConexion) return { error: "No hay conexión. Revisá internet y probá de nuevo." };
    return { error: "Email o contraseña incorrectos." };
  }
  return { sesion: data.session };
}

async function cerrarSesion() {
  // Día 12: "local" cierra SOLO en este equipo. Sin esto, salir en el celular
  // también cerraba la sesión de la compu, que usa la misma cuenta.
  await clienteNube.auth.signOut({ scope: "local" });
}

// Día 12: crear una cuenta nueva (cada cuenta es una boutique con sus propios datos).
// Si Supabase pide confirmar el email, no devuelve sesión: se avisa que revise el correo.
async function crearCuenta(email, clave) {
  const { data, error } = await clienteNube.auth.signUp({ email, password: clave });
  if (error) {
    const texto = String(error.message ?? "");
    if (explicarError(error).sinConexion) return { error: "No hay conexión. Revisá internet y probá de nuevo." };
    if (/already registered|already exists/i.test(texto)) return { error: "Ya hay una cuenta con ese email. Tocá «Ya tengo cuenta» e iniciá sesión." };
    if (/signups? not allowed|disabled/i.test(texto)) return { error: "Por ahora no se pueden crear cuentas nuevas. Avisale a quien te pasó el enlace." };
    if (/password/i.test(texto)) return { error: "La contraseña es muy débil: usá al menos 8 caracteres, con letras y números." };
    if (/rate limit|too many/i.test(texto)) return { error: "Se intentó muchas veces seguidas. Esperá un minuto y probá de nuevo." };
    if (/invalid/i.test(texto) && /email/i.test(texto)) return { error: "Ese email no es válido." };
    return { error: `No se pudo crear la cuenta: ${texto}` };
  }
  // Supabase no dice "ya existe" si el email ya estaba: devuelve un usuario sin identidades
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { error: "Ya hay una cuenta con ese email. Tocá «Ya tengo cuenta» e iniciá sesión." };
  }
  return { sesion: data.session }; // null si hay que confirmar el email
}

// ----- Mi boutique (Día 12) -----

// La boutique de la cuenta que inició sesión. Las reglas RLS solo dejan ver la propia,
// por eso no hace falta filtrar: llega una fila o ninguna (cuenta nueva).
async function leerBoutiqueNube() {
  const { data, error } = await clienteNube
    .from("boutiques")
    .select("nombre, ruc, telefono, direccion")
    .maybeSingle();
  if (error) return { error: explicarError(error) };
  return { boutique: data }; // null = todavía no la configuró
}

// INSERT la primera vez, UPDATE las siguientes. "dueno" lo pone la base (auth.uid()).
async function guardarBoutiqueNube(datos, esNueva) {
  const consulta = esNueva
    ? clienteNube.from("boutiques").insert(datos)
    : clienteNube.from("boutiques").update(datos).eq("dueno", await idUsuarioActual());
  const { error } = await consulta;
  if (error) return { error: explicarError(error) };
  return {};
}

// El id de la cuenta (el mismo que la base guarda en la columna "dueno")
async function idUsuarioActual() {
  const sesion = await sesionActual();
  return sesion?.user?.id ?? null;
}

// ----- Lectura -----

// Las variantes, en orden de alta y después por SKU (modelo, talle, color).
// Día 12: no hace falta filtrar por boutique: las reglas RLS de la base solo devuelven las propias.
async function leerPrendasNube() {
  const { data, error } = await clienteNube
    .from("prendas")
    .select("*")
    .order("creada", { ascending: true })
    .order("sku", { ascending: true });
  if (error) return { error: explicarError(error) };
  return { prendas: data.map(filaAPrenda) };
}

// Las últimas ventas, de la más nueva a la más vieja, con sus renglones
async function leerVentasNube() {
  const { data, error } = await clienteNube
    .from("ventas")
    .select("numero:nro, creada, descuento_pct, subtotal, descuento, total, venta_renglones(nombre, precio, cantidad)") // Día 12: nro = número de ESTA boutique
    .order("nro", { ascending: false })
    .limit(30);
  if (error) return { error: explicarError(error) };
  return { ventas: data };
}

// ----- Escritura -----

// Registra la venta completa en la base. La función registrar_venta (esquema.sql)
// baja el stock y guarda la venta en UNA transacción: o se hace todo, o nada.
// idOperacion: lo genera la caja; si el mismo pedido llega dos veces, no se repite la venta.
async function registrarVentaNube(idOperacion, descuento, renglones) {
  const { data, error } = await clienteNube.rpc("registrar_venta", {
    p_id_operacion: idOperacion,
    p_descuento: descuento,
    p_renglones: renglones,
  });
  if (error) return { error: explicarError(error) };
  return { venta: data }; // { numero, total, creada, repetida }
}

// Guarda una prenda nueva (las reglas de la base solo permiten AGREGAR, no cambiar ni borrar)
async function altaPrendaNube(prenda) {
  const { error } = await clienteNube.from("prendas").insert({
    id: prenda.id,
    nombre: prenda.nombre,
    categoria: prenda.categoria,
    talle: prenda.talle,
    color: prenda.color,
    precio: prenda.precio,
    foto: prenda.foto,
    sku: prenda.sku,
    codigo_barras: prenda.codigoBarras, // Día 12: null si no tiene (es opcional)
    stock_minimo: prenda.stockMinimo,
    stock: prenda.stock,
  });
  if (!error) return {};
  if (error.code === "23505") {
    // 23505 = valor repetido: otra caja guardó el mismo SKU o código hace un momento
    return { error: { sinConexion: false, texto: "Ese SKU o código de barras ya existe en tu boutique (lo acaba de cargar otra sesión)." } };
  }
  return { error: explicarError(error) };
}

// ----- Compras y proveedores (Día 11) -----

// Los proveedores, por nombre
async function leerProveedoresNube() {
  const { data, error } = await clienteNube
    .from("proveedores")
    .select("id, nombre, ruc, telefono, contacto, observaciones")
    .order("nombre", { ascending: true });
  if (error) return { error: explicarError(error) };
  return { proveedores: data };
}

// Las compras, de la más nueva a la más vieja. En UN solo pedido trae también
// el proveedor (por la clave foránea compras.proveedor) y los renglones con su prenda
// (por compra_renglones.compra y compra_renglones.prenda_id). Es el "join" de SQL.
async function leerComprasNube() {
  const { data, error } = await clienteNube
    .from("compras")
    .select("numero:nro, fecha, factura, total, creada, proveedor, proveedores(nombre, ruc), " + // Día 12: nro por boutique
            "compra_renglones(prenda_id, cantidad, costo_unitario, subtotal, prendas(nombre, talle, color, sku))")
    .order("nro", { ascending: false })
    .limit(200);
  if (error) return { error: explicarError(error) };
  return { compras: data };
}

// INSERT de un proveedor nuevo. La base no deja repetir el RUC (unique).
async function altaProveedorNube(proveedor) {
  const { error } = await clienteNube.from("proveedores").insert(proveedor);
  if (!error) return {};
  if (error.code === "23505") {
    return { error: { sinConexion: false, texto: `Ya hay un proveedor con el RUC ${proveedor.ruc}.` } };
  }
  return { error: explicarError(error) };
}

// Registra la compra completa con la función registrar_compra (migracion-dia-11.sql):
// guarda la compra y sus renglones y SUBE el stock de cada prenda en UNA transacción.
// Si un renglón está mal, la base deshace todo: no queda la compra a medias ni stock cambiado.
// idOperacion: igual que en las ventas, evita que un doble clic cargue la compra dos veces.
async function registrarCompraNube(idOperacion, proveedor, fecha, factura, renglones) {
  const { data, error } = await clienteNube.rpc("registrar_compra", {
    p_id_operacion: idOperacion,
    p_proveedor: proveedor,
    p_fecha: fecha,
    p_factura: factura,
    p_renglones: renglones,
  });
  if (error) return { error: explicarError(error) };
  return { compra: data }; // { numero, total, repetida }
}

// ----- Tiempo real -----

// Supabase avisa por una conexión abierta (WebSocket) cada vez que cambia una prenda,
// se registra una venta o una compra, o se carga un proveedor, en CUALQUIER sesión. Así las otras pantallas se actualizan sin recargar.
// alCambiar: función que vuelve a leer los datos. alEstado: recibe true/false (conectado o no).
// Día 12: dueno = id de la cuenta. El filtro pide SOLO los cambios de esta boutique
// (además, Supabase revisa las reglas RLS antes de mandar cada aviso).
function escucharCambios(alCambiar, alEstado, dueno) {
  const deEstaBoutique = `dueno=eq.${dueno}`;
  return clienteNube
    .channel(`boutique-${dueno}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "prendas", filter: deEstaBoutique }, alCambiar)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "ventas", filter: deEstaBoutique }, alCambiar)
    // Día 11: compras nuevas (el stock que suben llega por "prendas") y proveedores nuevos
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "compras", filter: deEstaBoutique }, alCambiar)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "proveedores", filter: deEstaBoutique }, alCambiar)
    .subscribe((estado) => alEstado(estado === "SUBSCRIBED"));
}

function dejarDeEscuchar(canal) {
  if (canal) clienteNube.removeChannel(canal);
}
