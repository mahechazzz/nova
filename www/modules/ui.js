// ============================================================================
// MÓDULO: interfaz (sin funciones nuevas, solo reordenado)
// Extraído de: ui.js, extra.js, more.js
// ============================================================================

// --- Estilos adicionales (tema scene, etc.) ---
const css=document.createElement('style');
css.textContent=`
[data-theme=light]{--bg:#fff;--side:#f7f7f8;--soft:#f1f1f3;--tx:#171719;--line:#e4e4e8}
[data-theme=dark]{--bg:#1f1f22;--side:#161618;--soft:#2e2e32;--tx:#ececee;--line:#3a3a40}
[data-theme=scene]{--bg:#14000d;--side:#000;--soft:#4a0a33;--tx:#ffe6f6;--line:#ff2fae;--y:#39ff14}
[data-theme=scene] body{background:radial-gradient(circle,#000 22%,transparent 24%) 0 0/46px 46px,radial-gradient(circle,#ff2fae99 30%,transparent 33%) 0 0/46px 46px,radial-gradient(circle,#ff2fae55 20%,transparent 23%) 23px 19px/58px 52px,#14000d}
[data-theme=scene] #app,[data-theme=scene] aside{background:#14000de6}
.card{border:1px solid var(--line);border-radius:14px;padding:14px;margin:6px 0;cursor:pointer;background:var(--soft);white-space:normal;animation:in .4s}
svg.ring{width:140px;align-self:center;flex:none}
.cmp{display:flex;gap:8px;flex:1}
.cmp iframe{width:50%}
#app{position:relative}
#av,#av.big{position:absolute;right:12px;top:12px;height:48px;margin:0;z-index:50;cursor:pointer;opacity:0.85;transition:opacity .2s,height .3s var(--sp)}
#av:hover{opacity:1;height:64px}
#av.mini{height:32px;opacity:0.5}
#av.mini:hover{opacity:1;height:48px}
#av-toggle{position:absolute;right:12px;top:76px;z-index:51;background:var(--tx);color:var(--bg);border-radius:50%;width:28px;height:28px;font-size:12px;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0.6;transition:opacity .2s}
#av-toggle:hover{opacity:1}
.side-backdrop{position:fixed;inset:0;z-index:4;background:rgba(0,0,0,.35);display:none;backdrop-filter:blur(2px)}
.msg-av{width:28px;height:28px;flex:none;border-radius:50%;overflow:hidden;border:1px solid var(--line);background:var(--bg)}
.msg-av svg{width:100%;height:100%}
.ts{font-size:11px;color:var(--mut);display:block;margin-top:4px}
.day-sep{text-align:center;margin:14px 0;font-size:12px;color:var(--mut);padding:4px 10px;border-radius:12px;background:var(--soft);border:1px solid var(--line);max-width:fit-content;margin-left:auto;margin-right:auto}`;
document.head.append(css);

const theme=t=>{document.documentElement.dataset.theme=t;localStorage.setItem('theme',t)};
theme(get('theme','auto'));

// --- Barra lateral: búsqueda, tema, conversación, base de datos ---
const find=el('input','',{placeholder:'🔎 Buscar en el historial',oninput:()=>render()});
$('list').before(find);

const sel=el('select','',{onchange:()=>theme(sel.value)});
['auto','light','dark','scene'].forEach((v,i)=>sel.append(el('option',['Tema automático','Claro','Oscuro','Scene 🐆'][i],{value:v})));
sel.value=get('theme','auto');

let talk=false;
const talkB=btn('🎙 Modo conversación',()=>{
  talk=!talk;
  voice=talk;
  icon();
  talkB.classList.toggle('sel',talk);
  if(talk) $('mic').onclick();
  else if(rec) rec.stop();
});

$('cfg').before(sel,talkB,btn('🗄 Base compartida',()=>{
  const i=el('input','',{value:get('dburl'),placeholder:'https://tu-proyecto.firebaseio.com'});
  modal(el('b','URL de Firebase Realtime Database'),i,btn('Guardar',()=>{
    localStorage.setItem('dburl',i.value.trim().replace(/\/$/,''));
    $('dlg').close();
  }));
}));

