// ============================================================================
// MÓDULO: voz (sin funciones nuevas, solo reordenado)
// Extraído de: index.html, extra.js, more.js, plus.js
// ============================================================================

let voice=get('voice')==='1';
let lastStream;
const icon=()=>$('spk').classList.toggle('on',voice);
icon();

$('spk').onclick=()=>{
  voice=!voice;
  localStorage.setItem('voice',voice?'1':'0');
  icon();
};

function speak(text){
  if(!voice) return;
  const n=native();
  if(n){
    n.TextToSpeech.speak({text,lang:'es-ES'}).catch(()=>{});
  } else {
    speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text),{lang:'es-ES'}));
  }
}

// --- Micrófono y transcripción (Groq Whisper) ---
let rec;
const gum=navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices);

if(gum){
  navigator.mediaDevices.getUserMedia=async c=>{
    lastStream=await gum(c);
    if(talk){
      const ac=new AudioContext();
      const an=ac.createAnalyser();
      const buf=new Uint8Array(an.fftSize);
      ac.createMediaStreamSource(lastStream).connect(an);
      let heard=0;
      const t=setInterval(()=>{
        an.getByteTimeDomainData(buf);
        const loud=buf.some(x=>Math.abs(x-128)>12);
        if(loud) heard=Date.now();
        if(!lastStream.active||(heard&&Date.now()-heard>1800)){
          clearInterval(t);
          ac.close();
          if(lastStream.active&&rec) rec.stop();
        }
      },150);
    }
    return lastStream;
  };
}

$('mic').onclick=async()=>{
  const key=get('groq')||get('groq2');
  if(rec){
    rec.stop();
    return;
  }
  if(!key) return alert('La voz necesita una clave de Groq en ⚙.');
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const parts=[];
    rec=new MediaRecorder(stream);
    rec.ondataavailable=e=>parts.push(e.data);
    rec.onstop=async()=>{
      stream.getTracks().forEach(t=>t.stop());
      rec=null;
      $('mic').classList.remove('on');
      const form=new FormData();
      form.append('file',new Blob(parts,{type:'audio/webm'}),'voz.webm');
      form.append('model','whisper-large-v3-turbo');
      form.append('language','es');
      const r=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{
        method:'POST',
        headers:{Authorization:'Bearer '+key},
        body:form
      });
      if(!r.ok) return alert('No pudo transcribir: '+r.status);
      $('q').value=(await r.json()).text;
      $('send').onclick();
    };
    rec.start();
    $('mic').classList.add('on');
    mood('curious');
  } catch(e){
    rec=null;
    alert('No pude usar el micrófono: '+e.message);
  }
};

// --- Voz con repetición al terminar (modo conversación) ---
const speak1=speak;
speak=text=>{
  if(!voice) return;
  const again=()=>{
    const wait=setInterval(()=>{
      if(!busy){
        clearInterval(wait);
        if(talk&&!rec) $('mic').onclick();
      }
    },500);
  };
  const n=native();
  if(n){
    n.TextToSpeech.speak({text,lang:'es-ES',rate:.92,pitch:1}).then(again,again);
  } else {
    speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text),{lang:'es-ES',onend:again}));
  }
};

// --- Sonido de lluvia (concentración) ---
let noise;
function rain(){
  if(noise){
    noise.close();
    noise=null;
    return;
  }
  noise=new AudioContext();
  const b=noise.createBuffer(1,noise.sampleRate*4,noise.sampleRate);
  const d=b.getChannelData(0);
  let v=0;
  for(let i=0;i<d.length;i++){
    v=(v+.02*(Math.random()*2-1))/1.02;
    d[i]=v*3;
  }
  const s=noise.createBufferSource();
  const g=noise.createGain();
  s.buffer=b;
  s.loop=true;
  g.gain.value=.4;
  s.connect(g).connect(noise.destination);
  s.start();
}
