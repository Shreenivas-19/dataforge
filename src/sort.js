import {add,check,field,dataset,nums,range,random,int} from './core.js'
const specs=[
 ['bubble','Bubble sort','n²',1,1,'Compare neighbours. Each pass moves the largest remaining key to the right.'],
 ['optimized','Optimized bubble sort','n²',1,1,'A full pass without a swap proves the data is already in order.'],
 ['selection','Selection sort','n²',0,1,'Find the minimum of the unsorted suffix and swap it into the next slot.'],
 ['insertion','Insertion sort','n²',1,1,'Slide larger values right and insert the current key into the ordered prefix.'],
 ['binary-insertion','Binary insertion sort','n²',1,1,'Binary search finds the gap quickly. Moving the items can still take linear time per insertion.'],
 ['merge','Merge sort','n log n',1,0,'Divide into halves. Merge by choosing the smaller front value, taking the left on ties.'],
 ['quick','Quick sort','n²',0,1,'Partition around the last key. Sort the two sides independently. Average time is O(n log n) on random permutations.'],
 ['random-quick','Randomized quick sort','n²',0,1,'A seeded generator chooses the pivot. Expected time is O(n log n).'],
 ['heap-sort','Heap sort','n log n',0,1,'Build a max heap and repeatedly move its root to the end.'],
 ['shell','Shell sort','n²',0,1,'Sort spaced groups by insertion. Halve the gap until it reaches one.'],
 ['counting','Counting sort','n + k',1,0,'Count each integer in a range of width k. Keep equal records in input order.'],
 ['radix','Radix sort','d(n + 10)',1,0,'Offset negative keys, then collect stable buckets from least to most significant decimal digit.'],
 ['bucket','Bucket sort','n²',1,0,'Map similar keys to buckets, insertion-sort each bucket and concatenate them.'],
 ['cocktail','Cocktail shaker sort','n²',1,1,'Alternate forward and backward sweeps to fix both ends.'],
 ['comb','Comb sort','n²',0,1,'Compare distant pairs with a shrinking gap. Finish with adjacent comparisons.'],
 ['gnome','Gnome sort','n²',1,1,'Step forward past ordered pairs. After an exchange walk back one step.'],
 ['cycle','Cycle sort','n²',0,1,'Count smaller keys to locate a record’s destination, then carry the displaced record.'],
 ['pancake','Pancake sort','n²',0,1,'Flip a prefix to lift the largest key to the front and again to place it at the end.'],
 ['bitonic','Bitonic sort','n log² n',0,1,'Build opposite monotone runs. Compare fixed pairs to merge each bitonic sequence. Use a power-of-two size.'],
 ['odd-even','Odd–even sort','n²',1,1,'Alternate disjoint pairs starting at even and odd indices.'],
 ['bogo','Bogo sort','40n capped',0,1,'Shuffle until sorted or until 40 shuffles have run. The uncapped version has no deterministic time bound.']
]
for(const [id,name,order,stable,inplace,idea] of specs){
 const space=['quick','random-quick'].includes(id)?'O(n) worst stack':id==='merge'?'O(n)':id==='counting'?'O(n + k)':!inplace?'O(n)':id==='bitonic'?'O(log n) stack':'O(1)'
 add('sort',id,name,`O(${order}) time · ${space} extra`,idea+` ${stable?'Stable':'Unstable'} · ${inplace?'in-place rearrangement':'uses auxiliary storage'}.`,
 {...dataset(id==='bogo'?'3, 1, 4, 2':undefined),...(['bogo','random-quick'].includes(id)?{seed:field('Random seed',7)}:{})},sort)
}
export function sort(t,p,id){
 const a=nums(p.values,id==='bogo'?6:t.silent?20000:48),n=a.length
 const records=range(n),r=random(p.seed)
 t.a=a;t.view='bars';t.meta={records,finished:[]}
 const fixed=t.meta.finished
 let pass=0,pivot=null
 function compare(i,j,x=a[i],y=a[j]){
   t.at('sort',37,'compare',`Compare ${x} and ${y}.`,[i,j].filter(i=>i>=0),{i,j,pass,pivot,left:x,right:y})
   return x-y
 }
 function swap(i,j){
   if(i===j)return
   ;[a[i],a[j]]=[a[j],a[i]]
   ;[records[i],records[j]]=[records[j],records[i]]
   t.at('sort',44,'swap',`Exchange positions ${i} and ${j}.`,[i,j],{i,j,pass,pivot})
 }
 function put(i,key,tag,op='write'){
   a[i]=key;records[i]=tag
   t.at('sort',48,op,`${op==='shift'?'Shift':'Write'} ${key} into position ${i}.`,[i],{i,key,pass})
 }
 t.at('sort',50,'start',`Start with ${n} keys. The small record labels track equal values.`)
 if(n<2)return a
 if(['bubble','optimized','cocktail'].includes(id)){
   for(let l=0,h=n-1;l<h;h--){
     pass++;let changed=false
     for(let i=l;i<h;i++)if(compare(i,i+1)>0){swap(i,i+1);changed=true}
     fixed.push(h)
     if(!changed&&id!=='bubble')break
     if(id==='cocktail'){
       for(let i=h-1;i>l;i--)if(compare(i-1,i)>0)swap(i-1,i)
       fixed.push(l++)
     }
   }
 }else if(id==='selection'){
   for(let i=0;i<n-1;i++){
     pass++;let best=i
     for(let j=i+1;j<n;j++)if(compare(j,best)<0)best=j
     swap(i,best);fixed.push(i)
   }
 }else if(['insertion','shell','binary-insertion'].includes(id)){
   for(let gap=id==='shell'?n>>1:1;gap;gap>>=1){
     for(let i=gap;i<n;i++){
       pass++
       const key=a[i],tag=records[i];let l=0,h=i,j=i
       t.at('sort',74,'read',`Hold ${key} while locating its position.`,[i],{i,gap,key})
       if(id==='binary-insertion')while(l<h){
         const m=(l+h)>>1
         if(compare(m,i,a[m],key)<=0)l=m+1
         else h=m
       }
       while(j>=gap&&(id==='binary-insertion'?j>l:compare(j-gap,-1,a[j-gap],key)>0)){
         put(j,a[j-gap],records[j-gap],'shift');j-=gap
       }
       put(j,key,tag)
     }
   }
 }else if(id==='merge'){
   function merge(l,h){
     if(h-l<2)return
     const m=(l+h)>>1
     t.at('sort',90,'recurse',`Split [${l}, ${h}) at ${m}.`,[l,h-1],{l,m,h})
     merge(l,m);merge(m,h);pass++
     const b=a.slice(l,h),tags=records.slice(l,h)
     let i=l,j=m
     for(let k=l;k<h;k++){
       let q=j>=h||(i<m&&compare(i,j,b[i-l],b[j-l])<=0)?i++:j++
       put(k,b[q-l],tags[q-l])
     }
   }
   merge(0,n)
 }else if(id==='quick'||id==='random-quick'){
   function partition(l,h){
     if(l>=h)return
     if(id==='random-quick')swap(l+Math.floor(r()*(h-l+1)),h)
     pivot=a[h];pass++
     t.at('sort',105,'recurse',`Partition around ${pivot}.`,[h],{l,h,pivot})
     let i=l
     for(let j=l;j<h;j++)if(compare(j,h)<=0)swap(i++,j)
     swap(i,h);fixed.push(i)
     t.at('sort',109,'place',`Pivot ${pivot} is in its final position.`,[i],{i,pivot})
     partition(l,i-1);partition(i+1,h)
   }
   partition(0,n-1)
 }else if(id==='heap-sort'){
   function sift(i,end){
     while(2*i+1<end){
       let j=2*i+1
       if(j+1<end&&compare(j,j+1)<0)j++
       if(compare(i,j)>=0)break
       swap(i,j);i=j
     }
   }
   for(let i=(n>>1)-1;i>=0;i--)sift(i,n)
   for(let h=n-1;h;h--){pass++;swap(0,h);fixed.push(h);sift(0,h)}
 }else if(['counting','radix','bucket'].includes(id)){
   let lo=Math.min(...a),width=Math.max(...a)-lo+1
   const k=id==='radix'?10:id==='counting'?width:Math.ceil(Math.sqrt(n))
   check(k<=4096,'For counting sort, keep the range within 4,096 integers.')
   for(let pow=1;pow<=width;pow*=10){
     pass++
     let bins=range(k,()=>[])
     for(let i=0;i<n;i++){
       const b=id==='radix'?Math.floor((a[i]-lo)/pow)%10:Math.floor((a[i]-lo)*k/width)
       const bin=bins[b]
       let j=bin.length
       if(id==='bucket')while(j&&compare(i,-1,a[i],bin[j-1][0])<0)j--
       bin.splice(j,0,[a[i],records[i]])
       t.at('sort',137,'insert',`Send ${a[i]} to bucket ${b}.`,[i],{pass,pow,bucket:b,size:bin.length})
     }
     let pos=0
     for(const bin of bins)for(const [key,tag] of bin)put(pos++,key,tag)
     if(id!=='radix')break
   }
 }else if(id==='comb'){
   let gap=n,changed=true
   while(changed||gap>1){
     pass++;gap=Math.max(1,Math.floor(gap/1.3));changed=false
     for(let i=0;i+gap<n;i++)if(compare(i,i+gap)>0){swap(i,i+gap);changed=true}
   }
 }else if(id==='gnome'){
   let i=1
   while(i<n){pass++;if(i===0||compare(i-1,i)<=0)i++;else{swap(i-1,i);i--}}
 }else if(id==='cycle'){
   for(let s=0;s<n-1;s++){
     pass++;let key=a[s],tag=records[s],pos
     do{
       pos=s
       for(let i=s+1;i<n;i++)if(compare(i,-1,a[i],key)<0)pos++
       if(pos===s&&a[s]===key)break
       while(pos<n&&compare(pos,-1,a[pos],key)===0)pos++
       if(pos===n)break
       const x=a[pos],y=records[pos]
       put(pos,key,tag);key=x;tag=y
     }while(pos!==s)
     fixed.push(s)
   }
 }else if(id==='pancake'){
   function flip(h){for(let i=0;i<h;i++,h--)swap(i,h)}
   for(let i=n-1;i>0;i--){
     pass++;let m=0
     for(let j=1;j<=i;j++)if(compare(j,m)>0)m=j
     if(m!==i){flip(m);flip(i)}
     fixed.push(i)
   }
 }else if(id==='bitonic'){
   check(!(n&(n-1)),'Bitonic sort needs 2, 4, 8, 16 or 32 values.')
   for(let k=2;k<=n;k*=2)for(let j=k>>1;j>0;j>>=1){
     pass++
     for(let i=0;i<n;i++){
       const q=i^j
       if(q>i && compare(i,q)*((i&k)?-1:1)>0)swap(i,q)
     }
   }
 }else if(id==='odd-even'){
   for(pass=0;pass<n;pass++)for(let i=pass%2;i<n-1;i+=2)if(compare(i,i+1)>0)swap(i,i+1)
 }else if(id==='bogo'){
   for(pass=0;pass<=40;pass++){
     let ok=true
     for(let j=1;j<n;j++)if(compare(j-1,j)>0){ok=false;break}
     if(ok)break
     if(pass===40){t.at('sort',190,'error','Stopped at the 40-shuffle safety limit. The data is still unordered.');return a}
     for(let i=n-1;i>0;i--)swap(i,Math.floor(r()*(i+1)))
   }
 }
 t.at('sort',194,'done','Sorted in ascending order. Compare the tags on equal keys.',[],{pass},{finished:range(n)})
 return a
}
const searches=[
 ['linear-search','Linear search','n','Inspect one item at a time. The data can be in any order.'],
 ['binary','Binary search','log n','Halve the sorted interval at every comparison. A linked list lacks direct access to the midpoint.'],
 ['jump','Jump search','√n','Jump by blocks of about √n. Scan the first block whose end reaches the target.'],
 ['interpolation','Interpolation search','n','Estimate the position using the two boundary values. Uniform keys tend to work well.'],
 ['exponential','Exponential search','log n','Double the upper bound, then binary-search the remaining window.'],
 ['fibonacci-search','Fibonacci search','log n','Use consecutive Fibonacci numbers to split a sorted sequence.'],
 ['hash-search','Hash lookup','n build · expected O(1) lookup','Build an index of first positions. A dictionary can answer repeated lookups quickly.'],
 ['tree-search','Tree lookup','n² worst build · O(h) lookup','Build an ordinary binary search tree of first positions, then compare down a path.']
]
for(let [id,name,cost,idea] of searches)add('search',id,name,'O('+cost+')',idea,{...dataset('3, 8, 12, 17, 21, 28, 34, 46, 57, 79, 92'),target:field('Target',34)},search)
function search(t,p,id){
 const a=t.a=nums(p.values,100),n=a.length,x=int(p.target)
 let l=0,h=n-1,found=-1
 const ordered=!['linear-search','hash-search','tree-search'].includes(id)
 check(!ordered||a.every((v,i)=>!i||v>=a[i-1]),'Sort the values in ascending order before using this search.')
 function probe(i){
   t.at('sort',214,'compare',`Index ${i} holds ${a[i]}. ${a[i]===x?'That is the target.':a[i]<x?'It is smaller than the target.':'It is larger than the target.'}`,[i],{low:l,high:h,mid:i,target:x,remaining:h-l+1},{window:[l,h]})
   if(a[i]===x)found=i
   return a[i]-x
 }
 t.at('sort',218,'start',`Find ${x} in ${n} items.`,[],{target:x})
 if(id==='hash-search'){
   let m=new Map()
   a.forEach((v,i)=>{if(!m.has(v))m.set(v,i);t.at('sort',221,'write',`Index ${v} at ${m.get(v)}.`,[i],{keys:m.size})})
   found=m.get(x)??-1
   if(found>=0)probe(found)
 }else if(id==='tree-search'){
   let tree={}
   a.forEach((v,i)=>{let b=tree;while(b.i!=null&&a[b.i]!==v)b=b[v<a[b.i]?'left':'right'];if(b.i==null)Object.assign(b,{i,left:{},right:{}});t.at('sort',226,'link',`Map ${v} to node ${b.i}.`,[b.i])})
   let b=tree
   while(b.i!=null&&found<0)b=b[probe(b.i)>0?'left':'right']
 }else if(id==='fibonacci-search'){
   let f=0,g=1,offset=-1
   while(g<n)[f,g]=[g,f+g]
   while(g>1&&found<0){
     let i=Math.min(offset+g-f,n-1),d=probe(i)
     if(d<0){[f,g]=[g-f,f];offset=i;l=i+1}
     else{[f,g]=[2*f-g,g-f];h=i-1}
   }
   if(found<0&&offset+1<n&&offset+1<=h)probe(offset+1)
 }else if(id==='linear-search'||id==='jump'){
   if(id==='jump'){
     const step=Math.max(1,Math.floor(Math.sqrt(n)))
     while(l<n&&probe(Math.min(l+step,n)-1)<0)l+=step
     h=Math.min(h,l+step-1)
   }
   while(l<=h&&found<0){probe(l);l++}
 }else{
   if(id==='exponential'&&n){
     let k=1
     while(k<n&&probe(k)<0){l=k+1;k*=2}
     h=Math.min(h,k)
   }
   while(l<=h&&found<0){
     let m=(l+h)>>1
     if(id==='interpolation'){
       if(x<a[l]||x>a[h])break
       m=a[l]===a[h]?l:l+Math.floor((x-a[l])*(h-l)/(a[h]-a[l]))
     }
     if(probe(m)<0)l=m+1
     else h=m-1
   }
 }
 t.at('sort',261,'done',found<0?`${x} is absent. Return −1.`:`Found ${x} at index ${found}.`,found<0?[]:[found],{target:x,index:found})
 return found
}
