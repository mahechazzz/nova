const CACHE='nova-v2';
const ASSETS=[
  './index.html',
  './icon.svg',
  './icon.png',
  './manifest.json',
  './modules/utils.js',
  './modules/sync.js',
  './modules/ai.js',
  './modules/ui.js',
  './modules/voice.js',
  './modules/docs.js',
  './modules/app.js',
  './modules/extras.js',
  './config.js'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
});

self.addEventListener('fetch',e=>{
  e.respondWith(
    fetch(e.request).catch(()=>caches.match(e.request))
  );
});
