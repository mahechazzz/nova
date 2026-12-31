// ============================================================================
// MÓDULO: documentos y adjuntos (sin funciones nuevas, solo reordenado)
// Extraído de: plus.js
// ============================================================================

// --- Varios adjuntos que se pueden quitar ---
let files=[];
const tray=el('div','',{className:'files'});
$('q').before(tray);
$('up').multiple=true;

const chips=()=>tray.replaceChildren(...files.map((f,i)=>btn('📎 '+f.name+' ✕',()=>{
  files.splice(i,1);
  chips();
})));

$('up').onchange=()=>{
  for(const f of $('up').files){
    if(f.size>8e6){
      alert(f.name+' supera 8 MB');
      continue;
    }
    const binary=/^image\/|pdf$/.test(f.type);
    const r=new FileReader();
    r.onload=()=>{
      files.push({name:f.name,mime:f.type,binary,data:binary?r.result.split(',')[1]:r.result.slice(0,20000)});
      chips();
    };
    binary?r.readAsDataURL(f):r.readAsText(f);
  }
  $('up').value='';
};

// --- Documentos, hojas, diapositivas e imágenes ---
const TYPES={
  word:['Devuelve SOLO el HTML del cuerpo de un documento bien estructurado.','doc'],
  excel:['Devuelve SOLO un CSV separado por comas, con encabezados.','csv'],
  slides:['Devuelve SOLO JSON [{"t":"título","b":["punto"]}].','pptx'],
  image:['Devuelve SOLO un SVG completo 1080x1080 con xmlns, diseño cuidado, sin imágenes externas.','png']
};

async function deliver(name,blob){
  const n=native();
  if(!n){
    el('a','',{href:URL.createObjectURL(blob),download:name}).click();
    return;
  }
  const data=await new Promise(r=>{
    const f=new FileReader();
    f.onload=()=>r(f.result.split(',')[1]);
    f.readAsDataURL(blob);
  });
  const w=await n.Filesystem.writeFile({path:name,data,directory:'CACHE'});
  await n.Share.share({files:[w.uri]});
}

async function exportDoc({type,title,src}){
  const name=title.replace(/[^\p{L}\p{N} ]/gu,'').slice(0,40)+'.'+TYPES[type][1];
  if(type==='word'){
    return deliver(name,new Blob(['\ufeff<html><meta charset="utf-8"><body>'+src+'</body></html>'],{type:'application/msword'}));
  }
  if(type==='excel'){
    return deliver(name,new Blob(['\ufeff'+src],{type:'text/csv'}));
  }
  if(type==='slides'){
    if(!window.PptxGenJS){
      await new Promise((ok,no)=>{
        document.head.append(el('script','',{
          src:'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
          onload:ok,
          onerror:()=>no(new Error('Sin internet para crear diapositivas'))
        }));
      });
    }
    const x=new PptxGenJS();
    for(const s of JSON.parse(src.match(/\[[\s\S]*\]/)[0])){
      const d=x.addSlide();
      d.addText(s.t,{x:.5,y:.3,w:9,h:1,fontSize:30,bold:true});
      d.addText(s.b.map(t=>({text:t,options:{bullet:true,breakLine:true}})),{x:.5,y:1.5,w:9,h:3.8,fontSize:18});
    }
    return deliver(name,await x.write({outputType:'blob'}));
  }
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
  await img.decode();
  const c=el('canvas','',{width:1080,height:1080});
  c.getContext('2d').drawImage(img,0,0,1080,1080);
  c.toBlob(b=>deliver(name,b));
}

let docs=[];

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
