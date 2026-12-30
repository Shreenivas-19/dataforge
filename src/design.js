import {add,check,dataset,field,choice,int,nums,range} from './core.js'
import {treeState} from './trees.js'
const addDesign=(id,name,cost,idea,fields,run)=>add('design',id,name,cost,idea,fields,run)
addDesign('activities','Activity selection','O(n log n)','Pick the compatible meeting with the earliest finishing time to leave room for the rest.',{...dataset('1, 3, 0, 5, 8, 5'),finish:field('Finish times','2, 4, 6, 7, 9, 9')},(t,p)=>{
 let a=nums(p.values,18),b=nums(p.finish,18),end=-Infinity,out=[]
 check(a.length===b.length&&a.every((x,i)=>x<b[i]),'Each start time must have a later finish time.')
 t.a=a.map((x,i)=>x+'–'+b[i]);t.meta={finished:out}
 for(let i of range(a.length).sort((i,j)=>b[i]-b[j])){
   let ok=a[i]>=end
   if(ok){out.push(i);end=b[i]}
   t.at('design',11,ok?'visit':'reject',ok?'Accept this interval.':'It overlaps the last chosen interval.',[i],{end,out})
 }
 return out
})
const weightFields={...dataset('60, 100, 120'),weights:field('Weights','10, 20, 30'),capacity:field('Capacity',50)}
for(const fraction of [true,false])addDesign(fraction?'fractional':'bound-pack',fraction?'Fractional knapsack':'Knapsack · branch and bound',fraction?'O(n log n)':'O(n × 2ⁿ) upper bound',fraction?'Use the highest remaining value per unit of weight. Fractions are allowed.':'Bound a branch by filling its remaining space fractionally. Prune when this cannot beat the best whole-item solution.',weightFields,(t,p)=>{
 let a=t.a=nums(p.values,10),w=nums(p.weights,10),cap=int(p.capacity,0),ids=range(a.length),best=0
 check(a.length===w.length&&w.every(x=>x>0)&&a.every(x=>x>=0),'Use nonnegative values and a positive weight for every item.')
 ids.sort((i,j)=>a[j]/w[j]-a[i]/w[i])
 function fill(k,c,v,trace=false){
   for(let i of ids.slice(k)){
     const f=Math.min(1,c/w[i]);c-=f*w[i];v+=f*a[i]
     if(trace)t.at('design',23,'visit','Take '+(100*f).toFixed(1)+'% of this item.',[i],{remaining:c,value:v})
     if(!c)break
   }
   return v
 }
 function visit(k,c,v){
   best=Math.max(v,best)
   if(k===a.length)return
   let upper=fill(k,c,v),i=ids[k]
   t.at('design',32,upper<=best?'reject':'recurse',upper<=best?'Prune. The upper bound cannot improve the result.':'Try taking or skipping this item.',[i],{upper,best,remaining:c})
   if(upper<=best)return
   if(c>=w[i])visit(k+1,c-w[i],v+a[i])
   visit(k+1,c,v)
 }
 if(fraction)return fill(0,cap,0,true)
 visit(0,cap,0);return best
})
addDesign('greedy-coins','Greedy coin change','O(n log n)','Try the largest affordable coin. Compare 1, 3, 4 for amount 6 with the minimum coin change table.',{...dataset('1, 3, 4'),amount:field('Amount',6)},(t,p)=>{
 const a=t.a=nums(p.values).sort((a,b)=>b-a)
 check(a.every(x=>x>0),'Use positive denominations.')
 let due=int(p.amount,0),count=0
 for(let [i,v] of a.entries()){
   let take=Math.floor(due/v);due-=take*v;count+=take
   t.at('design',46,'read',`Use ${take} coins of value ${v}.`,[i],{due,count})
 }
 return due?'Greedy choice left '+due+' unpaid':count
})
addDesign('huffman','Huffman coding','O(n² log n) with repeated sorting','Combine the two least frequent symbols. A left branch contributes 0 and a right branch contributes 1.',{text:field('Text','MISSISSIPPI')},(t,p)=>{
 let freq=new Map()
 for(const c of p.text)freq.set(c,(freq.get(c)||0)+1)
 check(freq.size>0&&freq.size<=24,'Enter text with 1–24 distinct symbols.')
 let q=[...freq].map(([c,v])=>({c,v})),codes={}
 while(q.length>1){
   q.sort((a,b)=>a.v-b.v)
   let l=q.shift(),r=q.shift(),z={v:l.v+r.v,l,r};q.push(z)
   treeState(t,z,undefined,v=>(v.c??'')+v.v)
   t.at('design',59,'link','Combine the two minimum frequencies.',[0],{frequencies:q.map(z=>z.v)})
 }
 function walk(z,path){
   if(z.c!=null)codes[z.c]=path||'0'
   else{walk(z.l,path+'0');walk(z.r,path+'1')}
 }
 walk(q[0],'');treeState(t,q[0],undefined,v=>(v.c??'')+v.v)
 t.at('design',66,'done','Read codes from root to leaf.',[],{codes})
 return codes
})
const maze={grid:field('Rows · 0 is open, 1 is blocked','00010\n11010\n00000\n01110\n00000')}
for(let id of ['maze','flood'])add(id==='flood'?'recurse':'design',id,id==='maze'?'Rat in a maze':'Flood fill','O(rows × columns)','Visit open neighbours recursively. Mark each cell before exploring to prevent a cycle.',maze,(t,p,id)=>{
 let rows=p.grid.trim().split(/[\n;]+/),w=rows[0].length,a=t.a=rows.join('').split(''),seen=new Set(),path=[]
 check(w&&w<=12&&rows.length<=12&&rows.every(r=>r.length===w&&/^[01]+$/.test(r)),'Use a rectangular 0/1 grid up to 12 by 12.')
 t.meta={cols:w,finished:path}
 function dfs(i){
   if(i<0||i>=a.length||a[i]==='1'||seen.has(i))return false
   seen.add(i);path.push(i);a[i]='●';t.at('design',76,'recurse','Mark this cell and explore neighbours.',[i],{visited:seen.size,stack:path})
   if(id==='maze'&&i===a.length-1)return true
   for(let j of [i%w<w-1?i+1:-1,i+w,i%w?i-1:-1,i-w])if(dfs(j))return true
   path.pop()
   if(id==='maze'){a[i]='×';t.at('design',80,'return','Dead end. Return to the last choice.',[i])}
   return false
 }
 let ok=dfs(0)
 return id==='maze'?ok?path:'No route':seen.size
})
addDesign('queens','N-Queens','O(n! × n) upper bound','A queen attacks her column and both diagonals. Place one per row and undo choices that trap later rows.',{n:field('Board size · 1–10',6)},(t,p)=>{
 let n=int(p.n,1,10),q=[],a=t.a=range(n*n,()=>null);t.meta={cols:n}
 function place(r){
   if(r===n)return true
   for(let j=0;j<n;j++){
     let i=r*n+j
     if(q.some((v,k)=>v===j||Math.abs(v-j)===r-k)){t.at('design',92,'reject','A previous queen attacks this cell.',[i],{row:r,column:j});continue}
     q.push(j);a[i]='Q';t.at('design',93,'place','Safe column and diagonals. Place a queen.',[i],{queens:q})
     if(place(r+1))return true
     q.pop();a[i]=null;t.at('design',95,'return','Backtrack and try the next column.',[i])
   }
   return false
 }
 return place(0)?q:'No solution'
})
addDesign('sudoku','Sudoku solver','O(9ᵉ) worst for e blanks','Choose the blank with fewest candidates. Reject repeated digits in a row, column or 3 × 3 box.',{board:field('9 rows · use 0 for blanks','530070000\n600195000\n098000060\n800060003\n400803001\n700020006\n060000280\n000419005\n000080079')},(t,p)=>{
 let s=p.board.replace(/\s/g,'')
 check(/^[0-9]{81}$/.test(s),'Provide exactly 81 digits.')
 let a=t.a=s.split('').map(v=>+v||null);t.meta={cols:9}
 const conflict=(i,j)=>i!==j&&(i%9===j%9||Math.floor(i/9)===Math.floor(j/9)||Math.floor(i/27)===Math.floor(j/27)&&Math.floor(i%9/3)===Math.floor(j%9/3))
 check(a.every((v,i)=>!v||!a.some((u,j)=>v===u&&conflict(i,j))),'Given digits already conflict.')
 function solve(){
   let k=-1,best=[]
   for(let i=0;i<a.length;i++)if(!a[i]){
     const used=new Set(a.filter((_,j)=>conflict(i,j))),v=range(9,i=>i+1).filter(x=>!used.has(x))
     if(!v.length)return false
     if(k<0||v.length<best.length){k=i;best=v}
   }
   if(k<0)return true
   for(let v of best){
     a[k]=v;t.at('design',116,'place','Try digit '+v+'.',[k],{candidates:best})
     if(solve())return true
     a[k]=null;t.at('design',118,'return','A contradiction appeared. Remove this guess.',[k])
   }
   return false
 }
 t.at('design',122,'start','Read the given digits.')
 return solve()?a.join(''):'No solution'
})
for(const [id,name,opts] of [['subset','Subset enumeration',{}],['subset-sum','Subset sum',{target:field('Target',9)}],['permutations','Permutations',{}],['combinations','Combinations',{k:field('Choose k',2)}]])addDesign(id,name,id==='permutations'?'O(n × n!)':'O(n × 2ⁿ) upper bound','Build a choice one item at a time. On return remove the last choice before trying another.',{...dataset('2, 3, 5, 7'),...opts},(t,p,id)=>{
 let a=t.a=nums(p.values,id==='permutations'?6:10),out=[],path=[],goal=int(p.target??0),k=int(p.k??a.length,0,a.length)
 function visit(start,sum){
   const row=path.map(i=>a[i])
   let hit=id==='subset'||(id==='subset-sum'?sum===goal:path.length===k)
   if(hit)out.push(row)
   t.at('design',131,hit?'visit':'recurse',hit?'Record this choice.':'Extend the current choice.',path,{selection:row,sum,solutions:out.length})
   if(hit&&id==='subset-sum')return true
   if(id==='combinations'&&path.length===k)return false
   for(let i=start;i<a.length;i++){
     if(id==='permutations'&&path.includes(i))continue
     path.push(i)
     if(visit(id==='permutations'?0:i+1,sum+a[i]))return true
     path.pop()
   }
   return false
 }
 visit(0,0)
 t.at('design',143,'done',id==='subset-sum'?out.length?'Match · '+out[0].join(' + '):'No subset.':out.length+' choices recorded.',path,{count:out.length})
 return out
})
addDesign('colouring','Graph colouring','O(kⁿ × E)','Try one colour at a time. Neighbours cannot share a colour.',{n:field('Vertices',5),edges:field('Unweighted pairs','0 1, 1 2, 2 0, 2 3, 3 4, 4 0'),k:field('Colours',3)},(t,p)=>{
 let n=int(p.n,1,9),k=int(p.k,1,6),edges=p.edges.split(',').map(s=>nums(s,2,2)),labels=range(n,()=>0)
 check(edges.flat().every(i=>i>=0&&i<n),'Vertex numbers must be in range.')
 t.a=range(n);t.view='graph';t.meta={labels,edges}
 function go(i){
   if(i===n)return true
   for(let c=1;c<=k;c++){
     labels[i]=c
     let bad=edges.some(([u,v])=>labels[u]&&labels[u]===labels[v])
     t.at('design',155,bad?'reject':'place',bad?'Equal neighbour colours.':'Assign colour '+c+'.',[i],{labels})
     if(!bad&&go(i+1))return true
     labels[i]=0
   }
   return false
 }
 return go(0)?labels:'No colouring'
})
for(const id of ['tsp','assignment'])addDesign(id,id==='tsp'?'Travelling salesperson':'Assignment problem','O(n! × n²) upper bound','A lower bound adds cheapest possible remaining moves, ignoring conflicts. Prune when the bound reaches the incumbent.',{matrix:field('Square cost matrix · 2–7 rows',id==='tsp'?'0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0':'9 2 7\n6 4 3\n5 8 1')},(t,p,id)=>{
 let m=p.matrix.trim().split(/[\n;]+/).map(r=>nums(r,7,2)),n=m.length,tour=id==='tsp',best=Infinity,answer=[],path=tour?[0]:[]
 check(n>=2&&n<=7&&m.every(r=>r.length===n),'Use a square cost matrix of size 2 through 7.')
 t.a=m.flat();t.meta={cols:n}
 function go(cost){
   let left=range(n).filter(i=>!path.includes(i)),k=tour?path.at(-1):path.length
   if(!left.length){
     const total=cost+(tour?m[k][0]:0)
     if(total<best){best=total;answer=path.slice();if(tour)answer.push(0);t.at('design',171,'visit','Keep the cheaper complete solution.',[],{best,answer})}
     return
   }
   const rows=tour?[k,...left]:range(n-k,i=>i+k)
   const lower=rows.reduce((b,i)=>b+Math.min(...(tour?[...left,0].filter(j=>i!==j):left).map(j=>m[i][j])),cost)
   if(lower>=best){t.at('design',176,'reject','Bound cannot beat the best cost.',[],{lower,best,path});return}
   for(let j of left){
     path.push(j);t.at('design',178,'recurse','Try this assignment.',[k*n+j],{path,cost,lower})
     go(cost+m[k][j]);path.pop()
   }
 }
 go(0);t.at('design',182,'done','Minimum cost · '+best,[],{answer,best});return best
})

