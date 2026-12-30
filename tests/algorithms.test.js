import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import '../src/registry.js'
import {labs,execute,range,random} from '../src/core.js'
import {solve,methods,maze,generators,L,W,H} from '../src/pathfinding.js'
import {interpret} from '../src/interpreter.js'
import {parseGraph,matrixText} from '../src/graph.js'
const rng=random(825)
const run=(id,p)=>execute(id,p).result
const sorted=a=>a.slice().sort((a,b)=>a-b)
for(let [id,d] of Object.entries(labs))test('Replay and source · '+id,()=>{
 let r=execute(id),events=r.frames
 assert.ok(events.length&&events.length<=6000)
 assert.ok(['done','error'].includes(events.at(-1).op))
 assert.deepEqual(events,execute(id).frames)
 let copy=structuredClone(events)
 let k=0
 for(const f of events){
   assert.ok(f.note)
   assert.ok(Array.isArray(f.data))
   if(f.source){
     let [file,line]=f.source
     assert.ok(readFileSync('src/'+file+'.js','utf8').split('\n')[line-1].includes("('"+file+"',"+line+","))
   }
   assert.deepEqual(f,copy[k++])
 }
 while(k--)assert.deepEqual(copy[k],events[k])
 if(events.length>1){
   events[0].data.push('mutated')
   assert.deepEqual(events[1].data,copy[1].data)
 }
})
test('Sorting · deterministic multisets, negative numbers, stability and order',()=>{
 let stable=['optimized','bubble','merge','binary-insertion','insertion','radix','counting','bucket','cocktail','gnome','odd-even']
 for(let [id,d] of Object.entries(labs))if(d.group==='sort'){
   for(let n=0;n<25;n++){
     let len=id==='bitonic'?[0,1,2,4,8,16][n%6]:id==='bogo'?n%6:n
     let a=range(len,()=>Math.floor(rng()*13)-6)
     if(n%5===1)a=sorted(a)
     if(n%5===2)a=sorted(a).reverse()
     if(n%6===4)a=a.map(()=>3)
     let {result,frames}=execute(id,{values:a})
     assert.deepEqual(sorted(result),sorted(a),id)
     if(id!=='bogo'||frames.at(-1).op==='done')assert.deepEqual(result,sorted(a),id)
     const tags=frames.at(-1).records
     assert.deepEqual(sorted(tags),range(len),id)
     assert.deepEqual(tags.map(i=>a[i]),result,id)
     if(stable.includes(id))result.forEach((v,i)=>{if(i&&result[i-1]===v)assert.ok(tags[i]>tags[i-1],id)})
   }
 }
 assert.throws(()=>run('bitonic',{values:'1,2,3'}))
 assert.deepEqual(run('merge',{values:range(40,i=>40-i)}),range(40,i=>i+1))
})
test('Search · returned index matches or reports absence',()=>{
 for(let [id,d] of Object.entries(labs))if(d.group==='search'){
   for(let n=0;n<45;n++){
     let a=sorted(range(n,()=>Math.floor(rng()*33)-16)),target=Math.floor(rng()*47)-23,i=run(id,{values:a,target})
     assert.ok(i===-1?!a.includes(target):a[i]===target,id+' '+a+' '+target)
   }
 }
 assert.throws(()=>run('binary',{values:'3 1 2'}))
})
test('Array insert/delete and resize bounds',()=>{
 let r=execute('array')
 assert.equal(r.frames.at(-1).stats.shifts,3)
 assert.deepEqual(r.result,[12,24,45,36,48,60])
 assert.deepEqual(run('array',{operation:'Delete'}),[12,24,48,60])
 assert.throws(()=>run('array',{operation:'Insert',index:20}))
 assert.throws(()=>run('array',{values:'1,2',capacity:2,index:1}))
 assert.deepEqual(run('dynamic-array',{capacity:5}),r.result)
 assert.deepEqual(run('matrix',{values:'1,2,3,4,5,6',cols:3,order:'Column-major'}),[1,4,2,5,3,6])
})
test('Linked pointers, reversal, cycle and filtering',()=>{
 for(let id of ['linked','double','circular-list','circular-double']){
   const loop=id.includes('circular')
   let {result,frames}=execute(id,{operation:'Reverse'}),f=frames.at(-1)
   assert.deepEqual(result,[60,48,36,24,12])
   assert.equal(f.head,4);assert.equal(f.tail,0)
   assert.equal(f.nodes[0].next,loop?4:null)
   if(id.includes('double'))assert.equal(f.nodes[4].prev,loop?0:null)
   assert.equal(run(id,{operation:'Detect cycle'}),loop)
   assert.deepEqual(run(id,{operation:'Remove duplicates',values:'1,4,4,1,3'}),[1,4,3])
   assert.deepEqual(run(id,{operation:'Delete',index:0,values:'17'}),[])
 }
 assert.equal(run('linked',{operation:'Edit pointer',index:3,link:1}),true)
})
test('Stack, queue, wraparound, priorities, expressions',()=>{
 assert.deepEqual(run('stack',{operation:'Pop'}),[14,32])
 assert.deepEqual(run('queue',{operation:'Dequeue'}),[32,21])
 assert.deepEqual(run('priority',{operation:'Dequeue'}),[14,21])
 assert.deepEqual(run('deque',{operation:'Insert front'}),[45,14,32,21])
 assert.deepEqual(execute('ring').frames.at(-1).data,[21,45,null,null,14,32])
 assert.equal(execute('stack',{values:'',operation:'Pop'}).frames.at(-1).op,'error')
 assert.equal(execute('queue',{capacity:3}).frames.at(-1).op,'error')
 assert.equal(run('expression',{operation:'Evaluate infix'}),9)
 assert.equal(run('expression',{operation:'Evaluate prefix',expression:'- * + 3 4 2 5'}),9)
 assert.equal(run('expression',{operation:'Evaluate postfix',expression:'3 4 + 2 * 5 -'}),9)
 assert.equal(run('expression',{operation:'Evaluate infix',expression:'2^3^2'}),512)
})
test('Hash maps resolve collisions and reject absent keys safely',()=>{
 for(let id of ['chaining','probing','quadratic','double-hash']){
   const values='-3, 10, 23, 36, 10',capacity=13
   assert.deepEqual(sorted(run(id,{values,capacity,value:49}).flat()),[-3,10,23,36,49])
   assert.deepEqual(sorted(run(id,{values,capacity,value:23,operation:'Delete'}).flat()),[-3,10,36])
   assert.deepEqual(sorted(run(id,{values,capacity,value:17,operation:'Resize'}).flat()),[-3,10,23,36])
   assert.equal(execute(id,{values,capacity,value:100,operation:'Find'}).frames.at(-1).note,'Key absent.')
 }
})
test('Graph representations, paths, SCCs and cuts',()=>{
 const e=[[0,1,0],[1,2,-3]]
 assert.deepEqual(parseGraph(matrixText(3,e,true),3,true,'Matrix'),e)
 assert.deepEqual(parseGraph('0: 1/0\n1: 2/-3\n2:',3,true,'Adjacency list'),e)
 assert.deepEqual(run('bfs'),[0,1,2,3,4,5])
 assert.deepEqual(sorted(run('dfs')),range(6))
 assert.deepEqual(run('dijkstra'),[0,3,2,8,9,11])
 assert.equal(run('astar')[5],11)
 assert.equal(run('floyd')[0][5],11)
 assert.equal(run('prim'),12)
 assert.equal(run('kruskal'),12)
 assert.equal(run('flow'),6)
 assert.equal(run('bipartite'),false)
 assert.equal(run('cycle-graph'),true)
 assert.equal(run('topo',{edges:'0 1,1 2,2 0'}),null)
 assert.throws(()=>run('dijkstra',{edges:'0 1 -1'}))
 assert.equal(run('bellman',{edges:'0 1 2,1 2 -2,2 1 1'}),null)
 assert.deepEqual(run('bellman',{edges:'0 1 4,0 2 7,1 2 -2'}).slice(0,3),[0,4,2])
 assert.deepEqual(run('components',{edges:'0 1,2 3,3 4'}),[[0,1],[2,3,4],[5]])
 assert.equal(run('bridges',{edges:'0 1,1 2,2 0,1 3'}).length,1)
 assert.deepEqual(run('articulation',{edges:'0 1,1 2,2 0,1 3'}),[1])
 const norm=arr=>arr.map(a=>sorted(a).join(',')).sort()
 for(let i=0;i<15;i++){
   let edges=range(6).flatMap(u=>range(6).flatMap(v=>v!==u&&rng()<.3?[u+' '+v+' '+Math.floor(rng()*10)]:[])).join(', ')
   assert.deepEqual(norm(run('tarjan',{edges})),norm(run('kosaraju',{edges})))
   const p={edges,direction:'Directed'}
   assert.deepEqual(run('dijkstra',p),run('floyd',p)[0])
   assert.deepEqual(run('dijkstra',p)[5],run('astar',p)[5])
 }
})
test('Pathfinding · reachability, path length and admissible heuristics',()=>{
 const s=W+1,goals=[L-W-2]
 for(let type of generators)for(let seed=0;seed<5;seed++){
   let grid=maze(type,seed);grid[s]=grid[goals[0]]=1
   let results=methods.map(id=>solve(grid,s,goals,id))
   results.forEach(r=>{
     assert.ok(r.path.length,type+' '+r.method)
     assert.equal(r.path[0],s);assert.equal(r.path.at(-1),goals[0])
     r.path.forEach((v,i)=>{assert.ok(grid[v]);if(i)assert.ok([1,W].includes(Math.abs(v-r.path[i-1])))})
   })
   for(let i of [2,3,5])assert.equal(results[i].cost,results[0].cost)
 }
 for(let i=0;i<12;i++){
   let grid=range(L,()=>Math.floor(rng()*5)),g=[L-4,23,200]
   for(let j of [s,...g])grid[j]=1
   let result=solve(grid,s,g,'Dijkstra')
   for(let h of ['Manhattan','Euclidean','Chebyshev'])assert.equal(solve(grid,s,g,'A*',h).cost,result.cost)
   assert.equal(solve(grid,s,g,'Bidirectional BFS').path.length,solve(grid,s,g,'BFS').path.length)
 }
})
test('DP, recursion, greedy and branch bounds',()=>{
 assert.equal(run('knapsack'),22);assert.equal(run('tabfib'),8)
 assert.equal(run('fib'),run('memo'));assert.equal(run('gcd'),6)
 assert.equal(run('factorial'),720);assert.equal(run('hanoi'),7)
 assert.equal(execute('fib',{limit:2}).frames.at(-1).op,'error')
 assert.equal(run('coins'),2);assert.equal(run('greedy-coins'),3)
 assert.equal(run('edit'),3);assert.equal(run('lis'),4);assert.equal(run('lcs'),3)
 assert.equal(run('chain'),4500);assert.equal(run('gridpaths'),126)
 assert.equal(run('max-sub'),6);assert.equal(run('bound-pack'),220)
 assert.equal(run('fractional'),240);assert.equal(run('assignment'),9);assert.equal(run('tsp'),80)
 assert.equal(run('queens',{n:3}),'No solution')
 assert.equal(run('permutations').length,24);assert.equal(run('combinations').length,6)
 assert.equal(run('subset').length,16);assert.equal(run('subset-sum')[0].reduce((a,v)=>a+v),9)
 const b=run('sudoku');assert.equal(b.length,81)
 for(let i=0;i<9;i++){assert.equal(new Set(b.slice(i*9,i*9+9)).size,9);assert.equal(new Set(range(9,j=>b[9*j+i])).size,9)}
})
test('String matching, suffix structures and trie',()=>{
 for(let id of ['naive','kmp','rabin','z-match','suffix-array','suffix-tree']){
   assert.deepEqual(run(id,{text:'ABABABA',pattern:'ABA'}),[0,2,4])
   assert.deepEqual(run(id,{text:'aaaa',pattern:'aa'}),[0,1,2])
 }
 assert.deepEqual(run('trie',{prefix:'car'}),['car','card','care'])
})
test('Ranges, caches, skip list and membership',()=>{
 for(let id of ['segment','fenwick'])assert.equal(run(id),28)
 assert.equal(run('sparse-table'),3)
 assert.equal(run('skip'),4)
 assert.equal(run('bloom'),true)
 assert.deepEqual(run('monoqueue'),[6,6,6,7])
 assert.deepEqual(run('monostack'),[6,6,7,5,7,null])
 assert.deepEqual(run('interval'),[10,30])
 assert.deepEqual(run('lru',{values:'1,2,1,3',capacity:2}),[1,3])
 assert.deepEqual(run('lfu',{values:'1,2,1,3',capacity:2}),[1,3])
 assert.notEqual(run('merkle'),run('merkle',{value:25}))
})
test('Restricted programs and hard limits',()=>{
 assert.deepEqual(interpret('let i = 0; let sum = 0; while(i < a.length){sum += a[i]; i++;} console.log(sum);',[1,3,5]).output,['9'])
 assert.throws(()=>interpret('while(1){}',[]),/3,000/)
 assert.throws(()=>interpret('console.log(a[12]);',[1]))
 assert.throws(()=>interpret('fetch("bad")',[]))
 assert.throws(()=>interpret('console.log(document)',[]))
 assert.throws(()=>execute('queens',{n:100}))
})
