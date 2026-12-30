import {add,check,choice,field,int,dataset,nums,random,range} from './core.js'
import {treeState} from './trees.js'
const operation=(...items)=>choice('Operation',items)
for(const plus of [false,true])add('trees',plus?'bplus':'btree',plus?'B+ tree':'B-tree','O(t logₜ n) per lookup',plus?'All records live at leaf level. Internal separators repeat the smallest key in the next subtree.':'A page holds several sorted keys. When a page overflows, promote its middle key. Each visited page models one disk access.',{
 ...dataset('12, 5, 19, 8, 21, 13, 16, 2, 9, 6, 7'),degree:field('Minimum degree t',2),operation:operation('Build','Search','Insert','Delete','Range search'),value:field('Key / range start',8),high:field('Range end',17)
},(t,p)=>{
 let a=nums(p.values,30),d=int(p.degree,2,5),x=int(p.value),root={keys:[],children:[]},pages=0
 const leaf=z=>!z.children.length,first=z=>leaf(z)?z.keys[0]:first(z.children[0])
 function refresh(z){
   if(!plus||leaf(z))return
   z.children.forEach(refresh);z.keys=z.children.slice(1).map(first)
 }
 function show(op,note,z){
   refresh(root)
   let ns=treeState(t,root,z=>z.children,z=>z.keys.join(' | ')||'∅',z=>leaf(z)?'leaf':'page')
   t.at('advanced',16,op,note,ns.includes(z)?[ns.indexOf(z)]:[],{degree:d,pages,maximumKeys:2*d-1})
 }
 function locate(z,v){return z.keys.filter(k=>k<v||plus&&k===v).length}
 function insert(z,v){
   const i=locate(z,v)
   pages++;t.mark('advanced',21,show)('read','Find the insertion position for '+v+'.',z)
   if(!plus&&z.keys[i]===v||leaf(z)&&z.keys.includes(v))return
   if(leaf(z)){
     z.keys.splice(i,0,v);t.mark('advanced',24,show)('insert','Insert '+v+' in sorted order.',z)
   }else insert(z.children[i],v)
   if(z.children[i]?.keys.length>=2*d)split(z,i)
   refresh(z)
 }
 function split(par,i){
   let z=par.children[i],copy=plus&&leaf(z),right={keys:z.keys.splice(d),children:z.children.splice(d)}
   let middle=copy?right.keys[0]:z.keys.pop()
   par.children.splice(i+1,0,right);par.keys.splice(i,0,middle)
   t.mark('advanced',33,show)('link',`Split the overflowing page. ${copy?'Copy':'Promote'} ${middle} to the parent.`,par)
 }
 function addKey(v){
   insert(root,v)
   if(root.keys.length>=2*d){root={keys:[],children:[root]};split(root,0)}
 }
 function repair(z,i){
   const child=z.children[i],l=z.children[i-1],r=z.children[i+1]
   if(child.keys.length>=d-1)return
   let leaves=plus&&leaf(child)
   if(l&&l.keys.length>=d){
     if(leaves)child.keys.unshift(l.keys.pop())
     else{child.keys.unshift(z.keys[i-1]);z.keys[i-1]=l.keys.pop();if(!leaf(l))child.children.unshift(l.children.pop())}
     t.mark('advanced',46,show)('shift','Redistribute a key from the left sibling.',child)
   }else if(r&&r.keys.length>=d){
     if(leaves)child.keys.push(r.keys.shift())
     else{child.keys.push(z.keys[i]);z.keys[i]=r.keys.shift();if(!leaf(r))child.children.push(r.children.shift())}
     t.mark('advanced',50,show)('shift','Redistribute a key from the right sibling.',child)
   }else{
     let at=l?i-1:i,left=z.children[at],right=z.children[at+1],mid=z.keys.splice(at,1)[0]
     left.keys.push(...(leaves?[]:[mid]),...right.keys);left.children.push(...right.children);z.children.splice(at+1,1)
     t.mark('advanced',54,show)('link','Merge two underfull pages.',left)
   }
 }
 function erase(z,v){
   let i=locate(z,v)
   pages++;t.mark('advanced',59,show)('read','Locate the page containing '+v+'.',z)
   if(leaf(z)){
     if(!z.keys.includes(v))return false
     z.keys.splice(z.keys.indexOf(v),1);t.mark('advanced',62,show)('delete','Remove the record.',z);return true
   }
   if(!plus&&z.keys[i]===v){let b=z.children[i];while(!leaf(b))b=b.children.at(-1);v=z.keys[i]=b.keys.at(-1)}
   let ok=erase(z.children[i],v)
   if(ok)repair(z,i)
   refresh(z);return ok
 }
 function ordered(z){
   if(leaf(z))return z.keys
   return z.children.flatMap((b,i)=>[...ordered(b),...(!plus&&i<z.keys.length?[z.keys[i]]:[])])
 }
 t.mark('advanced',73,show)('start','Allocate a root page.',root);a.forEach(addKey)
 let result
 if(p.operation==='Insert')addKey(x)
 if(p.operation==='Delete'){let ok=erase(root,x);if(!root.keys.length&&root.children.length)root=root.children[0];if(!ok)t.mark('advanced',76,show)('reject','Key not present.',root)}
 if(p.operation==='Search'){
   let z=root;pages=0
   while(z){
     pages++;t.mark('advanced',80,show)('compare','Inspect this page for '+x+'.',z)
     if((!plus||leaf(z))&&z.keys.includes(x)){result=true;break}
     z=z.children[locate(z,x)]
   }
   result??=false
 }
 if(p.operation==='Range search'){
   let hi=int(p.high);check(hi>=x,'Range end must be at least the start.')
   pages=0
   function scan(z){pages++;t.mark('advanced',89,show)('visit','Check this page against the requested range.',z);z.children.forEach(scan)}
   scan(root);result=ordered(root).filter(k=>k>=x&&k<=hi)
 }
 result??=ordered(root)
 t.mark('advanced',93,show)('done',Array.isArray(result)?'Keys · '+(result.join(', ')||'none'):result?'Key found.':'Key absent.',root)
 return result
})
add('trees','trie','Trie & autocomplete','O(L) descent + output traversal','Follow one edge per character. All words under the reached node share your prefix.',{
 words:field('Words','car, card, care, cat, can, cap, dog'),prefix:field('Prefix','ca'),operation:operation('Autocomplete','Insert','Delete','Exact match')
},(t,p)=>{
 const words=p.words.trim().split(/[\s,]+/).filter(Boolean),x=p.prefix
 check(words.join('').length+x.length<=80,'Keep the total number of characters within 80.')
 let root={c:'∅',kids:new Map()}
 function show(op,note,z){
   let nodes=treeState(t,root,n=>[...n.kids.values()],n=>n.c,n=>n.end?'word':'')
   t.at('advanced',104,op,note,[nodes.indexOf(z)])
 }
 function insert(s){
   let z=root
   for(let c of s){
     if(!z.kids.has(c))z.kids.set(c,{c,kids:new Map()})
     z=z.kids.get(c);t.mark('advanced',110,show)('link','Follow or create '+c+'.',z)
   }
   z.end=true;t.mark('advanced',112,show)('write','Mark the end of '+s+'.',z)
 }
 t.mark('advanced',114,show)('start','Start with the empty prefix.',root);words.forEach(insert)
 if(p.operation==='Insert')insert(x)
 let z=root
 for(let c of x){z=z.kids.get(c);if(!z)return 'No match';t.mark('advanced',117,show)('visit','Match '+c+'.',z)}
 if(p.operation==='Exact match')return z.end?'Word found':'Only a prefix'
 if(p.operation==='Delete'){z.end=false;t.mark('advanced',119,show)('delete','Clear the word marker and preserve shared prefixes.',z)}
 let result=[]
 function collect(node,s){if(node.end)result.push(s);for(let child of node.kids.values())collect(child,s+child.c)}
 collect(z,x);return result.length?result:'No match'
})
add('trees','expr-tree','Expression tree','O(n)','A postfix operand becomes a leaf. An operator pops a right and left subtree and becomes their parent.',{expr:field('Postfix expression','3 4 + 2 * 5 -')},(t,p)=>{
 let stack=[]
 const toks=p.expr.trim().split(/\s+/);check(toks.length<=35,'Use up to 35 tokens.')
 for(let v of toks){
   let z={v}
   if(['+','-','*','/','^'].includes(v)){
     check(stack.length>=2,'Every binary operator needs two subtrees.')
     z.r=stack.pop();z.l=stack.pop()
   }else int(v)
   stack.push(z);treeState(t,z);t.at('advanced',133,'push','Push the subtree rooted at '+v+'.',[0],{stack:stack.map(x=>x.v)})
 }
 check(stack.length===1,'The expression must produce one tree.')
 const walk=z=>z.l?'('+walk(z.l)+' '+z.v+' '+walk(z.r)+')':z.v
 return walk(stack[0])
})
for(const [id,name,cost,idea] of [
 ['segment','Segment tree','O(log n) query / update','Split an inclusive range into disjoint covered nodes. Their sums add to the answer.'],
 ['fenwick','Fenwick tree','O(log n) prefix / update','Subtract the lowest set bit to step between prefix blocks. Use one-based tree slots.'],
 ['sparse-table','Sparse table','O(n log n) build · O(1) minimum','Precompute minima for power-of-two spans. Two overlapping spans cover a query because min is idempotent.']
])add('advanced',id,name,cost,idea,{...dataset('2, 6, 4, 3, 8, 7, 1, 5'),operation:operation('Range query',...(id==='sparse-table'?[]:['Point update'])),l:field('Left / index',1),r:field('Right · inclusive',5),value:field('New value',11)},(t,p)=>{
 let a=nums(p.values,16,1),n=a.length,l=int(p.l,0,n-1),r=p.operation==='Point update'?l:int(p.r,l,n-1),x=int(p.value)
 if(id==='fenwick'){
   let bit=t.a=range(n+1,()=>0)
   const inc=(i,x)=>{for(i++;i<=n;i+=i&-i){bit[i]+=x;t.at('advanced',147,'update','Add '+x+' to the covering block.',[i],{i,lowbit:i&-i,array:a})}}
   const sum=i=>{let s=0;for(i++;i>0;i-=i&-i){s+=bit[i];t.at('advanced',148,'read','Add this block and clear the low bit.',[i],{i,sum:s})}return s}
   a.forEach((v,i)=>inc(i,v))
   if(p.operation==='Point update'){let delta=x-a[l];a[l]=x;inc(l,delta);return a}
   return sum(r)-sum(l-1)
 }
 if(id==='sparse-table'){
   let h=Math.floor(Math.log2(n))+1,m=t.a=range(n*h,()=>null);t.meta={cols:n}
   for(let j=0;j<h;j++)for(let i=0;i+2**j<=n;i++){
     let k=j*n+i;m[k]=j?Math.min(m[k-n],m[k-n+2**(j-1)]):a[i]
     t.at('advanced',157,'write','Build the minimum for a span of '+2**j+'.',[k],{i,j})
   }
   let j=Math.floor(Math.log2(r-l+1)),i=n*j+l,b=n*j+r-2**j+1
   t.at('advanced',160,'read','Compare the two overlapping blocks.',[i,b]);return Math.min(m[i],m[b])
 }
 function build(i,j){
   if(i===j)return {i,j,v:a[i]}
   const mid=(i+j)>>1,b=build(i,mid),c=build(mid+1,j)
   return {i,j,v:b.v+c.v,l:b,r:c}
 }
 let root=build(0,n-1)
 function query(z){
   const ns=treeState(t,root,undefined,z=>z.v,z=>z.i+'…'+z.j)
   t.at('advanced',170,'visit','Inspect the covered interval.',[ns.indexOf(z)],{from:z.i,to:z.j})
   if(z.j<l||z.i>r)return 0
   if(p.operation==='Point update'){
     if(z.i===z.j)z.v=x
     else{query(l<=z.l.j?z.l:z.r);z.v=z.l.v+z.r.v}
     treeState(t,root,undefined,z=>z.v,z=>z.i+'…'+z.j);t.at('advanced',175,'update','Recompute the sum.',[ns.indexOf(z)])
     return z.v
   }
   if(l<=z.i&&r>=z.j)return z.v
   return query(z.l)+query(z.r)
 }
 return query(root)
})
for(const id of ['lru','lfu'])add('hash',id,id.toUpperCase()+' cache','O(capacity) eviction in this model','On a miss, evict the '+(id==='lru'?'least recently used key.':'least frequently used key. Break ties by least recent use.'),{
 ...dataset('2, 1, 2, 3, 4, 2, 5, 3'),capacity:field('Cache slots',3)
},(t,p)=>{
 let a=nums(p.values),cap=int(p.capacity,1,16),m=new Map(),hits=0
 t.meta={capacity:cap}
 a.forEach((k,i)=>{
   let hit=m.has(k),count=m.get(k)?.count||0,victim
   if(hit)hits++
   else if(m.size===cap){
     for(let [v,f] of m){
       let b=m.get(victim)
       if(!b||(id==='lfu'&&f.count!==b.count?f.count<b.count:f.time<b.time))victim=v
     }
     m.delete(victim);t.at('advanced',196,'delete','Evict key '+victim+'.',[t.a.indexOf(victim)],{hits})
   }
   m.set(k,{time:i,count:count+1});t.a=[...m.keys()]
   t.at('advanced',199,hit?'read':'insert',`${hit?'Hit':'Miss'} for key ${k}.`,[t.a.indexOf(k)],{hits,misses:i+1-hits,frequency:[...m.values()].map(v=>v.count)})
 })
 return t.a
})
add('advanced','bloom','Bloom filter','O(k) per key','A missing bit proves absence. All bits set means possibly present. These two small educational hashes are correlated, so expect false positives.',{
 ...dataset('3, 9, 12, 34, 25'),size:field('Bit count',12),value:field('Lookup',15)
},(t,p)=>{
 let a=nums(p.values),m=int(p.size,2,48),x=int(p.value),bits=t.a=range(m,()=>0)
 const hash=v=>[v,v*7+3].map(k=>(k%m+m)%m)
 for(let v of a)for(let i of hash(v)){bits[i]=1;t.at('advanced',208,'write',`Set bit ${i} for ${v}.`,[i],{v,i})}
 let possible=hash(x).every(i=>bits[i])
 t.at('advanced',210,'done',!possible?'Definitely absent.':a.includes(x)?'Possibly present. The original list confirms it.':'False positive. Every requested bit was set by other keys.',hash(x),{possible})
 return possible
})
for(let queue of [false,true])add('advanced',queue?'monoqueue':'monostack',queue?'Monotonic queue':'Monotonic stack','O(n) amortized total',queue?'Keep a decreasing deque of candidate indices for sliding-window maxima.':'Keep unresolved indices in decreasing value order. A larger item resolves all smaller ones on top.',{
 ...dataset('4, 2, 6, 1, 5, 7'),...(queue?{width:field('Window size',3)}:{})
},(t,p)=>{
 let a=t.a=nums(p.values),k=queue?int(p.width,1,a.length):0,stack=[],out=queue?[]:range(a.length,()=>null)
 for(let [i,v] of a.entries()){
   if(queue&&stack[0]<=i-k){stack.shift();t.at('advanced',218,'dequeue','Discard an expired index.',[i],{stack})}
   while(stack.length&&a[stack.at(-1)]<v){
     let j=stack.pop();if(!queue)out[j]=v
     t.at('advanced',221,'pop','Remove a smaller candidate.',[j,i],{stack,out})
   }
   stack.push(i);if(queue&&i>=k-1)out.push(a[stack[0]])
   t.at('advanced',224,'push','Keep index '+i+'.',[i],{stack,out})
 }
 return out
})
add('advanced','skip','Skip list','Expected O(log n) lookup','A seeded coin toss promotes keys. Move right as far as possible, then descend one level.',{...dataset('2, 8, 10, 17, 21, 30, 39'),seed:field('Seed',9),value:field('Target',21)},(t,p)=>{
 let a=[...new Set(nums(p.values,18))].sort((a,b)=>a-b),r=random(p.seed),x=int(p.value),n=a.length+1
 let rows=[['−∞',...a]]
 while(rows.length<5&&rows.at(-1).filter(v=>v!==null).length>1)rows.push(rows.at(-1).map((v,i)=>!i||r()<.5?v:null))
 t.a=rows.reverse().flat();t.meta={cols:n}
 let j=0
 for(let [i,row] of rows.entries()){
   t.at('advanced',235,'visit','Enter level '+(rows.length-i)+'.',[i*n+j])
   for(let k=j+1;k<n;k++)if(row[k]!=null){
     t.at('advanced',237,'compare','Check the next promoted key.',[i*n+k],{target:x})
     if(row[k]===x)return k-1
     if(row[k]>x)break
     j=k
   }
 }
 return -1
})


