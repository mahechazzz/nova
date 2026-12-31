const css=document.createElement('style');css.textContent=`
[data-theme=light]{--bg:#fff;--side:#f7f7f8;--soft:#f1f1f3;--tx:#171719;--line:#e4e4e8}[data-theme=dark]{--bg:#1f1f22;--side:#161618;--soft:#2e2e32;--tx:#ececee;--line:#3a3a40}
[data-theme=scene]{--bg:#14000d;--side:#000;--soft:#4a0a33;--tx:#ffe6f6;--line:#ff2fae;--y:#39ff14}
[data-theme=scene] body{background:radial-gradient(circle,#000 22%,transparent 24%) 0 0/46px 46px,radial-gradient(circle,#ff2fae99 30%,transparent 33%) 0 0/46px 46px,radial-gradient(circle,#ff2fae55 20%,transparent 23%) 23px 19px/58px 52px,#14000d}[data-theme=scene] #app,[data-theme=scene] aside{background:#14000de6}
.card{border:1px solid var(--line);border-radius:14px;padding:14px;margin:6px 0;cursor:pointer;background:var(--soft);white-space:normal;animation:in .4s}svg.ring{width:140px;align-self:center;flex:none}.cmp{display:flex;gap:8px;flex:1}.cmp iframe{width:50%}`;document.head.append(css);
const theme=t=>{document.documentElement.dataset.theme=t;localStorage.setItem('theme',t)};theme(get('theme','auto'));
const btn=(t,f,c='')=>el('button',t,{onclick:f,className:c});
// barra lateral: búsqueda, tema, conversación y base de datos
const find=el('input','',{placeholder:'🔎 Buscar en el historial',oninput:()=>render()});$('list').before(find);
const sel=el('select','',{onchange:()=>theme(sel.value)});['auto','light','dark','scene'].forEach((v,i)=>sel.append(el('option',['Tema automático','Claro','Oscuro','Scene 🐆'][i],{value:v})));sel.value=get('theme','auto');
let talk=false,lastStream;const talkB=btn('🎙 Modo conversación',()=>{talk=!talk;voice=talk;icon();talkB.classList.toggle('sel',talk);if(talk)$('mic').onclick();else if(rec)rec.stop()});
$('cfg').before(sel,talkB,btn('🗄 Base compartida',()=>{const i=el('input','',{value:get('dburl'),placeholder:'https://tu-proyecto.firebaseio.com'});modal(el('b','URL de Firebase Realtime Database'),i,btn('Guardar',()=>{localStorage.setItem('dburl',i.value.trim().replace(/\/$/,''));$('dlg').close()}))}));
// detener y respuestas en vivo
let ctl;const fetch0=window.fetch.bind(window);window.fetch=(u,o={})=>fetch0(u,busy&&ctl&&!String(u).includes('api.github.com')?{...o,signal:ctl.signal}:o);
const stop=btn('■ Detener',()=>ctl?.abort());stop.hidden=true;$('status').after(stop);stop.style.alignSelf='center';
setInterval(()=>stop.hidden=!busy,300);
async function stream(system,prompt){const list=[['groq','https://api.groq.com/openai/v1','openai/gpt-oss-20b'],['groq2','https://api.groq.com/openai/v1','openai/gpt-oss-20b']].map(([k,u,m])=>({key:get(k),url:u,model:m})).concat(apis());
 for(const a of list){if(!a.key)continue;let live,all='',rest='';
  try{const r=await fetch(a.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.key},body:JSON.stringify({model:a.model,stream:true,messages:[{role:'system',content:system},{role:'user',content:prompt}]})});
   if(!r.ok)continue;const rd=r.body.getReader(),dc=new TextDecoder();if(tab==='Chat'){live=el('div','',{className:'m'});$('view').append(live)}
   for(;;){const {done,value}=await rd.read();if(done)break;rest+=dc.decode(value,{stream:true});const lines=rest.split('\n');rest=lines.pop();
    for(const l of lines)if(l.startsWith('data:')&&!l.includes('[DONE]'))all+=JSON.parse(l.slice(5)).choices?.[0]?.delta?.content||'';
    if(live){live.textContent=all.split('\n').filter(x=>!/^\W*@@/.test(x)).join('\n');$('view').scrollTop=1e9}}
   live?.remove();if(all)return all}catch(e){live?.remove();if(ctl?.signal.aborted)throw new Error('Detenido.')}}}
