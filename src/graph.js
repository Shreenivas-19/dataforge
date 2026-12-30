import {add,choice,field,int,range,check,random} from './core.js'
export const graphTypes=['Roads','Grid','Complete','Tree','Disconnected','Random','Bipartite','DAG']
export function makeGraph(type='Roads',seed=7){
 const r=random(seed),e=[]
 const put=(i,j,w)=>e.push([i,j,w??1+Math.floor(r()*9)])
 if(type==='Roads')return [[0,1,4],[0,2,2],[1,3,5],[2,1,1],[2,4,7],[3,4,2],[3,5,6],[4,5,2]]
 for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){
   if(type==='Grid'&&(j===i+3||j===i+1&&i%3!==2)||type==='Complete'||type==='Disconnected'&&(i<4)===(j<4)&&j-i<=2||type==='Tree'&&((j-1)>>1)===i||type==='Bipartite'&&i<4&&j>=4||type==='DAG'&&(r()<.2||j===i+1)||type==='Random'&&r()<.28)put(i,j)
 }
 return e
}
export const edgeText=e=>e.map(b=>b.join(' ')).join(', ')
export const matrixText=(n,edges,directed)=>{let a=range(n,()=>range(n,()=>'.'));for(let [u,v,w] of edges){a[u][v]=w;if(!directed)a[v][u]=w}return a.map(row=>row.join(' ')).join('\n')}
export function parseGraph(s,n,directed,format){
 let edges=[],seen=new Map()
 function put(a,b,c=1){
   a=int(a,0,n-1);b=int(b,0,n-1);c=int(c,-1000,1000)
   let key=!directed&&a>b?b+','+a:a+','+b
   if(seen.has(key)){check(seen.get(key)===c,'Each vertex pair needs one consistent weight.');return}
   seen.set(key,c);edges.push([a,b,c])
 }
 if(format==='Matrix'){
   let rows=s.trim().split(/\n|;/).map(row=>row.trim().split(/[\s,]+/))
   check(rows.length===n&&rows.every(r=>r.length===n),'Use an n by n matrix with dots for absent edges.')
   rows.forEach((row,i)=>row.forEach((v,j)=>{if(v!=='.')put(i,j,v)}))
 }else if(format==='Adjacency list'){
   for(let row of s.trim().split(/[\n;]+/)){
     let [u,rest]=row.split(':');check(rest!=null,'Use rows such as 0: 1/4 2/5')
     rest.trim().split(/[,\s]+/).filter(Boolean).forEach(b=>put(u,...b.split('/')))
   }
 }else for(let seg of s.trim().split(/[;,\n]+/).filter(v=>v.trim())){
   let v=seg.trim().split(/\s+/);check([2,3].includes(v.length),'Use edges like 0 1 4, 1 2 5. The weight is optional.');put(...v)
 }
 check(edges.length<=80,'Use up to 80 edges.')
 return edges
}
const definitions=[
 ['bfs','Breadth-first search','V + E','A FIFO queue visits vertices in layers. With unit costs this finds minimum-hop routes.'],
 ['dfs','Depth-first search','V + E','Explore one branch to its end. Return to the last unfinished vertex.'],
 ['dijkstra','Dijkstra’s algorithm','V² + E','Settle the smallest tentative distance. Nonnegative weights guarantee it cannot improve later.'],
 ['bellman','Bellman–Ford','VE','Relax every edge up to V − 1 times. A further improvement reveals a reachable negative cycle.'],
 ['floyd','Floyd–Warshall','V³','Use each vertex as an intermediate stop. Keep a shorter route whenever one appears.'],
 ['astar','A* search','V² + E','Select by g + h. Minimum edge weight times the remaining hop count is a lower bound for reachable routes.'],
 ['prim','Prim’s algorithm','VE','Grow one tree by the lightest edge crossing its boundary. Restart for each disconnected component.'],
 ['kruskal','Kruskal’s algorithm','E log E + V','Sort edges by weight. Union endpoints only if that avoids a cycle.'],
 ['topo','Topological sort','V + E','Remove a vertex with no incoming edges and decrease the indegree of its neighbours.'],
 ['cycle-graph','Cycle detection','V + E','A directed edge to an active ancestor closes a cycle. In an undirected graph skip the parent edge.'],
 ['components','Connected components','V + E','Start a fresh traversal at each unseen vertex.'],
 ['kosaraju','Kosaraju’s SCC','V + E','Finish DFS, reverse all edges, then visit in descending finish order to group mutually reachable vertices.'],
 ['tarjan','Tarjan’s SCC','V + E','Keep unfinished vertices on a stack. A low link equal to discovery time marks a component root.'],
 ['bipartite','Bipartite check','V + E','Give adjacent vertices opposite colours. A conflict identifies an odd cycle.'],
 ['bridges','Bridges','V + E','An edge is a bridge when its child subtree has no alternate route to the parent or earlier vertices.'],
 ['articulation','Articulation points','V + E','Remove a cut vertex and the graph gains components. Compare child low links with discovery times.'],
 ['union','Disjoint-set union','(V + E) α(V)','Join smaller sets to larger ones or compare ranks. Path compression shortens later lookups.'],
 ['flow','Edmonds–Karp max flow','VE²','Find an augmenting path with BFS. Its smallest residual capacity limits the extra flow.']
]
for(const [id,name,cost,idea] of definitions){
 const directed=['topo','tarjan','kosaraju','flow','bellman'].includes(id)
 add('graph',id,name,'O('+cost+')',idea,{
 count:field('Vertices · numbered from 0',6),direction:choice('Direction',['Undirected','Directed'],directed?'Directed':'Undirected'),
 format:choice('Input format',['Edge list','Adjacency list','Matrix']),
 edges:field('Edges · from to weight',edgeText(makeGraph())+(['kosaraju','tarjan'].includes(id)?', 3 2 1, 5 4 3':'')),
 start:field('Source',0),target:field('Destination',5),...(id==='union'?{strategy:choice('Union by',['Size','Rank'])}:{})
 },graph)
}
function graph(t,p,id){
 const n=int(p.count,1,18),directed=p.direction==='Directed',s=int(p.start,0,n-1),dest=int(p.target,0,n-1),e=parseGraph(p.edges,n,directed,p.format)
 if(['prim','kruskal','components','bipartite','bridges','articulation','union'].includes(id))check(!directed,'Select an undirected graph for this experiment.')
 if(['flow','topo','tarjan','kosaraju'].includes(id))check(directed,'Select a directed graph for this experiment.')
 if(['dijkstra','astar','flow'].includes(id))check(e.every(x=>x[2]>=0),'Negative weights invalidate this method. For shortest paths, try Bellman–Ford.')
 const adj=range(n,()=>[]),rev=range(n,()=>[]),arcs=[]
 e.forEach(([i,j,w],k)=>{
   adj[i].push([j,w,k]);rev[j].push([i,w,k]);arcs.push([i,j,w,k])
   if(!directed&&i!==j){adj[j].push([i,w,k]);rev[i].push([j,w,k]);arcs.push([j,i,w,k])}
 })
 const seen=new Set(),picked=[],par=range(n,()=>-1),dist=range(n,()=>Infinity),order=[],badges=[],all=range(n)
 t.a=all;t.view='graph'
 const printable=d=>d.map(v=>v===Infinity?'∞':v)
 function show(ev,note,u=-1,k=-1,vars={}){
   t.meta={edges:e,directed,edge:k,selected:picked,finished:[...seen],labels:badges}
   t.at('graph',81,ev,note,u<0?[]:[u],vars)
 }
 function end(result,note,vars={}){t.mark('graph',83,show)('done',note,-1,-1,vars);return result}
 t.mark('graph',84,show)('start',`${n} vertices and ${e.length} edges. Drag a vertex to move it.`)
 if(['bfs','dfs','components','bipartite'].includes(id)){
   let colors=range(n,()=>-1),parts=[]
   function dfs(u){
     seen.add(u);order.push(u);t.mark('graph',88,show)('visit',`Enter ${u}.`,u,-1,{order,parents:par})
     for(let [v,,k] of adj[u])if(!seen.has(v)){picked.push(k);par[v]=u;dfs(v)}
   }
   if(id==='dfs')dfs(s)
   else for(let root of (id==='bfs'?[s]:all)){
     if(seen.has(root))continue
     let q=[root],block=[];seen.add(root);colors[root]=0;dist[root]=0
     while(q.length){
       let u=q.shift();block.push(u);order.push(u)
       badges[u]=id==='bipartite'?['A','B'][colors[u]]:'d '+dist[u]
       t.mark('graph',98,show)('visit',`Dequeue ${u}.`,u,-1,{queue:q,order,parents:par})
       for(let [v,,k] of adj[u]){
         if(!seen.has(v)){
           seen.add(v);q.push(v);par[v]=u;dist[v]=dist[u]+1;colors[v]=1-colors[u];picked.push(k)
           t.mark('graph',102,show)('enqueue',`Discover ${v} from ${u}.`,v,k,{queue:q,parents:par})
         }else if(id==='bipartite'&&colors[v]===colors[u]){
           t.mark('graph',104,show)('error','Equal colours on an edge. This graph is not bipartite.',u,k);return false
         }
       }
     }
     parts.push(block)
   }
   if(id==='components')return end(parts,'Components · '+parts.map(b=>b.join(', ')).join(' / '))
   if(id==='bipartite')return end(true,'Every edge joins opposite colours.',{colors})
   return end(order,'Visit order · '+order.join(' → '),{parents:par})
 }
 if(['dijkstra','bellman','astar'].includes(id)){
   dist[s]=0;badges.push(...printable(dist))
   let h=range(n,()=>0),price=Math.min(...e.map(x=>x[2]),1000)
   if(id==='astar'){
     let q=[dest];h.fill(Infinity);h[dest]=0
     for(let u of q)for(let [v] of rev[u])if(h[v]===Infinity){h[v]=h[u]+price;q.push(v)}
     h=h.map(x=>isFinite(x)?x:0)
   }
   function relax(u,v,w,k){
     if(dist[u]+w>=dist[v])return false
     dist[v]=dist[u]+w;par[v]=u;badges[v]=dist[v]
     t.mark('graph',125,show)('relax',`Improve distance to ${v} using ${u} → ${v}.`,v,k,{distance:printable(dist),parents:par})
     return true
   }
   if(id==='bellman'){
     for(let i=1;i<n;i++){
       let changed=false
       for(let [u,v,w,k] of arcs)if(relax(u,v,w,k))changed=true
       if(!changed)break
     }
     if(arcs.some(([u,v,w])=>dist[u]+w<dist[v])){t.mark('graph',134,show)('error','Reachable negative cycle. Shortest distances through it are unbounded.');return null}
   }else{
     for(let j=0;j<n;j++){
       let u=-1
       for(let v of all)if(!seen.has(v)&&isFinite(dist[v])&&(u===-1||dist[v]+h[v]<dist[u]+h[u]))u=v
       if(u<0)break
       seen.add(u);t.mark('graph',140,show)('visit',`Settle vertex ${u} at distance ${dist[u]}.`,u,-1,{g:dist[u],h:h[u],distance:printable(dist)})
       if(id==='astar'&&u===dest)break
       for(let [v,w,k] of adj[u])relax(u,v,w,k)
     }
   }
   let path=[]
   if(isFinite(dist[dest]))for(let u=dest;u>=0;u=par[u]){
     path.unshift(u);if(par[u]>=0)picked.push(adj[par[u]].find(x=>x[0]===u)[2])
   }
   return end(dist,path.length?`${path.join(' → ')} · cost ${dist[dest]}.`:'Destination unreachable.',{path,distance:printable(dist),parents:par})
 }
 if(id==='floyd'){
   const m=all.map(i=>all.map(j=>i===j?0:Infinity))
   for(let [u,v,w] of arcs)m[u][v]=Math.min(w,m[u][v])
   for(let k of all)for(let i of all)for(let j of all)if(m[i][k]+m[k][j]<m[i][j]){
     m[i][j]=m[i][k]+m[k][j]
     t.mark('graph',156,show)('relax',`Using ${k} improves ${i} → ${j} to ${m[i][j]}.`,k,-1,{row:i,costs:printable(m[i])})
   }
   if(all.some(i=>m[i][i]<0)){t.mark('graph',158,show)('error','A negative diagonal indicates a negative cycle.');return null}
   return end(m,'All pairs evaluated. Inspect the distance matrix.',{matrix:m.map(printable)})
 }
 if(id==='kruskal'||id==='union'){
   let parent=all.slice(),size=range(n,()=>1),rank=range(n,()=>0),weight=0
   function find(i){
     if(i!==parent[i]){
       let root=find(parent[i])
       if(root!==parent[i]){parent[i]=root;t.mark('graph',166,show)('link','Compress the path to representative '+root+'.',i,-1,{parent})}
     }
     return parent[i]
   }
   let indices=range(e.length)
   if(id==='kruskal')indices.sort((i,j)=>e[i][2]-e[j][2])
   for(let k of indices){
     let [u,v,w]=e[k],a=find(u),b=find(v)
     if(a===b){t.mark('graph',174,show)('reject','Skip an edge inside the same component.',v,k,{parent});continue}
     let by=p.strategy==='Rank'?rank:size
     if(by[a]<by[b])[a,b]=[b,a]
     parent[b]=a;size[a]+=size[b];if(rank[a]===rank[b])rank[a]++
     picked.push(k);weight+=w
     t.mark('graph',179,show)('link',`Join ${u} and ${v}.`,u,k,{parent,size,rank,weight})
   }
   if(id==='union')return end(all.map(find),'All unions applied.',{parent})
   return end(weight,`Minimum spanning forest · cost ${weight}.`,{components:n-picked.length})
 }
 if(id==='prim'){
   let weight=0
   for(let root of [s,...all]){
     if(seen.has(root))continue
     seen.add(root)
     while(true){
       let k=-1
       e.forEach(([u,v,w],i)=>{if(seen.has(u)!==seen.has(v)&&(k<0||w<e[k][2]))k=i})
       if(k<0)break
       let [u,v,w]=e[k];seen.add(u);seen.add(v);picked.push(k);weight+=w
       t.mark('graph',194,show)('link','Choose the cheapest crossing edge.',v,k,{weight})
     }
   }
   return end(weight,'Minimum spanning forest · cost '+weight+'.',{components:n-picked.length})
 }
 if(id==='topo'){
   let deg=rev.map(a=>a.length),q=all.filter(i=>!deg[i])
   while(q.length){
     let u=q.shift();seen.add(u);order.push(u)
     for(let [v] of adj[u])if(--deg[v]===0)q.push(v)
     t.mark('graph',204,show)('visit','Remove '+u+' and update indegrees.',u,-1,{indegree:deg,queue:q,order})
   }
   if(order.length<n){t.mark('graph',206,show)('error','A directed cycle prevents a complete topological order.');return null}
   return end(order,'Order · '+order.join(' → '))
 }
 if(id==='kosaraju'||id==='cycle-graph'){
   let active=new Set(),cycle=false,parts=[]
   function visit(u,parent=-1){
     seen.add(u);active.add(u);t.mark('graph',212,show)('visit','Begin DFS at '+u+'.',u,-1,{active:[...active]})
     for(let [v,,k] of adj[u]){
       if(!seen.has(v))visit(v,u)
       else if(active.has(v)&&(directed||v!==parent)){
         cycle=true;t.mark('graph',216,show)('compare','A back edge closes a cycle.',u,k)
       }
     }
     active.delete(u);order.push(u);t.mark('graph',219,show)('return','Finish '+u+'.',u,-1,{order})
   }
   all.forEach(i=>{if(!seen.has(i))visit(i)})
   if(id==='cycle-graph')return end(cycle,cycle?'Cycle detected.':'No cycle.')
   seen.clear()
   function collect(i,part){
     part.push(i);seen.add(i);badges[i]='C'+parts.length
     t.mark('graph',226,show)('visit','Follow incoming edges in reverse.',i,-1,{part})
     for(let [v] of rev[i])if(!seen.has(v))collect(v,part)
   }
   for(let i of order.reverse())if(!seen.has(i)){let part=[];parts.push(part);collect(i,part)}
   return end(parts,'Strong components · '+parts.map(p=>p.join(', ')).join(' / '))
 }
 if(['tarjan','bridges','articulation'].includes(id)){
   let disc=[],low=[],clock=0,stack=[],on=new Set(),parts=[],cuts=new Set(),bridges=[]
   function visit(u,parent=-1){
     disc[u]=low[u]=++clock;seen.add(u);let children=0
     if(id==='tarjan'){stack.push(u);on.add(u)}
     t.mark('graph',237,show)('visit','Record discovery time at '+u+'.',u,-1,{disc,low,stack})
     for(let [v,,k] of adj[u]){
       if(!disc[v]){
         children++;visit(v,u);low[u]=Math.min(low[u],low[v])
         if(low[v]>disc[u]&&id==='bridges'){picked.push(k);bridges.push([u,v])}
         if((parent===-1?children>1:low[v]>=disc[u])&&id==='articulation'){cuts.add(u);badges[u]='cut'}
       }else if(id==='tarjan'?on.has(v):v!==parent)low[u]=Math.min(low[u],disc[v])
       t.mark('graph',244,show)('update','Update the low link of '+u+'.',u,k,{disc,low,stack})
     }
     if(id==='tarjan'&&low[u]===disc[u]){
       let part=[],v
       do{v=stack.pop();on.delete(v);part.push(v);badges[v]='C'+(parts.length+1)}while(v!==u)
       parts.push(part);t.mark('graph',249,show)('pop','Pop one complete component.',u,-1,{part,stack})
     }
   }
   all.forEach(i=>{if(!disc[i])visit(i)})
   let result=id==='tarjan'?parts:id==='bridges'?bridges:[...cuts]
   return end(result,'Result · '+JSON.stringify(result),{disc,low})
 }
 if(id==='flow'){
   check(s!==dest,'Choose distinct source and destination vertices.')
   let res=all.map(()=>all.map(()=>0)),flow=0
   arcs.forEach(([u,v,w])=>res[u][v]+=w)
   while(true){
     par.fill(-1);par[s]=s;let q=[s]
     for(let u of q)for(let v of all)if(res[u][v]>0&&par[v]===-1){par[v]=u;q.push(v)}
     if(par[dest]<0)break
     let f=Infinity,path=[dest]
     for(let u=dest;u!==s;u=par[u]){f=Math.min(f,res[par[u]][u]);path.unshift(par[u])}
     for(let u=dest;u!==s;u=par[u]){res[par[u]][u]-=f;res[u][par[u]]+=f}
     flow+=f
     t.mark('graph',268,show)('update',`Augment by ${f} along ${path.join(' → ')}.`,dest,-1,{flow,path,residual:res})
   }
   return end(flow,'Maximum flow · '+flow,{residual:res})
 }
}
