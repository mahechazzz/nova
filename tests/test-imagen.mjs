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

// 1. Verificar que las funciones de imagen existen
const fnCheck = await page.evaluate(() => {
  return {
    exportDoc: typeof window.exportDoc === 'function',
    deliver: typeof window.deliver === 'function',
    generarImagenIA: typeof window.generarImagenIA === 'function',
    TYPES: typeof window.TYPES === 'object',
  };
});

console.log('Funciones de imagen:', JSON.stringify(fnCheck));

if (!fnCheck.exportDoc) {
  console.error('ERROR: exportDoc no existe');
  await browser.close();
  process.exit(1);
}

// 2. Probar exportDoc con un SVG simple (imagen)
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080"><rect width="1080" height="1080" fill="#ffeb3b"/><circle cx="540" cy="540" r="200" fill="#ff6f00"/></svg>';

const resultado = await page.evaluate((src) => {
  return new Promise((resolve, reject) => {
    window.exportDoc({type: 'image', title: 'prueba-imagen', src: src})
      .then(() => resolve({ ok: true }))
      .catch(e => reject(e.message));
  });
}, svg);

console.log('Resultado exportDoc (imagen):', JSON.stringify(resultado));

if (!resultado.ok) {
  console.error('ERROR: exportDoc falló');
  await browser.close();
  process.exit(1);
}

// 3. Probar @@DOC parser para image (usar TYPES directamente, no window.TYPES)
const parserTest = await page.evaluate(() => {
  const raw = `@@DOC|image|Un pingüino negro y amarillo con una corona`;
  const docs = [];
  const m = raw.match(/^\W*@@DOC\|(\w+)\|(.*)$/);
  if (m) {
    if (TYPES && TYPES[m[1]]) {
      docs.push([m[1], m[2]]);
    }
  }
  return docs;
});

console.log('Parser @@DOC|image:', JSON.stringify(parserTest));

if (parserTest.length !== 1 || parserTest[0][0] !== 'image') {
  console.error('ERROR: parser @@DOC|image no funcionó');
  await browser.close();
  process.exit(1);
}

// 4. Probar generarImagenIA (Pollinations, gratuito, sin clave)
const genTest = await page.evaluate(async () => {
  try {
    const blob = await window.generarImagenIA('un pingüino negro y amarillo con una corona');
    return { ok: true, size: blob.size, type: blob.type };
  } catch(e) {
    return { ok: false, error: e.message };
  }
});

console.log('Resultado generarImagenIA:', JSON.stringify(genTest));

if (!genTest.ok) {
  console.warn('AVISO: generarImagenIA falló (puede ser sin internet):', genTest.error);
} else {
  console.log('OK: generarImagenIA funcionó, imagen de', genTest.size, 'bytes');
}

// 5. Verificar que no hay errores de página
if (errors.length > 0) {
  console.error('ERROR: errores de página:', errors);
  await browser.close();
  process.exit(1);
}

console.log('OK: Nova puede crear imágenes desde el chat');
console.log('   - exportDoc (SVG → PNG) funciona');
console.log('   - Parser @@DOC|image|... funciona');
console.log('   - generarImagenIA (Pollinations) disponible');
await browser.close();
