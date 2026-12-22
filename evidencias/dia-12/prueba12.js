// Prueba del Día 12 (versión piloto) contra la base real, con cuentas NUEVAS:
// A (boutique nueva) en celular y compu, B (otra boutique) y la cuenta demo.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const crypto = require('crypto');
const URL_APP = process.argv[2] || 'http://127.0.0.1:8765/';
const EV = process.env.EV || 'ev/'; fs.mkdirSync(EV, { recursive: true });
let ok = 0, mal = 0;
const chequear = (c, t) => { c ? ok++ : mal++; console.log((c ? '  OK  ' : '  MAL ') + t); };
const limpio = (t) => t.replace(/\s+/g, ' ').trim();
const CLAVE_DEMO = fs.readFileSync('/tmp/claude-0/s/193683955448/scratchpad/d09/clave_demo.txt', 'utf8').trim();
const sello = Date.now().toString(36);
const A = { email: `piloto.a.${sello}@example.com`, clave: 'Pa-' + crypto.randomBytes(9).toString('base64url') };
const B = { email: `piloto.b.${sello}@example.com`, clave: 'Pb-' + crypto.randomBytes(9).toString('base64url') };
fs.appendFileSync('cuentas_prueba.txt', `${A.email} ${A.clave}\n${B.email} ${B.clave}\n`); // solo en el scratchpad

const PRENDAS = [
  { nombre: 'Vestido Lino', categoria: 'Vestido', talle: 'M', color: 'Blanco', precio: '250.000', sku: 'VL-M-BLA', codigo: '', min: '2', stock: '0' },
  { nombre: 'Blusa Seda', categoria: 'Blusa', talle: 'S', color: 'Rosa', precio: '180.000', sku: 'BS-S-ROS', codigo: '7790001000011', min: '2', stock: '1' },
  // mismo SKU que una prenda de la cuenta demo: en otra boutique se permite
  { nombre: 'Jean Mom', categoria: 'Jean', talle: '38', color: 'Negro', precio: '230.000', sku: 'JM-38-NEG', codigo: '', min: '1', stock: '0' },
];

