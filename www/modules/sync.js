// ============================================================================
// MÓDULO: sincronización (sin funciones nuevas, solo reordenado)
// Extraído de: fix.js, google.js, index.html, more.js
// ============================================================================

const gid=()=>window.GCFG?.id||get('gid');
const gsec=()=>window.GCFG?.secret||get('gsec');

// 1. Sincronización de datos personales (mezcla en vez de sobrescribir)
function merge3(base=[],a=[],b=[],key=x=>x,join){
  const map=l=>new Map(l.map(x=>[key(x),x])),
        o=map(base), m=map(a), n=map(b),
        same=(x,y)=>JSON.stringify(x)===JSON.stringify(y), out=[];
  for(const k of new Set([...o.keys(),...m.keys(),...n.keys()])){
    const x=m.get(k), y=n.get(k), z=o.get(k);
    if(x===undefined&&y===undefined) continue;
    if(z===undefined) out.push(x!==undefined?x:y);
    else if(x===undefined) out.push(y);
    else if(y===undefined) out.push(x);
    else if(same(x,z)&&same(y,z)) out.push(x);
    else if(same(x,z)) out.push(y);
    else if(same(y,z)) out.push(x);
    else out.push(join?join(z,x,y):y);
  }
  return out;
}

function mergeMe(o={},a={},b={}){
  const obj=k=>Object.fromEntries(merge3(Object.entries(o[k]||{}),Object.entries(a[k]||{}),Object.entries(b[k]||{}),e=>e[0])),
        an=a.notes||'', bn=b.notes||'', on=o.notes||'';
  return{
    id:'_me', deleted:true, updated:Math.max(Date.now(),(b.updated||0)+1),
    tasks:merge3(o.tasks,a.tasks,b.tasks),
    memory:merge3(o.memory,a.memory,b.memory),
    reminders:merge3(o.reminders,a.reminders,b.reminders,r=>r.id),
    themes:merge3(o.themes,a.themes,b.themes,t=>t.name),
    habits:merge3(o.habits,a.habits,b.habits,h=>h.name,(z,x,y)=>({name:x.name,days:merge3(z?.days,x.days,y.days)})),
    diary:obj('diary'), acc:obj('acc'),
    notes: an===bn?an : an===on?bn : bn===on?an : an+'\n'+bn
  };
}

// 2. Sincronización con GitHub (repositorio privado nova-state)
const sync0=sync;
sync=async()=>{
  if(!get('gh')) return;
  let merged;
  const r=await fetch(`https://api.github.com/repos/${await me()}/nova-state/contents/projects.json`,{
    cache:'no-store',
    headers:{Authorization:'Bearer '+get('gh'),Accept:'application/vnd.github.raw+json'}
  });
  if(r.ok){
    const remote=(await r.json())._me;
    if(remote){
      merged=db._me=mergeMe(JSON.parse(get('base_me','{}')),mind(),remote);
      save();
    }
  } else if(r.status!==404){
    throw new Error('Sync '+r.status);
  }
  await sync0();
  localStorage.setItem('base_me',JSON.stringify(merged||mind()));
};

// 3. Sincronización con Google Drive (carpeta privada appDataFolder)
const GKEYS=['gh','gemini','groq','groq2','openrouter','apis','dburl','mytheme','acc','theme','spot'];
let syncing=false, gsaved='';

async function oauth(path,params){
  const url='https://oauth2.googleapis.com/'+path,
        body=new URLSearchParams(params).toString(),
        headers={'Content-Type':'application/x-www-form-urlencoded'},
        n=native();
  if(n&&n.CapacitorHttp){
    const r=await n.CapacitorHttp.request({url,method:'POST',headers,data:body});
    return typeof r.data==='string'?JSON.parse(r.data):r.data;
  }
  return (await fetch(url,{method:'POST',headers,body})).json();
}

async function token(){
  if(+get('gexp')>Date.now()) return get('gat');
  const j=await oauth('token',{
    client_id:gid(), client_secret:gsec(), refresh_token:get('grt'), grant_type:'refresh_token'
  });
  if(!j.access_token){
    if(j.error==='invalid_grant') localStorage.removeItem('grt');
    throw new Error('Vuelve a entrar con Google.');
  }
  localStorage.setItem('gat',j.access_token);
  localStorage.setItem('gexp',Date.now()+(j.expires_in-60)*1000);
  return j.access_token;
}

