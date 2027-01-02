const CACHE='krevora-v15-28';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./design-images-economy.js','./design-images-midrange.js','./design-images.js','./design-images-neoclassic.js','./design-images-modern.js','./design-images-natural.js','./design-images-hotel.js','./design-images-andalusian.js','./design-images-french.js','./design-images-industrial.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
const OFFLINE_HTML='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KREVORA دون إنترنت</title><body style="font-family:Tahoma,Arial,sans-serif;background:#0c0d10;color:#f5f2ea;text-align:center;padding:40px 20px"><h1 style="color:#c8a45b">KREVORA</h1><p>أنت دون إنترنت، ولم تُحفظ نسخة التطبيق على هذا الجهاز بعد.</p><p>اتصل بالإنترنت مرة واحدة وافتح التطبيق، وبعدها سيعمل دون إنترنت وبياناتك محفوظة على جهازك.</p></body></html>';
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  if(e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html')){
    // Network-first for the app shell so updates arrive; cache fallback keeps offline use.
    e.respondWith(fetch(e.request).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy))}
      return res;
    }).catch(async()=>{
      const hit=await caches.match('./index.html');
      return hit||new Response(OFFLINE_HTML,{headers:{'Content-Type':'text/html; charset=utf-8'}});
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
    return res;
  })));
});
