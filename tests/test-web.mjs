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

// 1. Verificar que las funciones de creación web existen
const fnCheck = await page.evaluate(() => {
  return {
    code: typeof window.code === 'function',
    bundle: typeof window.bundle === 'function',
    test: typeof window.test === 'function',
    handle: typeof window.handle === 'function',
    publish: typeof window.publish === 'function',
  };
});

console.log('Funciones de creación web:', JSON.stringify(fnCheck));

if (!fnCheck.code || !fnCheck.bundle || !fnCheck.test || !fnCheck.handle) {
  console.error('ERROR: faltan funciones de creación web');
  await browser.close();
  process.exit(1);
}

// 2. Probar bundle() con archivos simples
const bundleResult = await page.evaluate(() => {
  const files = {
    'index.html': '<link rel="stylesheet" href="style.css"><script src="script.js"></script><h1>Hola Nova</h1><p>Esta es una página de prueba</p>',
    'style.css': 'body { color: red; font-family: sans-serif; }',
    'script.js': 'console.log("script cargado");',
  };
  return window.bundle(files);
});

console.log('Bundle generado (primeros 200 chars):', bundleResult.slice(0, 200));

if (!bundleResult.includes('Hola Nova') || !bundleResult.includes('<style>') || !bundleResult.includes('<script>')) {
  console.error('ERROR: bundle no generó HTML válido');
  await browser.close();
  process.exit(1);
}

// 3. Probar test() con HTML simple (vista previa aislada)
const testResult = await page.evaluate(() => {
  return window.test('<h1>Página aislada</h1><script>console.log("test ok");</script>');
});

const testErrors = await testResult;
console.log('Errores de vista previa aislada:', testErrors);

if (testErrors.length > 0) {
  console.error('ERROR: la vista previa aislada tiene errores:', testErrors);
  await browser.close();
  process.exit(1);
}

// 4. Verificar que no hay errores de página acumulados
if (errors.length > 0) {
  console.error('ERROR: errores de página durante la prueba:', errors);
  await browser.close();
  process.exit(1);
}

console.log('OK: Nova puede crear páginas web (bundle + test funcionan)');
await browser.close();