// --- Temas creados por ti o por Nova ---
const VARS=['bg','side','soft','tx','line','y'];
function paint(t){
  VARS.forEach((k,i)=>t?document.documentElement.style.setProperty('--'+k,t.c[i]):document.documentElement.style.removeProperty('--'+k));
  localStorage.setItem('mytheme',t?JSON.stringify(t):'');
}

const themes=()=>mind().themes||=[];

function addTheme(name,c){
  if(c.length!==6||!c.every(x=>/^#[0-9a-f]{6}$/i.test(x))) return false;
  const t={name:name.slice(0,30),c};
  themes().push(t);
  touch(mind());
  paint(t);
  return true;
}

if(get('mytheme')) paint(JSON.parse(get('mytheme')));

function studio(){
  const name=el('input','',{placeholder:'Nombre del tema'});
  const cols=['#14000d','#000000','#4a0a33','#ffe6f6','#ff2fae','#f6cf46'].map((v,i)=>el('input','',{type:'color',value:v,title:['fondo','barra','cajas','texto','bordes','avatar'][i]}));
  const row=el('div','',{className:'chips'});
  row.append(...cols);
  const ac=el('div','',{className:'chips'});
  Object.keys(ACC).forEach(n=>ac.append(btn(n,()=>wear(n))));
  modal(el('b','Tus temas'),...themes().map(t=>btn('🎨 '+t.name,()=>paint(t))),btn('Quitar mi tema',()=>paint()),name,row,btn('Crear tema',()=>{
    addTheme(name.value||'Mi tema',cols.map(c=>c.value));
    studio();
  }),el('small','También puedes pedir: «crea un tema océano».'),el('b','Accesorios'),ac,btn(get('mute')?'🔇 Sonidos apagados':'🔔 Sonidos activados',()=>{
    localStorage.setItem('mute',get('mute')?'':'1');
    studio();
  }));
}

// --- Accesorios del avatar ---
const ACC={
  ninguno:'',
  lentes:'<g fill="none" stroke="#ff2fae" stroke-width="4"><circle cx="79" cy="84" r="13"/><circle cx="121" cy="84" r="13"/><path d="M92 84h16"/></g>',
  moño:'<path d="M112 42l26-12v26zM112 42l-12-14v28z" fill="#ff2fae"/>',
  audífonos:'<path d="M46 92a54 58 0 0 1 108 0" fill="none" stroke="#888" stroke-width="7"/><rect x="36" y="86" width="16" height="30" rx="8" fill="#ff2fae"/><rect x="148" y="86" width="16" height="30" rx="8" fill="#ff2fae"/>',
  gorro:'<path d="M68 48L100 2l32 46z" fill="#6d4aff"/><circle cx="100" cy="4" r="7" fill="#f6cf46"/>'
};

const wear=n=>{$('acc').innerHTML=ACC[n]||'';localStorage.setItem('acc',n)};
wear(get('acc','ninguno'));

// --- Sonidos y confeti ---
let actx;
function ding(){
  if(get('mute')) return;
  actx||=new AudioContext();
  [660,880].forEach((f,i)=>{
    const o=actx.createOscillator(), g=actx.createGain(), t=actx.currentTime+i*.12;
    o.frequency.value=f;
    g.gain.setValueAtTime(.06,t);
    g.gain.exponentialRampToValueAtTime(.001,t+.25);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t+.25);
  });
}

function confetti(){
  for(let i=0;i<40;i++){
    const c=el('i','',{className:'conf'});
    Object.assign(c.style,{left:Math.random()*100+'vw',background:['#ff2fae','#f6cf46','#39ff14','#2997ff'][i%4],animationDelay:Math.random()*.5+'s'});
    document.body.append(c);
    setTimeout(()=>c.remove(),2600);
  }
}

const mood0=mood;
mood=(m,ms)=>{
  mood0(m,ms);
  if(m==='done'){ ding(); confetti(); }
};

// --- Sueño (inactividad) ---
let sleepy;
const wake=()=>{
  clearTimeout(sleepy);
  sleepy=setTimeout(()=>{ if(!busy) mood('sleep'); },90000);
};
addEventListener('pointerdown',wake);
addEventListener('keydown',wake);
wake();

// --- Página de avatar (accesorios generados) ---
const BUILT={
  corona:'<path d="M70 46l-4-30 18 16 16-26 16 26 18-16-4 30z" fill="#f6cf46"/>',
  flor:'<g fill="#ff8ac4"><circle cx="138" cy="40" r="9"/><circle cx="152" cy="50" r="9"/><circle cx="146" cy="66" r="9"/><circle cx="130" cy="64" r="9"/><circle cx="126" cy="48" r="9"/></g><circle cx="138" cy="54" r="7" fill="#f6cf46"/>',
  bufanda:'<path d="M50 120q50 24 100 0v16q-50 24-100 0zM126 138l10 34h-18l-6-32z" fill="#e5484d"/>'
};
Object.assign(ACC,BUILT);

const mine=()=>mind().acc||={};

function clean(src){
  const d=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+src+'</svg>','image/svg+xml');
  const tag=/^(g|path|circle|ellipse|rect|polygon|polyline|line)$/;
  const att=/^(d|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|width|height|points|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|opacity|transform)$/;
  [...d.documentElement.querySelectorAll('*')].forEach(n=>{
    if(!tag.test(n.tagName)) return n.remove();
    [...n.attributes].forEach(a=>{
      if(!att.test(a.name)||/url/i.test(a.value)) n.removeAttribute(a.name);
    });
  });
  return d.documentElement.innerHTML;
}

