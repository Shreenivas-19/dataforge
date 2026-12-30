import {labs,execute,range,generate,distributions,check,int,nums} from './core.js'
import {$,$$,btn,ib,input,link,select,opts,on,base,show,html,modal,notice,table,saveAs,names,wrap,track} from './ui.js'
import {visualize} from './render.js'
export const toolsPages={race,complexity,compare,memory}
function race(){
 let timer,worker,runs=[],results=[],step=0,timeout
 show(base('Algorithm race','Run up to six algorithms on one dataset. Animation compares recorded work. Timings are a separate experiment.','Comparison arena')+
 `<div class="panel flow"><div class="grid4">${select('family','Family',['Sorting','Searching','Hashing'])}${select('dist','Distribution',distributions)}${input('size','Number of values',12,'number')}${input('seed','Seed',42,'number')}</div>
 <div id="competitors" class="row"></div><div class="row">
 ${select('pace','Synchronize by',['Events','Comparisons'])}${input('target','Target / key',24)}${btn('race','Start race','play','primary')}${btn('pause','Pause','pause')}${btn('replay','Replay','reset')}${btn('measure','Benchmark','clock')}${btn('cancel','Stop','close')}</div>
 <p id="error" role="alert"></p><small id="status"></small></div>
 <div id="tracks" class="two"></div><div id="report" class="panel flow"></div>
 <p class="help">Algorithms with a low setup cost can win on small inputs. As n grows, the number of comparisons and memory movements can dominate. Compare runs at several sizes and distributions.</p>`)
 function stop(){
   clearInterval(timer);timer=0;clearTimeout(timeout);worker?.terminate();worker=null
   $('#pause').textContent='Resume'
 }
 function setup(){
   stop()
   let kind=$('#family').value,list=kind==='Sorting'?names('sort').filter(([id])=>id!=='bogo'):kind==='Searching'?names('search'):names('hash').slice(0,4)
   $('#competitors').innerHTML=list.map(([id,name],i)=>`<label class="row"><input type="checkbox" value="${id}" ${(kind==='Sorting'?['merge','quick','bubble','insertion'].includes(id):i<3)?'checked':''}>${name}</label>`).join('')
   $('#measure').hidden=kind!=='Sorting';$('#target').parentNode.hidden=kind==='Sorting';$('#pace').value='Events'
   if(kind==='Searching')$('#dist').value='Sorted'
   runs=[];$('#tracks').innerHTML='';$('#report').innerHTML='Choose algorithms and start a race.';$('#status').textContent=''
 }
 function config(bench=false){
   let family=$('#family').value,ids=$$('#competitors :checked').map(b=>b.value),size=int($('#size').value,2,bench?700:family==='Hashing'?12:40),seed=int($('#seed').value,0,99999999),dist=$('#dist').value
   check(ids.length>0&&ids.length<=6,'Select one to six algorithms.')
   if(ids.includes('bitonic'))check(!(size&(size-1)),'Bitonic sort requires a power of two.')
   return {family,ids,size,seed,dist}
 }
 function finish(){
   results=runs.map(({id,frames})=>{
     const {stats:s}=frames.at(-1)
     return [labs[id].name,frames.length,s.comparisons,s.swaps,s.writes,frames.filter(f=>f.op==='collision').length,labs[id].cost]
   })
   $('#report').innerHTML='<h3>Recorded events</h3>'+table(['Algorithm','Steps','Comparisons','Swaps','Writes','Collisions','Complexity'],results)+btn('results','Export results','download')
   on('results',()=>saveAs('race.json',results))
 }
 function draw(){
   $('#tracks').innerHTML=runs.map(({id,frames,i})=>{
     let f=frames[i]
     return `<div class="panel flow"><div class="between"><h3>${labs[id].name}</h3><code>${i+1===frames.length?'Finished':(i+1)+' / '+frames.length}</code></div>${visualize(f)}<small>${f.stats.comparisons} comparisons · ${f.stats.swaps} swaps · ${f.stats.writes} writes</small></div>`
   }).join('')
 }
 function play(){
   if(!runs.length)return
   stop();$('#pause').textContent='Pause'
   timer=setInterval(()=>{
     step++
     for(let r of runs){
       if(r.i>=r.frames.length-1)continue
       r.i++
       if($('#pace').value==='Comparisons')while(r.i<r.frames.length-1&&r.frames[r.i].op!=='compare')r.i++
     }
     draw()
     if(runs.every(r=>r.i===r.frames.length-1)){stop();finish();$('#pause').textContent='Finished'}
   },90)
 }
 function run(auto=true){
   stop()
   let {family,ids,size,seed,dist}=config(),a=generate(size,dist,seed),target=int($('#target').value)
   if(family==='Searching')a.sort((a,b)=>a-b)
   if(family==='Hashing')$('#pace').value='Events'
   runs=ids.map(id=>({...execute(id,{values:a.join(','),seed,target,value:target,capacity:29}),i:0}))
   $('#status').textContent='Input · '+a.join(', ')+(family==='Searching'?' · ordered for every search':'')
   $('#report').innerHTML='Run to the end for the event summary.';draw()
   if(auto)play()
 }
 $('#family').onchange=setup;setup();run(false)
 on('race',wrap(()=>run()));on('pause',()=>timer?stop():play())
 on('replay',()=>{runs.forEach(r=>r.i=0);play()})
 on('cancel',()=>{stop();$('#status').textContent='Stopped.'})
 on('measure',wrap(()=>{
   stop()
   const params=config(true)
   $('#status').textContent='Measuring nonanimated runs in a worker…'
   worker=new Worker(new URL('./bench.js',import.meta.url),{type:'module'})
   timeout=setTimeout(()=>{stop();$('#status').textContent='Time limit reached. Choose fewer values.'},12000)
   worker.onmessage=e=>{
     stop();$('#status').textContent=''
     if(e.data.error){$('#error').textContent=e.data.error;return}
     results=e.data.rows.map(([id,v])=>[labs[id].name,v.toFixed(3)])
     $('#report').innerHTML='<h3>Measured time · '+params.size+' values</h3>'+table(['Algorithm','Median ms'],results)+'<small>Seven timed trials after two warm-ups, including parsing and algorithm wrappers. No snapshots or rendering. Very small times can fall below timer resolution.</small>'+btn('results','Export timings','download')
     on('results',()=>saveAs('benchmark.json',{params,results}))
   }
   worker.onerror=()=>{stop();$('#status').textContent='The benchmark worker could not start.'}
   worker.postMessage(params)
 }))
 return stop
}
const costs=[
 ['Array','O(1)','O(n)','O(n)','O(n)','Low','Index order','Fixed','Marks by roll number. Inserting at the start moves the suffix.'],
 ['Dynamic array','O(1)','O(n)','O(1) amortized append','O(n)','Spare slots','Index order','Grows','Occasional resizing copies every occupied slot.'],
 ['Linked list','O(n)','O(n)','O(1) after known node','O(1) with predecessor','Link per node','Link order','Grows','Traversal to find the position can cost O(n).'],
 ['Stack','O(1) top','O(n)','O(1) push','O(1) pop','Depends on storage','LIFO','Fixed or growing','Undo. Assume a linked top or spare capacity.'],
 ['Queue','O(1) front','O(n)','O(1)','O(1)','Two ends','FIFO','Fixed or growing','Ticket counter. Use a circular buffer or linked ends.'],
 ['BST','O(h) key','O(h)','O(h)','O(h)','Child links','Inorder sorted','Grows','Height h can reach n in a skewed tree.'],
 ['AVL','O(log n) key','O(log n)','O(log n)','O(log n)','Height and links','Sorted keys','Grows','Ordered records. Rotations maintain logarithmic height.'],
 ['Hash table','Expected O(1)','Expected O(1) key','Expected O(1) amortized','Expected O(1)','Buckets and slack','No inherent order','Resizes','Expected costs assume good dispersion and controlled load. Worst case O(n).'],
 ['Binary heap','O(1) root','O(n)','O(log n)','O(log n) root','Low in array','Partial order','Grows','Priority dispatch. Finding an arbitrary key can take linear time.']
]
function compare(){
 show(base('Structure comparison','Select structures to compare. Costs refer to ordinary operations under the stated assumptions.','Decision guide')+`<div class="panel flow"><div id="choose" class="row">${costs.map(([v],i)=>`<label class="row"><input type="checkbox" value="${i}" ${[0,2,6,7].includes(i)?'checked':''}>${v}</label>`).join('')}</div><div id="matrix"></div></div>`)
 const draw=()=>{
   let rows=$$('#choose :checked').map(el=>costs[+el.value])
   $('#matrix').innerHTML=rows.length?table(['Property',...rows.map(r=>r[0])],['Access','Search','Insert','Delete','Overhead','Ordering','Capacity','Use & trade-off'].map((v,i)=>[v,...rows.map(r=>r[i+1])])):'Select a structure.'
 }
 $('#choose').onchange=draw;draw()
}
const curves=['1','log₂ n','n','n log₂ n','n²','n³','2ⁿ','n!']
const logCount=(i,n)=>[0,Math.log10(Math.max(1,Math.log2(n))),Math.log10(n),Math.log10(n*Math.max(1,Math.log2(n))),2*Math.log10(n),3*Math.log10(n),n*Math.log10(2),n<171?Math.log10(range(Math.floor(n),i=>i+1).reduce((a,b)=>a*b,1)):(n+.5)*Math.log10(n)-n*Math.LOG10E+.5*Math.log10(2*Math.PI)+Math.LOG10E/(12*n)][i]
const scientific=l=>l<6&&l>=-3?Number((10**l).toPrecision(4)).toLocaleString('en-US',{maximumFractionDigits:6}):(10**(l-Math.floor(l))).toFixed(2)+' × 10^'+Math.floor(l)
function complexity(){
 show(base('From 10 to 1 billion','Compare growth models and estimate processing time at a rate you choose.','Complexity observatory')+
 `<div class="panel flow"><div class="grid4">${select('a','Growth A',curves,'n log₂ n')}${select('b','Growth B',curves,'n²')}${select('scale','Y-axis',['Logarithmic','Linear'])}${input('rate','Operations / second',100000000,'number')}</div>
 <div class="row">${input('n','Input size n',1000,'number')}${input('bytes','Bytes per input item',8,'number')}<div style="flex:1;min-width:170px">${input('magnitude','Input magnitude',3,'range','min="1" max="9" step=".01"')}</div></div>
 <p id="error"></p><div id="plot"></div><div id="growth"></div></div>
 <div class="two help"><div class="panel flow"><h3>Inside a loop</h3>${select('nest','Model',['One loop','Two nested loops','Triangle','Halve and combine'])}<div id="loopCount"></div></div>
 <div class="panel flow"><h3>Reading the result</h3><p>Big O gives an asymptotic upper bound. Ω gives a lower bound and Θ a tight bound. Each may describe best, expected or worst cases, depending on the function being bounded.</p><p>Amortized cost averages work across a sequence. Time counts work. Space measures storage. These estimates use a constant factor of one. Measure real code separately.</p>${link('race','Run a benchmark','clock')}</div></div>`)
 const update=wrap(()=>{
   let n=int($('#n').value,10,1e9),rate=int($('#rate').value,1,1e15),bytes=int($('#bytes').value,1,1e6),ids=['#a','#b'].map(s=>$(s).selectedIndex),log=$('#scale').selectedIndex===0
   let colors=['var(--accent)','var(--purple)'],top=Math.max(1,...ids.map(i=>logCount(i,n)))
   let plot=`<svg viewBox="0 0 820 290" class="diagram" role="img" aria-label="Growth curves">`
   for(let i=0;i<=4;i++){
     let y=250-56*i,label=log?scientific(top*i/4):i?scientific(top+Math.log10(i/4)):'0'
     plot+=`<path d="M138 ${y}H790" stroke="var(--line)"/><text x="130" y="${y+4}" fill="var(--muted)" text-anchor="end" font-size="12">${label}</text>`
   }
   ids.forEach((k,j)=>{
     let pts=range(161,i=>{let x=Math.max(1,Math.round(1+(n-1)*i/160)),v=logCount(k,x);return (138+652*i/160)+','+(250-224*(log?v/top:10**(v-top)))})
     plot+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${colors[j]}" stroke-width="3" ${j?'stroke-dasharray="7 3"':''}/>`
   })
   $('#plot').innerHTML=plot+`<text x="138" y="279" fill="var(--muted)">1</text><text x="788" y="279" text-anchor="end" fill="var(--muted)">n = ${n}</text></svg>`
   $('#growth').innerHTML=table(['Curve','Estimated operations','Estimated seconds','Feasibility'],ids.map((k,j)=>{
     let v=logCount(k,n),s=v-Math.log10(rate)
     return [(j?'B · dashed · ':'A · solid · ')+curves[k],scientific(v),scientific(s),s>7.5?'Over a year':s>4.94?'Over a day':'Under a day']
   }))+`<p>Input memory alone · ${scientific(Math.log10(n*bytes))} bytes. No dataset is allocated. Large factorials use Stirling’s approximation.</p>`
   const model=$('#nest').selectedIndex
   $('#loopCount').innerHTML=`<pre>${['for i in 0 … n−1\n  visit(i)','for i in 0 … n−1\n  for j in 0 … n−1\n    visit(i, j)','for i in 1 … n\n  for j in 1 … i\n    visit(i, j)','T(1) = 1\nT(n) = 2T(n/2) + n'][model]}</pre><p>${model===3?'Balanced split estimate · '+scientific(Math.log10(n*(Math.log2(n)+1))):'Visits · '+[BigInt(n),BigInt(n)**2n,BigInt(n)*BigInt(n+1)/2n][model].toLocaleString()}</p>`
 })
 $$('.page input,.page select').forEach(el=>el.oninput=()=>{if(el.id==='magnitude')$('#n').value=Math.round(10**el.value);if(el.id==='n')$('#magnitude').value=Math.log10(Math.max(1,+el.value));update()})
 update()
}

