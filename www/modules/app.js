// ============================================================================
// MÓDULO: app (envoltorios finales en el orden original: extra → more → ui → plus)
// Extraído de: extra.js, more.js, ui.js, plus.js
// ============================================================================

// --- Party / confeti solo al crear algo ---
let party=false;
const conf0=confetti;
confetti=()=>{
  if(party) conf0();
  party=false;
};

// --- Nova decide sola cuándo actuar como agente ---
agent=true;
mode.remove();
sel.remove();

// --- Data: mente con notas y hábitos ---
function data(){
  const d=mind();
  d.notes||='';
  d.habits||=[];
  return d;
}

// ============================================================================
// Envoltorio de handle — extra.js (ctl, AbortController, extras, datos)
// ============================================================================
const handle0=handle;
handle=async(p,t)=>{
  ctl=new AbortController();
  extras.length=0;
  const d=data();
  for(const [k,v] of extras){
    if(k==='CARDS') say(project(),'Tus tarjetas (toca para ver la respuesta):','assistant',{cards:v.split('|').map(c=>c.split('::'))});
    else {k==='NOTE'?d.notes+=v+'\n':d.habits.push({name:v,days:[]});touch(d);}
  }
  await handle0(p,t);
};

// ============================================================================
// Envoltorio de handle — more.js (modo agente NEXT)
// ============================================================================
const h2=handle;
handle=async(p,t)=>{
  next=null;
  await h2(p,t);
  for(let i=0;i<3&&agent&&next;i++){
    const n=next;
    next=null;
    step(project(),'Siguiente paso: '+n);
    await h2(project(),'Continúa con este paso: '+n);
  }
  if(/gracias|te quiero/i.test(t)) setTimeout(()=>mood('love',4000),100);
};

// ============================================================================
// Envoltorio de handle — plus.js (varios adjuntos, documentos, Gemini)
// ============================================================================
const h3=handle;
handle=async(p,t)=>{
  const got=files;
  files=[];
  chips();
  docs=[];
  if(got.some(f=>f.binary)){
    step(p,'Leyendo '+got.length+' archivo(s)');
    const out=await gemini({contents:[{parts:[...got.map(f=>f.binary?{inline_data:{mime_type:f.mime,data:f.data}}:{text:f.name+':\n'+f.data}),{text:t}]}]});
    say(p,out);
    return speak(out);
  }
  await h3(p,got.length?t+got.map(f=>`\nContenido de ${f.name}:\n${f.data}`).join(''):t);
  for(const [type,d] of docs){
    step(project(),'Creando tu archivo: '+type);
    const src=(await ai(TYPES[type][0],d,true)).replace(/^\s*```\w*\n|```\s*$/g,'');
    say(project(),'Tu archivo está listo:','assistant',{doc:{type,title:d.slice(0,40),src}});
    party=true;
  }
};

// ============================================================================
// Envoltorio de code — plus.js (confeti al crear algo)
// ============================================================================
const code2=code;
code=async(p,r)=>{
  const n=await code2(p,r);
  party=true;
  return n;
};

// ============================================================================
// Envoltorio de msg — plus.js (botón de descargar documento)
// ============================================================================
const msg2=msg;
msg=m=>{
  const d=msg2(m);
  if(m.doc){
    d.append(btn('⬇ '+m.doc.title+' (.'+TYPES[m.doc.type][1]+')',()=>exportDoc(m.doc).catch(e=>alert(e.message)),'btn'));
    if(m.doc.type==='image'){
      d.append(el('img','',{src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(m.doc.src),style:'display:block;max-width:260px;border-radius:12px'}));
    }
  }
  return d;
};

// ============================================================================
// Envoltorio de ai — plus.js (@@DOC)
// ============================================================================
const ai4=ai;
ai=async(s,p,strong)=>{
  const planner=!strong&&s.startsWith('Eres Nova');
  if(planner) s+=' Decide tú: si es una conversación o pregunta, solo responde; si es una tarea de varios pasos, ejecútala usando @@NEXT. · @@DOC|word, excel, slides o image|descripción completa (para documentos, hojas de cálculo, diapositivas, diseños o imágenes; NO uses @@CODE para esto)';
  const raw=await ai4(s,p,strong);
  return planner?raw.split('\n').filter(l=>{
    const m=l.match(/^\W*@@DOC\|(\w+)\|(.*)$/);
    if(m&&TYPES[m[1]]) docs.push([m[1],m[2]]);
    return !m;
  }).join('\n'):raw;
};

// ============================================================================
// Test: pulsa botones automáticamente en la vista previa (more.js)
// ============================================================================
const test1=test;
test=h=>test1(h+'<script>window.alert=()=>{};window.confirm=()=>false;window.prompt=()=>null;setTimeout(()=>document.querySelectorAll("button").forEach(b=>b.click()),900)<\/script>');

// ============================================================================
// Render final — plus.js (accesorios, actividad, posición avatar)
// ============================================================================
const render3=render;
render=()=>{
  Object.assign(ACC,mine());
  render3();
  card();
  const bd=document.querySelector('.side-backdrop');
  if(bd&&!document.body.classList.contains('open'))bd.style.display='none';
};
wear(get('acc','ninguno'));
render();
