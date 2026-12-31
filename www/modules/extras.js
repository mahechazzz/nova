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
