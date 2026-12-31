// ============================================================================
// MÓDULO: IA (sin funciones nuevas, solo reordenado)
// Extraído de: index.html, extra.js, more.js, ui.js
// ============================================================================

// --- Clave Gemini para lectura de archivos adjuntos ---
async function gemini(body){
  if(!get('gemini')) throw new Error('Necesito una clave de Gemini en ⚙.');
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',{
    method:'POST',
    headers:{'Content-Type':'application/json','x-goog-api-key':get('gemini')},
    body:JSON.stringify(body)
  });
  if(!r.ok) throw new Error('Gemini '+r.status);
  return (await r.json()).candidates[0].content.parts.map(x=>x.text||'').join('');
}

// --- Búsqueda web ---
async function search(query){
  for(const k of ['groq','groq2']){
    if(!get(k)) continue;
    const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+get(k)},
      body:JSON.stringify({model:'openai/gpt-oss-20b',messages:[{role:'user',content:'Busca y responde en español, breve y con enlaces: '+query}],tools:[{type:'browser_search'}],tool_choice:'required'})
    });
    if(r.ok){
      const t=(await r.json()).choices[0].message.content;
      if(t) return t;
    }
  }
  return gemini({contents:[{parts:[{text:query}]}],tools:[{google_search:{}}]});
}

// --- Respuestas en vivo (streaming) ---
let ctl; const fetch0=window.fetch.bind(window);
window.fetch=(u,o={})=>fetch0(u,busy&&ctl&&!String(u).includes('api.github.com')?{...o,signal:ctl.signal}:o);

const stop=btn('■ Detener',()=>ctl?.abort());
stop.hidden=true;
$('status').after(stop);
stop.style.alignSelf='center';
setInterval(()=>stop.hidden=!busy,300);

async function stream(system,prompt){
  const list=[['groq','https://api.groq.com/openai/v1','openai/gpt-oss-20b'],['groq2','https://api.groq.com/openai/v1','openai/gpt-oss-20b']].map(([k,u,m])=>({key:get(k),url:u,model:m})).concat(apis());
  for(const a of list){
    if(!a.key) continue;
    let live,all='',rest='';
    try{
      const r=await fetch(a.url.replace(/\/$/,'')+'/chat/completions',{
        method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.key},
        body:JSON.stringify({model:a.model,stream:true,messages:[{role:'system',content:system},{role:'user',content:prompt}]})
      });
      if(!r.ok) continue;
      const rd=r.body.getReader(), dc=new TextDecoder();
      if(tab==='Chat'){
        live=el('div','',{className:'m'});
        $('view').append(live);
      }
      for(;;){
        const {done,value}=await rd.read();
        if(done) break;
        rest+=dc.decode(value,{stream:true});
        const lines=rest.split('\n');
        rest=lines.pop();
        for(const l of lines){
          if(l.startsWith('data:')&&!l.includes('[DONE]')){
            all+=JSON.parse(l.slice(5)).choices?.[0]?.delta?.content||'';
          }
        }
        if(live){
          live.textContent=all.split('\n').filter(x=>!/^\W*@@/.test(x)).join('\n');
          $('view').scrollTop=1e9;
        }
      }
      live?.remove();
      if(all) return all;
    } catch(e){
      live?.remove();
      if(ctl?.signal.aborted) throw new Error('Detenido.');
    }
  }
}

