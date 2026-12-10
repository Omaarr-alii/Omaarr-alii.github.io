// يحفظ التطبيق والخطوط والصور وصفحات المصحف عشان يشتغل بدون نت
const V='masjid-v1', KEEP=[V,'audio','mushaf'];
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>!KEEP.includes(x)).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  if(r.mode==='navigate'){ // الصفحة: من النت إذا موجود، وإلا من المحفوظ
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c));return res}).catch(()=>caches.match('./index.html')));return}
  if(r.url.endsWith('.mp3')){e.respondWith(caches.match(r.url).then(h=>h||fetch(r)));return} // الصوت: المحمّل أو من النت بدون حفظ تلقائي
  e.respondWith(caches.match(r.url,{ignoreVary:true}).then(h=>h||fetch(r).then(res=>{
    if(res.status===200||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
