'use strict'
const prefix='rosy-cove-'+self.registration.scope+'-'
const cacheId=prefix+'1.0.b2bd526b'
const root=new URL('./',self.location.href)
const files=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheId)
  try{
    await Promise.all(files.map(async file=>{
      const url=new URL(file,root)
      const res=await fetch(url,{cache:'no-store'})
      if(!res.ok||res.redirected)throw Error('Missing '+file)
      if(file==='./'&&!(await res.clone().text()).includes('data-release="1.0.b2bd526b"'))throw Error('Release mismatch')
      await cache.put(url,res)
    }))
  }catch(e){await caches.delete(cacheId);throw e}
})()))
self.addEventListener('message',e=>{
  if(e.data==='activate')e.waitUntil(self.skipWaiting())
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim()
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheId)await caches.delete(key)
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return
  const path=url.pathname.slice(root.pathname.length)
  if(path&&path!=='index.html'&&!files.includes(path))return
  const key=!path||path==='index.html'?root:new URL(path,root)
  event.respondWith(caches.open(cacheId).then(cache=>cache.match(key)).then(res=>res||fetch(event.request)))
})
