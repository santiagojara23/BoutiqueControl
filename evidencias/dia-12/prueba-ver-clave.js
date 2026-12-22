// Día 12 (12.0.1): botón «Ver» de la contraseña. Uso: node prueba-ver-clave.js [url]. No crea cuentas.
const { chromium, devices } = require('playwright');
const URL_APP = process.argv[2] || 'http://127.0.0.1:8765/';
let mal = 0;
const chequear = (ok, texto) => { console.log(ok ? '  OK ' : '  MAL', texto); if (!ok) mal++; };
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } });
  for (const [equipo, op] of [['celu', devices['Pixel 7']], ['compu', { viewport: { width: 1280, height: 900 } }]]) {
    const p = await (await b.newContext(op)).newPage(); p.setDefaultTimeout(10000);
    const errores = []; p.on('pageerror', (e) => errores.push(e.message));
    const tipo = (id) => p.getAttribute('#' + id, 'type');
    const ver = (id) => p.locator(`[data-ver=${id}]`);
    await p.goto(URL_APP); await p.waitForSelector('#form-acceso:visible');
    await p.fill('#acceso-clave', 'Ejemplo-123');
    chequear(await tipo('acceso-clave') === 'password', `${equipo}: empieza tapada`);
    await ver('acceso-clave').click();
    chequear(await tipo('acceso-clave') === 'text' && await p.inputValue('#acceso-clave') === 'Ejemplo-123' && await ver('acceso-clave').innerText() === 'Ocultar', `${equipo}: «Ver» la muestra sin cambiarla`);
    await ver('acceso-clave').click();
    chequear(await tipo('acceso-clave') === 'password', `${equipo}: «Ocultar» la tapa`);
    await ver('acceso-clave').click();
    await p.click('#acceso-modo');
    chequear(await tipo('acceso-clave') === 'password', `${equipo}: al pasar a «Crear cuenta» vuelve a taparse`);
    await p.fill('#acceso-email', 'nadie@example.com'); await p.fill('#acceso-clave', 'Ejemplo-123'); await p.fill('#acceso-clave2', 'Ejemplo-12');
    await ver('acceso-clave2').click();
    chequear(await tipo('acceso-clave2') === 'text' && await tipo('acceso-clave') === 'password', `${equipo}: cada botón maneja su campo`);
    await p.click('#entrar');
    chequear(await tipo('acceso-clave2') === 'text' && /no son iguales/.test(await p.innerText('#form-acceso, body')), `${equipo}: con contraseñas distintas avisa y deja verla para corregir`);
    if (process.env.EV) await p.screenshot({ path: `${process.env.EV}/13-ver-clave-${equipo}.png` });
    chequear(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${equipo}: nada se sale de la pantalla`);
    await p.click('#acceso-modo'); await p.fill('#acceso-email', 'nadie@example.com'); await p.fill('#acceso-clave', 'Ejemplo-123');
    await ver('acceso-clave').click(); await p.press('#acceso-clave', 'Enter');
    await p.getByText(/incorrectos/).waitFor();
    chequear(await tipo('acceso-clave') === 'password', `${equipo}: Enter envía y se vuelve a tapar`);
    chequear(errores.length === 0, `${equipo}: sin errores en la consola`);
  }
  console.log(mal ? `${mal} MAL` : 'TODO OK'); await b.close(); process.exit(mal ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
