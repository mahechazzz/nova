import { chromium } from 'playwright';
import path from 'path';

const app = path.resolve('www/index.html');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', msg => { if (msg.type() === 'error') errors.push(String(msg.text())); });

async function sidebarMargin(viewport) {
  await page.setViewportSize(viewport);
  await page.goto(`file://${app}`);
  await page.waitForTimeout(1000);
  return await page.evaluate(() => {
    const a = document.querySelector('aside');
    return { open: document.body.classList.contains('open'), margin: parseFloat(getComputedStyle(a).marginLeft) };
  });
}
function casi0(x){return x>-1&&x<1}

// --- Móvil: sidebar cerrado por defecto ---
let m = await sidebarMargin({ width: 375, height: 812 });
console.log('móvil cerrado:', JSON.stringify(m));
if (m.open || m.margin > -100) throw new Error('Móvil: el sidebar debería iniciar cerrado');

// --- Móvil: se abre con el menú ---
await page.click('#menu');
await page.waitForTimeout(300);
m = await page.evaluate(() => ({ open: document.body.classList.contains('open'), margin: parseFloat(getComputedStyle(document.querySelector('aside')).marginLeft) }));
console.log('móvil abierto:', JSON.stringify(m));
if (!m.open || !casi0(m.margin)) throw new Error('Móvil: el menú debería abrir el sidebar');

// --- Móvil: al tocar el backdrop (fuera del aside) se cierra ---
await page.mouse.click(320, 400);
await page.waitForTimeout(300);
m = await page.evaluate(() => document.body.classList.contains('open'));
console.log('móvil tras tocar backdrop:', m);
if (m) throw new Error('Móvil: tocar fuera del sidebar debería cerrarlo');

// --- PC: sidebar visible por defecto ---
let d = await sidebarMargin({ width: 1280, height: 900 });
console.log('PC abierto:', JSON.stringify(d));
if (d.open || !casi0(d.margin)) throw new Error('PC: el sidebar debería iniciar visible');

// --- PC: el menú lo oculta ---
await page.click('#menu');
await page.waitForTimeout(300);
d = await page.evaluate(() => ({ open: document.body.classList.contains('open'), margin: parseFloat(getComputedStyle(document.querySelector('aside')).marginLeft) }));
console.log('PC cerrado:', JSON.stringify(d));
if (!d.open || d.margin > -100) throw new Error('PC: el menú debería ocultar el sidebar');

if (errors.length > 0) throw new Error('Errores de página: ' + errors.join(', '));

console.log('OK: sidebar funciona en móvil y PC');
await browser.close();