let extras=[];const ai0=ai;ai=async(system,prompt,strong)=>{if(strong||!system.startsWith('Eres Nova'))return ai0(system,prompt,strong);
 system+=' · @@CARDS|pregunta::respuesta|pregunta::respuesta (flashcards o quiz) · @@NOTE|texto · @@HABIT|nombre';
 const raw=await stream(system,prompt)||await ai0(system,prompt);
 return raw.split('\n').filter(l=>{const m=l.match(/^\W*@@(CARDS|NOTE|HABIT)\|(.*)$/);if(m)extras.push([m[1],m[2]]);return!m}).join('\n')};
const handle0=handle;handle=async(p,t)=>{ctl=new AbortController();extras=[];await handle0(p,t);const d=data();
 for(const [k,v] of extras){if(k==='CARDS')say(project(),'Tus tarjetas (toca para ver la respuesta):','assistant',{cards:v.split('|').map(c=>c.split('::'))});else{k==='NOTE'?d.notes+=v+'\n':d.habits.push({name:v,days:[]});touch(d)}}};
const code0=code;code=(p,r)=>code0(p,get('dburl')?`${r}\nSi hay datos compartidos usa fetch GET/PUT a ${get('dburl')}/rooms/ID.json, con ID aleatorio largo (crypto.randomUUID) en location.hash para el enlace; refresca cada 5 s, reduce las fotos a 600px y escapa todo texto de usuarios.`:r);
// editar, regenerar y flashcards
const msg0=msg;msg=m=>{const d=msg0(m),p=project(),i=p.chat.indexOf(m);
 (m.cards||[]).forEach(([q,a])=>{let back=false;const c=el('div',q,{className:'card',onclick:()=>{back=!back;c.textContent=back?a:q}});d.append(c)});
 const redo=(j,send)=>{if(busy||j<0)return;const t=p.chat[j].text;p.chat=p.chat.slice(0,j);$('q').value=t;touch(p);if(send)$('send').onclick()};
 if(m.role==='user')d.append(btn(' ✎',()=>redo(i,false),'sm'));else if(i===p.chat.length-1)d.append(btn('↻',()=>redo(p.chat.map(c=>c.role).lastIndexOf('user'),true),'sm'));return d};
// Hoy: pomodoro, calendario, hábitos y notas
function data(){const d=mind();d.notes||='';d.habits||=[];return d}
let end=0,len=25;const left=()=>end?Math.max(0,Math.round((end-Date.now())/1000)):len*60;
setInterval(()=>{if(end&&!left()){end=0;len=len===25?5:25;say(project(),len===5?'🍅 ¡Pomodoro terminado! Descansa 5 minutos.':'¡A estudiar otra vez! 💪');mood('happy',5000);if(window.Notification&&!native())new Notification('Nova: pomodoro')}
 const t=$('time');if(t){const s=left();t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('arc').style.strokeDashoffset=327*(1-s/(len*60))}},500);
