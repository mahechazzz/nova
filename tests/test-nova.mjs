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

// Hacer clic en todas las pestañas
for (const t of ['Hoy', 'Archivos', 'Tareas', 'Actividad', 'Chat']) {
  await page.click(`#tabs button:text-is("${t}")`);
  await page.waitForTimeout(300);
}

// Verificar que no hay errores de página
if (errors.length > 0) {
  console.error('ERROR: errores de página:', errors);
  await browser.close();
  process.exit(1);
}

// Verificar que las funciones de sincronización existen globalmente
const syncOk = await page.evaluate(() => {
  return typeof window.merge3 === 'function' && typeof window.mergeMe === 'function';
});

console.log('merge3/mergeMe globales:', syncOk);

// Ejecutar la prueba de sincronización usando las funciones globales
const result = await page.evaluate(() => {
  const base = { tasks: ['a', 'b'], habits: [{ name: 'leer', days: ['1'] }] };
  const pc = { tasks: ['a', 'b', 'pc'], habits: [{ name: 'leer', days: ['1', '2'] }] };
  const cel = { tasks: ['b', 'cel'], habits: [{ name: 'leer', days: ['1', '3'] }], updated: 5 };

  const m = window.mergeMe(base, pc, cel);
  return [m.tasks.sort(), m.habits[0].days.sort()];
});

console.log('Resultado sincronización:', JSON.stringify(result));

const expectedTasks = ['a', 'b', 'cel', 'pc'];
const expectedDays = ['1', '2', '3'];
const tasksOk = JSON.stringify(result[0]) === JSON.stringify(expectedTasks);
const daysOk = JSON.stringify(result[1]) === JSON.stringify(expectedDays);

if (!tasksOk || !daysOk) {
  console.error('ERROR: sincronización no fusiona correctamente');
  await browser.close();
  process.exit(1);
}

console.log('OK: la app abre y la sincronización fusiona sin perder datos');
await browser.close();