async function drive(url,o={}){
  const r=await fetch('https://www.googleapis.com/'+url,{
    ...o, cache:'no-store',
    headers:{Authorization:'Bearer '+await token(), ...o.headers}
  });
  if(!r.ok) throw new Error('Google Drive '+r.status);
  return r.json();
}

async function gsync(){
  if(!get('grt')||syncing) return;
  syncing=true;
  try{
    const found=(await drive("drive/v3/files?spaces=appDataFolder&fields=files(id)&q=name%3D'nova.json'")).files[0];
    const remote=found?await drive(`drive/v3/files/${found.id}?alt=media`):{keys:{},db:{}};
    const snap=()=>JSON.stringify(Object.fromEntries(GKEYS.map(k=>[k,get(k)])));
    const changed=get('gsnap')&&get('gsnap')!==snap();
    if(!changed){
      for(const [k,v] of Object.entries(remote.keys)){
        if(v&&GKEYS.includes(k)) localStorage.setItem(k,v);
      }
    }
    for(const [id,x] of Object.entries(remote.db)){
      if(!db[id]||x.updated>db[id].updated){
        db[id]={...x,versions:db[id]?.versions||[]};
      }
    }
    localStorage.setItem('gsnap',snap());
    save();
    const out=JSON.stringify({
      keys:JSON.parse(snap()),
      db:Object.fromEntries(Object.entries(db).map(([i,x])=>[i,{...x,versions:[]}]))
    });
    if(out!==JSON.stringify(remote)){
      const json={'Content-Type':'application/json'};
      const id=found?.id||(await drive('drive/v3/files',{
        method:'POST', headers:json,
        body:JSON.stringify({name:'nova.json',parents:['appDataFolder']})
      })).id;
      await drive(`upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:json,body:out});
    }
    gsaved=JSON.stringify(db)+snap();
    if(get('mytheme')) paint(JSON.parse(get('mytheme')));
    wear(get('acc','ninguno'));
    theme(get('theme','auto'));
    render();
  } finally{
    syncing=false;
  }
}

async function googleLogin(){
  if(!gid()||!gsec()){
    const a=el('input','',{placeholder:'Client ID',value:get('gid')});
    const b=el('input','',{placeholder:'Client secret',type:'password'});
    return modal(el('b','Configurar Google (una vez)'),a,b,btn('Continuar',()=>{
      localStorage.setItem('gid',a.value.trim());
      localStorage.setItem('gsec',b.value.trim());
      if(gid()&&gsec()) googleLogin();
    }));
  }
  const d=await oauth('device/code',{client_id:gid(),scope:'email profile https://www.googleapis.com/auth/drive.appdata'});
  if(!d.device_code){
    return alert('Google rechazó la solicitud: '+(d.error_description||d.error));
  }
  const info=el('p','Esperando tu permiso…');
  modal(el('b','Escribe este código en Google'),codeBox('código',d.user_code),btn('Abrir Google',()=>window.open(d.verification_url,'_blank')),el('small',d.verification_url),info);
  let wait=d.interval||5;
  const end=Date.now()+d.expires_in*1000;
  while(Date.now()<end&&$('dlg').open){
    await sleep(wait);
    const j=await oauth('token',{
      client_id:gid(), client_secret:gsec(), device_code:d.device_code,
      grant_type:'urn:ietf:params:oauth:grant-type:device_code'
    });
    if(j.access_token){
      localStorage.setItem('grt',j.refresh_token);
      localStorage.setItem('gat',j.access_token);
      localStorage.setItem('gexp',Date.now()+(j.expires_in-60)*1000);
      info.textContent='Cargando tus datos…';
      await gsync();
      $('dlg').close();
      mood('love',4000);
      return;
    }
    if(j.error==='slow_down') wait+=5;
    else if(j.error!=='authorization_pending'){
      info.textContent='No se autorizó: '+j.error;
      return;
    }
  }
}

function googleMenu(){
  const run=f=>()=>f().catch(e=>alert(e.message));
  if(!get('grt')) return run(googleLogin)();
  modal(el('b','Sesión de Google activa ✅'),btn('Sincronizar ahora',run(gsync)),btn('Cerrar sesión',()=>{
    ['grt','gat','gexp','gsnap'].forEach(k=>localStorage.removeItem(k));
    $('dlg').close();
  }));
}

$('cfg').before(btn('🔵 Entrar con Google',googleMenu));

setInterval(()=>{
  if(get('grt')&&!busy&&gsaved!==JSON.stringify(db)+JSON.stringify(Object.fromEntries(GKEYS.map(k=>[k,get(k)])))){
    gsync().catch(e=>step(project(),e.message));
  }
},30000);

gsync().catch(e=>step(project(),e.message));

// 4. Sincronización de cuenta cifrada (Firebase)
const KEYS=['gh','gemini','groq','groq2','openrouter','apis','dburl','mytheme','acc','theme'];
let session;

const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

const cfg=()=>({
  apiKey:CFG.apiKey||get('fbkey'),
  db:(CFG.db||get('fbdb')).replace(/\/$/,'')
});

async function aes(pass,uid){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({
    name:'PBKDF2', salt:new TextEncoder().encode(uid), iterations:310000, hash:'SHA-256'
  },k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}

const vaultUrl=()=>`${cfg().db}/users/${session.uid}.json?auth=${session.token}`;

async function saveVault(){
  if(!session) return;
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({
    name:'AES-GCM', iv
  }, session.key, new TextEncoder().encode(JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,get(k)])))));
  const r=await fetch(vaultUrl(),{method:'PUT',body:JSON.stringify({iv:b64(iv),data:b64(data)})});
  if(!r.ok) throw new Error('No pude guardar en tu cuenta: '+r.status);
}

async function login(email,password,create){
  const r=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${create?'signUp':'signInWithPassword'}?key=${cfg().apiKey}`,{
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email,password,returnSecureToken:true})
  });
  const j=await r.json();
  if(!r.ok) throw new Error(j.error.message);
  session={uid:j.localId,token:j.idToken,key:await aes(password,j.localId)};
  const res=await fetch(vaultUrl());
  if(!res.ok) throw new Error('Revisa las reglas de la base: '+res.status);
  const v=await res.json();
  if(!v) return saveVault();
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un(v.iv)},session.key,un(v.data));
  for(const [k,x] of Object.entries(JSON.parse(new TextDecoder().decode(plain)))){
    if(x) localStorage.setItem(k,x);
  }
  if(get('mytheme')) paint(JSON.parse(get('mytheme')));
  wear(get('acc','ninguno'));
  theme(get('theme','auto'));
  await sync();
  await schedule();
}

