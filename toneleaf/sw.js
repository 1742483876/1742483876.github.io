// Limit cache maintenance to this app. A release is usable only when all
// resources are present, including the model and sound bank in index.html.
const prefix='toneleaf-practice-'
const cacheName=prefix+'2.0.0'
const base=self.registration.scope
const index=new URL('index.html',base).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(['index.html','app.webmanifest','icon.svg','icon.png'].map(path=>new Request(new URL(path,base),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(base))return
 const url=new URL(e.request.url)
 url.search=''
 const key=url.href===base?index:url.href
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(key)||fetch(e.request)
 })())
})
