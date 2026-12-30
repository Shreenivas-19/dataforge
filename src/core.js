// The registry and event recorder have no DOM dependencies.
export const labs = {}, groups = {
 linear:['Linear structures','Arrays, linked lists, stacks and queues','#22e7d1'],
 trees:['Trees & heaps','Traversal, balancing and priority','#ac86ff'],
 sort:['Sorting','Compare, swap and order values','#ffb45d'],
 graph:['Graphs','Networks, paths and connectivity','#64aaff'],
 search:['Searching','Narrow a range or scan every item','#f585bd'],
 hash:['Hashing & caches','Keys, collisions and evictions','#6cdfa6'],
 memory:['Memory & bits','Bytes, addresses and storage','#68d9ff'],
 recurse:['Recursion','Call stacks and base cases','#d19bff'],
 dynamic:['Dynamic programming','Build solutions from smaller problems','#ff9668'],
 design:['Algorithm design','Greedy choices, bounds and backtracking','#8cafff'],
 strings:['String processing','Patterns, matches and prefixes','#50e3b1'],
 advanced:['Advanced structures','Indexes, ranges and probabilistic tests','#ffcf59']
}
export function add(group,id,name,cost,idea,fields,run){
 if(labs[id])throw Error('Duplicate lab '+id)
 labs[id]={group,id,name,cost,idea,fields,run}
}
export const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i))
export const field=(label,value,opts)=>[label,value,opts]
export const dataset=(v='18, 42, 27, 63, 12, 35, 51, 24')=>({values:field('Values',v)})
export const choice=(label,opts,value=opts[0])=>field(label,value,opts)
export function check(ok,message){if(!ok)throw new Error(message)}
export function int(s,min=-99999,max=99999){
 let n=Number(s)
 check(String(s).trim()!==''&&Number.isInteger(n)&&n>=min&&n<=max,`Enter an integer between ${min} and ${max}.`)
 return n
}
export function nums(s,max=48,min=0){
 let list=String(s).trim().split(/[\s,;]+/).filter(Boolean)
 check(list.length>=min&&list.length<=max,`Enter ${min} to ${max} integers separated by commas or spaces.`)
 return list.map(x=>int(x))
}
export function random(seed=7){
 let n=Number(seed)>>>0
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export const distributions=['Random','Sorted','Reverse','Nearly sorted','Duplicates','Few unique','Signed','Wide range']
export function generate(n,d,seed){
 let r=random(seed), a=range(n,()=>Math.floor(r()*(d==='Wide range'?90000:d==='Duplicates'?7:d==='Few unique'?3:90))+(d==='Signed'?-45:1))
 if(['Sorted','Reverse','Nearly sorted'].includes(d))a.sort((a,b)=>a-b)
 if(d==='Reverse')a.reverse()
 if(d==='Nearly sorted'&&n>1)[a[0],a[1]]=[a[1],a[0]]
 return a
}
export const defaults=id=>Object.fromEntries(Object.entries(labs[id].fields).map(([k,v])=>[k,v[1]]))
export function execute(id,params={},silent=false){
 const def=labs[id];check(def,'Unknown experiment.')
 const p={...defaults(id),...params}
 for(let [k,[label,,opts]] of Object.entries(def.fields)){
   if(opts)check(opts.includes(p[k]),'Choose a valid '+label+'.')
   check(String(p[k]).length<=5000,'Shorten '+label+' to 5000 characters or fewer.')
 }
 const frames=[], stats={comparisons:0,swaps:0,reads:0,writes:0,shifts:0,calls:0}
 function t(op,note,focus=[],vars={},extra={}){
   if(silent)return
   check(frames.length<6000,'This experiment exceeds 6,000 events. Reduce the input or change the operation.')
   if(op==='compare'){stats.comparisons++;stats.reads+=focus.length}
   if(op==='read'||op==='visit')stats.reads+=focus.length
   if(op==='swap'){stats.swaps++;stats.writes+=2;stats.reads+=2}
   if(['write','link','insert','push','enqueue','shift','update','delete','place'].includes(op))stats.writes++
   if(op==='shift'){stats.shifts++;stats.reads++}
   if(op==='recurse')stats.calls++
   frames.push(structuredClone({op,note,focus,vars,stats,data:t.a,view:t.view,...t.meta,...extra,source:t.src}))
 }
 t.mark=(src,line,fn)=>{t.callerLine=[src,line];return fn}
 t.at=(src,line,...args)=>{t.src=t.callerLine||[src,line];t.callerLine=null;t(...args)}
 t.a=[];t.meta={};t.view='cells';t.silent=silent
 const result=def.run(t,p,id)
 if(!silent&&frames.at(-1)?.op!=='done'&&frames.at(-1)?.op!=='error'){
   const last=frames.at(-1)||{}
   t('done',result==null?'Operation finished.':`Result · ${Array.isArray(result)?result.join(', ')||'empty':result}`,[],last.vars||{})
 }
 return {frames,result,params:p,id}
}

