document.head.append(el('style',`*{scrollbar-width:thin;scrollbar-color:var(--line) transparent}
#gear,#status+button,.typing{display:none!important}nav{justify-content:center}#tabs{gap:2px}#tabs button{border-radius:99px;padding:5px 14px}
aside button,aside input,aside select{height:40px;flex:none;width:100%;border-radius:10px}select{background:var(--bg);color:var(--tx);border:1px solid var(--line);padding:0 10px;font:inherit}#x{width:40px;align-self:flex-end;text-align:center}aside{overflow-y:auto}#list{min-height:90px}
#dlg{padding:20px}#dlg>button,#dlg>input,#dlg>label,#dlg>textarea{display:block;width:100%;margin:6px 0;text-align:center}#dlg>button{border:1px solid var(--line)}#dlg>b{display:block;margin:10px 0 4px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.grid button{border:1px solid var(--line);min-height:56px}.sw{display:block;height:14px;border-radius:8px;margin-top:4px}
input[type=range]{-webkit-appearance:none;width:100%;height:14px;border:0;padding:0;border-radius:9px;background:linear-gradient(90deg,red,#ff0,#0f0,#0ff,#00f,#f0f,red)}input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 6px #0006}
.work-card{border:1px solid var(--line);border-radius:14px;padding:10px 14px;flex:none;animation:in .3s;font-size:14px}.work-card div{opacity:.55}.work-card .now{opacity:1;display:flex;gap:8px;align-items:center}
.spin{width:18px;height:18px;border-radius:50%;border:2px solid var(--line);border-top-color:var(--tx);animation:spin .8s linear infinite}.bar{height:3px;border-radius:3px;margin-top:8px;background:linear-gradient(90deg,transparent,var(--tx),transparent) 0/40% 100% no-repeat var(--soft);animation:slide 1.2s linear infinite}@keyframes slide{from{background-position:-70% 0}to{background-position:170% 0}}
#call{position:fixed;inset:0;z-index:30;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px}#call svg{width:240px}#call svg *{transform-box:fill-box;transform-origin:center}`));
// cerrar la barra lateral
const side=document.querySelector('aside'),toggle=()=>document.body.classList.toggle('open');
const x=btn('✕',toggle);x.id='x';x.title='Cerrar barra';side.prepend(x);
$('view').addEventListener('click',()=>{if(innerWidth<=760)document.body.classList.remove('open')});
// detener reemplaza a enviar
const send0=$('send').onclick,arrow=$('send').innerHTML;$('send').onclick=()=>busy?ctl?.abort():send0();
// actividad bajo el mensaje
let trail=[],t0=0,was=false;
const card=()=>{if(tab!=='Chat'||!busy)return;$('work')?.remove();const c=el('div','',{id:'work',className:'work-card'});trail.slice(-5,-1).forEach(s=>c.append(el('div','✓ '+s)));
 const now=el('div','',{className:'now'});now.append(el('span','',{className:'spin'}),el('span',(trail.at(-1)||'Preparando')+' · '+Math.round((Date.now()-t0)/1000)+' s'));c.append(now,el('div','',{className:'bar'}));$('view').append(c)};
setInterval(()=>{if(busy!==was){was=busy;$('send').innerHTML=busy?'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" style="fill:currentColor"/></svg>':arrow;if(busy){t0=Date.now();trail=[]}else $('work')?.remove()}
 if(busy){$('send').disabled=false;card();$('view').scrollTop=1e9}},500);
const step0=step;step=(p,t)=>{trail.push(t);step0(p,t);card()};
const ai3=ai;ai=async(s,p,strong)=>{const planner=!strong&&s.startsWith('Eres Nova');
 if(planner)s+=' Estilo: alegre y directa, extensión media según el tema. Para estudiar (sobre todo programación): quizzes, resúmenes y explicaciones paso a paso. · @@OPEN|url https (para abrir Spotify, Instagram, Drive o Google Calendar; solo puedes abrir el enlace, no manejar el dispositivo)';
 if(busy)step(project(),strong?'Generando con la IA (puede tardar)':'Interpretando tu pedido');
 const raw=await ai3(s,p,strong);return planner?raw.replace(/^\W*@@OPEN\|(https:\S+).*$/gm,'Abrir: $1'):raw};
