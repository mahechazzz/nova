// ============================================================================
// MÓDULO: extras (ideal del chat, búsqueda, fijar/archivar, favoritos)
// ============================================================================

document.head.append(el('style','body.big main{font-size:18px}#off{text-align:center;background:#b45309;color:#fff;font-size:13px}#down{position:absolute;right:20px;bottom:130px;border:1px solid var(--line);background:var(--bg);border-radius:50%;width:36px;height:36px}'));
const off=el('div','Sin conexión: tus datos se guardan en este dispositivo',{id:'off'});$('app').prepend(off);
const net=()=>off.hidden=navigator.onLine;addEventListener('online',net);addEventListener('offline',net);net();
const down=btn('↓',()=>$('view').scrollTo({top:1e9,behavior:'smooth'}));down.id='down';down.title='Ir al final';down.hidden=true;$('app').append(down);
    btn('Cambiar tamaño de letra',()=>{localStorage.setItem('bigtext','1');}),
$('view').addEventListener('scroll',()=>{const v=$('view');down.hidden=v.scrollHeight-v.scrollTop-v.clientHeight<300});
if(get('bigtext'))document.body.classList.add('big');
const count=el('small','',{style:'margin-left:auto;opacity:.6'});$('send').before(count);
$('q').addEventListener('input',()=>{const n=$('q').value.length;count.textContent=n>200?n+' caracteres':'';localStorage.setItem('draft_'+cur,$('q').value)});
let drafted=cur;
const chatText=p=>`# ${p.name}\n\n`+p.chat.map(m=>`**${m.role==='user'?'Yo':'Nova'}:** ${m.text}`).join('\n\n');
const saveFile=(name,text)=>deliver(name,new Blob([text],{type:'text/plain'})).catch(e=>alert(e.message));
function chatMenu(){const p=project(),name=el('input','',{value:p.name});
  const nodes=[el('b','Este chat'),name,
    btn('Renombrar',()=>{if(name.value.trim()){p.name=name.value.trim();touch(p);$('dlg').close()}}),
    btn('Duplicar',()=>{const c=newProject(p.name+' (copia)',p.folder);c.chat=p.chat.map(m=>({...m}));c.files={...p.files};touch(c);$('dlg').close()}),
    btn('Exportar conversación',()=>saveFile('chat.md',chatText(p))),
    btn('Copia de seguridad (sin claves)',()=>saveFile('nova-respaldo.json',JSON.stringify(db))),
    btn('Cambiar tamaño de letra',()=>{localStorage.setItem('bigtext','1');}),
    btn(p.pinned?'Desfijar':'Fijar',()=>{p.pinned=!p.pinned;touch(p);$('dlg').close();render()}),
    btn(p.archived?'Desarchivar':'Archivar',()=>{p.archived=!p.archived;touch(p);$('dlg').close();render()})
  ];
  modal(...nodes);
}
$('cfg').before(btn('⋯ Este chat',chatMenu));
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;if(e.key==='k'){e.preventDefault();document.body.classList.remove('open');document.querySelector('aside input')?.focus}if(e.key==='j'){e.preventDefault();$('new').onclick()}});
const msgX=msg;msg=m=>{const d=msgX(m);if(m.role==='assistant')d.append(el('br'),copyBtn(m.text),el('br'),el('button',m.fav?'\u2605':'\u2606',{className:'sm',title:'Favorito',onclick:e=>{e.stopPropagation();m.fav=!m.fav;touch(project());render()}}));return d};
const renderX=render;render=()=>{renderX();if(cur!==drafted){drafted=cur;$('q').value=get('draft_'+cur);count.textContent=''}
 const h=$('view').querySelector('h1'),t=new Date().getHours();if(h)h.textContent=(t<12?'Buenos días':t<19?'Buenas tardes':'Buenas noches')+', ¿en qué te ayudo?'};
$('send').addEventListener('click',()=>{localStorage.removeItem('draft_'+cur);count.textContent=''});
render();

// ============================================================================
// Estudio: flashcards con repaso espaciado, quizzes con puntuación, racha
// ============================================================================