// --- IA base (prueba modelos en orden) ---
const apis=()=>JSON.parse(get('apis','[]'));
async function ai(system,prompt,strong){
  const errors=[];
  const chat=(name,key,url,model)=>({name,key,url,model});
  const gem=chat('gemini',get('gemini'),'','gemini-3.8-flash');
  const groq=['groq','groq2'].map(k=>chat(k,get(k),'https://api.groq.com/openai/v1','openai/gpt-oss-20b'));
  const mine=apis().map(a=>chat(a.name,a.key,a.url,a.model));
  const or=chat('openrouter',get('openrouter'),'https://openrouter.ai/api/v1','openrouter/free');
  for(const p of strong?[gem,...mine,or,...groq]:[...groq,gem,...mine,or]){
    if(!p.key) continue;
    try{
      const g=p.name==='gemini'&&!p.url;
      const r=await fetch(g?`https://generativelanguage.googleapis.com/v1beta/models/${p.model}:generateContent`:p.url.replace(/\/(chat\/completions)?\/?$/,'')+'/chat/completions',{
        method:'POST',
        headers:{'Content-Type':'application/json',...(g?{'x-goog-api-key':p.key}:{Authorization:'Bearer '+p.key})},
        body:JSON.stringify(g?{systemInstruction:{parts:[{text:system}]},contents:[{parts:[{text:prompt}]}]}:{model:p.model,messages:[{role:'system',content:system},{role:'user',content:prompt}]})
      });
      if(!r.ok) throw new Error(r.status);
      const j=await r.json(), c=j.candidates?.[0], o=j.choices?.[0];
      if((c&&c.finishReason!=='STOP')||o?.finish_reason==='length') throw new Error('respuesta cortada');
      const text=c?c.content.parts.map(x=>x.text||'').join(''):o.message.content;
      if(!text) throw new Error('vacía');
      return text;
    } catch(e){
      errors.push(p.name+': '+e.message);
    }
  }
  throw new Error('Ningún modelo respondió. '+(errors.join(' | ')||'Añade una clave en ⚙.'));
}

// --- Envoltorio extra.js: streaming + flashcards/notas/hábitos ---
const ai0=ai;
const extras=[];
ai=async(system,prompt,strong)=>{
  if(strong||!system.startsWith('Eres Nova')) return ai0(system,prompt,strong);
  system+=' · @@CARDS|pregunta::respuesta|pregunta::respuesta (flashcards o quiz) · @@NOTE|texto · @@HABIT|nombre';
  const raw=await stream(system,prompt)||await ai0(system,prompt);
  return raw.split('\n').filter(l=>{
    const m=l.match(/^\W*@@(CARDS|NOTE|HABIT)\|(.*)$/);
    if(m) extras.push([m[1],m[2]]);
    return !m;
  }).join('\n');
};

// --- Envoltorio more.js: temas, accesorios, modo agente ---
const ai2=ai;
ai=async(s,p,strong)=>{
  if(strong||!s.startsWith('Eres Nova')) return ai2(s,p,strong);
  s+=` · @@THEME|nombre|#fondo|#barra|#cajas|#texto|#bordes|#avatar (tema de esta app, colores hex legibles) · @@WEAR|${Object.keys(ACC).join(' o ')}`+(agent?' · @@NEXT|siguiente paso (modo agente: si la meta necesita más pasos, haz uno y anuncia el siguiente)':'');
  const raw=await ai2(s,p,strong);
  return raw.split('\n').filter(l=>{
    const m=l.match(/^\W*@@(THEME|WEAR|NEXT)\|(.*)$/);
    if(!m) return true;
    const a=m[2].split('|').map(x=>x.trim());
    if(m[1]==='THEME') addTheme(a[0],a.slice(1));
    else if(m[1]==='WEAR') wear(a[0]);
    else next=m[2];
    return false;
  }).join('\n');
};

// --- Envoltorio ui.js: planner estilo y enlaces OPEN ---
const ai3=ai;
ai=async(s,p,strong)=>{
  const planner=!strong&&s.startsWith('Eres Nova');
  if(planner) s+=' Estilo: alegre y directa, extensión media según el tema. Para estudiar (sobre todo programación): quizzes, resúmenes y explicaciones paso a paso. · @@OPEN|url https (para abrir Spotify, Instagram, Drive o Google Calendar; solo puedes abrir el enlace, no manejar el dispositivo)';
  if(busy) step(project(),strong?'Generando con la IA (puede tardar)':'Interpretando tu pedido');
  const raw=await ai3(s,p,strong);
  return planner?raw.replace(/^\W*@@OPEN\|(https:\S+).*$/gm,'Abrir: $1'):raw;
};

// --- Límites: descansa 60 s la clave que responde 429 ---
const cool={};
const fetch1=window.fetch;
window.fetch=async(u,o={})=>{
  const id=String(u)+(o.headers?.Authorization||o.headers?.['x-goog-api-key']||'');
  if(cool[id]>Date.now()) return new Response('',{status:429});
  const r=await fetch1(u,o);
  if(r.status===429) cool[id]=Date.now()+60000;
  return r;
};
