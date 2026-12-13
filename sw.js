// Trackrill service worker: keeps the app files cached so it opens offline.
// The cache name changes with every build, so old files never stick around.
const CACHE='trackrill-0658638f3bf8';
const FILES=["./", "index.html", "app.js", "chart.umd.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "shortcut-add-96.png", "shortcut-add-192.png", "shortcut-cal-96.png", "shortcut-cal-192.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('trackrill-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});
// share sheet: keep the shared file/text for the page, then open the app
async function shareIn(r){const data={title:'',text:'',url:'',file:null};
  try{const f=await r.formData();for(const k of ['title','text','url']){const v=f.get(k);if(typeof v==='string')data[k]=v}
    const file=f.getAll('backup').find(x=>x&&typeof x!=='string'&&(x.size>0||x.name));
    if(file){if(file.size>20*1024*1024)data.bad=1,data.file='';else data.file=await file.text();data.name=file.name||''}
    const c=await caches.open('share-in');await c.put('shared',new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}}))}catch(_){}
  return Response.redirect(new URL('./?shared=1',self.registration.scope).href,303)}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/share-in')){e.respondWith(shareIn(r));return}
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(caches.match('index.html').then(x=>x||fetch(r)));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)));
});