// Flashcards con repaso espaciado (idea 26)
mind().cards=mind().cards||[];
function showCards(){
  const m=mind();
  const due=m.cards.filter(c=>!c.next||c.next<=Date.now());
  if(!due.length){say(project(),'No hay flashcards para repasar hoy. Crea una con /card pregunta::respuesta','assistant');return}
  let html='<b>🃏 Flashcards para repasar</b><br>';
  due.forEach((c,i)=>{html+=`<div style="margin:8px 0"><b>Q${i+1}:</b> ${c.q}<br><button onclick="revealCard(${i})">Mostrar respuesta</button><div id="card${i}" style="margin-top:4px;display:none"></div></div>`});
  say(project(),html,'assistant',{cards:due});
}
window.revealCard=function(i){
  const m=mind();const due=m.cards.filter(c=>!c.next||c.next<=Date.now());const c=due[i];
  const d=document.getElementById('card'+i);
  d.innerHTML=`<b>A:</b> ${c.a}<br>`;
  d.innerHTML+=`<button onclick="rateCard(${i},1)">❌ Difícil</button> <button onclick="rateCard(${i},2)">➡️ Bien</button> <button onclick="rateCard(${i},3)">✅ Fácil</button>`;
  d.style.display='block';
};
window.rateCard=function(i,rating){
  const m=mind();const due=m.cards.filter(c=>!c.next||c.next<=Date.now());const c=due[i];
  const intervals=[1,3,7,14,30];const idx=intervals.indexOf(c.interval||1);const next=rating>=2?intervals[Math.min(idx+1,intervals.length-1)]:1;
  c.interval=next;c.next=Date.now()+next*864e5;c.reviews=(c.reviews||0)+1;touch(m);
  document.getElementById('card'+i).innerHTML+='<br><small>✅ Guardado. Repaso en '+next+' día(s).</small>';
};

// Racha de estudio (idea 28)
function studyStreak(){
  const m=mind();const now=Date.now();const today=new Date(now).toDateString();
  if(!m.studyDates)m.studyDates=[];
  if(m.studyDates.includes(today))return;
  m.studyDates.push(today);m.studyDates=m.studyDates.slice(-365);touch(m);
  let streak=0;for(let d=new Date(now);;d=new Date(d-864e5)){if(m.studyDates.includes(d.toDateString()))streak++;else break}
  say(project(),'🔥 Racha de estudio: '+streak+' día(s) consecutivo(s)','assistant');
}

// Puntuación de quizzes (idea 27)
mind().quizScore=mind().quizScore||0;
function quizScore(points){
  const m=mind();m.quizScore=(m.quizScore||0)+points;touch(m);
  say(project(),'⭐ Puntos: +'+points+' (total: '+m.quizScore+')','assistant');
}

// Explicar errores de código (idea 25) - comando /explicar
commands.explicar=(a,p)=>{
  if(!a)return say(p,'Usa: /explicar <código o descripción del error>','assistant');
  handle(p,'Explica este error de código en español, breve y directo, con cómo arreglarlo:\n\n'+a);
};

// Botón de repasar flashcards en la barra lateral
const btnReview=btn('🃏 Repasar flashcards',()=>showCards());
$('cfg').before(btnReview);

// ============================================================================
// Estudio avanzado: cuenta atrás, plan semanal, Pomodoro, calendario
// ============================================================================

// Cuenta atrás de exámenes (idea 29)
mind().exams=mind().exams||[];
function showExams(){
  const m=mind();const now=Date.now();
  const upcoming=m.exams.filter(e=>e.at>now).sort((a,b)=>a.at-b.at);
  if(!upcoming.length){say(project(),'No hay exámenes programados. Agrega uno con /examen <fecha> <nombre>','assistant');return}
  let html='<b>📅 Próximos exámenes</b><br>';
  upcoming.forEach((e,i)=>{const d=Math.ceil((e.at-now)/864e5);html+=`<div style="margin:8px 0"><b>📚 ${e.name}</b> — en ${d} día(s) (${new Date(e.at).toLocaleDateString()})</div>`});
  say(project(),html,'assistant');
}
commands.examen=(a,p)=>{
  if(!a)return showExams();
  const parts=a.split(' ');
  const dateStr=parts[0];const name=parts.slice(1).join(' ');
  const at=new Date(dateStr).getTime();
  if(isNaN(at)||at<=Date.now())return say(p,'❌ Fecha inválida. Usa: /examen 2026-01-15 Matemáticas','assistant');
  m=mind();m.exams.push({name,at});touch(m);say(p,'📅 Examen guardado: '+name+' el '+new Date(at).toLocaleDateString(),'assistant');
};

