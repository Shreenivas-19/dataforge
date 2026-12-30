import {check,range,random} from './core.js'
export const methods=['BFS','DFS','Dijkstra','A*','Greedy best-first','Bidirectional BFS']
export const generators=['Backtracking','Prim','Kruskal','Recursive division','Open grid']
export const terrain=['Road','Wall','Forest','Water','Mountain','Start','Goal','Extra goal']
export const W=25,H=15,L=W*H
const adjacent=i=>[i%W<W-1?i+1:-1,i+W,i%W?i-1:-1,i-W].filter(j=>j>=0&&j<L)
export function maze(kind,seed){
 const r=random(seed),pick=a=>a[Math.floor(r()*a.length)]
 let grid=range(L,()=>0),cells=range(L).filter(i=>i%W%2===1&&Math.floor(i/W)%2===1)
 if(kind==='Open grid')return grid.fill(1)
 if(kind==='Recursive division'){
   grid.fill(1)
   function cut(x,y,w,h){
     if(w<3||h<3)return
     let vertical=w>=h
     let size=vertical?w:h
     let k=2*Math.floor(r()*Math.floor((size-1)/2))+1
     let len=vertical?h:w,gap=2*Math.floor(r()*Math.ceil(len/2))
     for(let i=0;i<len;i++)if(i!==gap)grid[(y+(vertical?i:k))*W+x+(vertical?k:i)]=0
     cut(x,y,vertical?k:w,vertical?h:k)
     cut(x+(vertical?k+1:0),y+(vertical?0:k+1),vertical?w-k-1:w,vertical?h:h-k-1)
   }
   cut(0,0,W,H);return grid
 }
 const neighbours=i=>[i+2,i-2,i+2*W,i-2*W].filter(j=>cells.includes(j))
 const link=(i,j)=>grid[i]=grid[j]=grid[(i+j)/2]=1
 if(kind==='Kruskal'){
   let sets=range(L),find=i=>i===sets[i]?i:sets[i]=find(sets[i])
   const edges=cells.flatMap(i=>neighbours(i).filter(j=>j>i).map(j=>[i,j,r()])).sort((a,b)=>a[2]-b[2])
   for(let [i,j] of edges)if(find(i)!==find(j)){link(i,j);sets[find(i)]=find(j)}
 }else{
   let stack=[cells[0]];grid[cells[0]]=1
   while(stack.length){
     let i=kind==='Prim'?pick(stack):stack.at(-1),free=neighbours(i).filter(j=>!grid[j])
     if(free.length){let j=pick(free);link(i,j);stack.push(j)}
     else stack.splice(stack.indexOf(i),1)
   }
 }
 return grid
}
export function solve(grid,s,goals,method,heuristic='Manhattan'){
 const events=[],before=performance.now(),seen=new Set(),pred=range(L,()=>-1),cost=range(L,()=>Infinity)
 let path=[],peak=0,frontier=0
 function visit(i,q){
   seen.add(i);peak=Math.max(peak,q.length);frontier=q.length
   events.push({i,front:q.slice(),visited:seen.size})
 }
 const reconstruct=(i,previous)=>{let out=[];while(i>=0){out.push(i);i=previous[i]}return out}
 if(method==='Bidirectional BFS'){
   let other=range(L,()=>-1),A=new Set([s]),B=new Set(goals),qa=[s],qb=goals.slice(),best=Infinity
   function expand(q,P,M,N,back){
     let len=q.length
     for(let u=0;u<len;u++){
       let i=q.shift();visit(i,qa.concat(qb))
       if(N.has(i)){
         const route=reconstruct(i,pred).reverse().concat(reconstruct(i,other).slice(1))
         if(route.length<best){best=route.length;path=route}
       }
       for(let j of adjacent(i))if(grid[j]&&!M.has(j)){M.add(j);P[j]=i;q.push(j)}
     }
   }
   while(qa.length&&qb.length&&!path.length){expand(qa,pred,A,B);expand(qb,other,B,A)}
 }else{
   const h=i=>Math.min(...goals.map(j=>{
     let x=Math.abs(i%W-j%W),y=Math.abs(Math.floor(i/W)-Math.floor(j/W))
     return heuristic==='Manhattan'?x+y:heuristic==='Euclidean'?Math.hypot(x,y):Math.max(x,y)
   }))
   const q=[s],weighted=method==='Dijkstra'||method==='A*'
   const score=i=>(weighted?cost[i]:0)+(method==='A*'||method==='Greedy best-first'?h(i):0)
   cost[s]=0
   while(q.length){
     if(weighted||method==='Greedy best-first')q.sort((a,b)=>score(a)-score(b))
     let i=method==='DFS'?q.pop():q.shift()
     if(goals.includes(i)){visit(i,q);path=reconstruct(i,pred).reverse();break}
     for(let j of adjacent(i)){
       if(!grid[j]||seen.has(j))continue
       let alt=cost[i]+(weighted?grid[j]:1)
       if(cost[j]===Infinity||weighted&&alt<cost[j]){
         cost[j]=alt;pred[j]=i;if(!q.includes(j))q.push(j)
       }
     }
     visit(i,q)
   }
 }
 return {method,events,path,cost:path.slice(1).reduce((a,b)=>a+grid[b],0),peak,ms:performance.now()-before,bytes:16*L+peak*4}
}
