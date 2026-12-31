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