// Plan de estudio semanal (idea 30)
commands.planestudio=(a,p)=>{
  if(!a)return say(p,'Usa: /planestudio <materias separadas por coma>, ej: /planestudio Matemáticas, Programación, Inglés','assistant');
  const subjects=a.split(',').map(s=>s.trim()).filter(s=>s);
  const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  let html='<b>📋 Tu plan de estudio semanal</b><br>';
  subjects.forEach((s,i)=>{const day=days[i%7];html+=`<div style="margin:6px 0"><b>${day}:</b> ${s}</div>`});
  say(project(),html+'<br><i>Cada materia tiene un día asignado. Marca como hecho cuando termines.</i>','assistant');
};

// Estadísticas de Pomodoro (idea 31)
mind().pomodoro=mind().pomodoro||{sessions:0,totalMinutes:0};
function pomodoroStats(){
  const m=mind();const p=m.pomodoro;
  say(project(),'🍅 Pomodoro: '+p.sessions+' sesión(es), '+p.totalMinutes+' minuto(s) totales','assistant');
}
commands.pomodoro=(a,p)=>{
  const m=mind();if(!a||a==='stats'){pomodoroStats();return}
  const mins=parseInt(a);if(isNaN(mins))return say(p,'Usa: /pomodoro 25 (minutos) o /pomodoro stats','assistant');
  p.sessions=(p.sessions||0)+1;p.totalMinutes=(p.totalMinutes||0)+mins;touch(m);
  say(project(),'🍅 Sesión Pomodoro de '+mins+' min registrada. ¡Enfoque total!','assistant');
  studyStreak();
};

// Bloques de tiempo en el calendario (idea 32)
mind().timeblocks=mind().timeblocks||[];
commands.calendario=(a,p)=>{
  if(!a){const m=mind();const blocks=m.timeblocks.filter(b=>b.at>Date.now()).sort((a,b)=>a.at-b.at);if(!blocks.length)return say(p,'No hay bloques de tiempo. Agrega con /calendario <fecha> <hora> <actividad>','assistant');let html='<b>📊 Bloques de tiempo</b><br>';blocks.forEach((b,i)=>{html+=`<div style="margin:6px 0"><b>🕐 ${new Date(b.at).toLocaleString()}</b> — ${b.activity}</div>`});say(project(),html,'assistant');return}
  const parts=a.split(' ');
  const dateTime=parts[0]+' '+parts[1];const activity=parts.slice(2).join(' ');
  const at=new Date(dateTime).getTime();
  if(isNaN(at))return say(p,'❌ Fecha inválida. Usa: /calendario 2026-01-15 14:00 Revisar código','assistant');
  const m=mind();m.timeblocks.push({at,activity});touch(m);say(p,'📊 Bloque agregado: '+activity+' el '+new Date(at).toLocaleString(),'assistant');
};

// Tareas con fecha y prioridad (idea 33)
mind().tasks=mind().tasks||[];
commands.tarea=(a,p)=>{
  const m=mind();if(!a){const pending=m.tasks.filter(t=>!t.done).sort((a,b)=>(a.priority||0)-(b.priority||0));if(!pending.length)return say(p,'No hay tareas pendientes. Agrega con /tarea <texto> [prioridad 1-3]','assistant');let html='<b>✅ Tareas pendientes</b><br>';pending.forEach((t,i)=>{html+=`<div style="margin:6px 0"><b>${i+1}.</b> ${t.text} ${t.priority?'[P'+t.priority+']':''}${t.at?' · '+new Date(t.at).toLocaleDateString():''}</div>`});say(project(),html,'assistant');return}
  const parts=a.split(' ');const priority=parts[0].match(/^[1-3]$/)?parseInt(parts.shift()):0;const text=parts.join(' ');
  const atIndex=text.lastIndexOf(' @');let at=null;if(atIndex>=0){at=new Date(text.slice(atIndex+2)).getTime();text=text.slice(0,atIndex).trim();}
  if(isNaN(at))at=null;
  m.tasks.push({text,priority,at,done:false});touch(m);say(p,'✅ Tarea agregada: '+text+(priority?' [P'+priority+']':'')+(at?' · '+new Date(at).toLocaleString():''),'assistant');
};

