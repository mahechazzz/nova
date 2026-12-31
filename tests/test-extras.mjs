import {chromium} from 'playwright';
const b=await chromium.launch(),p=await b.newPage(),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.goto(new URL('../www/index.html',import.meta.url).href);await p.waitForTimeout(1000);
await p.click('text=Este chat');await p.fill('#dlg input','Renombrado');await p.click('#dlg >> text=Renombrar');
const ok=await p.evaluate(()=>project().name==='Renombrado'&&typeof window.GCFG==='object');
await b.close();
if(!ok||errors.length){console.error('ERROR',errors);process.exit(1)}
console.log('OK: extras y configuración de Google cargan');
