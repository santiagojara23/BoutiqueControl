// Prueba obligatoria del Día 11 contra la base real (Supabase), con dos equipos:
// celular (Pixel 7) carga proveedores, compras y una venta; la compu mira el stock en tiempo real.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const URL_APP = process.argv[2] || 'http://127.0.0.1:8765/';
const EV = 'ev/'; fs.mkdirSync(EV, { recursive: true });
let ok = 0, mal = 0;
const chequear = (c, t) => { c ? ok++ : mal++; console.log((c ? '  OK  ' : '  MAL ') + t); };
const limpio = t => t.replace(/\s+/g, ' ').trim();
const CLAVE = fs.readFileSync('../d09/clave_demo.txt', 'utf8').trim();
const PROVEEDORES = [
  { nombre: 'Textiles del Este S.A.', ruc: '80012345-6', tel: '061 500 100', contacto: 'Marta Benítez (ventas)', obs: 'Entrega los martes' },
  { nombre: 'Confecciones Asunción SRL', ruc: '80023456-7', tel: '021 600 200', contacto: 'Jorge Ríos', obs: 'Pago a 30 días' },
  { nombre: 'Lencería Guaraní', ruc: '80034567-8', tel: '0981 300 300', contacto: 'Lucía Acosta', obs: '' },
];
const COMPRAS = [
  { prov: 0, factura: '001-001-0001101', fecha: '2026-12-19', items: [['Blusa Seda', 10], ['Vestido Floreado', 6], ['Pollera Plisada', 8], ['Short Jean', 12]] },
  { prov: 1, factura: '002-001-0000457', fecha: '2026-12-20', items: [['Remera Básica', 15], ['Buzo Canguro', 5], ['Pijama Corto', 7], ['Gorra Visera', 9]] },
  { prov: 2, factura: '001-003-0000088', fecha: null, items: [['Bombacha Encaje', 10], ['Anatómico Nocturno', 12], ['Medias Soquete x3', 20], ['Bikini Triángulo', 6]] },
];
const VENTA = [['Bombacha Encaje', 2], ['Blusa Seda', 1], ['Remera Básica', 3]];

async function entrar(ctx) {
  const p = await ctx.newPage();
  p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.errores.push(m.text()); });
  await p.goto(URL_APP);
  await p.fill('#acceso-email', 'caja.demo@example.com');
  await p.fill('#acceso-clave', CLAVE);
  await p.click('#entrar');
  await p.waitForSelector('.tarjeta-prenda .prenda-stock');
  await p.waitForSelector('text=/cambios en tiempo real/', { timeout: 15000 });
  await p.waitForTimeout(800);
  return p;
}
const stocks = (p) => p.evaluate(() => Object.fromEntries(prendasNube.map(x => [x.nombre, { id: x.id, stock: x.stock, precio: x.precio, min: x.stockMinimo }])));
const cuantasCompras = (p) => p.evaluate(async () => (await clienteNube.from('compras').select('numero', { count: 'exact', head: true })).count);

