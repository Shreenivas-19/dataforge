import {labs,groups,generate,distributions,range,execute,defaults,int,check} from './core.js'
import {$,$$,icon,html,btn,ib,link,modal,on,show,opts,select,input,progress,track,saveAs,notice,persist,prefs,table,names,score} from './ui.js'
import {visualize,draggable,opColor,downloadSvg} from './render.js'
import {parseGraph,makeGraph,graphTypes,edgeText,matrixText} from './graph.js'
import {guide} from './learn.js'
const sourceCache={}
let audio
function tone(f){
 if(!prefs.audio||!window.AudioContext||prefs.filter==='Changes'&&!['swap','insert','delete','write','link','rotate'].includes(f.op)||prefs.filter==='Completion'&&f.op!=='done'||prefs.filter==='Comparisons'&&f.op!=='compare')return
 try{
   audio??=new AudioContext()
   let o=audio.createOscillator(),g=audio.createGain(),v=Math.abs(Number(f.data[f.focus[0]])||0)
   o.frequency.value=f.op==='done'?880:(f.op==='swap'?440:180)+Math.min(420,v*5)
   o.type=prefs.style;g.gain.value=prefs.volume/500;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.14)
   o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.16)
 }catch{prefs.audio=false}
}
const format=v=>Array.isArray(v)?v.map(format).join(' · ')||'∅':v!=null&&typeof v==='object'?JSON.stringify(v):String(v??'null')
const kv=obj=>Object.entries(obj).map(([k,v])=>`<div class="kv"><span>${html(k)}</span><code>${html(format(v))}</code></div>`).join('')
const highlights=s=>html(s).replace(/\b(function|let|const|for|return|if|else|while|continue|break|case|switch|true|false|null|export|import|new|of)\b/g,'<b>$1</b>')
const codeOf=async file=>{
 if(!sourceCache[file]){
   const res=await fetch(new URL('./'+file+'.js',import.meta.url));if(!res.ok)throw Error('Source unavailable.')
   sourceCache[file]=(await res.text()).replace(/t\.at\('[a-z]+',\d+,/g,'t(').replace(/t\.mark\('[a-z]+',\d+,(\w+)\)/g,'$1')
 }
 return sourceCache[file]
}
export function workspace(id='bubble',mode='',index=''){
 if(!Object.hasOwn(labs,id))id='bubble'
 const def=labs[id],group=def.group,sort=group==='sort',graph=group==='graph',classMode=mode==='class',params={...defaults(id),...(mode==='saved'?progress.saved[Number(index)]?.params||{}:{})}
 let run,step=0,interval=0,direction=1,loop=false,view='',tab='Variables',positions={},breakpoints=new Set(),condition={},predict=mode==='predict',pending=false,codeVersion=0
 const label=groups[group][0]
 const reusable=sort||['array','dynamic-array','circular-array','sparse','stack','queue','priority','ring','deque','linked','double','circular-list','circular-double','maxheap','minheap','dheap','bst','avl','rb','splay','treap','btree','bplus'].includes(id)
 const markup=Object.entries(def.fields).map(([k,[name,,values]])=>{
   let v=params[k],eid='p-'+k
   if(values)return select(eid,name,values,v)
   if(['edges','grid','board','matrix'].includes(k))return `<label class="wide">${name}<textarea id="${eid}" maxlength="5000">${html(v)}</textarea></label>`
   return input(eid,name,v,'text','maxlength="5000" class="value"')
 }).join('')
 show(`<div class="labhead between"><div><a class="over" href="#explore/${group}">${label}</a><h1>${def.name}</h1></div>
 <div class="row"><select aria-label="Switch lab" id="switch">${Object.keys(groups).map(g=>`<optgroup label="${groups[g][0]}">${opts(names(g),id)}</optgroup>`).join('')}</select>
 ${ib('save','Save experiment','save')}${ib('export','Export experiment','download')}${ib('project','Classroom display','class')}${ib('full','Fullscreen','full')}</div></div>
 <div class="workspace">
 <section class="stage panel">
 <div class="stagehead between"><div class="row"><span class="stepnum" id="number"></span><span id="operation"></span></div>
 <div class="row">${sort?'<select aria-label="Visualization style" id="style">'+opts([['bars','Vertical bars'],['horizontal','Horizontal'],['cells','Number blocks'],['tiles','Tiles'],['ring','Ring'],['dots','Dots']])+'</select>':''}${ib('fit','Fit diagram to width','full')}${ib('sound','Toggle sound',prefs.audio?'sound':'mute')}${ib('side','Toggle panels','layers')}</div></div>
 <div class="canvas graphpaper" id="drawing"></div>
 <div class="explain"><div id="explain" aria-live="polite"></div><div id="predictions"></div></div>
 <div class="timeline"><input id="scrub" type="range" min="0" value="0" aria-label="Jump to step"><div class="between">
 <div class="row transport">${ib('restart','Restart','reset')}${ib('reverse','Play backwards','reverse')}${ib('prev','Previous step','back')}${ib('play','Play','play','primary')}${ib('next','Next step','next')}${ib('loop','Loop playback','loop')}</div>
 <select id="speed" aria-label="Playback speed">${opts([.1,.25,.5,1,2,4,8,16,32].map(n=>[n,n+'×']),1)}</select></div></div>
 <div id="counters"></div>
 </section>
 <aside class="panel panelinputs"><div class="between"><h3>Experiment</h3>${'values' in params||graph?ib('randomize','Generate data','shuffle'):''}</div>
 <form id="config"><div class="fields">${markup}</div>
 <div id="error" role="alert"></div>
 <div class="row"><button class="btn primary" type="submit">${icon('play',16)} Run</button>${btn('load','Load steps')}${ib('import','Import data','download')}</div></form>
 ${graph?btn('graphEdit','Graph editor','layers','plain'):''}
 <div class="row smalltools">${reusable?btn('continueWith','Use final values','layers','plain'):''}${id==='stack'?link('lab/history-stack','History demo','clock','plain'):''}${id==='bits'?link('memory','Simulated RAM','layers','plain'):''}</div>
 <hr><p>${def.idea}</p><div class="cost">${html(def.cost)}</div>
 <div class="row">${btn('forge','Forge AI','brain','plain')}${btn('guide','Lesson','book','plain')}</div>
 </aside>
 <section class="panel inspection"><div class="tabs" id="inspectTabs">${['Variables','Code','Memory','Events','Performance','Inside operation'].map(s=>`<button data-tab="${s}">${s}</button>`).join('')}<button id="bp">Breakpoints</button></div>
 <div id="details"></div>
 </section></div>
 <div class="row extra">${btn('predict','Predict next step','brain')+link('explore/'+group,'More '+label.toLowerCase(),'layers')+(sort?link('race','Race algorithms','bolt'):graph?link('paths','Pathfinding','compass'):link('compare','Compare structures','chart'))+link('code','Code examples','code')}</div>
 <small class="keys">Space to play or pause · Left and right to step · Home to restart · End to finish</small>`,'page lab')
 track(id)
 $('#switch').onchange=e=>location.hash='lab/'+e.target.value+(classMode?'/class':'')
  function refreshFields(){
   const val=k=>$('#p-'+k)?.value
   const op=val('operation'),isList=['linked','double','circular-list','circular-double'].includes(id)
   function expose(k,active,caption){
     let field=$('#p-'+k)
     if(!field)return
     field.parentElement.hidden=!active
     if(caption)field.parentElement.firstChild.textContent=caption
     if(!active&&field.type==='text'&&field.value==='')field.value=def.fields[k][1]
   }
   if(['array','dynamic-array','circular-array','sparse'].includes(id)||isList){
     expose('index',['Insert','Delete','Split','Read','Update','Rotate left','Edit pointer'].includes(op),op==='Rotate left'?'Places to rotate':'Index · zero-based')
     expose('value',['Insert','Update','Search','Resize','Delete by value'].includes(op),op==='Resize'?'New capacity':'Value')
     expose('other',op==='Merge');expose('link',op==='Edit pointer')
   }
   if(['stack','queue','priority','ring','deque'].includes(id)){
     expose('value',['Push','Enqueue','Insert front'].includes(op))
     expose('capacity',val('backend')!=='Linked list')
   }
   if(['bst','rb','avl','treap','splay','btree','bplus'].includes(id)){
     expose('value',['Insert','Delete','Search','Range search','Ancestors','Lowest common ancestor','Depth','Successor','Predecessor'].includes(op))
     expose('second',op==='Lowest common ancestor');expose('high',op==='Range search')
   }
   if(['minheap','maxheap','dheap'].includes(id)){
     expose('index',['Update priority','Delete index'].includes(op));expose('value',['Insert','Update priority'].includes(op))
   }
   if(['fenwick','segment','sparse-table'].includes(id)){
     expose('value',op==='Point update');expose('r',op==='Range query')
   }
   if(group==='hash')expose('mapped',val('format')==='Map'&&op==='Insert')
   if(graph){
     expose('target',['flow','dijkstra','astar','bellman'].includes(id))
     expose('start',['flow','dijkstra','astar','bellman','bfs','dfs','prim'].includes(id))
     expose('edges',true,{'Edge list':'Edges · from to weight','Matrix':'Rows · dot means no edge','Adjacency list':'Rows · 0: 1/4 2/5'}[val('format')])
   }
 }
 $('#config').addEventListener('change',refreshFields)
 if(graph)$('#p-count').addEventListener('change',()=>{
   let n=+$('#p-count').value
   if(n>0&&n<=18){
     if(+$('#p-target').value>=n)$('#p-target').value=n-1
     if(+$('#p-start').value>=n)$('#p-start').value=0
   }
 })
 refreshFields()

 function get(){return Object.fromEntries(Object.keys(def.fields).map(k=>{
   let el=$('#p-'+k),v=el.value
   if(el.parentElement.hidden){
     if(graph&&k==='target')v=Math.max(0,+$('#p-count').value-1)
     else v=def.fields[k][1]
   }
   return [k,v]
 }))}
 function set(values){for(let k of Object.keys(def.fields))if(values[k]!=null)$('#p-'+k).value=String(values[k]);refreshFields()}
 const current=()=>run.frames[step]
 let drawnFrame
 function draw(animate=false){
   const box=$('#drawing'),sx=box.scrollLeft,sy=box.scrollTop
   const old=drawnFrame,f=current(),move=animate&&!prefs.motion&&old&&old!==f&&box.firstChild&&typeof Element.prototype.animate==='function'
   let previous=move?$$('[data-index]',box).map(v=>v.getBBox()):[]
   box.innerHTML=visualize(f,view,positions);box.scrollLeft=sx;box.scrollTop=sy
   if(move){
     let time=Math.min(365,500/+$('#speed').value)
     $$('[data-index]',box).forEach((v,i)=>{
       let src=i
       if(f.records&&old.records)src=old.records.indexOf(f.records[i])
       else if(f.view==='tree'||f.view==='list'||f.op==='shift'||old.op==='shift'||f.op==='swap'||old.op==='swap'){
         if(old.data[i]!==f.data[i])src=old.data.indexOf(f.data[i])
       }
       const prior=previous[src],now=v.getBBox()
       if(prior&&f.data[i]!=null){
         let dx=prior.x+prior.width/2-now.x-now.width/2,dy=prior.y+prior.height/2-now.y-now.height/2
         if(Math.abs(dx)+Math.abs(dy)>2)v.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:time,easing:'ease-out'})
       }else if(!prior)v.animate([{opacity:0,transform:'translate(0,-22px)'},{opacity:1,transform:'translate(0,0)'}],time)
     })
     if(f.op==='link'||f.op==='rotate')$$('path[marker-end]',box).forEach(v=>v.animate([{opacity:.15},{opacity:1}],time))
   }
   drawnFrame=f
 }
 function go(i,auto=false){
   if(!Number.isFinite(i))i=0;if(!auto)stop()
   step=Math.min(run.frames.length-1,Math.max(0,i));render()
 }
 function predictNext(){
   const f=run.frames[step+1]
   if(!predict||!f||direction<0||f.op==='done')return false
   stop();pending=true
   let options=[...new Set([f.op,...run.frames.map(k=>k.op),'read','swap','compare','write','visit'].filter(k=>!['start','done'].includes(k)))].slice(0,4)
   let correct=options.shift();options.splice(Math.floor(Math.random()*(options.length+1)),0,correct)
   $('#predictions').innerHTML=`<p>Which event comes next?</p><div class="row">${options.map(x=>btn('answer-'+x,x)).join('')}</div>`
   const answer=ok=>{if(!pending)return;pending=false;score(ok);go(step+1);$('#predictions').textContent=ok?'Correct. '+f.note:'Next comes '+f.op+'. '+f.note}
   options.forEach(x=>on('answer-'+x,()=>answer(x===correct)))
   if(f.focus.length&&f.focus.some(i=>current().data[i]!=null)){
     $('#predictions').insertAdjacentHTML('beforeend','<small>Or choose a value the next step will touch.</small>')
     $('#drawing').onclick=e=>{let b=e.target.closest('[data-index]');if(b)answer(f.focus.includes(+b.dataset.index))}
   }
   return true
 }
 function render(){
   pending=false;$('#drawing').onclick=null;$('#predictions').textContent=''
   const f=current(),last=run.frames.length-1
   $('#number').textContent=`Step ${step+1} / ${last+1}`
   $('#operation').textContent=f.op;$('#operation').style.color=opColor(f.op)
   $('#explain').textContent=f.note
   $('#scrub').max=last;$('#scrub').value=step;$('#scrub').setAttribute('aria-valuetext','Step '+(step+1)+' of '+(last+1))
   $('#prev').disabled=!step;$('#next').disabled=step===last
   $('#counters').innerHTML=Object.entries(f.stats).slice(0,4).map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')
   $('#predict').classList.toggle('selected',predict)
   draw(true);inspect()
   if(step===last&&f.op==='done'&&!progress.done.includes(id))track(id,true)
 }
 function stop(){
   clearInterval(interval);interval=0
   const el=$('#play')
   if(el){el.innerHTML=icon('play');el.title='Play';el.setAttribute('aria-label','Play');$('#reverse').classList.remove('selected')}
 }
 function advance(){
   let next=step+direction
   if(!run.frames[next]){
     if(!loop){stop();return}
     next=direction>0?0:run.frames.length-1
   }
   if(direction>0&&predictNext())return
   go(next,true);tone(current())
   const f=current(),key=condition.key
   if(breakpoints.has(step)||condition.op===f.op||key&&String(f.vars[key])===condition.equals||(!loop&&(step===0||step===run.frames.length-1)))stop()
 }
 function play(dir=1){
   if(interval&&dir===direction){stop();return}
   stop();direction=dir
   if(direction>0&&step===run.frames.length-1)go(0)
   if(direction<0&&step===0)go(run.frames.length-1)
   if(direction===1&&predictNext())return
   $('#play').innerHTML=icon('pause');$('#play').title='Pause';$('#play').setAttribute('aria-label','Pause')
   $('#reverse').classList.toggle('selected',dir===-1)
   interval=setInterval(advance,Math.max(25,720/+$('#speed').value))
 }
 function load(auto=false){
   stop()
   try{
     const next=execute(id,get());run=next
     $('#error').textContent='';step=0;drawnFrame=null;breakpoints.clear();condition={};$('#bp').classList.remove('selected');positions={};draggable($('#drawing'),positions,draw);render()
     if(auto)play()
     return true
   }catch(e){$('#error').textContent=e.message;return false}
 }
 function inspect(){
   const f=current(),el=$('#details'),v=++codeVersion
   $$('#inspectTabs [data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===tab))
   if(tab==='Variables'){
     el.innerHTML='<div class="grid4">'+kv({event:f.op,active:f.focus,...f.vars})+'</div>'+Object.values(f.vars).filter(v=>Array.isArray(v)&&Array.isArray(v[0])).map(v=>table(range(v[0].length),v)).join('')+`<details><summary>Text view</summary><code>${html(format(f.data))}</code></details>`
   }else if(tab==='Memory'){
     const nodes=f.view==='list'
     el.innerHTML='<p>Educational model · logical slots, independent of physical JavaScript addresses.</p>'+table(['Slot','Simulated address','Value','Next / children'],range(f.capacity??f.data.length,i=>[i,'0x'+((f.base??4096)+(nodes?32*((f.nodes[i].id*13)%31):4*i)).toString(16),f.data[i]??'empty',nodes?f.nodes[i].next??'null':f.edges?.filter(a=>a[0]===i).map(a=>a[1]).join(', ')||'—']))
   }else if(tab==='Events'){
     el.innerHTML=run.frames.slice(Math.max(0,step-19),step+1).map((f,i,arr)=>`<button data-step="${step-arr.length+i+1}" class="ev"><code>${step-arr.length+i+2} · ${f.op}</code> ${html(f.note)}</button>`).reverse().join('')
   }else if(tab==='Performance'){
     el.innerHTML=`<h3>${html(def.cost)}</h3><p>${html(def.idea)}</p><div class="grid4">${kv({...f.stats,events:step+1})}</div><small>Instrumented events. Reads count highlighted operands on comparisons, reads and visits. Swaps add two reads and two writes. Internal runtime work is excluded.</small>`
   }else if(tab==='Inside operation'){
     el.innerHTML=`<p>Inspect a layer or jump to a recorded change.</p><div class="row">${['Overview','Compare','Balance','Links','Code','Memory','Performance'].map((s,i)=>btn('layer'+i,(i+1)+' · '+s)).join('')}</div><div id="layerDetail"></div>`
     ;['','compare','update','link','Code','Memory','Performance'].forEach((key,i)=>on('layer'+i,()=>{
       if(i>=4){tab=key;inspect();return}
       let arr=run.frames.map((v,j)=>[v,j]).filter(([v])=>i===0?['start','done','error'].includes(v.op):i===1?['compare','visit','read'].includes(v.op):i===2?['update','relax','rotate'].includes(v.op):['link','rotate','shift','swap','write','insert','delete'].includes(v.op))
       $('#layerDetail').innerHTML=arr.map(([v,j])=>`<button data-step="${j}" class="ev">${j+1} · ${html(v.note)}</button>`).join('')||'<p>This run has no events at this layer.</p>'
     }))
     $('#layer0').click()
   }else{
     const [file,line]=f.source||[]
     if(!file){el.innerHTML=`<pre>${highlights(def.run.toString())}</pre>`;return}
     codeOf(file).then(code=>{
       if(v!==codeVersion||!el.isConnected)return
       let start=Math.max(0,line-9)
       el.innerHTML=`<div class="between"><small>JavaScript · ${file}.js · event recorder at line ${line}</small><div class="row">${btn('copy','Copy source','code','plain')}${ib('source','Export source','download')}</div></div><pre class="source">${code.split('\n').slice(start,line+6).map((s,i)=>`<span class="${start+i+1===line?'hot':''}"><i>${start+i+1}</i>${highlights(s)}</span>`).join('')}</pre>`
       on('copy',async()=>{try{await navigator.clipboard.writeText(code);notice('Source copied.')}catch{notice('Clipboard blocked. Download the source instead.')}})
       on('source',()=>saveAs(file+'.js',code,'text/javascript'))
     }).catch(()=>{el.textContent='Source view unavailable. Open the corresponding module in the ZIP.'})
   }
 }
 $('#details').onclick=e=>{let b=e.target.closest('[data-step]');if(b)go(+b.dataset.step)}
 $$('#inspectTabs [data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;inspect()})
 $('#config').onsubmit=e=>{e.preventDefault();load(true)}
 on('load',()=>load());on('restart',()=>go(0));on('prev',()=>go(step-1))
 on('next',()=>{direction=1;if(!predictNext())go(step+1)})
 on('play',()=>interval?stop():play());on('reverse',()=>play(-1))
 on('loop',()=>{$('#loop').classList.toggle('selected',loop=!loop)})
 on('side',()=>$('.workspace').classList.toggle('hidePanels'))
 on('fit',()=>$('#fit').classList.toggle('selected',$('#drawing').classList.toggle('fit')))
 on('sound',()=>{prefs.audio=!prefs.audio;persist('settings',prefs);$('#sound').innerHTML=icon(prefs.audio?'sound':'mute');tone(current())})
 on('predict',()=>{stop();predict=!predict;if(step===run.frames.length-1)step=0;render();direction=1;predictNext()})
 on('project',()=>{
   let enabled=document.body.classList.toggle('projector')
   $('#project').classList.toggle('selected',enabled)
   $('#project').title=enabled?'Exit classroom':'Classroom display'
   $('#project').setAttribute('aria-label',$('#project').title)
 })
 if(classMode)$('#project').click()
 on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('projector')}})
 if(sort)$('#style').onchange=e=>{view=e.target.value;draw()}
 $('#speed').onchange=()=>{if(interval){stop();play(direction)}}
 $('#scrub').oninput=e=>go(+e.target.value)
 on('bp',()=>{
   stop()
   modal('Breakpoints',`<div class="form">${input('stepAt','Pause at step',step+1,'number','min="1" max="'+run.frames.length+'"')}${select('eventAt','Or on event',['Any / off',...new Set(run.frames.map(x=>x.op))],condition.op)}${input('variable','Or when variable',condition.key||'')}${input('equals','Equals',condition.equals||'')}</div><div class="row">${btn('addStop','Set breakpoints','','primary')}${btn('clearStop','Clear all')}</div><p>Steps · ${[...breakpoints].map(n=>n+1).join(', ')||'none'}</p>`)
   on('addStop',()=>{let n=+$('#stepAt').value-1;if(run.frames[n])breakpoints.add(n);condition={key:$('#variable').value.trim(),equals:$('#equals').value,op:$('#eventAt').value};$('#bp').classList.add('selected');$('#modal').close()})
   on('clearStop',()=>{breakpoints.clear();condition={};$('#bp').classList.remove('selected');$('#modal').close()})
 })
 on('continueWith',()=>{
   stop()
   let f=run.frames.at(-1),p=run.params,a=run.result
   if(f.op==='error')return notice('Resolve the error before carrying values forward.')
   if(['bst','avl','rb','splay','treap','maxheap','minheap','dheap'].includes(id))a=f.data
   if(['btree','bplus'].includes(id)&&!['Build','Insert','Delete'].includes(p.operation))a=p.values.split(/[\s,]+/).filter(Boolean).map(Number)
   if(['stack','queue','priority','deque'].includes(id))a=f.data
   if(id==='ring'){
     const front=f.vars.front??0
     a=f.data.slice(front).concat(f.data.slice(0,front)).filter(x=>x!=null)
     set({front})
   }
   if(!Array.isArray(a)||!a.every(Number.isInteger))return notice('This operation produces a scalar or separate structures. Select an operation returning one list.')
   if(f.capacity&&def.fields.capacity&&f.capacity<=64)set({capacity:f.capacity})
   set({values:a.join(', ')})
   go(run.frames.length-1)
   notice('Values copied into the form. Select the next operation, then Run.')
 })
 if(id==='history-stack')$('#p-scenario').onchange=e=>{
   $('#p-actions').value=['Home, Library, Search, Back, Forward, Back, Notes','Sketch, Title, Colour, Undo, Undo, Redo, Save','Plate 1, Plate 2, Plate 3, Pop, Pop'][e.target.selectedIndex];load()
 }
 if(id==='expression')$('#p-operation').onchange=e=>{
   let input=$('#p-expression'),examples=['(3 + 4) * 2 - 5','3 4 + 2 * 5 -','- * + 3 4 2 5','[ ( ) { } ]']
   if(examples.includes(input.value))input.value=examples[[0,0,0,1,2,3][e.target.selectedIndex]]
 }
 on('save',()=>{
   stop();progress.saved.unshift({id,params:run.params,step,date:new Date().toLocaleString()});progress.saved=progress.saved.slice(0,60)
   if(persist('progress',progress))notice('Saved to My progress.')
 })
 on('export',()=>{
   stop()
   modal('Export experiment',`<div class="two">${['Configuration','Current state','Execution trace','Performance','SVG diagram','PNG diagram'].map((s,i)=>btn('exp'+i,s,'download')).join('')}</div>`)
   ;[{id,params:run.params,step},current(),run,{id,cost:def.cost,stats:current().stats,step}].forEach((obj,i)=>on('exp'+i,()=>saveAs(id+'-'+['experiment','state','trace','metrics'][i]+'.json',obj)))
   for(let i of [4,5])on('exp'+i,()=>downloadSvg($('#drawing svg'),id,i===5))
 })
 on('import',()=>{
   stop()
   modal('Import data','<p>Load a configuration exported from this lab, a JSON array, CSV or plain text.</p><input id="file" type="file" accept=".txt,.csv,.json"><p id="inputError"></p>')
   $('#file').onchange=async e=>{
     try{
       let file=e.target.files[0];check(file&&file.size<50000,'Choose a file under 50 KB.')
       const value=(await file.text()).trim(),v=/^[\[{]/.test(value)?JSON.parse(value):value
       if(v?.params){check(v.id===id,'Open the matching lab first.');check(v.step==null||Number.isInteger(v.step),'Invalid step in import.');set(v.params)}
       else if(graph){let fmt=$('#p-format').value;set({edges:Array.isArray(v)?fmt==='Matrix'?v.map(row=>row.join(' ')).join('\n'):edgeText(v):v,format:fmt})}
       else{set({[Object.keys(params)[0]]:String(v)})}
       $('#modal').close();if(load()&&v?.params)go(+v.step||0)
     }catch(err){$('#inputError').textContent=err.message}
   }
 })
 on('randomize',()=>{
   stop()
   modal('Generate input',`<div class="form">${select('distribution',graph?'Graph':'Distribution',graph?graphTypes:distributions)}${input('seed','Seed',Math.floor(Math.random()*100000),'number')}${graph?'':input('length','Items',id==='bogo'?4:8,'number')}</div>${btn('generate','Generate','','primary')}<p id="genError"></p>`)
   on('generate',()=>{
     try{
       const d=$('#distribution').value,seed=int($('#seed').value,0,99999999)
       if(graph){let e=makeGraph(d,seed);set({edges:edgeText(e),format:'Edge list',count:d==='Roads'?6:9,start:0,target:d==='Roads'?5:8})}
       else{let a=generate(int($('#length').value,1,48),d,seed);if(group==='search'&&!['linear-search','hash-search','tree-search'].includes(id))a.sort((a,b)=>a-b);set({values:a.join(', '),...('capacity' in params?{capacity:Math.max(a.length+1,+$('#p-capacity').value)}:{})})}
       $('#modal').close();load()
     }catch(e){$('#genError').textContent=e.message}
   })
 })
 if(graph){
   on('graphEdit',()=>graphEditor(get(),data=>{set(data);load()}))
   let oldFormat=get().format
   $('#p-format').onfocus=e=>oldFormat=e.target.value
   $('#p-format').onchange=e=>{
     try{
       let p=get(),n=int(p.count,1,18),dir=p.direction==='Directed',edges=parseGraph(p.edges,n,dir,oldFormat)
       let adj=range(n,i=>i+': '+edges.filter(([u,v])=>u===i||!dir&&v===i).map(([u,v,w])=>(u===i?v:u)+'/'+w).join(' ')).join('\n')
       $('#p-edges').value=p.format==='Matrix'?matrixText(n,edges,dir):p.format==='Adjacency list'?adj:edgeText(edges)
       oldFormat=p.format
       $('#error').textContent=''
     }catch(err){$('#error').textContent='Paste data in the selected format. '+err.message}
   }
 }
 on('forge',()=>{stop();assistant(def,current())})
 on('guide',()=>{stop();guide(id)})
 const key=e=>{
   if($('#modal').open||e.target.closest('input,textarea,select,button')||e.ctrlKey||e.metaKey||e.altKey)return
   const map={' ':'play',ArrowRight:'next',ArrowLeft:'prev',Home:'restart'}
   if(e.key==='End'){e.preventDefault();go(run.frames.length-1)}
   else if(map[e.key]){e.preventDefault();$('#'+map[e.key]).click()}
 }
 document.addEventListener('keydown',key)
 if(!load()){set(defaults(id));load()}
 if(mode==='saved')go(progress.saved[Number(index)]?.step||0)
 if(mode==='class'&&index==='random')$('#randomize')?.click()
 return ()=>{stop();document.removeEventListener('keydown',key);codeVersion++}
}

function graphEditor(p,apply){
 let n,edges
 try{n=int(p.count,1,18);edges=parseGraph(p.edges,n,p.direction==='Directed',p.format)}catch(e){notice(e.message);return}
 const directed=p.direction==='Directed'
 modal('Graph editor',`<div class="row">${btn('vertex','Add vertex')}${btn('drop','Remove last vertex')}<b id="vertexCount"></b></div>
 <div class="form">${input('u','From',0,'number')}${input('v','To',1,'number')}${input('w','Weight',2,'number')}</div>
 <div class="row">${btn('addEdge','Set edge')}${btn('dropEdge','Remove edge')}</div>
 <div id="graphReps"></div><p id="editError"></p>${btn('applyGraph','Apply graph','','primary')}`)
 function update(){
   $('#vertexCount').textContent=n+' vertices'
   const adj=range(n,i=>i+': '+edges.filter(([u,v])=>u===i||!directed&&v===i).map(([u,v,w])=>(u===i?v:u)+'/'+w).join(' ')).join('\n')
   $('#graphReps').innerHTML=`<small>Edges</small><code>${edgeText(edges)}</code><div class="two"><div><small>Matrix</small><pre>${matrixText(n,edges,directed)}</pre></div><div><small>Adjacency list</small><pre>${adj}</pre></div></div>`
   return [edgeText(edges),matrixText(n,edges,directed),adj]
 }
 update()
 on('vertex',()=>{if(n<18)n++;update()})
 on('drop',()=>{if(n>1)n--;edges=edges.filter(([u,v])=>u<n&&v<n);update()})
 for(let key of ['addEdge','dropEdge'])on(key,()=>{
   try{
     let u=int($('#u').value,0,n-1),v=int($('#v').value,0,n-1),w=int($('#w').value,-1000,1000)
     edges=edges.filter(([a,b])=>!(a===u&&b===v||!directed&&a===v&&b===u))
     if(key==='addEdge')edges.push([u,v,w]);$('#editError').textContent='';update()
   }catch(e){$('#editError').textContent=e.message}
 })
 on('applyGraph',()=>{apply({count:n,start:Math.min(n-1,+p.start),target:Math.min(n-1,+p.target),edges:update()[['Edge list','Matrix','Adjacency list'].indexOf(p.format)]});$('#modal').close()})
}
function assistant(def,f){
 modal('Forge AI',`<p>Offline lesson guide · ${def.name}</p><div class="panel" id="reply" aria-live="polite"></div><div class="row">${['Explain this step','Time complexity','Binary search','Stack vs queue','AVL rotation','Edge choice','Hash collision'].map(s=>`<button class="btn ask">${s}</button>`).join('')}</div><form id="askForm" class="flow"><input id="question" aria-label="Ask Forge AI" placeholder="Ask about this step…" maxlength="240"><button class="btn primary">Ask</button></form>`)
 const ask=q=>{
   q=q.toLowerCase()
   $('#reply').textContent=/step|current|happen|explain this/.test(q)?f.note+' '+Object.entries(f.vars).map(([k,v])=>k+' = '+format(v)).join(', '):
   /time|complex|space|cost/.test(q)?def.cost+'. '+def.idea:
   /binary search/.test(q)?'Each comparison rules out roughly half the sorted interval. With 1,024 values, at most 11 midpoint checks are needed.':
   /stack|queue/.test(q)?'A stack removes the most recent addition, like undo. A FIFO queue serves the earliest arrival, like a KSRTC ticket counter.':
   /rotat|avl/.test(q)?'A balance factor outside −1 to 1 requires a rotation. For a zigzag, rotate the child first. '+(f.vars.case||'')+' '+(def.id==='avl'?f.note:''):
   /edge|path/.test(q)?(def.group==='graph'?def.idea+' '+f.note:'Prim chooses a light crossing edge. Dijkstra settles the closest unsettled vertex.'):
   /collision|hash/.test(q)?'Two keys can map to the same bucket. A chain keeps both in that bucket. Probing looks for another slot.':
   def.name&&q.includes(def.name.toLowerCase())?def.idea:'My offline answers cover this step and the topics above. Try one of the suggested questions.'
 }
 $$('.ask').forEach(b=>b.onclick=()=>ask(b.textContent));$('#askForm').onsubmit=e=>{e.preventDefault();ask($('#question').value)};ask('step')
}
