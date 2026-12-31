// 1. Sincronización: fusiona los datos personales en vez de quedarse con la copia más reciente
function merge3(base=[],a=[],b=[],key=x=>x,join){const map=l=>new Map(l.map(x=>[key(x),x])),o=map(base),m=map(a),n=map(b),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y),out=[];
 for(const k of new Set([...m.keys(),...n.keys()])){const x=m.get(k),y=n.get(k),z=o.get(k);if(o.has(k)&&(!m.has(k)||!n.has(k)))continue;
  out.push(x===undefined?y:y===undefined?x:join?join(z,x,y):same(x,z)?y:x)}return out}
function mergeMe(o={},a={},b={}){const obj=k=>Object.fromEntries(merge3(Object.entries(o[k]||{}),Object.entries(a[k]||{}),Object.entries(b[k]||{}),e=>e[0])),an=a.notes||'',bn=b.notes||'',on=o.notes||'';
 return{id:'_me',deleted:true,updated:Math.max(Date.now(),(b.updated||0)+1),
  tasks:merge3(o.tasks,a.tasks,b.tasks),memory:merge3(o.memory,a.memory,b.memory),
  reminders:merge3(o.reminders,a.reminders,b.reminders,r=>r.id),themes:merge3(o.themes,a.themes,b.themes,t=>t.name),
  habits:merge3(o.habits,a.habits,b.habits,h=>h.name,(z,x,y)=>({name:x.name,days:merge3(z?.days,x.days,y.days)})),
  diary:obj('diary'),acc:obj('acc'),notes:an===bn?an:an===on?bn:bn===on?an:an+'\n'+bn}}
const sync0=sync;sync=async()=>{if(!get('gh'))return;let merged;
 const r=await fetch(`https://api.github.com/repos/${await me()}/nova-state/contents/projects.json`,{cache:'no-store',headers:{Authorization:'Bearer '+get('gh'),Accept:'application/vnd.github.raw+json'}});
 if(r.ok){const remote=(await r.json())._me;if(remote){merged=db._me=mergeMe(JSON.parse(get('base_me','{}')),mind(),remote);save()}}
 else if(r.status!==404)throw new Error('Sync '+r.status);
 await sync0();localStorage.setItem('base_me',JSON.stringify(merged||mind()))};
// 2. Descargas en Android
document.addEventListener('click',e=>{const a=e.target.closest?.('a[download]');if(!a||!native())return;e.preventDefault();fetch(a.href).then(r=>r.blob()).then(b=>deliver(a.download,b)).catch(x=>alert(x.message))},true);
// 3. Detener también corta la espera de una compilación
let stopped=false;const click0=$('send').onclick;$('send').onclick=()=>{if(busy){stopped=true;step(project(),'Deteniendo…')}return click0()};
const fetch2=window.fetch;window.fetch=(u,o)=>{if(!busy)stopped=false;if(stopped&&String(u).includes('/actions/'))return Promise.reject(new Error('Detenido. Si la compilación ya empezó, sigue en GitHub.'));return fetch2(u,o)};