// Avisos repetitivos (idea 34)
mind().repeatReminders=mind().repeatReminders||[];
commands.aviso=(a,p)=>{
  if(!a){const m=mind();const rr=m.repeatReminders;if(!rr.length)return say(p,'No hay avisos repetitivos. Agrega con /aviso diario <hora> <texto>','assistant');let html='<b>⏰ Avisos repetitivos</b><br>';rr.forEach((r,i)=>{html+=`<div style="margin:6px 0">${i+1}. ${r.type} a las ${r.time}: ${r.text}</div>`});say(project(),html,'assistant');return}
  const parts=a.split(' ');const type=parts[0];const time=parts[1];const text=parts.slice(2).join(' ');
  if(!['diario','semanal'].includes(type))return say(p,'❌ Tipo debe ser "diario" o "semanal"','assistant');
  if(!time.match(/^\d{2}:\d{2}$/))return say(p,'❌ Hora inválida. Usa HH:MM','assistant');
  const m=mind();m.repeatReminders.push({type,time,text});touch(m);say(p,'⏰ Aviso repetitivo: '+type+' a las '+time+' — '+text,'assistant');
};

// ============================================================================
// Lote 4: gráfica hábitos, más ropa, sonidos, PIN, modelo/chat, descargar zip
// ============================================================================

// Gráfica de hábitos (idea 39) - SVG de progreso
commands.habitos=(a,p)=>{
  const m=mind();const h=m.habits||[];
  if(!h.length){say(p,'No tienes hábitos. Crea uno con /habito <nombre>','assistant');return}
  let svg='<svg width="300" height="120" style="margin:8px 0">';
  const days=7;const now=Date.now();
  h.forEach((hab,i)=>{const x=20+i*40;svg+=`<rect x="${x}" y="20" width="30" height="80" fill="#e4e4e8"/>`;const completed=(hab.days||[]).filter(d=>now-new Date(d).getTime()<864e5*7).length;svg+=`<rect x="${x}" y="${100-completed*12}" width="30" height="${completed*12}" fill="#ff2fae"/><text x="${x+15}" y="115" text-anchor="middle" font-size="10">${hab.name.slice(0,8)}</text>`});
  svg+='</svg>';
  say(project(),svg+'<br><b>📊 Hábitos de esta semana</b> (barra = días completados)','assistant');
};
commands.habito=(a,p)=>{
  if(!a){const m=mind();const h=m.habits||[];if(!h.length)return say(p,'No tienes hábitos. Agrega con /habito <nombre>','assistant');let html='<b>✅ Tus hábitos</b><br>';h.forEach((x,i)=>{html+=`<div style="margin:6px 0">${i+1}. ${x.name} (${(x.days||[]).length} día(s))</div>`});say(project(),html,'assistant');return}
  const m=mind();m.habits=m.habits||[];m.habits.push({name:a,days:[]});touch(m);say(p,'✅ Hábito creado: '+a+' — marca cada día que lo cumplas con /habito <nombre>','assistant');
};

// Más ropa para Nova (idea 42) - accesorios adicionales
Object.assign(ACC,{
  corbata:'<path d="M96 74l4-24 8 24z" fill="#ff2fae"/>',
  mochila:'<path d="M84 84c-6 0-11 5-11 11v10c0 6 5 11 11 11s11-5 11-11v-10c0-6-5-11-11-11z" fill="#6d4aff"/>',
  libro:'<path d="M130 74h-24c-2 0-4 2-4 4v12c0 2 2 4 4 4h24c2 0 4-2 4-4v-12c0-2-2-4-4-4z" fill="#ffeb3b"/><path d="M118 74h-12" stroke="#fff" stroke-width="2"/>'
});

// Sonidos por tema (idea 44)
const themeSounds={scene:{ding:[880,1100],mood:[600,700]},dark:{ding:[500,650],mood:[400,500]},light:{ding:[660,880],mood:[500,600]}};
const ding0=ding;
ding=()=>{
  if(get('mute'))return;
  const t=themeSounds[get('theme','auto')]||themeSounds.light;
  actx||=new AudioContext();
  t.ding.forEach((f,i)=>{const o=actx.createOscillator();const g=actx.createGain();const ti=actx.currentTime+i*.12;o.frequency.value=f;g.gain.setValueAtTime(.06,ti);g.gain.exponentialRampToValueAtTime(.001,ti+.25);o.connect(g).connect(actx.destination);o.start(ti);o.stop(ti+.25)});
};

