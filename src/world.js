import {labs,groups,range,random,check,execute,int,nums} from './core.js'
import {$,$$,html,btn,ib,link,icon,modal,on,show,row,base,prefs,progress,persist,select,input,notice,saveAs,names,readStore,wrap,table} from './ui.js'
import {solve,maze,terrain,methods,generators,W,H,L} from './pathfinding.js'
import {visualize} from './render.js'
export const worldPages={paths,city,universe,build}
const tileColors={0:'var(--muted)',1:'var(--panel2)',3:'#237454',5:'#2457a8',8:'#785744'}
function paths(){
 let s=W+1,goals=[L-W-2],grid=maze('Open grid',0),runs=[],timer,pos=0,brush='Wall'
 for(let i=2;i<13;i++)if(i!==8)grid[i*W+11]=0
 for(let j=3;j<10;j++)for(let i=5;i<9;i++)grid[i*W+j]=3
 for(let j=13;j<22;j++)for(let i=7;i<10;i++)grid[i*W+j]=5
 show(base('Pathfinding world','Choose a brush and paint the grid. Movement is orthogonal. The first reached goal ends the search.','Map laboratory')+`<div class="panel flow">
 <div class="grid4">${select('algoA','Algorithm A',methods,'Dijkstra')}${select('algoB','Algorithm B',methods,'A*')}${select('heuristic','Heuristic',['Manhattan','Euclidean','Chebyshev'])}${select('generator','Maze',generators)}</div>
 <div id="brush" class="row">${terrain.map((v,i)=>btn('brush'+i,v+(i<5?' · '+[1,'×',3,5,8][i]:''),'',i===1?'selected':'')).join('')}</div>
 <div class="row">${btn('runPath','Find paths','play','primary')}${btn('togglePath','Pause','pause')}${btn('clearPath','Clear marks','reset')}${btn('generateMaze','Generate maze','shuffle')}${input('seed','Maze seed',8,'number')}</div>
 <input type="range" aria-label="Pathfinding timeline" id="pathTime" min="0" max="1" value="0"><p id="error"></p></div>
 <div class="two help" id="pathBoards"></div>
 <div class="panel flow help"><h3>Reading the map</h3><p>Blue cells are explored. Yellow cells are waiting in the frontier. The green route excludes wall cells. Costs count terrain entered after the start. BFS minimizes hops. Dijkstra and A* minimize terrain cost. DFS and greedy search can choose longer paths.</p><p>For four-direction moves costing at least 1, all three heuristics are lower bounds. Manhattan is the tightest of these choices on an empty grid. Times include trace recording. Memory estimates cover two numeric arrays and the peak frontier, excluding the trace and JavaScript overhead.</p></div>`)
 function clear(){clearInterval(timer);timer=0;$('#togglePath').textContent='Resume'}
 function draw(){
   $('#pathTime').value=pos
   $('#pathBoards').innerHTML=['#algoA','#algoB'].map((id,k)=>{
     let run=runs[k],events=run?.events||[],seen=new Set(events.slice(0,pos).map(e=>e.i)),front=events[Math.min(events.length,pos)-1]?.front||[],route=run?.path.slice(0,Math.max(0,pos-events.length))||[]
     let done=run&&pos>=events.length+run.path.length
     return `<section class="panel flow"><div class="between"><h3>${$(id).value}</h3><code>${done?(route.length?'Cost '+run.cost:'No path'):seen.size+' explored'}</code></div><div class="board" style="--w:${W}">${grid.map((v,i)=>{
       const label=i===s?'S':goals.includes(i)?'G':v===0?'':v===1?'':v
       return `<button aria-label="Cell ${i}, ${label||v}" data-tile="${i}" style="background:${route.includes(i)?'var(--green)':front.includes(i)?'var(--yellow)':seen.has(i)?'var(--blue)':tileColors[v]}">${label}</button>`
     }).join('')}</div><small>${seen.size} explored · ${front.length} frontier · ${Math.max(0,route.length-1)} moves ${done?' · '+run.ms.toFixed(2)+' ms · ~'+run.bytes+' B':''}</small></section>`
   }).join('')
 }
 const reset=()=>{clear();runs=[];pos=0;draw()}
 terrain.forEach((v,i)=>on('brush'+i,()=>{brush=v;$$('#brush button').forEach((el,k)=>el.classList.toggle('selected',i===k))}))
 function paint(el){
   let cell=el?.closest('[data-tile]');if(!cell)return
   let i=+cell.dataset.tile
   if(brush==='Start'){if(!goals.includes(i)){s=i;grid[i]=1}}
   else if(brush==='Goal'){if(i!==s){goals=[i];grid[i]=1}}
   else if(brush==='Extra goal'){if(i!==s&&!goals.includes(i)){goals.push(i);grid[i]=1}}
   else if(i!==s&&!goals.includes(i))grid[i]=[1,0,3,5,8][terrain.indexOf(brush)]
   reset()
 }
 const board=$('#pathBoards')
 board.onpointerdown=e=>{if(e.target.dataset.tile){board.setPointerCapture(e.pointerId);paint(e.target)}}
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))paint(document.elementFromPoint(e.clientX,e.clientY))}
 board.onclick=e=>{if(!e.detail)paint(e.target)}
 on('generateMaze',wrap(()=>{grid=maze($('#generator').value,int($('#seed').value,0));s=W+1;goals=[L-W-2];reset()}))
 on('clearPath',reset)
 function play(){
   clear();$('#togglePath').textContent='Pause'
   timer=setInterval(()=>{pos=Math.min(pos+2,+$('#pathTime').max);draw();if(pos>=+$('#pathTime').max)clear()},60)
 }
 function start(){
   pos=0;runs=['#algoA','#algoB'].map(id=>solve(grid,s,goals,$(id).value,$('#heuristic').value))
   $('#pathTime').max=Math.max(...runs.map(r=>r.events.length+r.path.length));play()
 }
 on('runPath',start);on('togglePath',()=>timer?clear():!runs.length||pos>=+$('#pathTime').max?start():play())
 $('#pathTime').oninput=e=>{clear();pos=+e.target.value;draw()}
 $$('#algoA,#algoB,#heuristic').forEach(s=>s.onchange=reset)
 draw();return clear
}
function universe(){
 const concepts=[
 ['Primitive data','bits','memory','Understand binary numbers before studying addresses.'],
 ['Linear structures','array','linear','Arrays lead to binary search and sorting. Links lead to stacks and queues.'],
 ['Nonlinear structures','bst','trees','Recursion helps you traverse a hierarchy.'],
 ['Abstract data types','stack','linear','Stacks and queues define rules independently of their storage.'],
 ['Memory','memory','memory','Pointers connect separately allocated nodes.'],
 ['Searching','binary','search','Sorted random-access data makes binary search efficient.'],
 ['Sorting','merge','sort','Arrays support swaps. Heaps provide a priority order.'],
 ['Graph algorithms','bfs','graph','A queue supports BFS. A stack supports DFS.'],
 ['Algorithm design','knapsack','design','Recursion and tables lead to dynamic programming.'],
 ['Complexity','complexity','dynamic','Count events in a loop before comparing growth rates.'],
 ['Advanced structures','segment','advanced','Trees and arrays combine to answer range queries.'],
 ['Applications','city','hash','Use hashing for lookup and weighted graphs for routing.']
 ]
 show(base('Data Universe','Drag to pan, zoom to explore and select a branch to discover its prerequisites.','Knowledge map')+`<div class="universe"><div class="panel graphpaper"><div class="row">${btn('minus','−')}${btn('plus','+')}${btn('dimension','3D view','globe')}${ib('resetMap','Reset view','reset')}<input id="rotateMap" type="range" min="-180" max="180" value="0" aria-label="Rotate map"></div><div id="map"></div></div><div id="concept" class="panel flow"></div></div>`)
 let zoom=1,x=0,y=0,turn=0,active=1,three=false,drag=null
 const coords=i=>{
   let a=2*Math.PI*i/12+turn,z=Math.sin(a*2)*.29
   const k=three?1/(1.1-z):1
   return [400+295*Math.cos(a)*k,322+238*Math.sin(a)*k,three?k:1]
 }
 function draw(){
   let lines='',nodes=''
   concepts.forEach(([title],i)=>{
     let [X,Y,k]=coords(i),c=active===i?'var(--accent)':'var(--muted)',width=Math.max(112,title.length*7.9+20)
     lines+=`<path d="M400 322 L${X} ${Y}" stroke="${c}" opacity=".55" fill="none" stroke-width="1.8"/>`
     nodes+=`<g role="button" tabindex="0" data-branch="${i}" transform="translate(${X} ${Y}) scale(${k})"><rect x="-${width/2}" y="-20" width="${width}" height="40" rx="19" fill="var(--panel2)" stroke="${c}"/><text fill="${active===i?c:'var(--ink)'}" text-anchor="middle" y="5" font-size="15">${title}</text></g>`
   })
   for(let [a,b] of [[4,1],[1,5],[1,6],[3,7],[2,10],[7,11],[8,9],[0,4]]){
     const [x,y]=coords(a),[u,v]=coords(b)
     lines+=`<path d="M${x} ${y}Q400 322 ${u} ${v}" stroke="var(--purple)" stroke-dasharray="5 6" fill="none" opacity=".55"/>`
   }
   $('#map').innerHTML=`<svg viewBox="0 0 800 640"><g transform="translate(${400+x} ${322+y}) scale(${zoom}) translate(-400 -322)">${lines}${nodes}<circle cx="400" cy="322" r="58" fill="var(--panel2)" stroke="var(--accent)" stroke-width="3"/><text x="400" y="330" text-anchor="middle" font-size="27" fill="var(--accent)">Data</text></g></svg>`
 }
 function info(){
   let [title,id,g,desc]=concepts[active]
   $('#concept').innerHTML=`<span class="over">Selected branch</span><h2>${title}</h2><p>${desc}</p>${link(labs[id]?'lab/'+id:id,'Open experiment','lab','primary')}${select('branch','Choose a branch',concepts.map((v,i)=>[i,v[0]]),active)}<h3>Related labs</h3>${names(g).slice(0,4).map(([id,title])=>row(title,labs[id].cost,'lab/'+id)).join('')}${link('explore/'+g,'Browse module','layers','plain')}`
   $('#branch').onchange=e=>{active=+e.target.value;draw();info()}
 }
 let map=$('#map')
 map.onpointerdown=e=>{
   let b=e.target.closest('[data-branch]')
   if(b){active=+b.dataset.branch;draw();info();return}
   drag=[e.clientX,e.clientY,x,y];map.setPointerCapture(e.pointerId)
 }
 map.onkeydown=e=>{let b=e.target.closest('[data-branch]');if(b&&['Enter',' '].includes(e.key)){e.preventDefault();active=+b.dataset.branch;draw();info()}}
 map.onpointermove=e=>{if(!drag)return;x=drag[2]+(e.clientX-drag[0])*800/map.clientWidth;y=drag[3]+(e.clientY-drag[1])*800/map.clientWidth;draw()}
 map.onpointercancel=map.onpointerup=()=>drag=null
 on('plus',()=>{zoom=Math.min(3,zoom*1.18);draw()});on('minus',()=>{zoom=Math.max(.55,zoom/1.18);draw()})
 on('dimension',()=>{three=!three;$('#dimension').textContent=three?'2D view':'3D view';draw()})
 on('resetMap',()=>{x=y=turn=0;zoom=1;$('#rotateMap').value=0;draw()})
 $('#rotateMap').oninput=e=>{turn=+e.target.value*Math.PI/180;draw()}
 draw();info()
}
function build(){
 let model={nodes:[{x:390,y:75,v:'40',kind:'Node'},{x:230,y:225,v:'20',kind:'Node'},{x:550,y:225,v:'60',kind:'Node'}],edges:[[0,1],[0,2]]}
 let active=0,drag=null
 show(base('Structure builder','Drag components into place. Link the selected source to a target, then test the relationships.','Construction sandbox')+`<div class="universe"><div class="panel flow"><div class="row">${select('kind','Component',['Node','Data field','Pointer','Array','Memory','Stack','Queue','Tree vertex'])}${input('value','Value','12')}${btn('newNode','Add','','primary')}</div><div class="graphpaper" id="editor"></div><div class="row">${btn('saveBuild','Save','save')}${btn('loadBuild','Restore','reset')}${btn('exportBuild','Export JSON','download')}<input id="readBuild" type="file" accept=".json" aria-label="Import JSON"></div></div>
 <div class="panel flow"><h3>Relationships</h3>${select('from','Selected source',[])}${select('to','Target',[])}<div class="row">${btn('connect','Link')}${btn('unlink','Unlink')}${btn('editNode','Set value')}${btn('deleteNode','Remove')}</div>${select('rules','Validate as',['Freeform','Tree','Binary search tree','Max heap','Linked list','Graph'])}${btn('validate','Validate','check','primary')}<p id="error" role="alert"></p><p id="validation"></p></div></div>`)
 function validate(){
   let {nodes,edges}=model,n=nodes.length,mode=$('#rules').value,msg=new Set(),kids=range(n,()=>[]),parent=range(n,()=>0)
   for(let [u,v] of edges){
     if(!nodes[u]||!nodes[v]){msg.add('Invalid index or dangling reference.');continue}
     kids[u].push(v);parent[v]++
     if(mode==='Max heap'&&!(+nodes[u].v>=+nodes[v].v))msg.add('A child exceeds its parent or a key is nonnumeric.')
   }
   let seen=new Set(),path=new Set(),root=parent.indexOf(0)
   function visit(i,lo=-Infinity,hi=Infinity){
     if(path.has(i)){msg.add('Cycle detected.');return}
     if(seen.has(i))return
     const z=nodes[i];seen.add(i);path.add(i)
     if(mode==='Binary search tree'&&!(+z.v>lo&&+z.v<hi))msg.add('Ordering violation. Place smaller keys left and larger keys right.')
     for(let j of kids[i])visit(j,nodes[j].x<z.x?lo:+z.v,nodes[j].x<z.x?+z.v:hi)
     path.delete(i)
   }
   if(mode!=='Freeform'&&mode!=='Graph'){
     if(parent.filter(p=>!p).length!==1||parent.some(p=>p>1))msg.add('Expected one root and one parent for every other node.')
     if(root>=0)visit(root)
     if(seen.size!==n)msg.add('Unreachable components.')
     nodes.forEach((z,i)=>{visit(i);if(kids[i].length>(mode==='Tree'?Infinity:mode==='Linked list'?1:2))msg.add('Too many outgoing links.')})
     if(['Binary search tree','Max heap'].includes(mode))kids.forEach((ch,i)=>{
       if(ch.length===2&&(nodes[ch[0]].x<nodes[i].x)===(nodes[ch[1]].x<nodes[i].x))msg.add('Separate left and right children.')
     })
     if(mode==='Max heap'&&root>=0&&!msg.size){
       let q=[root],gap=false
       for(let i of q){
         for(let left of [true,false]){
           let c=kids[i].find(j=>(nodes[j].x<nodes[i].x)===left)
           if(c==null)gap=true
           else{if(gap)msg.add('Heap shape is incomplete.');q.push(c)}
         }
       }
     }
   }
   $('#validation').textContent=[...msg].join(' ')||'Valid '+mode.toLowerCase()+' · '+n+' components, '+edges.length+' links.'
 }
 function draw(){
   let {nodes,edges}=model,list=nodes.map((z,i)=>[i,i+' · '+z.kind+' '+z.v])
   $('#from').innerHTML=list.map(([i,name])=>`<option ${active===i?'selected':''} value="${i}">${html(name)}</option>`).join('')
   let target=+$('#to').value
   $('#to').innerHTML=list.map(([i,name])=>`<option ${target===i?'selected':''} value="${i}">${html(name)}</option>`).join('')
   $('#editor').innerHTML=visualize({view:'graph',data:nodes.map(z=>z.v),labels:nodes.map((z,i)=>i+' '+z.kind),edges,directed:true,focus:[active],op:'visit',note:'User structure'},'',nodes.map(z=>[z.x,z.y]))
   validate()
 }
 const editor=$('#editor')
 editor.onpointerdown=e=>{let b=e.target.closest('[data-index]');if(!b)return;active=drag=+b.dataset.index;editor.setPointerCapture(e.pointerId);draw()}
 editor.onpointermove=e=>{if(drag==null)return;let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform($('#editor svg').getScreenCTM().inverse());model.nodes[drag].x=Math.max(48,Math.min(712,pt.x));model.nodes[drag].y=Math.max(40,Math.min(365,pt.y));draw()}
 editor.onpointerup=editor.onpointercancel=()=>drag=null
 $('#from').onchange=e=>{active=+e.target.value;draw()}
 $('#rules').onchange=validate;on('validate',validate)
 on('newNode',wrap(()=>{check(model.nodes.length<24,'Use up to 24 components.');active=model.nodes.length;model.nodes.push({kind:$('#kind').value,v:$('#value').value.slice(0,15),x:90+(active%5)*125,y:320-45*Math.floor(active/5)});draw()}))
 on('editNode',()=>{if(model.nodes[active])model.nodes[active].v=$('#value').value.slice(0,15);draw()})
 on('deleteNode',()=>{model.nodes.splice(active,1);model.edges=model.edges.filter(e=>!e.includes(active)).map(e=>e.map(i=>i>active?i-1:i));active=0;draw()})
 on('connect',()=>{let j=+$('#to').value;if(model.nodes[active]&&!model.edges.some(([a,b])=>a===active&&b===j))model.edges.push([active,j]);draw()})
 on('unlink',()=>{model.edges=model.edges.filter(([a,b])=>a!==active||b!==+$('#to').value);draw()})
 on('saveBuild',()=>{if(persist('build',model))notice('Saved locally.')})
 on('loadBuild',()=>{model=readStore('build',model);active=0;draw()})
 on('exportBuild',()=>saveAs('structure.json',model))
 $('#readBuild').onchange=async e=>{
   try{
     let file=e.target.files[0];check(file.size<30000,'Use a smaller JSON file.')
     let m=JSON.parse(await file.text())
     check(Array.isArray(m.nodes)&&m.nodes.length<=24&&m.nodes.every(z=>Number.isFinite(z.x)&&Number.isFinite(z.y)&&typeof z.kind==='string'&&typeof z.v==='string')&&Array.isArray(m.edges)&&m.edges.every(a=>a.length===2&&a.every(i=>Number.isInteger(i)&&m.nodes[i])),'Invalid component or reference index.')
     model=m;active=0;draw()
   }catch(e){notice(e.message)}
 }
 draw()
}

