// Inicio con Google: claves, temas e historial en la carpeta privada de la app en tu Drive
const gid=()=>window.GCFG?.id||get('gid'),gsec=()=>window.GCFG?.secret||get('gsec');
const GKEYS=['gh','gemini','groq','groq2','openrouter','apis','dburl','mytheme','acc','theme','spot'];
async function oauth(path,params){const url='https://oauth2.googleapis.com/'+path,body=new URLSearchParams(params).toString(),headers={'Content-Type':'application/x-www-form-urlencoded'},n=native();
 if(n&&n.CapacitorHttp){const r=await n.CapacitorHttp.request({url,method:'POST',headers,data:body});return typeof r.data==='string'?JSON.parse(r.data):r.data}
 return(await fetch(url,{method:'POST',headers,body})).json()}
async function token(){if(+get('gexp')>Date.now())return get('gat');
 const j=await oauth('token',{client_id:gid(),client_secret:gsec(),refresh_token:get('grt'),grant_type:'refresh_token'});
 if(!j.access_token){if(j.error==='invalid_grant')localStorage.removeItem('grt');throw new Error('Vuelve a entrar con Google.')}
 localStorage.setItem('gat',j.access_token);localStorage.setItem('gexp',Date.now()+(j.expires_in-60)*1000);return j.access_token}
async function drive(url,o={}){const r=await fetch('https://www.googleapis.com/'+url,{...o,cache:'no-store',headers:{Authorization:'Bearer '+await token(),...o.headers}});if(!r.ok)throw new Error('Google Drive '+r.status);return r.json()}
let syncing=false,gsaved='';
async function gsync(){if(!get('grt')||syncing)return;syncing=true;
 try{const found=(await drive("drive/v3/files?spaces=appDataFolder&fields=files(id)&q=name%3D'nova.json'")).files[0];
  const remote=found?await drive(`drive/v3/files/${found.id}?alt=media`):{keys:{},db:{}};
  const snap=()=>JSON.stringify(Object.fromEntries(GKEYS.map(k=>[k,get(k)])));
  // si aquí no cambió nada desde la última vez, manda lo de Drive
  const changed=get('gsnap')&&get('gsnap')!==snap();
  if(!changed)for(const [k,v] of Object.entries(remote.keys))if(v&&GKEYS.includes(k))localStorage.setItem(k,v);
  for(const [id,x] of Object.entries(remote.db))if(!db[id]||x.updated>db[id].updated)db[id]={...x,versions:db[id]?.versions||[]};
  localStorage.setItem('gsnap',snap());save();
  const out=JSON.stringify({keys:JSON.parse(snap()),db:Object.fromEntries(Object.entries(db).map(([i,x])=>[i,{...x,versions:[]}]))});
  if(out!==JSON.stringify(remote)){const json={'Content-Type':'application/json'};
   const id=found?.id||(await drive('drive/v3/files',{method:'POST',headers:json,body:JSON.stringify({name:'nova.json',parents:['appDataFolder']})})).id;
   await drive(`upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:json,body:out})}
  gsaved=JSON.stringify(db)+snap();
  if(get('mytheme'))paint(JSON.parse(get('mytheme')));wear(get('acc','ninguno'));theme(get('theme','auto'));render()
 }finally{syncing=false}}
async function googleLogin(){
 if(!gid()||!gsec()){const a=el('input','',{placeholder:'Client ID',value:get('gid')}),b=el('input','',{placeholder:'Client secret',type:'password'});
  return modal(el('b','Configurar Google (una vez)'),a,b,btn('Continuar',()=>{localStorage.setItem('gid',a.value.trim());localStorage.setItem('gsec',b.value.trim());if(gid()&&gsec())googleLogin()}))}
 const d=await oauth('device/code',{client_id:gid(),scope:'email profile https://www.googleapis.com/auth/drive.appdata'});
 if(!d.device_code)return alert('Google rechazó la solicitud: '+(d.error_description||d.error));
 const info=el('p','Esperando tu permiso…');
 modal(el('b','Escribe este código en Google'),codeBox('código',d.user_code),btn('Abrir Google',()=>window.open(d.verification_url,'_blank')),el('small',d.verification_url),info);
 let wait=d.interval||5;const end=Date.now()+d.expires_in*1000;
 while(Date.now()<end&&$('dlg').open){await sleep(wait);
  const j=await oauth('token',{client_id:gid(),client_secret:gsec(),device_code:d.device_code,grant_type:'urn:ietf:params:oauth:grant-type:device_code'});
  if(j.access_token){localStorage.setItem('grt',j.refresh_token);localStorage.setItem('gat',j.access_token);localStorage.setItem('gexp',Date.now()+(j.expires_in-60)*1000);
   info.textContent='Cargando tus datos…';await gsync();$('dlg').close();mood('love',4000);return}
  if(j.error==='slow_down')wait+=5;else if(j.error!=='authorization_pending'){info.textContent='No se autorizó: '+j.error;return}}}
function googleMenu(){const run=f=>()=>f().catch(e=>alert(e.message));if(!get('grt'))return run(googleLogin)();
 modal(el('b','Sesión de Google activa ✅'),btn('Sincronizar ahora',run(gsync)),btn('Cerrar sesión',()=>{['grt','gat','gexp','gsnap'].forEach(k=>localStorage.removeItem(k));$('dlg').close()}))}
$('cfg').before(btn('🔵 Entrar con Google',googleMenu));
setInterval(()=>{if(get('grt')&&!busy&&gsaved!==JSON.stringify(db)+JSON.stringify(Object.fromEntries(GKEYS.map(k=>[k,get(k)]))))gsync().catch(e=>step(project(),e.message))},30000);
gsync().catch(e=>step(project(),e.message));