(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } });
  const celu = await entrar(await b.newContext({ ...devices['Pixel 7'] }));
  const compu = await entrar(await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }));
  await compu.click('.pestana[data-ir="inventario"]');

  // ---------- 0. Stock ANTES ----------
  const antes = await stocks(celu);
  const nombres = [...new Set(COMPRAS.flatMap(c => c.items.map(i => i[0])))];
  chequear(nombres.every(n => antes[n]), `los ${nombres.length} productos existen en el catálogo`);
  chequear(nombres.length >= 10, `la prueba usa ${nombres.length} productos distintos (≥ 10)`);
  console.log('  stock antes:', nombres.map(n => `${n}=${antes[n].stock}`).join(', '));
  const comprasAntes = await cuantasCompras(celu);
  await compu.screenshot({ path: EV + '01-inventario-antes-compu.png' });

  // ---------- 1. Tres proveedores ----------
  await celu.click('.pestana[data-ir="proveedores"]');
  // RUC mal escrito: lo frena la pantalla
  await celu.fill('#proveedor-nombre', 'Prueba RUC');
  await celu.fill('#proveedor-ruc', '8001234');
  await celu.click('#guardar-proveedor');
  chequear(/guion/.test(await celu.innerText('#mensaje-proveedor')), 'RUC sin guion → error en pantalla');
  await celu.fill('#proveedor-nombre', '');
  for (const pr of PROVEEDORES) {
    const existe = await celu.evaluate(r => proveedoresNube.some(p => p.ruc === r), pr.ruc);
    if (existe) { console.log('  (ya existía ' + pr.nombre + ')'); continue; }
    await celu.fill('#proveedor-nombre', pr.nombre);
    await celu.fill('#proveedor-ruc', pr.ruc);
    await celu.fill('#proveedor-telefono', pr.tel);
    await celu.fill('#proveedor-contacto', pr.contacto);
    await celu.fill('#proveedor-observaciones', pr.obs);
    await celu.click('#guardar-proveedor');
    await celu.waitForFunction(r => proveedoresNube.some(p => p.ruc === r), pr.ruc);
  }
  chequear((await celu.locator('.proveedor').count()) >= 3, `hay ${await celu.locator('.proveedor').count()} proveedores en la lista`);
  // RUC repetido
  await celu.fill('#proveedor-nombre', 'Copia');
  await celu.fill('#proveedor-ruc', PROVEEDORES[0].ruc);
  await celu.click('#guardar-proveedor');
  chequear(/Ya hay un proveedor/.test(await celu.innerText('#mensaje-proveedor')), 'RUC repetido → «Ya hay un proveedor con el RUC…»');
  await celu.fill('#proveedor-nombre', ''); await celu.fill('#proveedor-ruc', '');
  await celu.screenshot({ path: EV + '02-proveedores-celu.png', fullPage: true });
  const idsProv = await celu.evaluate(rucs => rucs.map(r => proveedoresNube.find(p => p.ruc === r).id), PROVEEDORES.map(p => p.ruc));
  // ¿llegaron por tiempo real a la compu?
  await compu.waitForFunction(n => proveedoresNube.length >= n, 3, { timeout: 8000 }).then(() => chequear(true, 'la compu ve los proveedores nuevos sin recargar'), () => chequear(false, 'la compu ve los proveedores nuevos'));

  // ---------- 2. Errores en la carga de la compra (pantalla) ----------
  await celu.click('.pestana[data-ir="compra"]');
  await celu.selectOption('#compra-prenda', antes['Blusa Seda'].id);
  await celu.fill('#compra-cantidad', '-3');
  await celu.fill('#compra-costo', '0');
  await celu.click('#agregar-renglon-compra');
  const err = await celu.innerText('#mensaje-compra');
  chequear(/negativa/.test(err) && /mayor a cero/.test(err), 'cantidad -3 y costo 0 → la pantalla no los agrega');
  await celu.screenshot({ path: EV + '03-compra-invalida-celu.png' });
  chequear((await celu.locator('#compra-renglones tr').count()) === 0, 'la compra sigue vacía');

  // ---------- 3. Las tres compras ----------
  const t0 = Date.now();
  const numeros = [];
  for (const [k, c] of COMPRAS.entries()) {
    await celu.selectOption('#compra-proveedor', String(idsProv[c.prov]));
    if (c.fecha) await celu.fill('#compra-fecha', c.fecha); else await celu.fill('#compra-fecha', await celu.evaluate(() => hoyLocal()));
    await celu.fill('#compra-factura', c.factura);
    for (const [n, cant] of c.items) {
      await celu.selectOption('#compra-prenda', antes[n].id);
      await celu.fill('#compra-cantidad', String(cant));
      const costo = Math.round(antes[n].precio * 0.45 / 1000) * 1000;
      await celu.fill('#compra-costo', costo.toLocaleString('es-PY'));
      await celu.click('#agregar-renglon-compra');
    }
    chequear((await celu.locator('#compra-renglones tr').count()) === c.items.length, `compra ${k + 1}: ${c.items.length} renglones en la tabla`);
    if (k === 2) {
      await celu.locator('#compra-renglones tr', { hasText: 'Bombacha Encaje' }).scrollIntoViewIfNeeded();
      await celu.screenshot({ path: EV + '04-compra-antes-de-confirmar-celu.png', fullPage: true });
      // Doble confirmación: se registra cuántas veces se llama a la nube y con qué id
      await celu.evaluate(() => {
        window._llamadas = [];
        const original = registrarCompraNube;
        window._original = original;
        registrarCompraNube = async (...args) => { window._llamadas.push(args); return original(...args); };
      });
      await celu.dblclick('#confirmar-compra');
    } else {
      await celu.click('#confirmar-compra');
    }
    await celu.waitForSelector('#estado-compra.exito', { timeout: 15000 });
    const texto = await celu.innerText('#estado-compra');
    console.log('   ', limpio(texto));
    numeros.push(Number(texto.match(/N° (\d+)/)[1]));
    if (k === 2) await celu.screenshot({ path: EV + '05-compra-confirmada-celu.png' });
  }
  console.log(`  (tres compras cargadas por el robot en ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  chequear(await celu.evaluate(() => window._llamadas.length) === 1, 'doble clic en «Confirmar compra» → un solo envío a la nube');

  // Mismo pedido otra vez (como si se reintentara después de un corte): la nube lo reconoce
  const repetida = await celu.evaluate(async () => { const r = await window._original(...window._llamadas[0]); return r.compra; });
  chequear(repetida && repetida.repetida === true && repetida.numero === numeros[2], `reenvío del mismo id_operacion → repetida, sigue siendo la N° ${numeros[2]}`);
  chequear(await cuantasCompras(celu) === comprasAntes + 3, `en la base hay exactamente 3 compras más (${comprasAntes} → ${comprasAntes + 3})`);

  // ---------- 4. Stock nuevo, visto desde la COMPU (sin recargar) ----------
  const esperado = {};
  for (const c of COMPRAS) for (const [n, cant] of c.items) esperado[n] = antes[n].stock + cant;
  await compu.waitForFunction(e => Object.entries(e).every(([n, s]) => prendasNube.find(p => p.nombre === n).stock === s), esperado, { timeout: 10000 })
    .then(() => chequear(true, 'la compu muestra el stock nuevo de los 12 productos sin recargar'), () => chequear(false, 'stock nuevo en la compu'));
  const filaBomb = limpio(await compu.locator('#catalogo-filas tr', { hasText: 'Bombacha Encaje' }).locator('td').last().innerText());
  chequear(filaBomb === String(esperado['Bombacha Encaje']), `Bombacha Encaje en el catálogo de la compu: ${antes['Bombacha Encaje'].stock} + 10 = ${filaBomb}`);
  console.log('  stock después:', nombres.map(n => `${n}=${esperado[n]}`).join(', '));
  await compu.locator('#catalogo-filas tr', { hasText: 'Bombacha Encaje' }).scrollIntoViewIfNeeded();
  await compu.screenshot({ path: EV + '06-catalogo-despues-compu.png' });

  // ---------- 5. Compra inválida directo a la nube: no cambia NADA ----------
  const sAntesInv = await stocks(celu); const nAntesInv = await cuantasCompras(celu);
  const inval = await celu.evaluate(async ([prov, a, b2]) => {
    const r1 = await registrarCompraNube(crypto.randomUUID(), prov, hoyLocal(), 'F-INVALIDA-1',
      [{ prenda_id: a, cantidad: 5, costo_unitario: 1000 }, { prenda_id: b2, cantidad: -3, costo_unitario: 1000 }]);
    const r2 = await registrarCompraNube(crypto.randomUUID(), prov, hoyLocal(), 'F-INVALIDA-2',
      [{ prenda_id: a, cantidad: 5, costo_unitario: 1000 }, { prenda_id: 'no-existe', cantidad: 1, costo_unitario: 1000 }]);
    const r3 = await registrarCompraNube(crypto.randomUUID(), prov, '2026-12-19', '001-001-0001101',
      [{ prenda_id: a, cantidad: 5, costo_unitario: 1000 }]);
    return [r1.error?.texto, r2.error?.texto, r3.error?.texto];
  }, [idsProv[0], antes['Short Jean'].id, antes['Gorra Visera'].id]);
  console.log('   ', inval.join(' | '));
  chequear(inval.every(Boolean), 'las 3 compras inválidas (cantidad negativa, prenda inexistente, factura repetida) fueron rechazadas');
  const sDespInv = await stocks(celu);
  chequear(sDespInv['Short Jean'].stock === sAntesInv['Short Jean'].stock && sDespInv['Gorra Visera'].stock === sAntesInv['Gorra Visera'].stock,
    `el stock no cambió (Short Jean sigue en ${sDespInv['Short Jean'].stock}, aunque su renglón era válido)`);
  chequear(await cuantasCompras(celu) === nAntesInv, 'no se guardó ninguna compra a medias');
  // Factura repetida desde la pantalla
  await celu.selectOption('#compra-proveedor', String(idsProv[0]));
  await celu.fill('#compra-factura', '001-001-0001101');
  await celu.selectOption('#compra-prenda', antes['Short Jean'].id);
  await celu.fill('#compra-cantidad', '1'); await celu.fill('#compra-costo', '1.000');
  await celu.click('#agregar-renglon-compra');
  await celu.fill('#compra-fecha', '2026-12-19');
  await celu.click('#confirmar-compra');
  chequear(/ya está cargada/.test(await celu.innerText('#estado-compra')), 'factura repetida en la pantalla → «ya está cargada»');
  await celu.click('#limpiar-compra'); await celu.fill('#compra-factura', '');

  // ---------- 6. Historial con filtros ----------
  await compu.click('.pestana[data-ir="compras"]');
  await compu.waitForTimeout(300);
  const total = await compu.locator('.compra-item').count();
  await compu.selectOption('#filtro-proveedor', String(idsProv[2]));
  chequear(await compu.locator('.compra-item').count() >= 1 && (await compu.locator('.compra-item').allInnerTexts()).every(t => t.includes('Lencería Guaraní')), 'filtro por proveedor');
  await compu.selectOption('#filtro-proveedor', '');
  await compu.fill('#filtro-producto', 'pollera');
  chequear((await compu.locator('.compra-item').count()) >= 1 && (await compu.locator('.compra-item').count()) < total, `filtro por producto «pollera» (${await compu.locator('.compra-item').count()} de ${total})`);
  await compu.fill('#filtro-producto', '');
  await compu.fill('#filtro-factura', '0000457');
  chequear(await compu.locator('.compra-item').count() === 1, 'filtro por factura «0000457» → 1 compra');
  await compu.fill('#filtro-factura', '');
  await compu.fill('#filtro-desde', '2026-12-20'); await compu.fill('#filtro-hasta', '2026-12-20');
  chequear((await compu.locator('.compra-item').allInnerTexts()).every(t => t.includes('20/12/2026')) && await compu.locator('.compra-item').count() >= 1, 'filtro por fecha 20/12/2026');
  await compu.click('#limpiar-filtros'); await compu.waitForTimeout(100);
  chequear(await compu.locator('.compra-item').count() === total, 'Quitar filtros → vuelven todas');
  await compu.locator(`.compra-item[data-numero="${numeros[2]}"] summary`).click();
  chequear((await compu.locator(`.compra-item[data-numero="${numeros[2]}"] tbody tr`).count()) === 4, `el detalle de la compra N° ${numeros[2]} muestra sus 4 prendas`);
  await compu.screenshot({ path: EV + '07-historial-compras-compu.png' });

  // ---------- 7. Venta de productos comprados y stock final ----------
  await celu.click('.pestana[data-ir="venta"]');
  for (const [n, cant] of VENTA) {
    await celu.fill('#buscar', n);
    for (let i = 0; i < cant; i++) await celu.locator('.tarjeta-prenda:visible', { hasText: n }).first().tap();
  }
  await celu.locator('#confirmar-venta').scrollIntoViewIfNeeded();
  await celu.click('#confirmar-venta');
  await celu.waitForSelector('#estado-venta.exito', { timeout: 15000 });
  console.log('   ', limpio(await celu.innerText('#estado-venta')));
  const final = {}; for (const n of nombres) final[n] = esperado[n];
  for (const [n, cant] of VENTA) final[n] -= cant;
  await compu.click('.pestana[data-ir="inventario"]');
  await compu.waitForFunction(e => Object.entries(e).every(([n, s]) => prendasNube.find(p => p.nombre === n).stock === s), final, { timeout: 10000 })
    .then(() => chequear(true, `stock final en la compu: ${VENTA.map(([n]) => `${n} ${final[n]}`).join(', ')}`), () => chequear(false, 'stock final'));
  await celu.click('#nueva-compra');

  // ---------- 8. Alertas ----------
  const alertas = await compu.evaluate(() => prendasNube.filter(p => nivelStock(p)).map(p => `${p.nombre}=${p.stock}/${p.stockMinimo}`));
  chequear((await compu.locator('.alerta').count()) === alertas.length, `alertas en pantalla = prendas agotadas o en el mínimo (${alertas.length}: ${alertas.join(', ') || 'ninguna'})`);
  await compu.screenshot({ path: EV + '08-inventario-despues-compu.png' });

  // Los 400/409 son las respuestas de la nube a los rechazos que la prueba provoca a propósito
  const errores = [...celu.errores, ...compu.errores].filter(e => !/status of 40[09]/.test(e));
  chequear(errores.length === 0, 'sin errores en la consola' + (errores.length ? ': ' + errores.join(' | ') : ''));
  fs.writeFileSync('resultado.json', JSON.stringify({ antes, esperado, final, numeros }, null, 1));
  console.log(`\n${ok} OK, ${mal} MAL`);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