// Bloqueo con PIN (idea 51)
function checkPin(){
  if(!get('pin'))return true;
  const entered=prompt('Introduce tu PIN para continuar:');
  if(entered===get('pin'))return true;
  say(project(),'❌ PIN incorrecto','assistant');return false;
}
commands.pin=(a,p)=>{
  if(!a){const cur=get('pin');say(p,cur?'🔒 PIN configurado. Usa /pin quitar para eliminarlo.':'🔒 No hay PIN configurado. Usa /pin <número> para crear uno.','assistant');return}
  if(a==='quitar'){localStorage.removeItem('pin');say(p,'🔓 PIN eliminado','assistant');return}
  if(/^\d{4,8}$/.test(a)){localStorage.setItem('pin',a);say(p,'🔒 PIN configurado: '+a,'assistant');return}
  say(p,'❌ El PIN debe tener 4-8 dígitos','assistant');
};
const sendOrig=$('send').onclick;
$('send').onclick=async()=>{if(!checkPin())return;sendOrig();};

// Elegir modelo por chat (idea 53)
commands.modelo=(a,p)=>{
  const m=mind();if(!a){const cur=p.model||'predeterminado';say(p,'🤖 Modelo actual: '+cur+'\nUsa: /modelo groq /modelo gemini /modelo openrouter /modelo <nombre>','assistant');return}
  p.model=a;touch(p);say(p,'🤖 Modelo para este chat: '+a,'assistant');
};

// Descargar proyecto en zip (idea 57)
commands.zip=(a,p)=>{
  const files=p.files||{};const names=Object.keys(files);
  if(!names.length){say(p,'No hay archivos para descargar. Crea una web primero.','assistant');return}
  let zip='PK\x03\x04'+'\x14\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00';
  names.forEach(n=>{const content=files[n];const enc=unescape(encodeURIComponent(content));zip+='PK\x03\x04'+'\x14\x00\x08\x00\x00\x00\x00\x00\x00\x00'+String.fromCharCode(n.length%256,0)+String.fromCharCode(content.length%256,0)+n+enc;});
  const blob=new Blob([zip],{type:'application/zip'});
  const url=URL.createObjectURL(blob);const link=el('a','',{download:(p.name||'proyecto')+'.zip',href:url});document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
  say(p,'📦 Proyecto descargado como .zip','assistant');
};

// ============================================================================
// Spotify OAuth PKCE (idea 58)
// ============================================================================

