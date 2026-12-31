document.head.append(el('style',`#shade{display:none}#x{font-size:20px}@media(max-width:760px){aside{padding-top:max(40px,env(safe-area-inset-top))}body.open #shade{display:block;position:fixed;inset:0;background:#0007;z-index:4}}
.files{display:flex;flex-wrap:wrap;gap:6px;width:100%;order:-2}.files button{border:1px solid var(--line)}input[type=checkbox]{appearance:none;width:38px;height:22px;border-radius:99px;background:var(--line);vertical-align:middle;transition:.3s;flex:none}input[type=checkbox]:checked{background:#30d158}
.xp{height:10px;border-radius:9px;background:var(--soft);overflow:hidden;margin:6px 0}.xp i{display:block;height:100%;background:var(--y);transition:width 1s}#player{width:100%;border:0;border-radius:12px;height:152px;flex:none}`));
// barra lateral en celular
const shade=el('div','',{id:'shade',onclick:()=>document.body.classList.remove('open')});side.after(shade);
side.addEventListener('click',e=>{if(innerWidth<=760&&e.target.closest('button')&&e.target.id!=='x')document.body.classList.remove('open')});
let sx=0;addEventListener('touchstart',e=>sx=e.touches[0].clientX);addEventListener('touchend',e=>{if(innerWidth<=760&&sx-e.changedTouches[0].clientX>80)document.body.classList.remove('open')});
// Nova decide sola cuándo actuar como agente; confeti solo al crear algo
agent=true;mode.remove();sel.remove();
let party=false;const conf0=confetti;confetti=()=>{if(party)conf0();party=false};
const code2=code;code=async(p,r)=>{const n=await code2(p,r);party=true;return n};
// varios adjuntos que se pueden quitar
let files=[];const tray=el('div','',{className:'files'});$('q').before(tray);$('up').multiple=true;
const chips=()=>tray.replaceChildren(...files.map((f,i)=>btn('📎 '+f.name+' ✕',()=>{files.splice(i,1);chips()})));
$('up').onchange=()=>{for(const f of $('up').files){if(f.size>8e6){alert(f.name+' supera 8 MB');continue}const binary=/^image\/|pdf$/.test(f.type),r=new FileReader();r.onload=()=>{files.push({name:f.name,mime:f.type,binary,data:binary?r.result.split(',')[1]:r.result.slice(0,20000)});chips()};binary?r.readAsDataURL(f):r.readAsText(f)}$('up').value=''};
// documentos, hojas, diapositivas e imágenes
const TYPES={word:['Devuelve SOLO el HTML del cuerpo de un documento bien estructurado.','doc'],excel:['Devuelve SOLO un CSV separado por comas, con encabezados.','csv'],slides:['Devuelve SOLO JSON [{"t":"título","b":["punto"]}].','pptx'],image:['Devuelve SOLO un SVG completo 1080x1080 con xmlns, diseño cuidado, sin imágenes externas.','png']};
async function deliver(name,blob){const n=native();if(!n){el('a','',{href:URL.createObjectURL(blob),download:name}).click();return}
 const data=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(blob)}),w=await n.Filesystem.writeFile({path:name,data,directory:'CACHE'});await n.Share.share({files:[w.uri]})}