function memory(){
 show(base('Memory laboratory','Educational RAM simulation. Each slot represents one byte at a simulated address.','Memory & pointers',link('lab/bits','Bits & bytes','layers'))+`<div class="two ram-layout"><div class="panel flow"><div class="between"><h3>RAM · 64 bytes</h3>${btn('resetRAM','Reset','reset')}</div><div id="ram"></div><div id="holes"></div><div id="ramLog" aria-live="polite"></div></div>
 <div class="panel flow"><div class="form">${input('var','Name','marks')}${select('type','Type',['Integer','Character','Array','Node','Pointer'])}${input('val','Value / character',45)}${input('length','Array length',3,'number')}${select('zone','Area',['Heap','Stack'])}${select('fit','Heap placement',['First fit','Best fit','Worst fit'])}</div>
 <div class="row">${btn('allocate','Allocate','layers','primary')}${btn('collect','Collect unreachable')}</div><hr>
 ${select('block','Selected block',[])}${select('target','Reference target',[])}${input('offset','Array element index',0,'number')}
 <div class="row">${btn('update','Write value')}${btn('point','Link pointer')}${btn('dropRoot','Drop root')}${btn('free','Free')}</div><p id="error" role="alert"></p>
 <small>Nodes contain a 4-byte integer and a 4-byte link. Arrays hold consecutive 4-byte integers. Stack allocations release in reverse order.</small></div></div>
 <div class="panel help flow"><h3>Pointer inspector</h3><div id="pointerArrows"></div><div id="refs"></div><p>Dropping a root simulates losing a variable. A heap block with no reachable reference is a potential leak. Collection reclaims unreachable blocks. Freeing a target while retaining its address leaves a dangling pointer.</p></div>`)
 let blocks=[],serial=0,used=()=>range(64,i=>blocks.find(b=>i>=b.start&&i<b.start+b.size))
 const address=i=>'0x'+(4096+i).toString(16).toUpperCase(),slot=()=>blocks.find(b=>b.id===+$('#block').value)
 function gaps(){
   let grid=used(),out=[]
   for(let i=0;i<48;){
     if(grid[i]){i++;continue}
     let start=i;while(i<48&&!grid[i])i++;out.push({start,size:i-start})
   }
   return out
 }
 function reachable(){
   const set=new Set()
   function visit(b){if(b&&!set.has(b)){set.add(b);visit(blocks.find(v=>v.id===b.to))}}
   blocks.filter(b=>b.root||b.zone==='Stack').forEach(visit);return set
 }
 function draw(note,selected=slot()?.id){
   const alive=reachable(),holes=gaps()
   const list=blocks.map(b=>[b.id,b.name+' · '+address(b.start)])
   $('#block').innerHTML=opts(list,selected);$('#target').innerHTML=opts([['','null'],...list],slot()?.to)
   $('#ram').innerHTML=used().map((b,i)=>{
     let v=''
     if(b){
       let k=i-b.start,val=b.values[Math.floor(k/4)]??0
       if(b.type==='Pointer'||b.type==='Node'&&k>=4)val=b.ref??0
       v=((val>>((k%4)*8))&255).toString(16).toUpperCase().padStart(2,'0')
     }
     return (i===0||i===48?`<small>${i===0?'Heap · 48 B':'Stack · 16 B'}</small>`:'')+`<button data-byte="${i}" style="--cell:${b?alive.has(b)?['var(--blue)','var(--purple)','var(--green)','var(--yellow)'][b.id%4]:'var(--red)':'var(--line)'}" class="${b&&slot()===b?'chosen':''}" title="${address(i)} · ${b?.name||'free'}"><small>${address(i).slice(2)}</small>${v||'··'}</button>`
   }).join('')
   $('#holes').textContent=`Heap · ${holes.reduce((s,b)=>s+b.size,0)} free bytes in ${holes.length} gaps. Largest gap ${Math.max(0,...holes.map(b=>b.size))} B.`
   $('#ramLog').textContent=note
   $('#pointerArrows').innerHTML=blocks.filter(b=>['Pointer','Node'].includes(b.type)).map(b=>{
     const linked=blocks.find(v=>v.id===b.to)
     return `<div class="row"><code>${html(b.name)} · ${address(b.start)}</code><svg width="76" height="22" aria-hidden="true"><path d="M2 11H72M61 4l11 7-11 7" fill="none" stroke="var(--accent)" stroke-width="2"/></svg><code style="color:${b.to!=null&&!linked?'var(--red)':'var(--ink)'}">${linked?html(linked.name)+' · '+address(linked.start):b.to!=null?'dangling · '+address(b.ref-4096):'null'}</code></div>`
   }).join('')
   $('#refs').innerHTML=table(['Block','Type','Start','Bytes','Data','Reference','State'],blocks.map(b=>[b.name,b.type,address(b.start),b.size,b.values.join(', '),b.to==null?'—':'→ '+address(b.ref-4096)+' '+(blocks.find(v=>v.id===b.to)?.name??'dangling'),alive.has(b)?b.root?'root':'reachable':'unreachable']))
 }
 function allocate(name,type,zone,values){
   let size=type==='Node'?8:type==='Character'?1:type==='Array'?values.length*4:4
   let holes=gaps().filter(h=>h.size>=size),fit=$('#fit').value
   if(fit!=='First fit')holes.sort((a,b)=>(fit==='Best fit'?1:-1)*(a.size-b.size))
   let start=zone==='Heap'?holes[0]?.start:Math.min(64,...blocks.filter(b=>b.zone==='Stack').map(b=>b.start))-size
   check(start!=null&&(zone==='Heap'||start>=48),'No contiguous space of this size. Try freeing blocks.')
   let b={id:++serial,name,type,zone,values,size,start,root:true};blocks.push(b)
   draw('Allocated '+size+' bytes for '+name+'.',b.id);return b
 }
 function value(type){
   let s=$('#val').value
   if(type==='Character'){check(s.length===1&&s.charCodeAt(0)<256,'Enter a single one-byte character.');return s.charCodeAt(0)}
   return int(s,-2147483648,2147483647)
 }
 function selected(){let b=slot();check(b,'Allocate or select a block first.');return b}
 on('allocate',wrap(()=>{
   let name=$('#var').value.trim(),type=$('#type').value
   check(/^[A-Za-z_][A-Za-z_0-9]{0,14}$/.test(name)&&!blocks.find(b=>b.name===name),'Use a unique variable name up to 15 characters.')
   allocate(name,type,$('#zone').value,type==='Pointer'?[]:range(type==='Array'?int($('#length').value,1,12):1,()=>value(type)))
 }))
 on('update',wrap(()=>{
   let b=selected();check(b.type!=='Pointer','Use Link pointer to set the address.')
   let i=int($('#offset').value,0,b.values.length-1);b.values[i]=value(b.type);draw('Updated '+b.name+' at '+address(b.start+i*4)+'.')
 }))
 on('point',wrap(()=>{
   const b=selected();check(['Pointer','Node'].includes(b.type),'Select a pointer or a node.')
   let target=blocks.find(x=>x.id===+$('#target').value)
   b.to=target?.id;b.ref=target?4096+target.start:0;draw('Reference updated.')
 }))
 on('dropRoot',wrap(()=>{let b=selected();check(b.zone==='Heap','Stack blocks are roots in this model.');b.root=false;draw('Root removed. Check reachability.')}))
 on('free',wrap(()=>{
   let b=selected();check(b.zone==='Heap'||blocks.filter(v=>v.zone==='Stack').at(-1)===b,'Release the newest stack block first.')
   blocks=blocks.filter(x=>x!==b);draw('Freed '+b.name+'.')
 }))
 on('collect',()=>{let live=reachable(),n=blocks.length;blocks=blocks.filter(b=>live.has(b));draw('Reclaimed '+(n-blocks.length)+' blocks.')})
 on('resetRAM',()=>{blocks=[];draw('Memory cleared.')})
 $('#ram').onclick=e=>{
   let cell=e.target.closest('[data-byte]');if(!cell)return
   let i=+cell.dataset.byte,b=used()[i]
   draw(b?address(i)+' belongs to '+b.name+'.':'Invalid access blocked. '+address(i)+' is free.',b?.id)
 }
 $('#block').onchange=()=>draw('Block selected.')
 const a=allocate('roll','Array','Heap',[12,17,22]),b=allocate('ptr','Pointer','Stack',[])
 b.to=a.id;b.ref=4096+a.start;draw('Select a byte to inspect its owner.',b.id)
}
