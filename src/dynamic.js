import {add,check,dataset,field,choice,int,nums,range} from './core.js'
import {treeState} from './trees.js'
const nField={n:field('n',6)},strings={text:field('Text','BANANA'),pattern:field('Pattern','ANA')},money={...dataset('1, 3, 4'),amount:field('Target amount',6)}
const cargo={...dataset('6, 10, 12'),weights:field('Weights','1, 2, 3'),capacity:field('Capacity',5)}
const limit={limit:field('Stack limit',22)}
for(let [id,name,order,idea,fields] of [
 ['factorial','Factorial','n','Multiply n by the factorial of n − 1. Both 0! and 1! are 1.',nField],
 ['fib','Recursive Fibonacci','2ⁿ','Two smaller calls return the previous terms. Notice how often the same argument appears.',nField],
 ['memo','Memoized Fibonacci','n','Cache the answer for each n and reuse it instead of expanding both branches again.',nField],
 ['gcd','Euclidean GCD','log min(a,b)','The common divisors are unchanged when a larger number is replaced with its remainder.',{a:field('a',48),b:field('b',18)}],
 ['sum','Recursive array sum','n','Remove the last item and add it to the sum of the remaining prefix. The empty sum is 0.',dataset('4, 6, 9, 12')],
 ['recursive-binary','Recursive binary search','log n','Discard half the interval and call the same search with narrower bounds.',{...dataset('1, 3, 7, 15, 18, 21, 33'),target:field('Target',18)}],
 ['hanoi','Tower of Hanoi','2ⁿ','Move n − 1 disks out of the way, move the largest, then restore the smaller tower.',{n:field('Disks',3)}],
 ['max-sub','Maximum subarray','n log n','The best nonempty sum lies in one half or crosses the split. Compare all three possibilities.',dataset('-2, 1, -3, 4, -1, 2, 1, -5, 4')]
])add(id==='max-sub'?'design':'recurse',id,name,'O('+order+')',idea,{...fields,...limit},recursion)
function recursion(t,p,id){
 const a=nums(p.values||'',24),limit=int(p.limit,1,50),stack=[],cache={},towers=[[],[],[]]
 let root,steps=0
 const m=int(p.n??0,0,id==='factorial'?18:id==='fib'?10:id==='hanoi'?7:40)
 towers[0]=range(m,i=>m-i)
 function emit(op,note,z){
   const all=treeState(t,root,k=>k.children,k=>k.name,k=>k.value==null?'':String(k.value))
   t.at('dynamic',23,op,note,[all.indexOf(z)],{stack:stack.map(v=>v.name),depth:stack.length,...(id==='hanoi'?{A:towers[0],B:towers[1],C:towers[2],moves:steps}:id==='memo'?{cache}:a.length?{array:a}:{})})
 }
 function call(i,j=0,u=0,v=2,w=1){
   let z={name:['gcd','max-sub','recursive-binary'].includes(id)?i+','+j:String(i),children:[]}
   if(!root)root=z;else stack.at(-1).children.push(z)
   if(stack.length>=limit){t.mark('dynamic',28,emit)('error','Simulated stack overflow. Raise the frame limit.',z);throw 'limit'}
   stack.push(z);t.mark('dynamic',29,emit)('recurse','Call with argument '+z.name+'.',z)
   let value
   if(id==='fib'||id==='memo'){
     if(id==='memo'&&i in cache){value=cache[i];t.mark('dynamic',32,emit)('read','Cache hit. Reuse '+value+'.',z)}
     else{value=i<2?i:call(i-1)+call(i-2);if(id==='memo')cache[i]=value}
   }else if(id==='factorial')value=i<2?1:i*call(i-1)
   else if(id==='sum')value=i?a[i-1]+call(i-1):0
   else if(id==='gcd')value=j?call(j,i%j):i
   else if(id==='hanoi'){
     if(i){
       if(i>1)call(i-1,0,u,w,v)
       towers[v].push(towers[u].pop());steps++
       t.mark('dynamic',41,emit)('write',`Move disk ${i} from ${'ABC'[u]} to ${'ABC'[v]}.`,z)
       if(i>1)call(i-1,0,w,v,u)
     }
     value=2**i-1
   }else if(id==='recursive-binary'){
     let k=(i+j)>>1,x=int(p.target)
     if(i<=j)t.mark('dynamic',47,emit)('compare',`Compare ${a[k]} with ${x}.`,z)
     value=i>j?-1:a[k]===x?k:a[k]>x?call(i,k-1):call(k+1,j)
   }else{
     if(i===j)value=a[i]
     else{
       let k=(i+j)>>1,L=-Infinity,R=-Infinity
       for(let b=k,sum=0;b>=i;b--)L=Math.max(L,sum+=a[b])
       for(let b=k+1,sum=0;b<=j;b++)R=Math.max(R,sum+=a[b])
       value=Math.max(call(i,k),call(k+1,j),L+R)
     }
   }
   z.value=value;stack.pop();t.mark('dynamic',58,emit)('return',`${z.children.length?'Combine the results':'No further calls'}. Return ${value}.`,z)
   return value
 }
 if(id==='max-sub')check(a.length,'Enter at least one value.')
 if(id==='recursive-binary')check(a.every((v,i)=>!i||v>=a[i-1]),'Sort the array first.')
 try{
   if(id==='gcd')return call(int(p.a,1),int(p.b,1))
   if(id==='sum')return call(a.length)
   if(['max-sub','recursive-binary'].includes(id))return call(0,a.length-1)
   return call(m)
 }catch(e){if(e!=='limit')throw e}
}
for(let [id,name,order,idea,fields] of [
 ['tabfib','Fibonacci table','n','F[i] = F[i−1] + F[i−2]. Keep earlier answers to avoid repeated calls.',nField],
 ['knapsack','0/1 knapsack','nW','For each item and capacity, take the better of skipping it and including it exactly once.',cargo],
 ['lcs','Longest common subsequence','mn','Equal letters extend the diagonal solution. Otherwise keep the longer of the left and upper prefixes.',strings],
 ['lis','Longest increasing subsequence','n²','For every smaller preceding key, try extending its best subsequence by one.',dataset('10, 9, 2, 5, 3, 7, 101, 18')],
 ['edit','Edit distance','mn','A deletion, insertion or substitution costs one. A letter match costs zero.',{text:field('Source','kitten'),pattern:field('Destination','sitting')}],
 ['chain','Matrix chain multiplication','n³','Try each split. Add the two subproblem costs and the scalar multiplications that join them.',dataset('10, 30, 5, 60')],
 ['coins','Minimum coin change','nA','best[a] = min(best[a − coin] + 1). With 1, 3, 4 the optimum for 6 is two 3s.',money],
 ['gridpaths','Grid path counting','rows × columns','Only move down or right. Sum the number of ways to arrive from above and from the left.',{rows:field('Rows',5),cols:field('Columns',6)}]
])add('dynamic',id,name,'O('+order+')',idea,fields,dp)
function dp(t,p,id){
 let a=nums(p.values||'',20),n=a.length,w=1,h=1,x=p.text||'',y=p.pattern||'',weights
 if(id==='lcs'||id==='edit'){
   check(x.length<=18&&y.length<=18,'Use strings of up to 18 characters.');h=x.length+1;w=y.length+1
 }else if(id==='gridpaths'){h=int(p.rows,1,16);w=int(p.cols,1,16)}
 else if(id==='knapsack'){
   weights=nums(p.weights,20);check(weights.length===n&&weights.every(v=>v>0),'Provide one positive weight per value.')
   h=n+1;w=int(p.capacity,0,24)+1
 }else if(id==='chain'){check(n>=2&&a.every(x=>x>0&&x<=1000),'Use 2–20 dimensions between 1 and 1000.');w=h=n-1}
 else if(id==='coins'){w=int(p.amount,0,48)+1;check(a.every(x=>x>0),'Coin values must be positive.')}
 else if(id==='tabfib')w=int(p.n,0,48)+1
 else w=Math.max(1,n)
 let d=range(h,()=>range(w,()=>0)),links=[],solution=[]
 t.a=range(h*w,()=>null);t.meta={cols:w}
 t.at('dynamic',94,'start','Build the table from smaller answers.',[],{rows:h,columns:w,input:a.length?a:x,pattern:y})
 const put=(i,j,v,why,dep=[])=>{
   d[i][j]=v;t.a[i*w+j]=v===Infinity?'∞':v
   t.at('dynamic',97,'write',`[${i}, ${j}] = ${v===Infinity?'∞':v}. ${why}`,[i*w+j],{row:i,column:j,dependencies:dep,...(h===1?{input:a}:{})})
 }
 let result
 if(id==='tabfib'){
   for(let i=0;i<w;i++)put(0,i,i<2?i:d[0][i-1]+d[0][i-2],i<2?'Base value.':'Sum the previous pair.',i<2?[]:[i-1,i-2])
 }else if(id==='coins'){
   put(0,0,0,'Zero coins make zero.')
   for(let i=1;i<w;i++){
     let count=Infinity
     for(let c of a)if(c<=i&&d[0][i-c]+1<count){count=d[0][i-c]+1;links[i]=c}
     put(0,i,count,links[i]?'Choose a final coin of '+links[i]+'.':'No combination.',a.filter(c=>c<=i).map(c=>i-c))
   }
   for(let i=w-1;links[i];i-=links[i])solution.push(links[i])
 }else if(id==='lis'){
   let best=-1;result=0
   for(let i=0;i<n;i++){
     let v=1
     for(let j=0;j<i;j++)if(a[j]<a[i]&&d[0][j]+1>v){v=d[0][j]+1;links[i]=j}
     put(0,i,v,'Best length ending at '+a[i]+'.',[links[i]??'start'])
     if(v>result){best=i;result=v}
   }
   for(let k=best;k>=0;k=links[k])solution.unshift(a[k])
 }else if(id==='chain'){
   for(let len=1;len<=w;len++)for(let i=0;i<=w-len;i++){
     let j=i+len-1,v=len===1?0:Infinity
     for(let k=i;k<j;k++){
       const cost=d[i][k]+d[k+1][j]+a[i]*a[k+1]*a[j+1]
       if(cost<v){v=cost;links[i*w+j]=k}
     }
     put(i,j,v,len===1?'One matrix.':'Split after matrix '+(links[i*w+j]+1)+'.')
   }
   const path=(i,j)=>i===j?'M'+(i+1):'('+path(i,links[i*w+j])+' × '+path(links[i*w+j]+1,j)+')'
   solution=[path(0,w-1)];result=d[0][w-1]
 }else{
   for(let i=0;i<h;i++)for(let j=0;j<w;j++){
     const top=d[i-1]?.[j]??0,left=d[i][j-1]??0,diag=d[i-1]?.[j-1]??0
     if(id==='gridpaths')put(i,j,i||j?top+left:1,'Add paths from above and left.',[top,left])
     else if(id==='knapsack'){
       const take=i&&weights[i-1]<=j?a[i-1]+d[i-1][j-weights[i-1]]:-Infinity
       put(i,j,Math.max(top,take),take>top?'Include item '+i+'.':'Keep the previous best.',[top,take===-Infinity?'too heavy':take])
     }else{
       let match=x[i-1]===y[j-1]
       const v=!i||!j?id==='edit'?i+j:0:match?diag+(id==='edit'?0:1):id==='edit'?1+Math.min(top,left,diag):Math.max(top,left)
       put(i,j,v,!i||!j?'Empty prefix.':`Compare ${x[i-1]} with ${y[j-1]}. ${match?'Match.':'Choose a neighbouring subproblem.'}`,[top,left,diag])
     }
   }
   if(id==='lcs')for(let i=h-1,j=w-1;i&&j;){
     if(x[i-1]===y[j-1]){solution.unshift(x[--i]);j--}
     else if(d[i-1][j]>=d[i][j-1])i--
     else j--
   }
   if(id==='knapsack')for(let i=n,j=w-1;i;i--)if(d[i][j]!==d[i-1][j]){solution.unshift(i);j-=weights[i-1]}
 }
 result??=d[h-1][w-1]
 t.at('dynamic',151,'done','Result · '+(result===Infinity?'unreachable':result)+(solution.length?' · '+solution.join(id==='lcs'?'':', '):''),[],{solution})
 return result
}
for(const [id,name,order,idea] of [
 ['naive','Naive string matching','mn','Try every alignment. A mismatch moves the pattern one position.'],
 ['kmp','Knuth–Morris–Pratt','m + n','After a mismatch, preserve the longest suffix that already matches a pattern prefix.'],
 ['rabin','Rabin–Karp','mn worst','Slide a polynomial hash one position. Equal hashes can collide, so verify the letters.'],
 ['z-match','Z algorithm','m + n','Match prefixes of pattern, separator and text. Reuse the rightmost matched interval.']
])add('strings',id,name,'O('+order+')',idea,{text:field('Text','ABABACABABACABA'),pattern:field('Pattern','ABABA')},matching)
function matching(t,p,id){
 let s=p.text,b=p.pattern,m=b.length,n=s.length,out=[],vars={}
 check(n<=64&&m>0&&m<=24,'Use at most 64 text characters and 1–24 pattern characters.')
 t.a=s.split('')
 function cmp(i,j){
   t.meta={labels:range(n,k=>b[k-i+j]??'')}
   t.at('dynamic',166,'compare',`${s[i]} ${s[i]===b[j]?'matches':'differs from'} ${b[j]}.`,[i],{i,j,alignment:i-j,...vars})
   return s[i]===b[j]
 }
 function hit(i){out.push(i);t.at('dynamic',169,'visit','Match begins at index '+i+'.',range(m,j=>i+j),{matches:out})}
 t.at('dynamic',170,'start','Locate every occurrence of '+b+'.')
 if(id==='kmp'){
   const pi=range(m,()=>0)
   for(let i=1,j=0;i<m;i++){
     while(j&&b[i]!==b[j])j=pi[j-1]
     if(b[i]===b[j])j++
     pi[i]=j;t.at('dynamic',176,'write','Update the longest proper prefix length.',[],{i,pi})
   }
   vars={pi}
   for(let i=0,j=0;i<n;){
     if(cmp(i,j)){i++;j++;if(j===m){hit(i-m);j=pi[m-1]}}
     else if(j)j=pi[j-1];else i++
   }
 }else if(id==='z-match'){
   let a=[...b.split(''),null,...s.split('')],z=range(a.length,()=>0)
   for(let i=1,l=0,r=0;i<a.length;i++){
     if(i<=r)z[i]=Math.min(r-i+1,z[i-l])
     while(i+z[i]<a.length&&a[z[i]]===a[i+z[i]])z[i]++
     if(i+z[i]-1>r){l=i;r=i+z[i]-1}
     if(i>m){t.at('dynamic',189,'write','Prefix length at this alignment is '+z[i]+'.',[i-m-1],{i,l,r,z});if(z[i]===m)hit(i-m-1)}
   }
 }else{
   let h=0,k=0,pow=1
   if(id==='rabin'&&n>=m)for(let i=0;i<m;i++){
     h=(h*257+s.charCodeAt(i))%101;k=(k*257+b.charCodeAt(i))%101
     if(i)pow=pow*257%101
   }
   for(let i=0;i<=n-m;i++){
     if(id==='rabin'){
       if(i)h=(((h-s.charCodeAt(i-1)*pow)*257+s.charCodeAt(i+m-1))%101+101)%101
       t.at('dynamic',200,'read','Compare the window hash with the pattern hash.',range(m,j=>i+j),{windowHash:h,patternHash:k})
       if(h!==k)continue
     }
     let j=0;while(j<m&&cmp(i+j,j))j++
     if(j===m)hit(i)
     else if(id==='rabin')t.at('dynamic',205,'collision','The hashes agree but the letters differ. Reject this candidate.',[i+j])
   }
 }
 t.meta={finished:out.flatMap(i=>range(m,j=>i+j))}
 t.at('dynamic',209,'done',out.length?'Matches at '+out.join(', '):'No match.',[],{out})
 return out
}
