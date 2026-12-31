// ============================================================================
// MÓDULO: documentos y adjuntos (definiciones base)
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
window.TYPES=TYPES;

// Generar imágenes con IA gratuita (Pollinations, sin clave de API)
async function generarImagenIA(prompt){
  const url='https://image.pollinations.ai/prompt/'+encodeURIComponent(prompt)+'?width=1080&height=1080&nologo=true';
  const r=await fetch(url,{method:'GET'});
  if(!r.ok) throw new Error('No se pudo generar la imagen: '+r.status);
  const blob=await r.blob();
  return blob;
}
window.generarImagenIA=generarImagenIA;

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
