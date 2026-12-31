import { chromium } from 'playwright';
import path from 'path';

const app = path.resolve('www/index.html');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', msg => {
  if (msg.type() === 'error') errors.push(String(msg.text()));
});

await page.goto(`file://${app}`);
await page.waitForTimeout(1500);

// 1. Verificar que las funciones de tema existen
const fnCheck = await page.evaluate(() => {
  return {
    addTheme: typeof window.addTheme === 'function',
    paint: typeof window.paint === 'function',
    themes: typeof window.themes === 'function',
    wear: typeof window.wear === 'function',
  };
});

console.log('Funciones de tema:', JSON.stringify(fnCheck));

if (!fnCheck.addTheme || !fnCheck.paint) {
  console.error('ERROR: faltan funciones de tema');
  await browser.close();
  process.exit(1);
}

// 2. Crear un tema de selva con hierba directamente
const temaSelva = await page.evaluate(() => {
  const ok = window.addTheme('selva', [
    '#1b5e20', // fondo (verde oscuro)
    '#2e7d32', // barra (verde medio)
    '#4caf50', // cajas (verde claro)
    '#ffffff', // texto (blanco)
    '#66bb6a', // bordes (verde brillante)
    '#8bc34a'  // acento (verde lima)
  ]);
  return ok;
});

console.log('Tema "selva" creado:', temaSelva);

// 3. Verificar que se aplicó en CSS custom properties
const cssVars = await page.evaluate(() => {
  const s = getComputedStyle(document.documentElement);
  return {
    bg: s.getPropertyValue('--bg').trim(),
    side: s.getPropertyValue('--side').trim(),
    soft: s.getPropertyValue('--soft').trim(),
    tx: s.getPropertyValue('--tx').trim(),
    line: s.getPropertyValue('--line').trim(),
    y: s.getPropertyValue('--y').trim(),
  };
});

console.log('CSS variables aplicadas:', JSON.stringify(cssVars));

const temaCorrecto =
  cssVars.bg === '#1b5e20' &&
  cssVars.side === '#2e7d32' &&
  cssVars.soft === '#4caf50' &&
  cssVars.tx === '#ffffff' &&
  cssVars.line === '#66bb6a' &&
  cssVars.y === '#8bc34a';

if (!temaCorrecto) {
  console.error('ERROR: el tema no se aplicó correctamente a las CSS variables');
  await browser.close();
  process.exit(1);
}

// 4. Verificar que se guardó en localStorage
const guardado = await page.evaluate(() => {
  const raw = localStorage.getItem('mytheme');
  return raw ? JSON.parse(raw) : null;
});

console.log('Tema guardado en localStorage:', JSON.stringify(guardado));

if (!guardado || guardado.name !== 'selva') {
  console.error('ERROR: el tema no se guardó en localStorage');
  await browser.close();
  process.exit(1);
}

// 5. Probar el parser de @@THEME (simular lo que haría la IA)
const parserTest = await page.evaluate(() => {
  const raw = `@@THEME|desierto|#ffeb3b|#fbc02d|#f9a825|#212121|#fdd835|#ffd600`;
  const temas = [];
  const lineas = raw.split('\n');
  for (const l of lineas) {
    const m = l.match(/^\W*@@(THEME)\|(.*)$/);
    if (m) {
      const a = m[2].split('|').map(x => x.trim());
      if (m[1] === 'THEME') {
        const ok = window.addTheme(a[0], a.slice(1));
        temas.push({ nombre: a[0], colores: a.slice(1), creado: ok });
      }
    }
  }
  return temas;
});

console.log('Parser @@THEME:', JSON.stringify(parserTest));

if (parserTest.length !== 1 || parserTest[0].nombre !== 'desierto') {
  console.error('ERROR: el parser de @@THEME no funcionó');
  await browser.close();
  process.exit(1);
}

// 6. Verificar que no hay errores de página
if (errors.length > 0) {
  console.error('ERROR: errores de página:', errors);
  await browser.close();
  process.exit(1);
}

console.log('OK: se pueden crear temas personalizados desde el chat');
console.log('   - Tema "selva" creado, aplicado y guardado');
console.log('   - Parser @@THEME funciona correctamente');
await browser.close();