function account(){
  const field=(p,type,value='')=>el('input','',{placeholder:p,type,value});
  const mail=field('Correo','email');
  const pass=field('Contraseña (8 o más)','password');
  const key=field('Firebase apiKey','text',get('fbkey'));
  const db=field('Firebase databaseURL','text',get('fbdb'));
  const go=create=>async()=>{
    localStorage.setItem('fbkey',key.value.trim());
    localStorage.setItem('fbdb',db.value.trim());
    if(!cfg().apiKey||!cfg().db.startsWith('https://')) return alert('Faltan los datos de Firebase.');
    if(pass.value.length<8) return alert('Usa al menos 8 caracteres.');
    try{
      await login(mail.value.trim(),pass.value,create);
      $('dlg').close();
      mood('love',4000);
      ding();
    } catch(e){
      session=null;
      alert(e.message);
    }
  };
  modal(el('b',session?'Sesión iniciada ✅':'Tu cuenta Nova'),mail,pass,btn('Entrar',go(false)),btn('Crear cuenta',go(true)),...(CFG.apiKey?[]:[el('small','Datos de tu proyecto:'),key,db]),...(session?[btn('Guardar mis claves ahora',()=>saveVault().then(()=>alert('Guardado')).catch(e=>alert(e.message)))]:[]));
}

$('dlg').addEventListener('close',()=>saveVault().catch(e=>step(project(),e.message)));