function spotifyId(){return get('spotid')||window.SPOTIFY?.id||''}
function spotifyAuthUrl(){
  const verifier=generateCodeVerifier();
  localStorage.setItem('spotify_verifier',verifier);
  const challenge=btoa(String.fromCharCode(...new Uint8Array(crypto.subtle.digestSync?crypto.subtle.digestSync('SHA-256',new TextEncoder().encode(verifier)):[]))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  // Fallback sincrono no disponible; usar async
  return {verifier,challenge:null};
}
async function generateSpotifyChallenge(verifier){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function spotifyLogin(){
  const id=spotifyId();
  if(!id){const input=el('input','',{placeholder:'Spotify Client ID',value:get('spotid')});return modal(el('b','Configurar Spotify (una vez)'),input,btn('Guardar',()=>{localStorage.setItem('spotid',input.value.trim());spotifyLogin();}))}
  const {verifier}=spotifyAuthUrl();
  const challenge=await generateSpotifyChallenge(verifier);
  const scope='user-read-private user-read-email user-read-playback-state user-read-currently-playing playlist-read-private';
  const url='https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:id,response_type:'code',redirect_uri:'http://127.0.0.1:8888/callback',scope,code_challenge_method:'S256',code_challenge:challenge,state:'spotify'});
  const win=window.open(url,'spotify','width=500,height=600');
  const info=el('p','Esperando tu autorización en Spotify…');
  const dlg=modal(el('b','Autorizar Spotify'),info,btn('Ya autoricé (pega el código)',()=>{const code=prompt('Pega el código de autorización:');if(code)exchangeCode(code);}),btn('Copiar código de verifier',()=>{navigator.clipboard.writeText(verifier);}));
  let checks=0;
  const interval=setInterval(async()=>{
    checks++;
    if(checks>120){clearInterval(interval);info.textContent='Tiempo agotado. Intenta de nuevo.';return}
    try{
      const r=await fetch('http://127.0.0.1:8888/callback?code=test').catch(()=>null);
    }catch{}
  },1000);
  async function exchangeCode(code){
    clearInterval(interval);
    const r=await fetch('https://accounts.spotify.com/api/token',{
      method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:'http://127.0.0.1:8888/callback',code_verifier:verifier,client_id:id})
    });
    if(!r.ok){info.textContent='Error: '+r.status;return}
    const j=await r.json();
    localStorage.setItem('spotify_at',j.access_token);
    localStorage.setItem('spotify_rt',j.refresh_token);
    localStorage.setItem('spotify_exp',Date.now()+j.expires_in*1000);
    $('dlg').close();
    say(project(),'✅ Spotify conectado','assistant');
    mood('love',4000);
  }
}
async function spotifyToken(){
  if(+get('spotify_exp')>Date.now()&&get('spotify_at'))return get('spotify_at');
  const rt=get('spotify_rt');const id=spotifyId();
  if(!rt||!id)return null;
  const r=await fetch('https://accounts.spotify.com/api/token',{
    method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'refresh_token',refresh_token:rt,client_id:id})
  });
  if(!r.ok)return null;
  const j=await r.json();
  localStorage.setItem('spotify_at',j.access_token);
  localStorage.setItem('spotify_exp',Date.now()+(j.expires_in-60)*1000);
  return j.access_token;
}
async function spotifyApi(path){
  const token=await spotifyToken();if(!token)throw new Error('No hay sesión de Spotify. Usa /spotify.');
  const r=await fetch('https://api.spotify.com/v1'+path,{headers:{Authorization:'Bearer '+token}});
  if(!r.ok)throw new Error('Spotify '+r.status);
  return r.json();
}
commands.spotify=(a,p)=>{
  if(!a||a==='login'){spotifyLogin();return}
  if(a==='me'){spotifyApi('/me').then(j=>say(p,'🎵 Spotify: '+j.display_name+' ('+j.country+')','assistant')).catch(e=>say(p,e.message,'assistant'));return}
  if(a==='now'){spotifyApi('/me/player/currently-playing').then(j=>{if(!j||!j.item)return say(p,'No se está reproduciendo nada','assistant');say(p,'🎵 '+j.item.name+' — '+j.item.artists.map(a=>a.name).join(', '),'assistant')}).catch(e=>say(p,e.message,'assistant'));return}
  if(a==='search'){const q=prompt('¿Qué buscar en Spotify?');if(!q)return;spotifyApi('/search?type=track&limit=5&q='+encodeURIComponent(q)).then(j=>{let html='<b>🔍 Resultados Spotify</b><br>';j.tracks.items.forEach(t=>{html+=`<div style="margin:6px 0">🎵 ${t.name} — ${t.artists.map(a=>a.name).join(', ')} <a href="${t.external_urls.spotify}" target="_blank">abrir</a></div>`});say(project(),html,'assistant')}).catch(e=>say(p,e.message,'assistant'));return}
  say(p,'Comandos Spotify: /spotify (conectar), /spotify me, /spotify ahora, /spotify search','assistant');
};

// ============================================================================
// Google Calendar real (idea 59) y Google Drive documentos (idea 60)
// ============================================================================

