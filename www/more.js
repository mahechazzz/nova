// Valores públicos de Firebase: al rellenarlos aquí, basta con iniciar sesión
const CFG={apiKey:'',db:''};
const st=document.createElement('style');st.textContent=`.love,.wow,.zzz{opacity:0;fill:#ff2fae}[data-mood=love] .love,[data-mood=wow] .wow,[data-mood=sleep] .zzz,[data-mood=love] .calm,[data-mood=wow] .calm{opacity:1}.love,.zzz{animation:float 1.5s infinite}
.conf{position:fixed;top:-10px;width:8px;height:12px;z-index:20;pointer-events:none;animation:fall 1.8s ease-in forwards}@keyframes fall{to{transform:translateY(105vh) rotate(720deg)}}input[type=color]{width:52px;height:36px;padding:2px}`;document.head.append(st);
$('av').insertAdjacentHTML('beforeend','<path class="love" d="M170 30c6-12 24-2 0 18c-24-20-6-30 0-18"/><text class="wow" x="160" y="55" font-size="48">!</text><text class="zzz" x="152" y="45" font-size="30">zZ</text><g id="acc"></g>');
const ACC={ninguno:'',lentes:'<g fill="none" stroke="#ff2fae" stroke-width="4"><circle cx="79" cy="84" r="13"/><circle cx="121" cy="84" r="13"/><path d="M92 84h16"/></g>',moño:'<path d="M112 42l26-12v26zM112 42l-12-14v28z" fill="#ff2fae"/>',audífonos:'<path d="M46 92a54 58 0 0 1 108 0" fill="none" stroke="#888" stroke-width="7"/><rect x="36" y="86" width="16" height="30" rx="8" fill="#ff2fae"/><rect x="148" y="86" width="16" height="30" rx="8" fill="#ff2fae"/>',gorro:'<path d="M68 48L100 2l32 46z" fill="#6d4aff"/><circle cx="100" cy="4" r="7" fill="#f6cf46"/>'};
const wear=n=>{$('acc').innerHTML=ACC[n]||'';localStorage.setItem('acc',n)};wear(get('acc','ninguno'));
let actx;function ding(){if(get('mute'))return;actx||=new AudioContext();[660,880].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.12;o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.25)})}
function confetti(){for(let i=0;i<40;i++){const c=el('i','',{className:'conf'});Object.assign(c.style,{left:Math.random()*100+'vw',background:['#ff2fae','#f6cf46','#39ff14','#2997ff'][i%4],animationDelay:Math.random()*.5+'s'});document.body.append(c);setTimeout(()=>c.remove(),2600)}}
const mood0=mood;mood=(m,ms)=>{mood0(m,ms);if(m==='done'){ding();confetti()}};
let sleepy;const wake=()=>{clearTimeout(sleepy);sleepy=setTimeout(()=>{if(!busy)mood('sleep')},90000)};addEventListener('pointerdown',wake);addEventListener('keydown',wake);wake();
// temas creados por ti o por Nova
const VARS=['bg','side','soft','tx','line','y'];
function paint(t){VARS.forEach((k,i)=>t?document.documentElement.style.setProperty('--'+k,t.c[i]):document.documentElement.style.removeProperty('--'+k));localStorage.setItem('mytheme',t?JSON.stringify(t):'')}
const themes=()=>mind().themes||=[];
function addTheme(name,c){if(c.length!==6||!c.every(x=>/^#[0-9a-f]{6}$/i.test(x)))return false;const t={name:name.slice(0,30),c};themes().push(t);touch(mind());paint(t);return true}
if(get('mytheme'))paint(JSON.parse(get('mytheme')));
function studio(){const name=el('input','',{placeholder:'Nombre del tema'}),cols=['#14000d','#000000','#4a0a33','#ffe6f6','#ff2fae','#f6cf46'].map((v,i)=>el('input','',{type:'color',value:v,title:['fondo','barra','cajas','texto','bordes','avatar'][i]})),row=el('div','',{className:'chips'});row.append(...cols);
 const ac=el('div','',{className:'chips'});Object.keys(ACC).forEach(n=>ac.append(btn(n,()=>wear(n))));
 modal(el('b','Tus temas'),...themes().map(t=>btn('🎨 '+t.name,()=>paint(t))),btn('Quitar mi tema',()=>paint()),name,row,btn('Crear tema',()=>{addTheme(name.value||'Mi tema',cols.map(c=>c.value));studio()}),el('small','También puedes pedir: «crea un tema océano».'),el('b','Accesorios'),ac,btn(get('mute')?'🔇 Sonidos apagados':'🔔 Sonidos activados',()=>{localStorage.setItem('mute',get('mute')?'':'1');studio()}))}
// cuenta: claves cifradas en este dispositivo antes de subirlas
const KEYS=['gh','gemini','groq','groq2','openrouter','apis','dburl','mytheme','acc','theme'];let session;
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const cfg=()=>({apiKey:CFG.apiKey||get('fbkey'),db:(CFG.db||get('fbdb')).replace(/\/$/,'')});
async function aes(pass,uid){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:new TextEncoder().encode(uid),iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const vaultUrl=()=>`${cfg().db}/users/${session.uid}.json?auth=${session.token}`;
async function saveVault(){if(!session)return;const iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},session.key,new TextEncoder().encode(JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,get(k)])))));
 const r=await fetch(vaultUrl(),{method:'PUT',body:JSON.stringify({iv:b64(iv),data:b64(data)})});if(!r.ok)throw new Error('No pude guardar en tu cuenta: '+r.status)}
