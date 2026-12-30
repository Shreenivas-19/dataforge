import {add,check,dataset,choice,field,range,int,nums} from './core.js'
const op=(names,x)=>choice('Operation',names,x)
const defaultList=dataset('12, 24, 36, 48, 60')
const at={index:field('Index · zero-based',2),value:field('Value',45)}
const other={other:field('Second list · merge','70, 80')}
const actions=['Insert','Delete','Read','Update','Search','Traverse','Reverse','Rotate left','Merge','Split','Resize']
for(const [id,name,idea] of [
 ['array','Arrays','Find an address by adding index × element width to the base. Insert from the right to avoid overwriting unread values.'],
 ['dynamic-array','Dynamic arrays','When full, allocate a larger block and copy. With a fixed growth factor above one, appending is amortized O(1).'],
 ['circular-array','Circular arrays','A head offset maps logical index i to (head + i) mod capacity. Rotating a full ring only needs a head change.'],
 ['sparse','Sparse arrays','Store just nonzero entries with their indices. Here the expanded row is a teaching aid.']
])add('linear',id,name,'O(1) index · O(n) insert',idea,{...defaultList,operation:op(actions),...at,capacity:field('Capacity',id==='dynamic-array'?5:8),...(id==='dynamic-array'?{growth:choice('Growth factor',['1.5','2','3'],'2')}:{}),...other},array)
function array(t,p,id){
 let a=t.a=nums(p.values,40),cap=int(p.capacity,1,48),i=int(p.index,0,48),x=int(p.value),n=a.length
 check(n<=cap,'Increase capacity to fit the initial data.')
 let size=n,base=4096
 t.view=id==='circular-array'?'ring':'cells'
 function step(event,note,active=[],vars={}){
   const pairs=id==='sparse'?{nonzero:a.flatMap((v,j)=>v?[j+' → '+v]:[])}:{}
   t.meta={capacity:cap,base}
   t.at('linear',21,event,note,active,{size,capacity:cap,width:'4 B',...pairs,...vars})
 }
 t.mark('linear',23,step)('start','Indices begin at zero. Empty slots reserve space for later use.')
 function grow(limit){
   check(limit<=48,'This view supports at most 48 slots.')
   if(limit<=cap)return
   if(id!=='dynamic-array')throw Error('Overflow. Raise the capacity or switch to Dynamic arrays.')
   cap=Math.min(48,Math.max(limit,Math.ceil(cap*Number(p.growth))))
   base+=512
   t.mark('linear',30,step)('allocate',`Allocate ${cap} slots at simulated address ${base}.`)
   for(let j=0;j<n;j++)t.mark('linear',31,step)('write',`Copy slot ${j} to the new block.`,[j],{address:base+4*j})
 }
 switch(p.operation){
 case 'Insert':
   check(i<=n,'Insert at an index between 0 and '+n+'.')
   grow(n+1);a.push(null)
   for(let j=n;j>i;j--){
     a[j]=a[j-1];a[j-1]=null
     t.mark('linear',39,step)('shift',`Move ${a[j]} from ${j-1} to ${j}. The next free slot is ${j-1}.`,[j-1,j],{from:j-1,to:j})
   }
   a[i]=x;size++
   t.mark('linear',42,step)('insert',`Write ${x} into the gap at index ${i}.`,[i]);break
 case 'Delete':
   check(i<n,'Select an occupied index.')
   a[i]=null;t.mark('linear',45,step)('delete','Clear the chosen slot.',[i])
   for(let j=i;j<n-1;j++){
     a[j]=a[j+1];a[j+1]=null
     t.mark('linear',48,step)('shift',`Slide ${a[j]} one slot left.`,[j,j+1],{j})
   }
   a.pop();size--;break
 case 'Update':case 'Read':
   check(i<n,'Select an occupied index.')
   if(p.operation==='Update')a[i]=x
   step(p.operation==='Update'?'write':'read',`Address = ${base} + ${i} × 4 = ${base+4*i}. Value = ${a[i]}.`,[i],{i,address:base+4*i})
   return a[i]
 case 'Search':case 'Traverse':
   for(let j=0;j<n;j++){
     step(p.operation==='Search'?'compare':'read',`Visit ${a[j]} at position ${j}.`,[j],{j})
     if(p.operation==='Search'&&a[j]===x)return 'Found at index '+j
   }
   if(p.operation==='Search')return 'No matching value'
   break
 case 'Reverse':
   for(let j=0;j<n>>1;j++){
     let k=n-1-j;[a[j],a[k]]=[a[k],a[j]]
     t.mark('linear',66,step)('swap','Swap the two ends and move inward.',[j,k],{j,k})
   }break
 case 'Rotate left':
   if(n)for(let j=0;j<i%n;j++){
     a.push(a.shift());t.mark('linear',70,step)('shift','Move the first value to the rear in logical order.',[0,n-1],{rotation:j+1})
   }break
 case 'Merge':{
   let b=nums(p.other);grow(n+b.length)
   for(const v of b){a.push(v);size++;t.mark('linear',74,step)('insert',`Append ${v}.`,[size-1])}
   break
 }
 case 'Split':
   check(i<=n,'Split within the list.')
   t.mark('linear',79,step)('read','Partition at the selected index.',[i],{left:a.slice(0,i),right:a.slice(i)})
   return JSON.stringify([a.slice(0,i),a.slice(i)])
 case 'Resize':
   cap=int(x,Math.max(1,n),48);t.mark('linear',82,step)('allocate',`Reserve ${x} cells using Value as the new capacity.`)
 }
 t.mark('linear',84,step)('done',`${size} of ${cap} slots are occupied.`)
 return a
}
add('linear','matrix','Multidimensional arrays','O(n) traversal','A matrix is a sequence of row or column runs. Add a depth for multiple 2D planes.',{
 ...dataset('1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12'),cols:field('Columns',4),depth:field('Planes',1),order:choice('Within each plane',['Row-major','Column-major']),mode:choice('Layout',['Matrix','Flat memory'])
},(t,p)=>{
 const a=nums(p.values,64,1),w=int(p.cols,1,12),d=int(p.depth,1,8),h=a.length/w/d
 check(Number.isInteger(h),'Use a multiple of columns × planes for the number of values.')
 const indices=range(a.length,i=>{let j=i%(h*w);return i-j+(p.order==='Row-major'?j:(j%h)*w+Math.floor(j/h))})
 t.a=p.mode==='Matrix'?a:indices.map(j=>a[j]);t.meta={cols:p.mode==='Matrix'?w:0}
 let out=[]
 indices.forEach((j,k)=>{
   out.push(a[j]);t.at('linear',96,'read',`Read ${a[j]} at offset ${k} in this layout.`,[p.mode==='Matrix'?j:k],{plane:Math.floor(j/w/h),row:Math.floor(j/w)%h,column:j%w,address:4096+4*k,output:out})
 })
 return out
})
const listActions=['Insert','Delete','Delete by value','Search','Traverse','Reverse','Merge','Split','Detect cycle','Find middle','Remove duplicates','Edit pointer']
for(const [id,name] of [['linked','Singly linked list'],['double','Doubly linked list'],['circular-list','Circular singly linked list'],['circular-double','Circular doubly linked list']]){
 add('linear',id,name,'O(n) locate · O(1) splice with known neighbours','Follow references from head to tail. An address stays with its node when links change. Drag nodes to inspect the connections.',{
 ...defaultList,operation:op(listActions),...at,...other,link:field('Pointer target · −1 for null',0)},list)
}
function list(t,p,id){
 const loop=id.includes('circular'),dbl=id.includes('double'),a=nums(p.values,20),n=a.length
 let serial=0
 const make=v=>({v,id:serial++,next:null,prev:null})
 let nodes=a.map(make),head=nodes[0]?.id??null,tail=nodes.at(-1)?.id??null
 const node=i=>nodes.find(z=>z.id===i),next=i=>node(i)?.next??null
 nodes.forEach((z,i)=>{z.next=nodes[i+1]?.id??(loop?head:null);if(dbl)z.prev=nodes[i-1]?.id??(loop?tail:null)})
 let i=int(p.index,0,40),x=int(p.value)
 t.view='list'
 function show(event,note,ids=[],vars={}){
   t.a=nodes.map(z=>z.v)
   t.meta={nodes,dbl,head,tail}
   t.at('linear',117,event,note,ids.map(j=>nodes.indexOf(node(j))).filter(j=>j>=0),{head,tail,...vars})
 }
 function link(z,k,j){
   if(!z||z[k]===j)return
   z[k]=j;t.mark('linear',121,show)('link',`Set node ${z.id}.${k} to ${j===null?'null':'node '+j}.`,[z.id,j],{current:z.id,next:z.next,previous:z.prev})
 }
 function reconnect(order){
   head=order[0]?.id??null;tail=order.at(-1)?.id??null
   order.forEach((z,j)=>{
     link(z,'next',order[j+1]?.id??(loop?head:null))
     if(dbl)link(z,'prev',order[j-1]?.id??(loop?tail:null))
   })
 }
 t.mark('linear',130,show)('start','Each node holds data and a reference. Node identifiers stay fixed.')
 let order=nodes.slice()
 if(p.operation==='Edit pointer'||p.operation==='Detect cycle'){
   if(p.operation==='Edit pointer'){
     check(i<n,'Choose an existing source index.')
     let k=int(p.link,-1,n-1)
     link(nodes[i],'next',k===-1?null:k)
   }
   let slow=head,fast=head,cycle=false
   while(fast!==null&&next(fast)!==null){
     slow=next(slow);fast=next(next(fast))
     t.mark('linear',141,show)('visit','Slow takes one link. Fast takes two.',[slow,fast],{slow,fast})
     if(slow===fast){cycle=true;break}
   }
   let seen=new Set(),k=head,broken=0
   while(k!==null&&!seen.has(k)){seen.add(k);if(dbl&&next(k)!=null&&node(next(k)).prev!==k)broken++;k=next(k)}
   t.mark('linear',146,show)('done',`${cycle?'Cycle detected':'No cycle'}. ${n-seen.size} unreachable nodes. ${broken} inconsistent back links.`,[],{cycle,unreachable:n-seen.size,broken})
   return cycle
 }
 if(['Delete by value','Search'].includes(p.operation))i=a.indexOf(x)
 if(p.operation==='Find middle')i=n>>1
 if(['Insert','Delete','Delete by value','Search','Traverse','Find middle','Split'].includes(p.operation)){
   for(let j=0;j<n&&(i<0||j<=i||p.operation==='Traverse');j++)t.mark('linear',152,show)('visit',`Inspect node ${j} holding ${a[j]}.`,[j],{current:j,next:node(j).next,previous:j?j-1:null})
 }
 if(i<0)return 'No match'
 switch(p.operation){
 case 'Search': return 'Found at node '+i
 case 'Find middle':return n?a[i]:'Empty list'
 case 'Insert':case 'Merge':{
   let incoming=p.operation==='Insert'?[x]:nums(p.other,20)
   if(p.operation==='Merge')i=n
   check(i<=n&&n+incoming.length<=24,'Insert within the list and keep at most 24 nodes.')
   for(let v of incoming){
     let z=make(v);nodes.push(z);t.mark('linear',163,show)('allocate','Allocate a separate node for '+v+'.',[z.id])
     order.splice(i,0,z);link(z,'next',order[i+1]?.id??(loop?order[0].id:null))
     if(dbl)link(z,'prev',order[i-1]?.id??(loop?order.at(-1).id:null))
     reconnect(order);i++
   }break
 }
 case 'Delete':case 'Delete by value':case 'Remove duplicates':{
   check(i<n||p.operation==='Remove duplicates','Select an existing node.')
   let gone=p.operation==='Remove duplicates'?nodes.filter((z,j)=>a.indexOf(z.v)!==j):[nodes[i]]
   for(let z of gone){
     order=order.filter(b=>b!==z);reconnect(order);nodes=nodes.filter(b=>b!==z)
     t.mark('linear',174,show)('delete',`Release node ${z.id}.`)
   }break
 }
 case 'Reverse':order.reverse();reconnect(order);break
 case 'Split':{
   check(i<=n,'Choose a split index within the list.')
   let halves=[order.slice(0,i),order.slice(i)]
   halves.forEach(reconnect);head=halves[0][0]?.id??null
   t.mark('linear',182,show)('done','Two independent chains remain.',[],{heads:halves.map(h=>h[0]?.id??null)})
   return halves.map(h=>h.map(z=>z.v))
 }
 }
 t.mark('linear',186,show)('done','Logical order · '+(order.map(z=>z.v).join(' → ')||'empty'))
 return order.map(z=>z.v)
}
const stackOps=['Push','Pop','Peek','Is empty','Is full','Clear']
const fifoOps=['Enqueue','Dequeue','Front','Rear','Is empty','Is full','Clear']
for(const [id,name,idea] of [
 ['stack','Stack','The last item added is the first removed. Think of plates or undo history.'],
 ['queue','Queue','A KSRTC bus queue serves the earliest arrival first.'],
 ['ring','Circular queue','Recycle slots with (front + size) mod capacity. The array never shifts.'],
 ['deque','Double-ended queue','Both ends allow insertion and removal.'],
 ['priority','Priority queue','Higher numbers are served first. Ties preserve arrival order. This version scans for the maximum.']
]){
 const stack=id==='stack'
 add('linear',id,name,id==='priority'?'O(n) select maximum':'O(1) end operations with a ring or linked ends',idea,{
 ...dataset('14, 32, 21'),operation:op(stack?stackOps:id==='deque'?[...fifoOps,'Insert front','Delete rear']:fifoOps,id==='ring'?'Enqueue':undefined),
 value:field('New value',45),capacity:field('Capacity',6),
 ...(id==='ring'?{front:field('Front index',4),mode:choice('Layout',['Ring','Linear'])}:{backend:choice('Storage',['Fixed array','Linked list','Dynamic array'])})
 },container)
}
function container(t,p,id){
 let a=nums(p.values,32),cap=int(p.capacity,1,64),front=int(p.front??0,0,cap-1),x=int(p.value),op=p.operation
 let stack=id==='stack',ring=id==='ring',linked=p.backend==='Linked list',grow=p.backend==='Dynamic array'
 check(linked||a.length<=cap,'Initial values exceed capacity.')
 function frame(ev,note,j=-1){
   let rear=a.length?(front+a.length-1)%cap:null
   t.view=ring&&p.mode==='Ring'?'ring':stack?'stack':'cells'
   t.a=ring?range(cap,i=>a[(i-front+cap)%cap]??null):a
   t.meta={capacity:linked?a.length:cap,linked,labels:ring?range(cap,k=>[k===front&&a.length?'F':'',k===rear?'R':''].join('')):null}
   if(linked){t.view='list';t.meta.nodes=a.map((v,i)=>({id:i,v,next:i+1<a.length?i+1:null}));t.meta.head=a.length?0:null;t.meta.tail=a.length?a.length-1:null}
   t.at('linear',215,ev,note,j<0?[]:[ring?(front+j)%cap:j],{size:a.length,capacity:linked?'unbounded':cap,...(stack?{top:a.length-1}:{front:a.length?front:null,rear:linked?a.length-1:rear})})
 }
 t.mark('linear',217,frame)('start',stack?'The top is the last element.':ring?'F marks front and R marks rear.':'Serve from the front unless priority changes the order.')
 if(op==='Is empty'||op==='Is full')return String(op==='Is empty'?!a.length:!linked&&!grow&&a.length===cap)
 if(op==='Clear'){while(a.length){a.pop();t.mark('linear',219,frame)('delete','Release one element.')}return a}
 if(['Push','Enqueue','Insert front'].includes(op)){
   if(!linked&&a.length===cap){
     if(!grow){t.mark('linear',222,frame)('error','Overflow. The bounded container is full.');return a}
     cap*=2;t.mark('linear',223,frame)('allocate','Double the buffer before insertion.')
   }
   const left=op==='Insert front'
   if(left)a.unshift(x);else a.push(x)
   frame(stack?'push':'enqueue',`${op} ${x}.`,left?0:a.length-1)
 }else{
   if(!a.length){t.mark('linear',229,frame)('error','Underflow. There is no element to read or remove.');return a}
   let j=stack||['Rear','Delete rear'].includes(op)?a.length-1:0
   if(id==='priority'&&op!=='Rear')for(let k=1;k<a.length;k++){
     t.mark('linear',232,frame)('compare',`Compare priorities ${a[j]} and ${a[k]}.`,k)
     if(a[k]>a[j])j=k
   }
   let v=a[j];t.mark('linear',235,frame)('read',`Select ${v}.`,j)
   if(['Front','Rear','Peek'].includes(op))return v
   a.splice(j,1)
   if(ring)front=(front+1)%cap
   frame(stack?'pop':'dequeue',`Removed ${v}.`)
 }
 t.mark('linear',241,frame)('done','Logical order · '+(a.join(', ')||'empty'))
 return a
}