function today(v){const d=data(),day=new Date().toDateString();
 v.insertAdjacentHTML('beforeend','<svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="8"/><circle id="arc" cx="60" cy="60" r="52" fill="none" stroke="#ff2fae" stroke-width="8" stroke-dasharray="327" transform="rotate(-90 60 60)"/><text id="time" x="60" y="68" text-anchor="middle" font-size="24" fill="currentColor"></text></svg>');
 v.append(btn(end?'Parar':'Iniciar pomodoro',()=>{end=end?0:Date.now()+len*60000;render()}),el('b','Tu semana'));
 for(let i=0;i<7;i++){const x=new Date(Date.now()+i*864e5),r=reminders().filter(r=>new Date(r.at).toDateString()===x.toDateString());v.append(el('div',x.toLocaleDateString('es',{weekday:'long',day:'numeric'})+': '+(r.map(r=>r.text).join(', ')||'libre')))}
 v.append(el('b','Hábitos'));d.habits.forEach(h=>v.append(btn((h.days.includes(day)?'✅ ':'⬜ ')+h.name+' · '+h.days.length+' días',()=>{h.days=h.days.includes(day)?h.days.filter(x=>x!==day):[...h.days,day];touch(d)})));
 const add=el('input','',{placeholder:'Nuevo hábito + Enter',onchange:()=>{d.habits.push({name:add.value,days:[]});touch(d)}}),notes=el('textarea',d.notes,{rows:6,onchange:()=>{d.notes=notes.value;touch(d)}});v.append(add,el('b','Notas'),notes)}
// versiones comparadas
let ver=0;$('vc').after(btn('Versiones',()=>{pview='ver';ver=project().versions.length-1;drawPanel()}));
const draw0=drawPanel;drawPanel=()=>{if(!panel||pview!=='ver')return draw0();$('panel').classList.add('on');pkey='';const p=project(),b=$('pbody');b.replaceChildren();
 if(!p.versions.length)return b.append(el('p','Aún no hay versiones anteriores.'));ver=Math.min(Math.max(ver,0),p.versions.length-1);
 const c=el('div','',{className:'chips'});p.versions.forEach((_,i)=>c.append(btn('v'+(i+1),()=>{ver=i;drawPanel()},i===ver?'sel':'')));
 const pair=el('div','',{className:'cmp'});[p.versions[ver],p.files].forEach(f=>pair.append(el('iframe','',{className:'view',sandbox:'allow-scripts',srcdoc:SHIM+bundle(f)})));
 b.append(c,el('small','Izquierda: versión elegida · Derecha: actual'),pair,btn('Restaurar esta versión',()=>{const f=p.versions[ver];snapshot(p);p.files={...f};pview='preview';touch(p)}))};
// plantillas y filtro del historial
const render0=render;render=()=>{render0();const v=$('view'),p=project(),q=find.value.toLowerCase();
 if(q){const ok=alive().filter(x=>(x.name+x.chat.map(c=>c.text).join()).toLowerCase().includes(q)).sort((a,b)=>b.updated-a.updated);$('list').replaceChildren(...ok.map(x=>btn(x.name,()=>{cur=x.id;find.value='';render()})))}
 if(tab==='Hoy')today(v);
 if(tab==='Chat'&&!p.chat.length)Object.entries({'💞 Wishlist de pareja':'Crea una web de wishlist para parejas con objeto, petición, foto y link opcionales, compartible por enlace','📚 Flashcards':'Hazme flashcards sobre ','🗓 Planificador':'Crea una app de planificador semanal','🌐 Portafolio':'Crea una página de portafolio personal'}).forEach(([k,t])=>v.append(btn(k,()=>{$('q').value=t;$('q').focus()})))};
// voz: leer y volver a escuchar; envía al detectar silencio
const gum=navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices);
if(gum)navigator.mediaDevices.getUserMedia=async c=>{lastStream=await gum(c);if(talk){const ac=new AudioContext(),an=ac.createAnalyser(),buf=new Uint8Array(an.fftSize);ac.createMediaStreamSource(lastStream).connect(an);let heard=0;
 const t=setInterval(()=>{an.getByteTimeDomainData(buf);const loud=buf.some(x=>Math.abs(x-128)>12);if(loud)heard=Date.now();if(!lastStream.active||(heard&&Date.now()-heard>1800)){clearInterval(t);ac.close();if(lastStream.active&&rec)rec.stop()}},150)}return lastStream};
speak=text=>{if(!voice)return;const again=()=>{const wait=setInterval(()=>{if(!busy){clearInterval(wait);if(talk&&!rec)$('mic').onclick()}},500)},n=native();
 if(n)n.TextToSpeech.speak({text,lang:'es-ES',rate:.92,pitch:1}).then(again,again);else speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text),{lang:'es-ES',onend:again}))};
render();