function city(){
 const places=[
 ['Hospital','priority','Highest urgency goes first. Ties keep arrival order.','H'],
 ['Railway station','queue','Book tickets in arrival order.','R'],
 ['Road network','dijkstra','Compare travel costs between junctions 0 and 5.','↔'],
 ['Library','bst','Find a book by its accession number.','L'],
 ['Warehouse','insertion','Place each crate in inventory order.','W'],
 ['Restaurant','queue','Serve each order when a cook is free.','C'],
 ['Browser history','stack','The most recent page is the first one popped.','B'],
 ['Social network','bfs','Explore friends one connection layer at a time.','S'],
 ['File system','binary-tree','Walk a folder hierarchy in preorder.','F'],
 ['Internet routing','dijkstra','Route a packet with the lowest total delay.','I'],
 ['Database','bplus','Look up records through sorted index pages.','D'],
 ['Search engine','trie','Complete a prefix from known words.','T'],
 ['KSRTC stop','queue','Passengers board in the order they joined the queue.','K'],
 ['Print shop','queue','Print requests in order.','P'],
 ['CPU scheduler','priority','The task with the highest numeric priority runs next.','CPU'],
 ['Support desk','queue','Resolve the oldest pending ticket first.','?']
 ]
 let selected=0,abstract=false,time=0,arrivals=[],served=[],clock,seq=0,current,step=0
 show(base('Algorithm City','Select a building to see which data structure keeps it running.','Real-world simulations')+`<div class="universe"><div class="panel graphpaper cityscene"><div id="town"></div></div><div class="panel flow" id="place"></div></div>`)
 function town(){
   let svg='<svg viewBox="0 0 690 535" aria-label="City districts">'
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
     let i=x+y*4,h=[65,44,20,54,42,27,79,24,30,60,74,41,28,41,55,36][i],c=['var(--accent)','var(--purple)','var(--blue)','var(--yellow)'][i%4]
     let u=345+(x-y)*79,v=115+(x+y)*57
     svg+=`<g transform="translate(${u} ${v})" data-place="${i}" tabindex="0" role="button" aria-label="${places[i][0]}"><title>${places[i][0]}</title>
     <path d="M0 -50 71 0 0 50 -71 0Z" fill="var(--panel2)" stroke="${i===selected?c:'var(--line)'}" stroke-width="${i===selected?3:1}"/>
     <path d="M-38 0v-${h}l38 -22 38 22v${h}l-38 23z" fill="var(--bg)" stroke="${c}"/>
     <path d="M-38 0v-${h}l38 22v${h}z" fill="${c}" opacity=".34"/>
     <path d="M0 23v-${h}l38 -22v${h}z" fill="${c}" opacity=".17"/>
     <path d="M-38 -${h}l38 -22 38 22 -38 22z" fill="${c}" fill-opacity=".6" stroke="${c}"/>
     ${range(Math.floor(h/15),j=>`<path d="M-30 ${-h+14+j*15}l22 13m16 0 22 -13" stroke="${c}" stroke-width="4" stroke-dasharray="5 4"/>`).join('')}
     <text y="${6-h}" text-anchor="middle" font-size="17" font-family="DM" fill="var(--ink)">${places[i][3]}</text>
     <text y="41" text-anchor="middle" font-size="13" fill="var(--ink)">${places[i][0].split(' ')[0]}</text></g>`
   }
   $('#town').innerHTML=svg+'</svg>'
 }
 function scene(){
   clearInterval(clock);town()
   let [label,id,desc]=places[selected],q=['queue','priority'].includes(id)
   current=execute(id,id==='binary-tree'?{operation:'Preorder',shape:'General · three children'}:id==='bst'||id==='bplus'?{operation:'Search'}:{})
   step=0
   $('#place').innerHTML=select('placeList','Location',places.map(([name],i)=>[i,name]),selected)+`<h2>${label}</h2><p>${desc}</p><code>${labs[id].name}</code><div class="row">${btn('switchScene','View structure','layers')}${link('lab/'+id,'Full lab','lab')}</div>`+
   (q?`<div class="form">${input('arrive','Arrival every n ticks',2,'number')}${input('serve','Serve every n ticks',3,'number')}</div>`:'')+
   `<div id="sim"></div><div class="row">${btn('oneTick',q?'Advance one tick':'Next event','next','primary')}${btn('autoCity','Play','play')}${ib('resetCity','Reset','reset')}</div><p id="error"></p>`
   $('#placeList').onchange=e=>open(+e.target.value)
   const draw=()=>{
     let f=current.frames[step],priority=id==='priority'
     if(q)f={op:'visit',view:'cells',data:arrivals.map(v=>priority?v.priority:v.id),focus:[],note:'Waiting line'}
     if(abstract)$('#town').innerHTML=visualize(f)
     else town()
     $('#switchScene').textContent=abstract?'View city':'View structure'
     $('#sim').innerHTML=q?`<p>Tick ${time} · ${arrivals.length} waiting</p><div class="row">${arrivals.map(v=>`<span class="cost">#${v.id}${priority?' · P'+v.priority:''}</span>`).join('')}</div><small>Served · ${served.slice(-6).map(v=>'#'+v.id).join(', ')||'none'}</small>`:`<p>${html(f.note)}</p><small>Step ${step+1} / ${current.frames.length}</small>`
   }
   function stop(){clearInterval(clock);clock=0;$('#autoCity').textContent='Play'}
   function tick(){
     if(q){
       let a=int($('#arrive').value,1,50),b=int($('#serve').value,1,50)
       time++
       if(time%a===0)arrivals.push({id:++seq,priority:1+(seq*7)%9})
       if(time%b===0&&arrivals.length){
         let i=id==='priority'?arrivals.reduce((k,z,i)=>z.priority>arrivals[k].priority?i:k,0):0
         served.push(arrivals.splice(i,1)[0])
       }
       if(time>=120||arrivals.length>=32)stop()
     }else{step=(step+1)%current.frames.length;if(step===current.frames.length-1)stop()}
     draw()
   }
   on('oneTick',wrap(tick))
   on('autoCity',()=>{if(clock){stop();return}$('#autoCity').textContent='Pause';clock=setInterval(()=>{try{tick()}catch(e){stop();$('#error').textContent=e.message}},720)})
   on('switchScene',()=>{abstract=!abstract;draw()})
   on('resetCity',()=>open(selected));draw()
 }
 function open(i){
   clearInterval(clock);clock=0;selected=i;abstract=false;time=0;seq=3;arrivals=[{id:1,priority:2},{id:2,priority:8},{id:3,priority:5}];served=[];scene()
 }
 $('#town').onclick=e=>{let z=e.target.closest('[data-place]');if(z)open(+z.dataset.place)}
 $('#town').onkeydown=e=>{if(['Enter',' '].includes(e.key))$('#town').onclick(e)}
 open(0);return ()=>clearInterval(clock)
}