add('linear','expression','Expression stacks','O(n) stack operations','Operators wait until operands are ready. Infix uses precedence, prefix puts operators first and postfix puts them last.',{
 expression:field('Expression · use spaces between numbers','(3 + 4) * 2 - 5'),
 operation:op(['Infix to postfix','Infix to prefix','Evaluate infix','Evaluate postfix','Evaluate prefix','Match brackets'])
},(t,p)=>{
 const mode=p.operation,s=p.expression.trim(),stack=[],out=[]
 check(s.length&&s.length<=100,'Use 1 to 100 characters.')
 const tokens=s.match(/\d+(?:\.\d+)?|[^\s]/g)
 function show(op,note,i){t.a=stack.slice();t.view='stack';t.at('linear',252,op,note,[],{token:tokens[i]??'end',input:tokens.slice(i+1).join(' '),output:out.join(' ')})}
 t.mark('linear',253,show)('start','Scan one token at a time.',-1)
 if(mode==='Match brackets'){
   for(let [i,c] of tokens.entries()){
     if('([{'.includes(c)){stack.push(c);t.mark('linear',256,show)('push','Remember the opening bracket.',i)}
     else if(')]}'.includes(c)){
       if(stack.pop()!=='([{'[')]}'.indexOf(c)])return 'Mismatched closing bracket'
       t.mark('linear',259,show)('pop','A pair matches.',i)
     }
   }
   return stack.length?'Unclosed bracket':'All pairs match'
 }
 const prec={'+':1,'-':1,'*':2,'/':2,'^':3}
 const calc={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>a/b,'^':(a,b)=>a**b}
 let prefix=mode==='Evaluate prefix'
 if(mode.toLowerCase().includes('infix')){
   let operand=true
   for(let [i,c] of tokens.entries()){
     if(!isNaN(+c)){check(operand,'An operator is missing.');operand=false;out.push(c);t.mark('linear',270,show)('write','Send the number to output.',i)}
     else if(c==='('){check(operand,'Place an operator before the bracket.');stack.push(c);t.mark('linear',271,show)('push','Open a subexpression.',i)}
     else if(c===')'){
       check(!operand,'A number is missing.')
       while(stack.length&&stack.at(-1)!=='('){out.push(stack.pop());t.mark('linear',274,show)('pop','Close the current subexpression.',i)}
       check(stack.pop()==='(','Unmatched closing bracket.')
     }else{
       check(prec[c]&&!operand,'Use positive numbers, parentheses and binary + − * / ^ operators.')
       operand=true
       while(prec[stack.at(-1)]>prec[c]||(prec[stack.at(-1)]===prec[c]&&c!=='^')){
         out.push(stack.pop());t.mark('linear',280,show)('pop','Resolve an earlier operator first.',i)
       }
       stack.push(c);t.mark('linear',282,show)('push','Hold this operator.',i)
     }
   }
   check(!operand&&!stack.includes('('),'Incomplete expression or unmatched bracket.')
   while(stack.length){out.push(stack.pop());t.mark('linear',286,show)('pop','Drain the operator stack.',tokens.length)}
   if(mode==='Infix to postfix')return out.join(' ')
 }else out.push(...(prefix?tokens.reverse():tokens))
 for(let [i,c] of out.entries()){
   if(!isNaN(+c))stack.push(mode==='Infix to prefix'?c:+c)
   else{
     check(calc[c]&&stack.length>1,'Operator needs two operands.')
     let b=stack.pop(),a=stack.pop()
     if(prefix)[a,b]=[b,a]
     let v=mode==='Infix to prefix'?c+' '+a+' '+b:calc[c](a,b)
     check(typeof v==='string'||Number.isFinite(v),'The result is undefined or too large.')
     stack.push(v)
   }
   t.a=stack.slice();t.at('linear',299,'push','Process '+c+' and store the result.',[stack.length-1],{token:c,remaining:out.slice(i+1).join(' ')})
 }
 check(stack.length===1,'Too many operands.')
 return stack[0]
})
for(let [id,name,idea] of [
 ['chaining','Separate chaining','Each bucket can hold a chain of distinct keys.'],
 ['probing','Linear probing','On collision, move one slot forward. Consecutive occupied slots form clusters.'],
 ['quadratic','Quadratic probing','Try offsets 0, 1, 4, 9 and so on. Some table sizes leave unreachable empty slots.'],
 ['double-hash','Double hashing','Use a second key-dependent stride coprime to the table size to visit every slot.']
])add('hash',id,name,'Expected O(1) · O(n) worst per operation',idea+' These are educational table functions, unrelated to cryptographic security.',{
 ...dataset('10, 17, 24, 13, 2'),capacity:field('Buckets',7),fn:choice('Hash function',['Modulo','Last digit','Constant zero']),operation:op(['Insert','Find','Delete','Resize']),value:field('Key or new capacity',31),format:choice('Display',['Set','Map']),mapped:field('Mapped value','Asha')
},hash)
function hash(t,p,id){
 let m=int(p.capacity,2,31),keys=nums(p.values,32),x=int(p.value),table=range(m,()=>[]),dead=new Set(),mapping=new Map()
 const mod=(v,n)=>((v%n)+n)%n
 const gcd=(a,b)=>b?gcd(b,a%b):a
 t.view='hash'
 function show(op,note,i,vars={}){
   t.a=table.map((b,j)=>b.length?b.map(k=>p.format==='Set'?k:k+' → '+mapping.get(k)).join(' · '):dead.has(j)?'†':null)
   t.meta={counts:table.map(b=>b.length)}
   t.at('linear',320,op,note,i==null?[]:[i],{capacity:m,load:(table.flat().length/m).toFixed(2),...vars})
 }
 function place(k,action='Insert'){
   let base=p.fn==='Modulo'?mod(k,m):p.fn==='Constant zero'?0:mod(mod(k,10),m),step=1+mod(k,m-1),free=-1
   while(gcd(step,m)!==1)step=step%(m-1)+1
   for(let j=0;j<m;j++){
     let i=(base+(id==='quadratic'?j*j:id==='double-hash'?step*j:j))%m
     let b=table[i]
     t.mark('linear',328,show)('read',`h(${k}) = ${base}. Inspect bucket ${i}.`,i,{key:k,probe:j,stride:step})
     if(b.includes(k)){
       if(action==='Delete'){b.splice(b.indexOf(k),1);if(id!=='chaining')dead.add(i);t.mark('linear',330,show)('delete','Remove the key. A † keeps a probe chain open.',i)}
       else if(action==='Insert'){mapping.set(k,p.mapped);t.mark('linear',331,show)('write','Existing key. Update its mapping.',i)}
       else t.mark('linear',332,show)('visit','Key found.',i)
       return i
     }
     if(!b.length&&free<0)free=i
     if(b.length)t.mark('linear',336,show)('collision',`Collision at bucket ${i}.`,i,{key:k,probe:j})
     if(id==='chaining'){free=i;break}
     if(!b.length&&!dead.has(i))break
   }
   if(action!=='Insert')return -1
   check(free>=0,'The probe sequence has no usable slot. Increase bucket count or change the method.')
   table[free].push(k);dead.delete(free)
   t.mark('linear',343,show)('insert',`Store ${k} at bucket ${free}.`,free)
   return free
 }
 t.mark('linear',346,show)('start','Begin with empty buckets.')
 keys.forEach((k,j)=>{mapping.set(k,'item '+j);place(k)})
 if(p.operation==='Resize'){
   keys=table.flat();m=int(x,2,31);table=range(m,()=>[]);dead.clear()
   t.mark('linear',350,show)('allocate','New capacity changes the modulus. Reinsert all keys.')
   keys.forEach(k=>place(k))
 }else{
   if(p.operation==='Insert')mapping.set(x,p.mapped)
   let i=place(x,p.operation)
   t.mark('linear',355,show)('done',i<0?'Key absent.':`${p.operation} at bucket ${i}.`,i<0?null:i)
 }
 return table
}
add('memory','bits','Bits & bytes','O(w) for w bits','A byte contains eight bits. An unsigned byte stores 0 through 255. Each position is a power of two.',{value:field('Unsigned byte',45)},(t,p)=>{
 let x=int(p.value,0,255),a=t.a=range(8,()=>0),sum=0
 t.at('linear',361,'start','Read binary weights from left to right.')
 a.forEach((_,i)=>{
   const weight=2**(7-i);a[i]=(x>>(7-i))&1;sum+=weight*a[i]
   t.at('linear',364,'write',`${a[i]} × ${weight} contributes ${a[i]*weight}.`,[i],{weight,sum,decimal:x})
 })
 return a.join('')
})