async function exportDoc({type,title,src}){const name=title.replace(/[^\p{L}\p{N} ]/gu,'').slice(0,40)+'.'+TYPES[type][1];
 if(type==='word')return deliver(name,new Blob(['\ufeff<html><meta charset="utf-8"><body>'+src+'</body></html>'],{type:'application/msword'}));
 if(type==='excel')return deliver(name,new Blob(['\ufeff'+src],{type:'text/csv'}));
 if(type==='slides'){if(!window.PptxGenJS)await new Promise((ok,no)=>document.head.append(el('script','',{src:'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',onload:ok,onerror:()=>no(new Error('Sin internet para crear diapositivas'))})));
  const x=new PptxGenJS();for(const s of JSON.parse(src.match(/\[[\s\S]*\]/)[0])){const d=x.addSlide();d.addText(s.t,{x:.5,y:.3,w:9,h:1,fontSize:30,bold:true});d.addText(s.b.map(t=>({text:t,options:{bullet:true,breakLine:true}})),{x:.5,y:1.5,w:9,h:3.8,fontSize:18})}return deliver(name,await x.write({outputType:'blob'}))}
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);await img.decode();const c=el('canvas','',{width:1080,height:1080});c.getContext('2d').drawImage(img,0,0,1080,1080);c.toBlob(b=>deliver(name,b))}
const msg2=msg;msg=m=>{const d=msg2(m);if(m.doc){d.append(btn('⬇ '+m.doc.title+' (.'+TYPES[m.doc.type][1]+')',()=>exportDoc(m.doc).catch(e=>alert(e.message)),'btn'));if(m.doc.type==='image')d.append(el('img','',{src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(m.doc.src),style:'display:block;max-width:260px;border-radius:12px'}))}return d};
let docs=[];const ai4=ai;ai=async(s,p,strong)=>{const planner=!strong&&s.startsWith('Eres Nova');if(planner)s+=' Decide tú: si es una conversación o pregunta, solo responde; si es una tarea de varios pasos, ejecútala usando @@NEXT. · @@DOC|word, excel, slides o image|descripción completa (para documentos, hojas de cálculo, diapositivas, diseños o imágenes; NO uses @@CODE para esto)';
 const raw=await ai4(s,p,strong);return planner?raw.split('\n').filter(l=>{const m=l.match(/^\W*@@DOC\|(\w+)\|(.*)$/);if(m&&TYPES[m[1]])docs.push([m[1],m[2]]);return!m}).join('\n'):raw};
const h3=handle;handle=async(p,t)=>{const got=files;files=[];chips();docs=[];
 if(got.some(f=>f.binary)){step(p,'Leyendo '+got.length+' archivo(s)');const out=await gemini({contents:[{parts:[...got.map(f=>f.binary?{inline_data:{mime_type:f.mime,data:f.data}}:{text:f.name+':\n'+f.data}),{text:t}]}]});say(p,out);return speak(out)}
 await h3(p,got.length?t+got.map(f=>`\nContenido de ${f.name}:\n${f.data}`).join(''):t);
 for(const [type,d] of docs){step(project(),'Creando tu archivo: '+type);const src=(await ai(TYPES[type][0],d,true)).replace(/^\s*```\w*\n|```\s*$/g,'');say(project(),'Tu archivo está listo:','assistant',{doc:{type,title:d.slice(0,40),src}});party=true}};
// mi rincón: mascota, diario y concentración
let noise;function rain(){if(noise){noise.close();noise=null;return}noise=new AudioContext();const b=noise.createBuffer(1,noise.sampleRate*4,noise.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3}const s=noise.createBufferSource(),g=noise.createGain();s.buffer=b;s.loop=true;g.gain.value=.4;s.connect(g).connect(noise.destination);s.start()}
const player=el('iframe','',{id:'player',allow:'autoplay; encrypted-media'});
function corner(){const m=data(),diary=m.diary||={},day=new Date().toLocaleDateString('sv'),tomatoes=alive().flatMap(p=>p.chat).filter(c=>c.text.startsWith('🍅')).length,xp=m.habits.reduce((a,h)=>a+h.days.length*10,0)+Object.keys(diary).length*15+tomatoes*20,level=Math.floor(Math.sqrt(xp/20))+1,a=20*(level-1)**2,b=20*level**2;
 const bar=el('div','',{className:'xp'});bar.append(el('i','',{style:`width:${(xp-a)/(b-a)*100}%`}));
 const note=el('textarea',diary[day]||'',{rows:5,placeholder:'¿Cómo te fue hoy?'}),link=el('input','',{placeholder:'Pega un enlace de Spotify',value:get('spot'),onchange:()=>{localStorage.setItem('spot',link.value.trim());show()}});
 const show=()=>{const x=get('spot').match(/open\.spotify\.com\/(?:intl-\w+\/)?(playlist|album|track)\/(\w+)/);if(x)player.src=`https://open.spotify.com/embed/${x[1]}/${x[2]}`;player.hidden=!x};show();
 modal(el('b',`🐧 Nova nivel ${level} · ${xp} XP`),bar,el('small','Sube con hábitos, diario y pomodoros.'),el('b','Diario nocturno'),note,btn('Guardar diario',()=>{if(!note.value.trim())return;diary[day]=note.value;touch(m);party=true;mood('done',3000);corner()}),el('b','Concentración'),btn(noise?'⏸ Parar lluvia':'🌧 Sonido de lluvia',()=>{rain();corner()}),link,player)}
$('cfg').before(btn('🌙 Mi rincón',corner));render();