function nuevaPagina(ctx) {
  return ctx.newPage().then((p) => {
    p.errores = []; p.setDefaultTimeout(12000);
    p.on('pageerror', (e) => p.errores.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') p.errores.push(m.text()); });
    return p;
  });
}
async function entrar(p, cuenta) {
  await p.goto(URL_APP);
  await p.fill('#acceso-email', cuenta.email);
  await p.fill('#acceso-clave', cuenta.clave);
  await p.click('#entrar');
}
async function esperarTiempoReal(p) {
  await p.waitForSelector('text=/cambios en tiempo real/', { timeout: 15000 });
  await p.waitForTimeout(600);
}
const stockDe = (p, sku) => p.evaluate((s) => prendasNube.find((x) => x.sku === s)?.stock, sku);
async function crearCuenta(p, cuenta, nombreBoutique) {
  await p.goto(URL_APP);
  await p.click('#acceso-modo');
  await p.fill('#acceso-email', cuenta.email);
  await p.fill('#acceso-clave', cuenta.clave);
  await p.fill('#acceso-clave2', cuenta.clave);
  await p.click('#entrar');
  await p.waitForSelector('#form-boutique:visible', { timeout: 15000 });
  await p.fill('#boutique-nombre', nombreBoutique);
  await p.click('#guardar-boutique');
  await p.waitForSelector('.pestanas:visible');
}

(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } });
  const compu = await nuevaPagina(await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }));
  const celu = await nuevaPagina(await b.newContext({ ...devices['Pixel 7'] }));

  // ---------- 1. Crear cuenta: errores del formulario ----------
  await compu.goto(URL_APP);
  await compu.screenshot({ path: EV + '01-acceso-compu.png' });
  await compu.click('#acceso-modo');
  chequear(limpio(await compu.innerText('#titulo-acceso')) === 'Crear cuenta' && await compu.isVisible('#acceso-clave2'), '«Crear una cuenta» cambia el formulario (título y «Repetí la contraseña»)');
  await compu.fill('#acceso-email', A.email);
  await compu.fill('#acceso-clave', 'corta');
  await compu.fill('#acceso-clave2', 'corta');
  await compu.click('#entrar');
  chequear(/al menos 8/.test(await compu.innerText('#mensaje-acceso')), 'contraseña de 5 letras → «al menos 8 caracteres»');
  await compu.fill('#acceso-clave', A.clave);
  await compu.fill('#acceso-clave2', A.clave + 'x');
  await compu.click('#entrar');
  chequear(/no son iguales/.test(await compu.innerText('#mensaje-acceso')), 'contraseñas distintas → «no son iguales»');
  await compu.fill('#acceso-email', 'ana.boutique');
  await compu.fill('#acceso-clave2', A.clave);
  await compu.click('#entrar');
  chequear(/Revisá el email/.test(await compu.innerText('#mensaje-acceso')), 'email sin @ → «Revisá el email»');

  // ---------- 2. Crear la cuenta A y configurar la boutique ----------
  await compu.fill('#acceso-email', A.email);
  await compu.fill('#acceso-clave2', A.clave);
  await compu.screenshot({ path: EV + '02-crear-cuenta-compu.png' });
  await compu.click('#entrar');
  await compu.waitForSelector('#form-boutique:visible', { timeout: 15000 }).catch(() => {});
  const visibleBoutique = await compu.isVisible('#form-boutique');
  chequear(visibleBoutique, 'cuenta creada → aparece «Bienvenida: configurá tu boutique»' + (visibleBoutique ? '' : ` (mensaje: ${await compu.innerText('#mensaje-acceso').catch(() => '')})`));
  if (!visibleBoutique) { console.log(`\n${ok} OK, ${mal} MAL`); await b.close(); return; }
  chequear(!(await compu.isVisible('.pestanas')) && !(await compu.isVisible('#carrito')), 'mientras no configura la boutique, no se ven las pestañas ni la caja');
  await compu.click('#guardar-boutique');
  chequear(/Falta el nombre/.test(await compu.innerText('#mensaje-boutique')), 'sin nombre → «Falta el nombre de la boutique»');
  await compu.fill('#boutique-nombre', 'Boutique Aurora (prueba)');
  await compu.fill('#boutique-ruc', '8005555');
  await compu.click('#guardar-boutique');
  chequear(/RUC va con/.test(await compu.innerText('#mensaje-boutique')), 'RUC sin guion → error (y se puede dejar vacío)');
  await compu.fill('#boutique-ruc', '80055555-1');
  await compu.fill('#boutique-telefono', '0981 222 333');
  await compu.fill('#boutique-direccion', 'Av. España 1234, Asunción');
  await compu.screenshot({ path: EV + '03-configurar-boutique-compu.png' });
  await compu.click('#guardar-boutique');
  await compu.waitForSelector('.pestanas:visible', { timeout: 15000 });
  await esperarTiempoReal(compu);
  chequear(/Boutique Aurora \(prueba\)/i.test(await compu.innerText('.etiqueta')), 'el encabezado dice «BoutiqueControl / Boutique Aurora (prueba)»');
  const vacia = await compu.evaluate(() => [prendasNube.length, ventasNube.length, proveedoresNube.length, comprasNube.length]);
  chequear(vacia.every((n) => n === 0), `la boutique nueva empieza VACÍA (prendas, ventas, proveedores, compras = ${vacia.join(', ')}): no ve los datos de la demo`);
  chequear(await compu.isVisible('#primeros-pasos') && await compu.locator('#lista-primeros-pasos li.hecho').count() === 1, '«Primeros pasos» visible, con el paso 1 hecho');
  await compu.screenshot({ path: EV + '04-primeros-pasos-compu.png' });

  // ---------- 3. Cargar prendas desde cero ----------
  await compu.click('#lista-primeros-pasos .ir-paso[data-ir="inventario"]');
  for (const pr of PRENDAS) {
    await compu.fill('#alta-nombre', pr.nombre); await compu.fill('#alta-categoria', pr.categoria);
    await compu.fill('#alta-talle', pr.talle); await compu.fill('#alta-color', pr.color);
    await compu.fill('#alta-precio', pr.precio); await compu.fill('#alta-sku', pr.sku);
    await compu.fill('#alta-codigo', pr.codigo); await compu.fill('#alta-stock-minimo', pr.min);
    await compu.fill('#alta-stock', pr.stock);
    await compu.click('#guardar-prenda');
    await compu.waitForFunction((s) => prendasNube.some((x) => x.sku === s), pr.sku, { timeout: 10000 });
  }
  chequear(await compu.evaluate(() => prendasNube.length) === 3, '3 prendas cargadas (una SIN código de barras, otra con el mismo SKU que la demo)');
  // SKU repetido dentro de la MISMA boutique: no
  await compu.fill('#alta-nombre', 'Copia'); await compu.fill('#alta-categoria', 'X'); await compu.fill('#alta-talle', 'S');
  await compu.fill('#alta-color', 'Rojo'); await compu.fill('#alta-precio', '1.000'); await compu.fill('#alta-sku', 'VL-M-BLA');
  await compu.fill('#alta-stock-minimo', '0'); await compu.fill('#alta-stock', '0');
  await compu.click('#guardar-prenda');
  chequear(/Ya hay una prenda con el SKU VL-M-BLA/.test(await compu.innerText('#mensaje-alta')), 'SKU repetido en la misma boutique → rechazado');
  await compu.evaluate(() => formAlta.reset());

  // ---------- 4. El celular (misma cuenta) ----------
  await entrar(celu, A);
  await esperarTiempoReal(celu);
  chequear(await celu.evaluate(() => prendasNube.length) === 3, 'el celular (misma cuenta) ve las 3 prendas');

  // ---------- 5. Proveedor (mismo RUC que uno de la demo: en otra boutique se permite) ----------
  await compu.click('.pestana[data-ir="proveedores"]');
  await compu.fill('#proveedor-nombre', 'Textiles del Este S.A.');
  await compu.fill('#proveedor-ruc', '80012345-6');
  await compu.fill('#proveedor-telefono', '061 500 100');
  await compu.fill('#proveedor-contacto', 'Marta (ventas)');
  await compu.click('#guardar-proveedor');
  await compu.waitForFunction(() => proveedoresNube.length === 1, null, { timeout: 10000 });
  chequear(true, 'proveedor cargado con el RUC 80012345-6 (la demo tiene uno igual: cada boutique tiene los suyos)');
  const idProv = await compu.evaluate(() => proveedoresNube[0].id);
  await celu.waitForFunction(() => proveedoresNube.length === 1, null, { timeout: 8000 })
    .then(() => chequear(true, 'el celular ve el proveedor nuevo sin recargar'), () => chequear(false, 'proveedor en el celular'));

  // ---------- 6. Compra a DOS costos distintos de la misma prenda (corrección del día 11) ----------
  const ids = await celu.evaluate(() => Object.fromEntries(prendasNube.map((p) => [p.sku, p.id])));
  await celu.click('.pestana[data-ir="compra"]');
  await celu.selectOption('#compra-proveedor', String(idProv));
  await celu.fill('#compra-factura', '001-001-0000501');
  const renglones = [['VL-M-BLA', 5, '100.000'], ['VL-M-BLA', 3, '110.000'], ['BS-S-ROS', 4, '60.000'], ['VL-M-BLA', 2, '100.000']];
  for (const [sku, cant, costo] of renglones) {
    await celu.selectOption('#compra-prenda', ids[sku]);
    await celu.fill('#compra-cantidad', String(cant));
    await celu.fill('#compra-costo', costo);
    await celu.click('#agregar-renglon-compra');
  }
  const filas = await celu.locator('#compra-renglones tr').allInnerTexts();
  chequear(filas.length === 3, `3 renglones: Vestido a 100.000 (5 + 2 = 7, se juntan), Vestido a 110.000 (3, aparte) y Blusa (4)`);
  const stockCol = await celu.locator('#compra-renglones td[data-titulo="Stock"]').allInnerTexts();
  chequear(limpio(stockCol.join(' | ')) === '0 → 7 | 7 → 10 | 1 → 5', `columna Stock encadenada: ${limpio(stockCol.join(' | '))}`);
  const totalTexto = limpio(await celu.innerText('#compra-total'));
  chequear(/1\.270\.000/.test(totalTexto), `total = 7×100.000 + 3×110.000 + 4×60.000 = Gs. 1.270.000 (${totalTexto})`);
  await celu.screenshot({ path: EV + '05-compra-dos-costos-celu.png', fullPage: true });
  await celu.evaluate(() => {
    window._llamadas = []; const original = registrarCompraNube; window._originalCompra = original;
    registrarCompraNube = async (...a) => { window._llamadas.push(a); return original(...a); };
  });
  await celu.dblclick('#confirmar-compra');
  await celu.waitForSelector('#estado-compra.exito', { timeout: 15000 });
  const textoCompra = limpio(await celu.innerText('#estado-compra'));
  console.log('    ' + textoCompra);
  chequear(/Compra N° 1 confirmada/.test(textoCompra), 'es la Compra N° 1 de esta boutique (numeración propia)');
  chequear(/Vestido Lino \(talle M\) 0 → 10/.test(textoCompra) && /Blusa Seda \(talle S\) 1 → 5/.test(textoCompra), 'aviso: Vestido 0 → 10 y Blusa 1 → 5');
  chequear(await celu.evaluate(() => window._llamadas.length) === 1, 'doble clic en «Confirmar compra» → un solo envío');
  const rep = await celu.evaluate(async () => (await window._originalCompra(...window._llamadas[0])).compra);
  chequear(rep?.repetida === true && rep.numero === 1, 'reenvío del mismo pedido → «repetida», sigue la N° 1');
  const detalle = await celu.evaluate(async () => (await clienteNube.from('compra_renglones').select('cantidad, costo_unitario, subtotal').order('id')).data);
  chequear(JSON.stringify(detalle.map((r) => [r.cantidad, r.costo_unitario, r.subtotal])) === JSON.stringify([[7, 100000, 700000], [3, 110000, 330000], [4, 60000, 240000]]),
    'en la base quedan 3 renglones con su costo y subtotal: 7×100.000, 3×110.000, 4×60.000');
  await compu.click('.pestana[data-ir="inventario"]');
  await compu.waitForFunction(() => prendasNube.find((p) => p.sku === 'VL-M-BLA').stock === 10 && prendasNube.find((p) => p.sku === 'BS-S-ROS').stock === 5, null, { timeout: 10000 })
    .then(() => chequear(true, 'la compu ve el stock nuevo sin recargar (Vestido 10, Blusa 5)'), () => chequear(false, 'stock en la compu'));
  await compu.screenshot({ path: EV + '06-inventario-despues-compra-compu.png', fullPage: true });

  // ---------- 7. Buscar y vender en la compu; el celular ve el stock ----------
  await compu.click('.pestana[data-ir="venta"]');
  await compu.fill('#buscar', 'vest');
  chequear(await compu.locator('.tarjeta-prenda:visible').count() === 1, 'buscar «vest» → 1 tarjeta (Vestido Lino)');
  await compu.locator('.tarjeta-prenda:visible').click();
  await compu.locator('.tarjeta-prenda:visible').click();
  await compu.fill('#buscar', 'blu');
  await compu.locator('.tarjeta-prenda:visible').click();
  await compu.fill('#descuento', '10');
  await compu.click('button.aplicar');
  await compu.evaluate(() => {
    window._ventas = []; const original = registrarVentaNube;
    registrarVentaNube = async (...a) => { window._ventas.push(a); return original(...a); };
  });
  await compu.locator('#confirmar-venta').dblclick();
  await compu.waitForSelector('#estado-venta.exito', { timeout: 15000 });
  const textoVenta = limpio(await compu.innerText('#estado-venta'));
  console.log('    ' + textoVenta);
  chequear(/Venta N° 1 confirmada/.test(textoVenta) && /612\.000/.test(textoVenta), 'Venta N° 1: (2×250.000 + 180.000) − 10% = Gs. 612.000');
  chequear(await compu.evaluate(() => window._ventas.length) === 1, 'doble clic en «Confirmar venta» → un solo envío');
  await celu.click('.pestana[data-ir="inventario"]');
  await celu.waitForFunction(() => prendasNube.find((p) => p.sku === 'VL-M-BLA').stock === 8 && prendasNube.find((p) => p.sku === 'BS-S-ROS').stock === 4, null, { timeout: 10000 })
    .then(() => chequear(true, 'el celular ve el stock bajar sin recargar (Vestido 10 → 8, Blusa 5 → 4)'), () => chequear(false, 'stock en el celular después de la venta'));
  // Comprobante con los datos de la boutique, en PDF
  const comp = limpio(await compu.innerText('#comprobante'));
  chequear(/Boutique Aurora \(prueba\) · RUC 80055555-1 · Tel\. 0981 222 333/.test(comp) && /N° 1/.test(comp), 'el comprobante muestra la boutique, RUC, teléfono y la Venta N° 1');
  await compu.locator('#comprobante').scrollIntoViewIfNeeded();
  await compu.screenshot({ path: EV + '07-venta-y-comprobante-compu.png' });
  await compu.emulateMedia({ media: 'print' });
  await compu.pdf({ path: EV + '08-comprobante-venta-1.pdf', format: 'A4' }).catch(() => {});
  await compu.emulateMedia({ media: 'screen' });
  chequear(fs.existsSync(EV + '08-comprobante-venta-1.pdf'), 'comprobante guardado en PDF (08-comprobante-venta-1.pdf)');

  // ---------- 8. Movimientos y alertas ----------
  await compu.click('.pestana[data-ir="ventas"]');
  await compu.waitForFunction(() => ventasNube.length === 1, null, { timeout: 8000 }).catch(() => {});
  chequear(/N° 1 · Gs\. 612\.000/.test(limpio(await compu.innerText('#historial-ventas'))), 'Historial ventas: N° 1 · Gs. 612.000');
  await compu.click('.pestana[data-ir="compras"]');
  await compu.fill('#filtro-producto', 'vestido');
  chequear(await compu.locator('.compra-item').count() === 1, 'Historial compras con filtro «vestido» → la compra N° 1');
  await compu.locator('.compra-item summary').first().click();
  chequear(await compu.locator('.compra-item tbody tr').count() === 3, 'el detalle muestra los 3 renglones (dos costos del Vestido)');
  await compu.screenshot({ path: EV + '09-historial-compras-compu.png' });
  await compu.click('.pestana[data-ir="inventario"]');
  const alertas = limpio(await compu.innerText('#alertas'));
  chequear(/Jean Mom/.test(alertas), 'alerta de reposición: Jean Mom 38 está agotado (stock 0)');
  await compu.waitForSelector('#primeros-pasos', { state: 'hidden', timeout: 5000 }).catch(() => {});
  chequear(!(await compu.isVisible('#primeros-pasos')), 'con los 5 pasos hechos, «Primeros pasos» desaparece');
  await compu.screenshot({ path: EV + '10-alertas-compu.png' });

  // ---------- 9. Otra boutique (B) y la demo: datos separados ----------
  const otra = await nuevaPagina(await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }));
  await crearCuenta(otra, B, 'Boutique Brisa (prueba)');
  await esperarTiempoReal(otra);
  const datosB = await otra.evaluate(() => [prendasNube.length, ventasNube.length, proveedoresNube.length, comprasNube.length]);
  chequear(datosB.every((n) => n === 0), `la boutique B no ve NADA de A (${datosB.join(', ')})`);
  const directo = await otra.evaluate(async () => [(await clienteNube.from('prendas').select('id')).data.length]);
  chequear(directo[0] === 0, 'B pidiendo TODAS las prendas directo a la base → 0 filas (lo frena RLS, no la pantalla)');
  const ataque = await otra.evaluate(async (id) => {
    const v = await clienteNube.rpc('registrar_venta', { p_id_operacion: crypto.randomUUID(), p_descuento: 0, p_renglones: [{ prenda_id: id, nombre: 'x', precio: 1, cantidad: 1 }] });
    const c = await clienteNube.from('prendas').update({ stock: 999 }).eq('id', id).select();
    return [v.error?.message ?? 'aceptada', c.error?.message ?? `actualizó ${c.data.length}`];
  }, ids['VL-M-BLA']);
  chequear(/no existe/.test(ataque[0]) && !/actualizó [1-9]/.test(ataque[1]), `B intenta vender / cambiar el stock de una prenda de A → rechazado (${ataque.join(' · ')})`);
  chequear(await stockDe(compu, 'VL-M-BLA') === 8, 'el stock del Vestido de A sigue en 8');
  await otra.screenshot({ path: EV + '11-boutique-b-vacia-compu.png' });
  await otra.click('#salir'); await otra.waitForSelector('#form-acceso:visible');
  chequear(await otra.evaluate(async () => (await sesionActual()) === null), '«Salir» cierra la sesión de verdad');
  await entrar(otra, { email: 'caja.demo@example.com', clave: CLAVE_DEMO });
  await esperarTiempoReal(otra);
  const demo = await otra.evaluate(() => [prendasNube.length, prendasNube.some((p) => p.sku === 'VL-M-BLA'), document.querySelector('.etiqueta').innerText]);
  chequear(demo[0] >= 7 && !demo[1], `la cuenta demo conserva sus ${demo[0]} prendas y no ve las de A`);
  chequear(/Ana Lucía/i.test(demo[2]), `la demo quedó como «${limpio(demo[2])}»`);

  // ---------- 10. Salir y entrar con otra cuenta en el mismo equipo: no queda nada ----------
  await celu.click('.pestana[data-ir="venta"]');
  await celu.fill('#buscar', 'vest');
  await celu.locator('.tarjeta-prenda:visible').tap();
  await celu.click('.pestana[data-ir="compra"]'); await celu.fill('#compra-factura', 'BORRADOR-A');
  await celu.click('#salir'); await celu.waitForSelector('#form-acceso:visible');
  const restos = await celu.evaluate(() => {
    const todo = document.body.textContent + ' ' + [...document.querySelectorAll('input')].map((i) => i.value).join(' ');
    return ['Vestido Lino', 'Blusa Seda', 'Textiles del Este S.A. (', 'RUC 80012345-6', 'Aurora (prueba)', '612.000', 'BORRADOR-A', '0000501'].filter((t) => todo.includes(t));
  });
  chequear(restos.length === 0, 'después de «Salir» no queda ningún dato de A en la página, ni oculto' + (restos.length ? ': ' + restos.join(', ') : ''));
  chequear(await compu.evaluate(async () => !(await clienteNube.auth.getUser()).error), 'salir en el celular NO cierra la sesión de la compu');
  await entrar(celu, B);
  await esperarTiempoReal(celu);
  const quedo = await celu.evaluate(() => [carrito.length, prendasNube.length, document.querySelector('.etiqueta').innerText]);
  chequear(quedo[0] === 0 && quedo[1] === 0 && /Brisa/i.test(quedo[2]), 'salir de A y entrar con B en el mismo celular → carrito vacío y datos de B');

  // ---------- 11. Mi boutique: cambiar un dato ----------
  await compu.click('.pestana[data-ir="boutique"]');
  await compu.fill('#boutique-telefono', '0981 444 555');
  await compu.click('#guardar-boutique');
  await compu.waitForSelector('#mensaje-boutique.exito');
  chequear(/Tel\. 0981 444 555/.test(await compu.innerText('#comprobante-boutique')), 'Mi boutique → cambiar el teléfono → el comprobante lo muestra');
  await compu.screenshot({ path: EV + '12-mi-boutique-compu.png' });

  const errores = [...compu.errores, ...celu.errores, ...otra.errores].filter((e) => !/status of (40[0-9]|500)/.test(e)); // rechazos provocados a propósito (500 = P0002, prenda ajena)
  chequear(errores.length === 0, 'sin errores en la consola' + (errores.length ? ': ' + errores.join(' | ') : ''));
  console.log(`\nCuentas de prueba: ${A.email}, ${B.email}`);
  console.log(`${ok} OK, ${mal} MAL`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