async function login(email,password,create){const r=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${create?'signUp':'signInWithPassword'}?key=${cfg().apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})}),j=await r.json();
 if(!r.ok)throw new Error(j.error.message);session={uid:j.localId,token:j.idToken,key:await aes(password,j.localId)};
 const res=await fetch(vaultUrl());if(!res.ok)throw new Error('Revisa las reglas de la base: '+res.status);const v=await res.json();
 if(!v)return saveVault();const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un(v.iv)},session.key,un(v.data));
 for(const [k,x] of Object.entries(JSON.parse(new TextDecoder().decode(plain))))if(x)localStorage.setItem(k,x);
 if(get('mytheme'))paint(JSON.parse(get('mytheme')));wear(get('acc','ninguno'));theme(get('theme','auto'));await sync();await schedule()}
function account(){const field=(p,type,value='')=>el('input','',{placeholder:p,type,value}),mail=field('Correo','email'),pass=field('Contraseña (8 o más)','password'),key=field('Firebase apiKey','text',get('fbkey')),db=field('Firebase databaseURL','text',get('fbdb'));
 const go=create=>async()=>{localStorage.setItem('fbkey',key.value.trim());localStorage.setItem('fbdb',db.value.trim());if(!cfg().apiKey||!cfg().db.startsWith('https://'))return alert('Faltan los datos de Firebase.');if(pass.value.length<8)return alert('Usa al menos 8 caracteres.');
  try{await login(mail.value.trim(),pass.value,create);$('dlg').close();mood('love',4000);ding()}catch(e){session=null;alert(e.message)}};
 modal(el('b',session?'Sesión iniciada ✅':'Tu cuenta Nova'),mail,pass,btn('Entrar',go(false)),btn('Crear cuenta',go(true)),...(CFG.apiKey?[]:[el('small','Datos de tu proyecto:'),key,db]),...(session?[btn('Guardar mis claves ahora',()=>saveVault().then(()=>alert('Guardado')).catch(e=>alert(e.message)))]:[]))}
