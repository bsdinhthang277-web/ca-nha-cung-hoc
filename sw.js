// Có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã lưu. Không can thiệp vào kết nối Google Sheet.
const C='ca-nha-cung-hoc-v1',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ca-nha-cung-hoc-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    e.respondWith((async()=>{const c=await caches.open(C);const net=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok)c.put('./',x.clone());return x});
      const old=await c.match('./');if(!old)return net;
      return Promise.race([net.catch(()=>old),new Promise(s=>setTimeout(()=>s(old),4000))])})());
    return}
  if(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.open(C).then(async c=>{const old=await c.match(r);const net=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x});if(old){net.catch(()=>{});return old}return net}));
});
