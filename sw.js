const version = 192370444
const files = [
 "index.html",
 "manifest.webmanifest",
 "assets/192.png",
 "assets/512.png",
 "assets/DMMono_400Regular.ttf",
 "assets/Inter_400Regular.ttf",
 "assets/Inter_700Bold.ttf",
 "assets/NotoSansKannada-Regular.ttf",
 "assets/SpaceGrotesk_700Bold.ttf",
 "assets/dm-mono-OFL.txt",
 "assets/inter-OFL.txt",
 "assets/mark.svg",
 "assets/noto-OFL.txt",
 "assets/space-grotesk-OFL.txt",
 "src/advanced.js",
 "src/app.js",
 "src/art.js",
 "src/bench.js",
 "src/core.js",
 "src/design.js",
 "src/dynamic.js",
 "src/games.js",
 "src/graph.js",
 "src/interpreter.js",
 "src/lab.js",
 "src/learn.js",
 "src/linear.js",
 "src/pathfinding.js",
 "src/program-worker.js",
 "src/program.js",
 "src/registry.js",
 "src/render.js",
 "src/sort.js",
 "src/style.css",
 "src/tools.js",
 "src/trees.js",
 "src/ui.js",
 "src/world.js"
]
const prefix='dataforge:'+self.registration.scope+':'
const key=prefix+version
const address=p=>new URL(p,self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(key)
 await c.addAll(files.map(f=>new Request(address(f),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 if(!url.href.startsWith(self.registration.scope))return
 const rel=url.pathname.slice(new URL(self.registration.scope).pathname.length)
 const file=rel||'index.html'
 if(!files.includes(file))return
 event.respondWith((async()=>{
   const c=await caches.open(key)
   return await c.match(address(file))||fetch(req)
 })())
})