$('dlg').addEventListener('close',()=>saveVault().catch(e=>step(project(),e.message)));
// Google Calendar (enlace) y resumen diario
const cal=r=>{const f=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,'');return`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.text)}&dates=${f(r.at)}/${f(r.at+36e5)}`};
function summary(){const m=mind(),today=new Date().toDateString(),r=reminders().filter(x=>new Date(x.at).toDateString()===today);return`☀️ Tu resumen de hoy\nAvisos: ${r.map(x=>x.text).join(', ')||'ninguno'}\nPendientes: ${m.tasks.join(', ')||'ninguno'}`}
const schedule0=schedule;schedule=async()=>{await schedule0();const n=native();if(n)await n.LocalNotifications.schedule({notifications:[{id:1,title:'Nova ☀️',body:'Tu resumen del día está listo',schedule:{on:{hour:8,minute:0},allowWhileIdle:true}}]})};
setTimeout(()=>{if(new Date().getHours()>=5&&get('summary')!==new Date().toDateString()&&(mind().tasks.length||reminders().length)){localStorage.setItem('summary',new Date().toDateString());say(project(),summary())}},4000);
const render1=render;render=()=>{render1();if(tab==='Hoy'){$('view').prepend(el('div',summary(),{className:'m'}));reminders().filter(r=>r.at>Date.now()).forEach(r=>$('view').append(el('a','📅 A Google Calendar: '+r.text,{href:cal(r),target:'_blank',className:'btn'})))}};
// voz más natural, sin leer emojis ni código
const speak1=speak;speak=t=>speak1(t.replace(/```[\s\S]*?```/g,' código en pantalla. ').replace(/https?:\S+|[\p{Extended_Pictographic}*#_`]/gu,''));
if(window.speechSynthesis){const s0=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{const v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('es'));u.voice=v.find(x=>/natural|sabina|helena|paulina|google/i.test(x.name))||v[0]||null;u.pitch=1.1;u.rate=1.03;s0(u)}}
// límites: descansa 60 s la clave que responde 429
const cool={},fetch1=window.fetch;window.fetch=async(u,o={})=>{const id=String(u)+(o.headers?.Authorization||o.headers?.['x-goog-api-key']||'');if(cool[id]>Date.now())return new Response('',{status:429});const r=await fetch1(u,o);if(r.status===429)cool[id]=Date.now()+60000;return r};
// apps: la prueba también pulsa los botones
const test1=test;test=h=>test1(h+'<script>window.alert=()=>{};window.confirm=()=>false;window.prompt=()=>null;setTimeout(()=>document.querySelectorAll("button").forEach(b=>b.click()),900)<\/script>');
const code1=code;code=(p,r)=>code1(p,r+'\nRequisitos: todo botón debe funcionar, sin datos de relleno ni funciones pendientes, guarda con localStorage, estados vacíos y diseño adaptable.');
// modo agente y acciones nuevas
let agent=get('agent')==='1',next;const mode=btn('',()=>{agent=!agent;localStorage.setItem('agent',agent?'1':'');label()}),label=()=>mode.textContent=agent?'🤖 Agente':'💬 Asistente';label();$('see').before(mode);
const ai2=ai;ai=async(s,p,strong)=>{if(strong||!s.startsWith('Eres Nova'))return ai2(s,p,strong);
 s+=` · @@THEME|nombre|#fondo|#barra|#cajas|#texto|#bordes|#avatar (tema de esta app, colores hex legibles) · @@WEAR|${Object.keys(ACC).join(' o ')}`+(agent?' · @@NEXT|siguiente paso (modo agente: si la meta necesita más pasos, haz uno y anuncia el siguiente)':'');
 const raw=await ai2(s,p,strong);return raw.split('\n').filter(l=>{const m=l.match(/^\W*@@(THEME|WEAR|NEXT)\|(.*)$/);if(!m)return true;const a=m[2].split('|').map(x=>x.trim());if(m[1]==='THEME')addTheme(a[0],a.slice(1));else if(m[1]==='WEAR')wear(a[0]);else next=m[2];return false}).join('\n')};
const h2=handle;handle=async(p,t)=>{next=null;await h2(p,t);for(let i=0;i<3&&agent&&next;i++){const n=next;next=null;step(project(),'Siguiente paso: '+n);await h2(project(),'Continúa con este paso: '+n)}if(/gracias|te quiero/i.test(t))setTimeout(()=>mood('love',4000),100)};
$('cfg').before(btn('👤 Mi cuenta',account),btn('🎨 Temas y avatar',studio));
render();
// Nova flota arriba a la derecha sin ocupar espacio
document.head.append(el('style','#app{position:relative}#av,#av.big{position:absolute;right:14px;height:64px;margin:0;z-index:4}'));
const place=()=>$('av').style.top=$('view').offsetTop+4+'px';
const render2=render;render=()=>{render2();place()};addEventListener('resize',place);render();