add('linear','history-stack','Undo, redo & browser history','O(1) push and pop per action','Two stacks support moving backward and forward. A new visit discards the forward branch.',{
 scenario:choice('Scenario',['Browser history','Undo and redo','Stack of plates']),
 actions:field('Actions · comma-separated','Home, Library, Search, Back, Forward, Back, Notes')
},(t,p)=>{
 const plates=p.scenario==='Stack of plates',editor=p.scenario==='Undo and redo'
 const actions=p.actions.split(',').map(v=>v.trim()).filter(Boolean)
 check(actions.length<=40&&actions.every(s=>s.length<25),'Use up to 40 actions of 24 characters each.')
 const forward=[],history=[],undo=plates?'pop':editor?'undo':'back',redo=editor?'redo':'forward'
 t.view='stack'
 function show(op,note){
   t.a=history
   t.at('linear',381,op,note,history.length?[history.length-1]:[],{current:history.at(-1)??'empty',...(plates?{}:{forward}),commands:plates?'Pop':undo+', '+redo})
 }
 t.mark('linear',383,show)('start',plates?'Type plate labels or Pop.':`Use ${undo} and ${redo} between names of pages or changes.`)
 for(let action of actions){
   if(action.toLowerCase()===undo){
     if(history.length<=(editor||plates?0:1)){t.mark('linear',386,show)('reject','There is no previous item.');continue}
     let v=history.pop()
     if(!plates)forward.push(v)
     t.mark('linear',389,show)('pop',`Remove ${v} from the top.`)
   }else if(!plates&&action.toLowerCase()===redo){
     if(!forward.length){t.mark('linear',391,show)('reject','There is no later item to restore.');continue}
     let v=forward.pop();history.push(v)
     t.mark('linear',393,show)('push','Restore '+v+'.')
   }else{
     history.push(action);forward.length=0
     t.mark('linear',396,show)('push','Push '+action+(plates?'.':' and clear the forward stack.'))
   }
 }
 return history
})