async function googleToken(){
  const at=get('gat');const exp=+get('gexp');
  if(at&&exp>Date.now())return at;
  const rt=get('grt');const id=spotifyId()||window.GCFG?.id||'';const sec=window.GCFG?.secret||'';
  if(!rt||!id||!sec)return null;
  const r=await fetch('https://oauth2.googleapis.com/token',{
    method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({client_id:id,client_secret:sec,refresh_token:rt,grant_type:'refresh_token'})
  });
  if(!r.ok)return null;
  const j=await r.json();localStorage.setItem('gat',j.access_token);localStorage.setItem('gexp',Date.now()+(j.expires_in-60)*1000);
  return j.access_token;
}
async function gcalendar(path,o={}){
  const token=await googleToken();if(!token)throw new Error('No hay sesión de Google. Entra con Google primero.');
  const r=await fetch('https://www.googleapis.com/'+path,{...o,headers:{Authorization:'Bearer '+token,...o.headers}});
  if(!r.ok)throw new Error('Google Calendar '+r.status);
  return r.json();
}
commands.calendario=(a,p)=>{
  if(!a||a==='ver'){gcalendar('calendar/v3/users/me/calendarList').then(j=>{let html='<b>📅 Tus calendarios de Google</b><br>';(j.items||[]).forEach(c=>{html+=`<div style="margin:6px 0">📆 ${c.summary}</div>`});if(!j.items?.length)html+='No hay calendarios';say(project(),html,'assistant')}).catch(e=>say(p,e.message,'assistant'));return}
  if(a==='crear'){const titulo=prompt('Título del evento:');const fecha=prompt('Fecha (YYYY-MM-DD):');if(!titulo||!fecha)return;gcalendar('calendar/v3/calendars/primary/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({summary:titulo,start:{date:fecha},end:{date:fecha}})}).then(e=>say(p,'✅ Evento creado: '+titulo+' el '+fecha,'assistant')).catch(e=>say(p,e.message,'assistant'));return}
  say(p,'Comandos Google Calendar: /calendario ver, /calendario crear','assistant');
};

// Google Drive para documentos (idea 60)
commands.drive=(a,p)=>{
  if(!a||a==='listar'){gdrive('drive/v3/files?pageSize=10&fields=files(id,name,mimeType,modifiedTime)').then(j=>{let html='<b>📁 Tus archivos en Google Drive</b><br>';(j.files||[]).forEach(f=>{html+=`<div style="margin:6px 0">📄 ${f.name} (${new Date(f.modifiedTime).toLocaleDateString()})</div>`});if(!j.files?.length)html+='No hay archivos';say(project(),html,'assistant')}).catch(e=>say(p,e.message,'assistant'));return}
  if(a==='subir'){const input=el('input','',{type:'file'});input.onchange=async()=>{const file=input.files[0];if(!file)return;const r=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{Authorization:'Bearer '+await googleToken()},body:new Blob([JSON.stringify({name:file.name}),'--boundary',JSON.stringify(file)])}).catch(e=>{say(p,e.message,'assistant');return});if(!r.ok){say(p,'Error al subir: '+r.status,'assistant');return}say(p,'✅ Subido a Drive: '+file.name,'assistant')};input.click();return}
  say(p,'Comandos Google Drive: /drive listar, /drive subir','assistant');
};
async function gdrive(path,o={}){
  const token=await googleToken();if(!token)throw new Error('No hay sesión de Google. Entra con Google primero.');
  const r=await fetch('https://www.googleapis.com/'+path,{...o,headers:{Authorization:'Bearer '+token,...o.headers}});
  if(!r.ok)throw new Error('Google Drive '+r.status);
  return r.json();
}

// ============================================================================
// Wishlist de pareja - estética scene, jaguar rosa brillante
// ============================================================================

function wishlistKey(){return 'wishlist_'+(get('wl_partner')||'pareja')}
function wishlist(){return JSON.parse(get(wishlistKey(),'[]'))}
function saveWishlist(w){localStorage.setItem(wishlistKey(),JSON.stringify(w));touch(mind());}

