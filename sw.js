const prefix='onlyforHopper-shell-', cacheName=prefix+'v2'
const files=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png']
const urls=files.map(file=>new URL(file,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  const url=new URL(req.url)
  url.search=''
  if(req.method!=='GET'||!urls.includes(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    try{
      const response=await fetch(req)
      if(response.ok&&!response.redirected){
        try{await cache.put(url.href,response.clone())}catch{}
        return response
      }
      return await cache.match(url.href)||response
    }catch{return await cache.match(url.href)||Response.error()}
  })())
})
