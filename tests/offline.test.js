import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import vm from 'node:vm'
test('app shell installs in a repository subdirectory, offline navigation and every module resolve',async()=>{
 const scope='https://example.test/student-project/',events={},store=new Map()
 const cache={async addAll(requests){
   for(let req of requests){
     assert.ok(req.url.startsWith(scope))
     const path=req.url.slice(scope.length)
     assert.ok(existsSync(path),path)
     store.set(req.url,new Response(readFileSync(path)))
   }
 },match:async key=>store.get(key)}
 let removes=[]
 const worker={
   self:{registration:{scope},addEventListener:(name,fn)=>events[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},
   caches:{open:async()=>cache,keys:async()=>['different-app','dataforge:'+scope+':old'],delete:async k=>removes.push(k)},
   fetch:()=>assert.fail('network used while offline'),URL,Request
 }
 vm.runInNewContext(readFileSync('sw.js','utf8'),worker)
 for(let type of ['install','activate']){
   let job;events[type]({waitUntil:p=>job=p});await job
 }
 assert.deepEqual(removes,['dataforge:'+scope+':old'])
 for(let url of [scope,...store.keys()]){
   let job;events.fetch({request:new Request(url),respondWith:p=>job=p})
   assert.ok((await job)?.ok,'missing '+url)
 }
 assert.ok(store.has(scope+'index.html'))
 for(let url of store.keys()){
   if(!url.endsWith('.js'))continue
   for(let m of readFileSync(url.slice(scope.length),'utf8').matchAll(/(?:from |import |new URL\()['"](\.[^'"]+)['"]/g)){
     if(m[1]!=='./')assert.ok(store.has(new URL(m[1],url).href),m[1])
   }
 }
})
test('project entry points use relative paths and install icons exist',()=>{
 const index=readFileSync('index.html','utf8')
 for(let m of index.matchAll(/(?:src|href)="([^"#]+)"/g)){assert.ok(m[1].startsWith('./'));assert.ok(existsSync(m[1]))}
 const manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'))
 assert.equal(manifest.start_url,'./')
 for(let icon of manifest.icons)assert.ok(existsSync(icon.src))
})