const grid=(items)=>{
  const g=el('div','',{className:'grid'});
  g.append(...items);
  return g;
};

const ask=(ph,label,fn)=>{
  const i=el('input','',{placeholder:ph});
  const b=btn(label,async()=>{
    if(!i.value.trim()) return;
    b.disabled=true;
    b.textContent='Generando…';
    try{ await fn(i.value.trim()); }
    catch(e){ alert(e.message); b.disabled=false; b.textContent=label; }
  });
  return [i,b];
};

function avatarPage(){
  Object.assign(ACC,mine());
  const pv=$('av').cloneNode(true);
  pv.removeAttribute('id');
  pv.removeAttribute('style');
  pv.setAttribute('height','150');
  pv.querySelector('#acc')?.removeAttribute('id');
  modal(el('b','Avatar de Nova'),pv,grid(Object.keys(ACC).map(n=>btn(n,()=>{wear(n);avatarPage();}))),...ask('Describe un accesorio: gorro de rana…','✨ Generar accesorio',async q=>{
    const out=await ai('Devuelve SOLO elementos SVG (path, circle, rect, ellipse) sin etiqueta svg. Accesorio para un pingüino en viewBox 0 0 200 190: cabeza de y=38 a 100, ojos en (79,84) y (121,84), centro x=100.',q,true);
    const svg=clean(out.replace(/```\w*|<\/?svg[^>]*>/g,''));
    if(!svg.trim()) throw new Error('No salió un dibujo válido.');
    const n=q.slice(0,20);
    mine()[n]=ACC[n]=svg;
    touch(mind());
    wear(n);
    avatarPage();
  }));
}

// --- Página de estilos ---
const hsl=(h,s,l)=>{
  const a=s*Math.min(l,100-l)/10000;
  const f=n=>{
    const k=(n+h/30)%12;
    return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
  };
  return '#'+f(0)+f(8)+f(4);
};

const make=(h,dark)=>dark?[hsl(h,18,11),hsl(h,20,7),hsl(h,18,18),hsl(h,30,94),hsl(h,20,28),hsl(h,85,62)]:[hsl(h,40,99),hsl(h,35,96),hsl(h,35,92),hsl(h,30,12),hsl(h,25,86),hsl(h,75,55)];

function stylePage(){
  const tile=(n,c)=>{
    const b=btn(n,()=>paint({name:n,c}));
    b.append(el('span','',{className:'sw',style:`background:linear-gradient(90deg,${c[0]} 33%,${c[2]} 33% 66%,${c[5]} 66%)`}));
    return b;
  };
  let dark=true;
  const hue=el('input','',{type:'range',max:359,value:260});
  hue.oninput=()=>paint({name:'vista',c:make(+hue.value,dark)});
  const md=btn('Oscuro / claro',()=>{dark=!dark;hue.oninput();});
  modal(el('b','Estilos'),grid([btn('Clásico',()=>paint()),...[['Océano',210],['Bosque',140],['Rosa',325],['Lavanda',265],['Atardecer',20]].map(([n,h])=>tile(n,make(h,true))),...themes().map(t=>tile(t.name,t.c))]),el('b','Tu color'),hue,md,btn('Guardar este color',()=>{addTheme('Color '+hue.value,make(+hue.value,dark));stylePage();}),...ask('Describe un estilo: noche de sakura…','✨ Generar estilo',async q=>{
    const out=await ai('Devuelve SOLO 6 colores hex #rrggbb con buen contraste en este orden: fondo, barra, cajas, texto, bordes, acento.',q,true);
    if(!addTheme(q,(out.match(/#[0-9a-f]{6}/gi)||[]).slice(0,6))) throw new Error('No salieron 6 colores.');
    stylePage();
  }));
}

// --- Llamada ---
function call(){
  if(!get('groq')&&!get('groq2')) return alert('La llamada necesita una clave de Groq.');
  const o=el('div','',{id:'call'});
  const pv=$('av').cloneNode(true);
  const before=voice;
  pv.removeAttribute('id');
  pv.removeAttribute('style');
  talk=true;
  voice=true;
  const info=el('p','Te escucho… habla y haz una pausa.');
  o.append(pv,info,btn('Enviar ahora',()=>rec?.stop(),'btn'),btn('📞 Colgar',()=>{
    talk=false;
    voice=before;
    if(rec){
      const s=lastStream;
      rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());rec=null;};
      rec.stop();
    }
    speechSynthesis?.cancel();
    clearInterval(tm);
    o.remove();
  }));
  const tm=setInterval(()=>info.textContent=busy?'Pensando…':rec?'Te escucho…':'Hablando…',400);
  document.body.append(o);
  if(!rec) $('mic').onclick();
}

// --- Avisos diarios ---
const SLOTS=[[11,'water','💧 Toma agua y estira un poco'],[16,'water','💧 Descanso: agua y ojos lejos de la pantalla'],[20,'habits','✅ ¿Ya marcaste tus hábitos?']];

const schedule1=schedule;
schedule=async()=>{
  await schedule1();
  const n=native();
  const on=SLOTS.filter(s=>!get('off_'+s[1]));
  if(n&&on.length) await n.LocalNotifications.schedule({notifications:on.map(([h,,body])=>({id:100+h,title:'Nova',body,schedule:{on:{hour:h,minute:0},allowWhileIdle:true}}))});
};

setInterval(()=>{
  const d=new Date();
  const s=SLOTS.find(s=>s[0]===d.getHours()&&!get('off_'+s[1]));
  if(s&&!native()&&get('slot')!==d.toDateString()+s[0]){
    localStorage.setItem('slot',d.toDateString()+s[0]);
    say(project(),s[2]);
    if(window.Notification) new Notification('Nova',{body:s[2]});
  }
},60000);

function alerts(){
  modal(el('b','Avisos diarios'),...[['water','Agua y descansos'],['habits','Hábitos']].map(([k,n])=>btn((get('off_'+k)?'⬜ ':'✅ ')+n,()=>{
    localStorage.setItem('off_'+k,get('off_'+k)?'':'1');
    schedule();
    alerts();
  })),el('small','El resumen llega a las 21:00.'));
}

// --- Barra lateral en móvil: backdrop para cerrar al tocar fuera ---
const side=document.querySelector('aside');
const openSide=()=>{document.body.classList.add('open');bd.style.display='block'};
const closeSide=()=>{document.body.classList.remove('open');bd.style.display='none'};
const bd=el('div','',{className:'side-backdrop',style:'display:none'});
bd.onclick=closeSide;
document.body.insertBefore(bd,side);

const x=btn('✕',closeSide);
x.id='x';
x.title='Cerrar barra';
side.prepend(x);

$('menu').onclick=()=>document.body.classList.contains('open')?closeSide():openSide();

// --- Detener reemplaza a enviar ---
const send0=$('send').onclick;
const arrow=$('send').innerHTML;
$('send').onclick=()=>busy?ctl?.abort():send0();

// --- Actividad bajo el mensaje ---
let trail=[], t0=0, was=false;

const card=()=>{
  if(tab!=='Chat'||!busy) return;
  $('work')?.remove();
  const c=el('div','',{id:'work',className:'work-card'});
  trail.slice(-5,-1).forEach(s=>c.append(el('div','✓ '+s)));
  const now=el('div','',{className:'now'});
  now.append(el('span','',{className:'spin'}),el('span',(trail.at(-1)||'Preparando')+' · '+Math.round((Date.now()-t0)/1000)+' s'));
  c.append(now,el('div','',{className:'bar'}));
  $('view').append(c);
};

setInterval(()=>{
  if(busy!==was){
    was=busy;
    $('send').innerHTML=busy?'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" style="fill:currentColor"/></svg>':arrow;
    if(busy){
      t0=Date.now();
      trail=[];
      $('send').disabled=false;
      card();
      $('view').scrollTop=1e9;
    } else {
      $('work')?.remove();
    }
  }
  if(busy){
    $('send').disabled=false;
    card();
    $('view').scrollTop=1e9;
  }
},500);

const step0=step;
step=(p,t)=>{
  trail.push(t);
  step0(p,t);
  card();
};

// --- Mensajes con enlaces clicables ---
const msg1=msg;
msg=m=>{
  const d=msg1(m);
  d.dataset.id=m.id;
  const ts=el('span',new Date(m.ts||Date.now()).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),{className:'ts'});
  d.append(ts);
  if(m.role==='assistant'&&$('av')){
    const av=el('div','',{className:'msg-av'});
    av.innerHTML=$('av').outerHTML;
    d.style.display='flex';
    d.style.flexDirection='column';
    d.style.alignItems='flex-start';
    d.style.gap='4px';
    d.insertBefore(av,d.firstChild);
  }
  d.querySelectorAll(':scope>span').forEach(s=>{
    const parts=s.textContent.split(/(https:\/\/[^\s)\]]+)/);
    if(parts.length>1) s.replaceChildren(...parts.map((q,i)=>i%2?el('a',q,{href:q,target:'_blank',style:'color:inherit'}):q));
  });
  return d;
};

// --- Modo agente ---
let agent=get('agent')==='1';
let next;
const mode=btn('',()=>{
  agent=!agent;
  localStorage.setItem('agent',agent?'1':'');
  label();
});
const label=()=>mode.textContent=agent?'🤖 Agente':'💬 Asistente';
label();
$('see').before(mode);

// --- Google Calendar (enlace) y resumen diario ---
const cal=r=>{
  const f=t=>new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,'');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.text)}&dates=${f(r.at)}/${f(r.at+36e5)}`;
};

function summary(){
  const m=mind();
  const today=new Date().toDateString();
  const r=reminders().filter(x=>new Date(x.at).toDateString()===today);
  return `☀️ Tu resumen de hoy\nAvisos: ${r.map(x=>x.text).join(', ')||'ninguno'}\nPendientes: ${m.tasks.join(', ')||'ninguno'}`;
}

if(window.speechSynthesis){
  const s0=speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak=u=>{
    const v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('es'));
    u.voice=v.find(x=>/natural|sabina|helena|paulina|google/i.test(x.name))||v[0]||null;
    u.pitch=1;
    u.rate=.92;
    s0(u);
  }
}

// --- Avatar flotante: contraer/expandir para que no estorbe ---
let avatarMini=false;
const av=$('av');

const toggleBtn=el('button','✕',{id:'av-toggle',title:'Contraer avatar'});
toggleBtn.onclick=()=>{
  avatarMini=!avatarMini;
  av.classList.toggle('mini',avatarMini);
  toggleBtn.textContent=avatarMini?'☰':'✕';
  toggleBtn.title=avatarMini?'Expandir avatar':'Contraer avatar';
};
document.body.append(toggleBtn);

const placeToggle=()=>{
  const rect=av.getBoundingClientRect();
  toggleBtn.style.left=(rect.right-10)+'px';
  toggleBtn.style.top=rect.top+'px';
};
placeToggle();
av.addEventListener('mouseenter',placeToggle);
av.addEventListener('mouseleave',()=>{
  if(!avatarMini) toggleBtn.style.opacity='0.3';
});
toggleBtn.addEventListener('mouseenter',()=>{toggleBtn.style.opacity='1'});
toggleBtn.addEventListener('mouseleave',()=>{
  if(!avatarMini) toggleBtn.style.opacity='0.6';
});

av.onclick=(e)=>{
  e.stopPropagation();
  avatarMini=!avatarMini;
  av.classList.toggle('mini',avatarMini);
  toggleBtn.textContent=avatarMini?'☰':'✕';
  toggleBtn.title=avatarMini?'Expandir avatar':'Contraer avatar';
};