for(const tree of [true,false])add('advanced',tree?'suffix-tree':'suffix-array',tree?'Suffix tree':'Suffix array',tree?'O(n²) simple construction':'O(n² log n) simple upper bound','Every substring starts at a suffix. '+(tree?'Split edges where the new suffix diverges.':'Sort suffixes lexicographically and find the block with a shared prefix.'),{text:field('Text','banana'),pattern:field('Pattern','ana')},(t,p)=>{
 let s=p.text,b=p.pattern
 check(s.length>0&&s.length<=16&&!s.includes('$')&&b&&!b.includes('$'),'Enter 1–16 text characters and a pattern. Reserve $ as the terminal symbol.')
 let a=range(s.length),result=[]
 if(!tree){
   t.a=a.map(i=>s.slice(i));t.at('advanced',252,'start','List all nonempty suffixes.')
   a.sort((i,j)=>s.slice(i)<s.slice(j)?-1:1)
   t.a=a.map(i=>s.slice(i));t.meta={labels:a}
   for(let [k,i] of a.entries()){if(s.slice(i).startsWith(b))result.push(i);t.at('advanced',255,'compare','Check this prefix.',[k],{i,result})}
 }else{
   let root={v:'∅',kids:[]},str=s+'$'
   function insert(z,rest,i){
     let child=z.kids.find(k=>k.v[0]===rest[0])
     if(!child){z.kids.push({v:rest,kids:[],i});return}
     let j=0;while(j<child.v.length&&rest[j]===child.v[j])j++
     if(j===child.v.length)return insert(child,rest.slice(j),i)
     let old={...child,v:child.v.slice(j)}
     child.v=rest.slice(0,j);child.i=null;child.kids=[old,{v:rest.slice(j),kids:[],i}]
   }
   for(let i=0;i<str.length;i++){
     insert(root,str.slice(i),i)
     treeState(t,root,z=>z.kids,z=>z.v,z=>z.i??'')
     t.at('advanced',269,'insert','Insert suffix '+str.slice(i)+'.',[],{i})
   }
   let z=root,rem=b
   while(rem){
     let v=z.kids.find(k=>k.v.startsWith(rem)||rem.startsWith(k.v))
     if(!v)return 'No match'
     rem=rem.slice(v.v.length);z=v
   }
   function collect(z){if(z.i!=null)result.push(z.i);z.kids.forEach(collect)}
   collect(z)
 }
 return result.length?result.sort((a,b)=>a-b):'No match'
})
add('advanced','interval','Interval tree','O(h) first overlap lookup','Each node stores the maximum endpoint below it. Skip a left subtree whose maximum falls before the query.',{
 pairs:field('Start and end pairs','15 20, 10 30, 17 19, 5 20, 12 15, 30 40'),l:field('Start',21),r:field('End',23)
},(t,p)=>{
 let l=int(p.l),r=int(p.r,l),root
 function insert(z,a,b){
   if(!z)return {a,b,max:b}
   let d=a<z.a?'l':'r';z[d]=insert(z[d],a,b);z.max=Math.max(z.max,b);return z
 }
 const arr=p.pairs.split(',');check(arr.length<=22,'Use up to 22 intervals.')
 for(let s of arr){
   let [a,b]=nums(s,2,2);check(a<=b,'Start must not exceed end.')
   root=insert(root,a,b);treeState(t,root,undefined,z=>z.a+'…'+z.b,z=>'max '+z.max);t.at('advanced',293,'insert','Insert interval and update subtree maxima.')
 }
 let z=root
 while(z){
   let ns=treeState(t,root,undefined,z=>z.a+'…'+z.b,z=>'max '+z.max)
   t.at('advanced',298,'compare','Compare interval endpoints with the query.',[ns.indexOf(z)],{l,r,maximum:z.max})
   if(z.a<=r&&z.b>=l)return [z.a,z.b]
   z=z.l?.max>=l?z.l:z.r
 }
 return 'No overlap'
})
add('advanced','merkle','Merkle tree','O(log n) ancestor updates','This model uses a tiny noncryptographic checksum for readability. Change a leaf and recompute only its ancestors. Real Merkle trees use cryptographic hashes.',{...dataset('10, 25, 35, 72'),index:field('Leaf index',1),value:field('Replacement',37)},(t,p)=>{
 let a=nums(p.values,16,1),i=int(p.index,0,a.length-1),x=int(p.value),chain=[]
 const digest=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,17)
 function build(l,r){
   let m=(l+r)>>1,z={l:null,r:null}
   if(l===r){z.key=a[l];z.v=digest('leaf'+a[l])}
   else{z.l=build(l,m);z.r=build(m+1,r);z.v=digest(z.l.v+','+z.r.v)}
   if(l<=i&&i<=r)chain.push(z)
   return z
 }
 let root=build(0,a.length-1)
 const draw=()=>treeState(t,root,undefined,z=>z.v,z=>z.key??'')
 draw();t.at('advanced',316,'start','Read the original root checksum.',[],{root:root.v})
 chain.forEach(z=>{
   let old=z.v
   if(z.l)z.v=digest(z.l.v+','+z.r.v)
   else{z.key=x;z.v=digest('leaf'+x)}
   const ns=draw()
   t.at('advanced',322,'update','Recompute this checksum from its new input.',[ns.indexOf(z)],{before:old,after:z.v})
 })
 return root.v
})