const msg1=msg;msg=m=>{const d=msg1(m);d.querySelectorAll(':scope>span').forEach(s=>{const parts=s.textContent.split(/(https:\/\/[^\s)\]]+)/);if(parts.length>1)s.replaceChildren(...parts.map((q,i)=>i%2?el('a',q,{href:q,target:'_blank',style:'color:inherit'}):q))});return d};
// página de avatar
const BUILT={corona:'<path d="M70 46l-4-30 18 16 16-26 16 26 18-16-4 30z" fill="#f6cf46"/>',flor:'<g fill="#ff8ac4"><circle cx="138" cy="40" r="9"/><circle cx="152" cy="50" r="9"/><circle cx="146" cy="66" r="9"/><circle cx="130" cy="64" r="9"/><circle cx="126" cy="48" r="9"/></g><circle cx="138" cy="54" r="7" fill="#f6cf46"/>',bufanda:'<path d="M50 120q50 24 100 0v16q-50 24-100 0zM126 138l10 34h-18l-6-32z" fill="#e5484d"/>'};Object.assign(ACC,BUILT);
const mine=()=>mind().acc||={};
function clean(src){const d=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+src+'</svg>','image/svg+xml'),tag=/^(g|path|circle|ellipse|rect|polygon|polyline|line)$/,att=/^(d|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|width|height|points|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|opacity|transform)$/;
 [...d.documentElement.querySelectorAll('*')].forEach(n=>{if(!tag.test(n.tagName))return n.remove();[...n.attributes].forEach(a=>{if(!att.test(a.name)||/url/i.test(a.value))n.removeAttribute(a.name)})});return d.documentElement.innerHTML}