function renderWishlist(){
  const w=wishlist();const me=get('wl_name')||'Persona 1';
  let html='<div style="background:radial-gradient(circle,#000 22%,transparent 24%) 0 0/46px 46px,radial-gradient(circle,#ff2fae99 30%,transparent 33%) 0 0/46px 46px,radial-gradient(circle,#ff2fae55 20%,transparent 23%) 23px 19px/58px 52px,#14000d;padding:20px;border-radius:16px;border:2px solid #ff2fae;color:#ffe6f6;font-family:system-ui">';
  html+='<h1 style="color:#ff2fae;text-align:center">💕 Wishlist de Pareja</h1>';
  html+='<div style="text-align:center;margin-bottom:16px">Tú: <b>'+me+'</b> | <button onclick="setPartnerName()">Cambiar nombre</button></div>';
  html+='<div style="display:flex;gap:8px;margin-bottom:16px">';
  html+='<input id="wl_objeto" placeholder="Objeto" style="padding:8px;border-radius:8px;border:none;flex:1">';
  html+='<input id="wl_peticion" placeholder="Petición" style="padding:8px;border-radius:8px;border:none;flex:2">';
  html+='<input id="wl_foto" placeholder="Foto URL (opcional)" style="padding:8px;border-radius:8px;border:none;flex:2">';
  html+='<input id="wl_link" placeholder="Link (opcional)" style="padding:8px;border-radius:8px;border:none;flex:2">';
  html+='<button onclick="addWish()" style="padding:8px 16px;border-radius:8px;background:#ff2fae;border:none;color:#fff;cursor:pointer">Agregar</button>';
  html+='</div>';
  html+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px">';
  w.forEach((d,i)=>{html+=`<div style="background:#4a0a33;border-radius:12px;padding:12px;border:1px solid #ff2fae;position:relative">${d.cumplido?'<div style="position:absolute;top:-8px;right:-8px;background:#39ff14;color:#000;padding:2px 8px;border-radius:12px;font-size:10px">✅ Cumplido</div>':''}<div style="font-size:11px;color:#ff2fae;margin-bottom:4px">${d.por||me}</div><div style="font-weight:bold;margin-bottom:6px">${d.objeto}</div><div style="font-size:13px;color:#ffe6f6;margin-bottom:8px">${d.peticion}</div>${d.foto?'<img src="'+d.foto+'" style="width:100%;border-radius:8px;margin-bottom:8px">':''}${d.link?'<a href="'+d.link+'" target="_blank" style="color:#39ff14">🔗 Ver link</a><br>':''}<button onclick="toggleWish('+i+')" style="padding:4px 8px;border-radius:6px;border:none;background:'+(d.cumplido?'#39ff14':'#ff2fae')+';color:'+(d.cumplido?'#000':'#fff')+';cursor:pointer;font-size:11px">${d.cumplido?'Desmarcar':'Cumplido'}</button> <button onclick="deleteWish('+i+')" style="padding:4px 8px;border-radius:6px;border:none;background:#ffe6f6;color:#000;cursor:pointer;font-size:11px">🗑</button></div>`});
  html+='</div>';
  html+='<div style="margin-top:16px;text-align:center"><button onclick="exportWishlist()" style="padding:8px 16px;border-radius:8px;background:#ff2fae;border:none;color:#fff;cursor:pointer;margin-right:8px">📤 Exportar wishlist</button> <button onclick="importWishlist()" style="padding:8px 16px;border-radius:8px;background:#39ff14;border:none;color:#000;cursor:pointer">📥 Importar</button></div>';
  html+='</div>';
  say(project(),html,'assistant');
}

function setPartnerName(){
  const n=prompt('¿Cómo te llamas?',get('wl_name')||'Persona 1');if(n){localStorage.setItem('wl_name',n);renderWishlist();}}
function addWish(){
  const objeto=$('wl_objeto')?.value.trim();const peticion=$('wl_peticion')?.value.trim();const foto=$('wl_foto')?.value.trim();const link=$('wl_link')?.value.trim();
  if(!objeto||!peticion){alert('Completa objeto y petición');return}
  const w=wishlist();w.push({id:crypto.randomUUID(),objeto,peticion,foto,link,cumplido:false,por:get('wl_name')||'Persona 1',created:Date.now()});saveWishlist(w);
  $('wl_objeto').value='';$('wl_peticion').value='';$('wl_foto').value='';$('wl_link').value='';
  renderWishlist();
}
function toggleWish(i){const w=wishlist();w[i].cumplido=!w[i].cumplido;saveWishlist(w);renderWishlist();}
function deleteWish(i){if(!confirm('¿Borrar este deseo?'))return;const w=wishlist();w.splice(i,1);saveWishlist(w);renderWishlist();}
function exportWishlist(){const w=wishlist();const blob=new Blob([JSON.stringify(w,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a','',{download:'wishlist-pareja.json',href:url});document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);}
function importWishlist(){const input=el('input','',{type:'file',accept:'.json'});input.onchange=async()=>{const file=input.files[0];if(!file)return;const text=await file.text();try{const data=JSON.parse(text);if(Array.isArray(data)){saveWishlist(data);say(p,'✅ Wishlist importada: '+data.length+' deseos','assistant');renderWishlist()}else throw new Error('Formato inválido')}catch(e){say(p,'❌ Error al importar: '+e.message,'assistant')}};input.click();}
commands.wishlist=(a,p)=>{
  if(!a||a==='ver'){renderWishlist();return}
  if(a==='compartir'){const w=wishlist();const data=btoa(unescape(encodeURIComponent(JSON.stringify(w))));const url=location.origin+location.pathname+'?wl='+data;say(p,'🔗 Tu enlace de wishlist (envíaselo a tu pareja):\n'+url,'assistant');return}
  if(a==='importar'){importWishlist();return}
  say(p,'Comandos wishlist: /wishlist (ver), /wishlist compartir (generar enlace), /wishlist importar (importar archivo)','assistant');
};
