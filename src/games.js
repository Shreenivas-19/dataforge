import {execute,labs,range,generate} from './core.js'
import {$,$$,html,ib,btn,link,select,modal,on,show,row,base,prefs,progress,persist,score,notice} from './ui.js'
import {visualize} from './render.js'
export const gamePages={challenges,detective,debug,duel,predict}
function challenges(){
 show(base('Challenges','Read a trace, make a prediction or find the first step that breaks a rule.','Practice arena',link('dashboard','My progress','chart'))+
 `<div class="two">${row('Predict the next step','Choose the next event or touch the affected value.','predict','brain')}${row('Break the algorithm','Compare two runs and repair the first wrong step.','debug','code')}${row('Algorithm detective','Identify an anonymous algorithm from its movements.','detective','search')}${row('Human vs algorithm','Compare your moves against a reference solution.','duel','trophy')}</div>`)
}
function predict(){
 show(base('Predict the next step','Select an experiment. Press Next to make your prediction, then check the explanation.','Practice arena')+`<div class="two">${['bubble','binary','linked','avl','bfs','prim','chaining','fib','stack','queue','quick','queens'].map(id=>row(labs[id].name,labs[id].idea,'lab/'+id+'/predict')).join('')}</div>`)
}
function detective(){
 let timer,trace,hidden,i=0
 show(base('Algorithm detective','Watch the anonymous run. Use its behaviour to identify the method.','Practice arena')+
 `<div class="panel flow"><div class="between">${select('difficulty','Difficulty',['Beginner','Intermediate','Advanced'])}${btn('case','New case','shuffle')}</div><div class="canvas graphpaper" id="mystery"></div>
 <div class="row">${ib('again','Restart','reset')}${btn('watch','Play','play','primary')}${btn('single','Step','next')}<code id="caseNumber"></code></div>
 <div class="row" id="choices"></div><div id="why"></div></div>`)
 const sets=[[['bubble','selection','insertion'],['linear-search','binary']],[['bfs','dfs'],['merge','quick','heap-sort'],['chaining','probing']],[['avl','rb','splay'],['shell','gnome','pancake','cocktail'],['jump','exponential','interpolation']]]
 function stop(){clearInterval(timer);timer=0;$('#watch').textContent='Play'}
 function draw(){
   $('#mystery').innerHTML=visualize({...trace[i],note:'Anonymous run'})
   $('#caseNumber').textContent=(i+1)+' / '+trace.length+' · '+trace[i].op
   if(i===trace.length-1)stop()
 }
 function next(){if(i<trace.length-1)i++;draw()}
 function start(){
   stop()
   let options=sets[$('#difficulty').selectedIndex],ids=options[Math.floor(Math.random()*options.length)]
   hidden=ids[Math.floor(Math.random()*ids.length)]
   trace=execute(hidden,{...(labs[hidden].group==='trees'?{values:'25, 10, 5, 20, 15, 18',operation:'Build'}:{})}).frames
   i=0;$('#why').textContent=''
   $('#choices').innerHTML=ids.map(id=>btn('guess'+id,labs[id].name)).join('')
   ids.forEach(id=>on('guess'+id,()=>{
     stop();score(id===hidden);$$('#choices button').forEach(b=>b.disabled=true)
     $('#why').innerHTML=`<h3>${id===hidden?'Correct':'The method was'} · ${labs[hidden].name}</h3><p>${labs[hidden].idea}</p>${link('lab/'+hidden,'Inspect this method','lab','plain')}`
   }))
   draw()
 }
 $('#difficulty').onchange=start;on('case',start);on('single',()=>{stop();next()});on('again',()=>{stop();i=0;draw()})
 on('watch',()=>{if(timer)stop();else{if(i===trace.length-1)i=0;$('#watch').textContent='Pause';timer=setInterval(next,400)}})
 start();return stop
}
const bugs=[
 ['Loop boundary','bubble','compare','Read one item past the end.','Every compared index must be inside the array.','Stop the loop at j < end.','Extend the loop to j ≤ end.'],
 ['Wrong swap','bubble','swap','Skip a required exchange.','A larger adjacent key must move right after a swap.','Exchange both values.','Leave both keys in place.'],
 ['Array insertion','array','shift','Overwrite the adjacent slot with zero.','Each shifted key must be preserved.','Copy from the preceding slot.','Clear the destination first and stop.'],
 ['Pointer assignment','linked','link','Point the new node to itself.','The new node must lead to the old successor.','Keep the original successor.','Link the new node to itself.'],
 ['Missing base case','factorial','return','Call factorial again at the base.','The frame at 1 must return without another call.','Return 1 when n ≤ 1.','Keep recursing below 1.'],
 ['Search boundary','binary','compare','Advance low beyond the correct half.','If present, the target must remain inside the window.','Set low to mid + 1 when the key is smaller.','Set low to high + 1.'],
 ['Heap order','maxheap','done','Move the minimum to the root.','A max heap must have a maximum at its root.','Sift the larger child upward.','Put the minimum at the root.'],
 ['Queue wrap','ring','enqueue','Write to the front instead of the rear.','The next write belongs at (front + size) mod capacity.','Use the rear slot after wrapping.','Overwrite the oldest value.'],
 ['Tree rotation','avl','rotate','Omit the rotation and keep the old root.','Every AVL balance factor must lie between −1 and 1.','Rotate toward the heavy subtree’s opposite side.','Leave the tree as it was.'],
 ['Visited set','bfs','enqueue','Enqueue a discovered vertex twice.','Mark each vertex when it first enters the queue.','Test and set visited before enqueue.','Enqueue every neighbour.']
]
function debug(){
 let data,i,broken,at,repaired=false,timer
 show(base('Break the algorithm','Inject a controlled fault. Step to the first divergence, rewind and select a repair.','Debugging lab')+
 `<div class="panel flow"><div class="row">${select('fault','Fault',bugs.map(x=>x[0]))}${btn('inject','Inject fault','bolt','primary')}${btn('undo','Rewind','reset')}${btn('stepBug','Step','next')}${btn('locate','First error','search')}</div>
 <input id="bugTime" type="range" min="0" aria-label="Debug step"><code id="bugInfo"></code>
 <div class="two"><div><h3>Expected state</h3><div id="expected" class="scroll"></div></div><div><h3>Actual state</h3><div id="actual" class="scroll"></div></div></div><p id="issue"></p><div class="row" id="repairs"></div><p id="hint"></p></div>`)
 function draw(){
   let b=bugs[$('#fault').selectedIndex],fail=i>=at&&!repaired,actual=fail?broken:data[i]
   $('#bugTime').value=i;$('#bugInfo').textContent='Step '+(i+1)+' / '+data.length+(fail?' · first error at '+(at+1):'')
   const display=f=>visualize(f)+`<small>${html(f.note)}</small><code>${html(JSON.stringify(f.vars))}</code>`
   $('#expected').innerHTML=display(data[i]);$('#actual').innerHTML=display(actual)
   $('#issue').textContent=fail?'Stopped at the first fault. '+b[4]:repaired?'Repaired. Both states follow the same trace.':'The two states still agree.'
   $('#repairs').hidden=!fail
 }
 function load(){
   clearInterval(timer);let k=$('#fault').selectedIndex,b=bugs[k];data=execute(b[1]).frames
   at=data.findIndex(f=>f.op===b[2]);i=0;repaired=false
   broken=structuredClone(data[at]);let a=broken.data
   switch(k){
   case 0:a.push('OOB');broken.focus=[a.length-1];break
   case 1:case 8:broken=structuredClone(data[at-1]);break
   case 2:a[broken.focus.at(-1)]=0;break
   case 3:{let z=broken.nodes.at(-1);z.next=z.id;break}
   case 4:broken.vars.stack.push('1','0');broken.vars.depth+=2;break
   case 5:broken.vars.low=broken.vars.high+1;broken.window=[broken.vars.low,broken.vars.high];break
   case 6:{let m=a.indexOf(Math.min(...a));[a[0],a[m]]=[a[m],a[0]];break}
   case 7:a[broken.vars.front]=a[broken.vars.rear];a[broken.vars.rear]=null;break
   case 9:broken.vars.queue.push(broken.focus[0]);break
   }
   broken.op='error';broken.note=b[3];$('#bugTime').max=data.length-1;$('#hint').textContent=''
   $('#repairs').innerHTML=(Math.random()>.5?[5,6]:[6,5]).map(i=>btn('fix'+i,b[i])).join('')
   on('fix5',()=>{repaired=true;score(true);if(!progress.wins.includes('debug'))progress.wins.push('debug');persist('progress',progress);$('#hint').textContent=b[5];i=Math.max(0,at-1);draw()})
   on('fix6',()=>{score(false);$('#hint').textContent='Try again. '+b[4]})
   draw()
 }
 $('#fault').onchange=load;on('undo',()=>{clearInterval(timer);i=0;draw()})
 on('stepBug',()=>{clearInterval(timer);i=Math.min(i+1,data.length-1);draw()});on('locate',()=>{clearInterval(timer);i=at;draw()})
 on('inject',()=>{load();timer=setInterval(()=>{i++;draw();if(i>=at)clearInterval(timer)},180)})
 $('#bugTime').oninput=e=>{clearInterval(timer);i=+e.target.value;draw()}
 load();return ()=>clearInterval(timer)
}
function duel(){
 let a,orig,kind,target,count,chosen,start,finished,reference
 show(base('Human vs algorithm','Compare strategies on the same input. The counts describe this puzzle only.','Practice arena')+
 `<div class="panel flow"><div class="between">${select('duelType','Puzzle',['Find a sorted key','Sort by swapping','Priority dispatch','Tower of Hanoi'])}${btn('fresh','New round','shuffle')}</div>
 <h3 id="task"></h3><div class="row" id="hand"></div><p id="outcome"></p><div id="reference"></div></div>`)
 function reset(){
   kind=$('#duelType').selectedIndex;finished=false;count=0;chosen=-1;start=0
   a=generate(kind?6:15,'Random',Math.floor(Math.random()*999999))
   if(!kind)a.sort((x,y)=>x-y)
   if(kind===1&&a.every((x,i)=>!i||x>=a[i-1]))a.reverse()
   target=a[Math.floor(Math.random()*a.length)];orig=a.slice()
   if(kind===3)a=[[3,2,1],[],[]]
   reference=kind===0?execute('binary',{values:orig,target}).frames.at(-1).stats.comparisons:kind===1?execute('selection',{values:orig}).frames.at(-1).stats.swaps:kind===2?6:7
   $('#task').textContent=[`Find ${target}. Select a position to reveal its value. Keys increase from left to right.`,'Select two keys to exchange them. Sort in ascending order.','Dispatch the highest priority number first.','Move all disks to peg C. Select the source and destination pegs. Smaller disks go on top.'][kind]
   $('#reference').innerHTML='';$('#outcome').textContent='Timing starts with your first move.';draw()
 }
 function draw(){
   $('#hand').innerHTML=a.map((v,i)=>btn('move'+i,kind===3?'ABC'[i]+' · '+(v.join(' ')||'empty'):kind||v?.shown||finished?String(v?.value??v):'['+i+']','',chosen===i?'primary':'')).join('')
   a.forEach((v,i)=>on('move'+i,()=>move(i)))
 }
 function move(i){
   if(finished)return
   start||=performance.now()
   let msg=''
   if(!kind){
     count++;a[i]={shown:true,value:orig[i]};finished=orig[i]===target
     msg=orig[i]<target?'Try a larger index.':'Try a smaller index.'
   }else if(kind===2){
     count++;if(a[i]===Math.max(...a))a.splice(i,1);else msg='A higher priority is waiting.'
     finished=!a.length
   }else if(chosen===-1){chosen=i;draw();return}
   else{
     if(chosen!==i){
       count++
       if(kind===1){[a[chosen],a[i]]=[a[i],a[chosen]];finished=a.every((v,k)=>!k||a[k-1]<=v)}
       else if(a[chosen].length&&(!a[i].length||a[i].at(-1)>a[chosen].at(-1))){a[i].push(a[chosen].pop());finished=a[2].length===3}
       else msg='Invalid disk move.'
     }
     chosen=-1
   }
   draw()
   $('#outcome').textContent=(finished?'Solved. ':msg+' ')+count+' moves.'
   if(finished)$('#reference').innerHTML=`<div class="cost">Your time · ${((performance.now()-start)/1000).toFixed(2)} s</div><p>${['Binary search','Selection sort','Priority dispatch','Optimal recursive solution'][kind]} · ${reference} ${['probes','swaps','dispatches','moves'][kind]}.</p>`+link('lab/'+['binary','selection','priority','hanoi'][kind],'Open reference lab','lab')
 }
 $('#duelType').onchange=reset;on('fresh',reset);reset()
}