const grid=(items)=>{const g=el('div','',{className:'grid'});g.append(...items);return g};
const ask=(ph,label,fn)=>{const i=el('input','',{placeholder:ph}),b=btn(label,async()=>{if(!i.value.trim())return;b.disabled=true;b.textContent='Generando…';try{await fn(i.value.trim())}catch(e){alert(e.message);b.disabled=false;b.textContent=label}});return[i,b]};
function avatarPage(){Object.assign(ACC,mine());const pv=$('av').cloneNode(true);pv.removeAttribute('id');pv.removeAttribute('style');pv.setAttribute('height','150');pv.querySelector('#acc')?.removeAttribute('id');
 modal(el('b','Avatar de Nova'),pv,grid(Object.keys(ACC).map(n=>btn(n,()=>{wear(n);avatarPage()}))),...ask('Describe un accesorio: gorro de rana…','✨ Generar accesorio',async q=>{const out=await ai('Devuelve SOLO elementos SVG (path, circle, rect, ellipse) sin etiqueta svg. Accesorio para un pingüino en viewBox 0 0 200 190: cabeza de y=38 a 100, ojos en (79,84) y (121,84), centro x=100.',q,true);
  const svg=clean(out.replace(/```\w*|<\/?svg[^>]*>/g,''));if(!svg.trim())throw new Error('No salió un dibujo válido.');const n=q.slice(0,20);mine()[n]=ACC[n]=svg;touch(mind());wear(n);avatarPage()}))}
// página de estilos, sin el selector de color antiguo
const hsl=(h,s,l)=>{const a=s*Math.min(l,100-l)/10000,f=n=>{const k=(n+h/30)%12;return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const make=(h,dark)=>dark?[hsl(h,18,11),hsl(h,20,7),hsl(h,18,18),hsl(h,30,94),hsl(h,20,28),hsl(h,85,62)]:[hsl(h,40,99),hsl(h,35,96),hsl(h,35,92),hsl(h,30,12),hsl(h,25,86),hsl(h,75,55)];
function stylePage(){const tile=(n,c)=>{const b=btn(n,()=>paint({name:n,c}));b.append(el('span','',{className:'sw',style:`background:linear-gradient(90deg,${c[0]} 33%,${c[2]} 33% 66%,${c[5]} 66%)`}));return b};
 let dark=true;const hue=el('input','',{type:'range',max:359,value:260});hue.oninput=()=>paint({name:'vista',c:make(+hue.value,dark)});const md=btn('Oscuro / claro',()=>{dark=!dark;hue.oninput()});
 modal(el('b','Estilos'),grid([btn('Clásico',()=>paint()),...[['Océano',210],['Bosque',140],['Rosa',325],['Lavanda',265],['Atardecer',20]].map(([n,h])=>tile(n,make(h,true))),...themes().map(t=>tile(t.name,t.c))]),el('b','Tu color'),hue,md,btn('Guardar este color',()=>{addTheme('Color '+hue.value,make(+hue.value,dark));stylePage()}),
  ...ask('Describe un estilo: noche de sakura…','✨ Generar estilo',async q=>{const out=await ai('Devuelve SOLO 6 colores hex #rrggbb con buen contraste en este orden: fondo, barra, cajas, texto, bordes, acento.',q,true);if(!addTheme(q,(out.match(/#[0-9a-f]{6}/gi)||[]).slice(0,6)))throw new Error('No salieron 6 colores.');stylePage()}))}
// llamada
function call(){if(!get('groq')&&!get('groq2'))return alert('La llamada necesita una clave de Groq.');const o=el('div','',{id:'call'}),pv=$('av').cloneNode(true),before=voice;pv.removeAttribute('id');pv.removeAttribute('style');
 talk=true;voice=true;const info=el('p','Te escucho… habla y haz una pausa.');o.append(pv,info,btn('Enviar ahora',()=>rec?.stop(),'btn'),btn('📞 Colgar',()=>{talk=false;voice=before;if(rec){const s=lastStream;rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());rec=null};rec.stop()}speechSynthesis?.cancel();clearInterval(tm);o.remove()}));
 const tm=setInterval(()=>info.textContent=busy?'Pensando…':rec?'Te escucho…':'Hablando…',400);document.body.append(o);if(!rec)$('mic').onclick()}
// avisos diarios
const SLOTS=[[11,'water','💧 Toma agua y estira un poco'],[16,'water','💧 Descanso: agua y ojos lejos de la pantalla'],[20,'habits','✅ ¿Ya marcaste tus hábitos?']];
const schedule1=schedule;schedule=async()=>{await schedule1();const n=native(),on=SLOTS.filter(s=>!get('off_'+s[1]));if(n&&on.length)await n.LocalNotifications.schedule({notifications:on.map(([h,,body])=>({id:100+h,title:'Nova',body,schedule:{on:{hour:h,minute:0},allowWhileIdle:true}}))})};
setInterval(()=>{const d=new Date(),s=SLOTS.find(s=>s[0]===d.getHours()&&!get('off_'+s[1]));if(s&&!native()&&get('slot')!==d.toDateString()+s[0]){localStorage.setItem('slot',d.toDateString()+s[0]);say(project(),s[2]);if(window.Notification)new Notification('Nova',{body:s[2]})}},60000);
function alerts(){modal(el('b','Avisos diarios'),...[['water','Agua y descansos'],['habits','Hábitos']].map(([k,n])=>btn((get('off_'+k)?'⬜ ':'✅ ')+n,()=>{localStorage.setItem('off_'+k,get('off_'+k)?'':'1');schedule();alerts()})),el('small','El resumen llega a las 21:00.'))}
[...side.querySelectorAll('button')].find(b=>b.textContent.includes('Temas y avatar'))?.remove();talkB.remove();
$('cfg').before(btn('🐧 Avatar',avatarPage),btn('🎨 Estilos',stylePage),btn('📞 Llamar a Nova',call),btn('🔔 Avisos',alerts));
const render3=render;render=()=>{Object.assign(ACC,mine());render3();card()};wear(get('acc','ninguno'));render();
// sugerencias en dos columnas
document.head.append(el('style','.sug{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;max-width:560px;align-self:center;flex:none}.sug button{border:1px solid var(--line);border-radius:14px;min-height:52px}'));
const render4=render;render=()=>{render4();const items=[...$('view').querySelectorAll(':scope>button')];if(tab==='Chat'&&items.length){const g=el('div','',{className:'sug'});items[0].before(g);g.append(...items)}};render();
