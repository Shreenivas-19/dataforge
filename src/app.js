import './registry.js'
import {labs,groups,range} from './core.js'
import {art,heroArt,scenes,changeScene} from './art.js'
import {$,$$,html,btn,ib,link,icon,modal,on,show,row,base,prefs,progress,persist,select,input,notice,saveAs,names} from './ui.js'
import {workspace} from './lab.js'
import {learnPages,glossary} from './learn.js'
import {toolsPages} from './tools.js'
import {gamePages} from './games.js'
import {worldPages} from './world.js'
import {programPages} from './program.js'
const pages={home,explore,...learnPages,...toolsPages,...gamePages,...worldPages,...programPages,lab:workspace}
const themes=['Midnight Laboratory','Light Academic','Matrix Terminal','Deep Ocean','Monochrome','Retro Computing','High Contrast','Classroom Projector']
const brand=`<a href="#home" class="brand"><img width="36" height="36" src="./assets/mark.svg" alt="">DATA<span>FORGE</span></a>`
const nav=[['home','Home'],['explore','Explore'],['lab/bubble','Laboratory'],['challenges','Challenges'],['classroom','Classroom']]
const tools=[
 ['universe','Data Universe','globe','Explore prerequisites on a knowledge map.'],
 ['learn','Learning paths','book','Follow guided experiments from the basics.'],
 ['race','Algorithm race','bolt','Compare sorting algorithms on the same data.'],
 ['paths','Pathfinding world','compass','Paint terrain and compare routes.'],
 ['memory','Memory laboratory','layers','Allocate RAM, link pointers and free blocks.'],
 ['city','Algorithm City','cube','Manage a railway counter and other systems.'],
 ['complexity','Complexity observatory','chart','Explore growth from 10 to 1 billion.'],
 ['compare','Structure comparison','dash','Compare costs, storage and ordering.'],
 ['build','Structure builder','cube','Drag nodes, link them and check invariants.'],
 ['code','Programming laboratory','code','Run a small program or read examples.'],
 ['compose','Algorithm composer','layers','Arrange blocks and follow the output.'],
 ['history','Algorithm time machine','clock','Meet the people behind computing ideas.'],
 ['challenges','Challenges','trophy','Predict, debug and identify algorithms.'],
 ['classroom','Classroom mode','class','Teach with examples, quizzes and handouts.'],
 ['glossary','Glossary · ಕನ್ನಡ','book','Explore computer science terms in two languages.'],
 ['dashboard','My progress','user','Revisit experiments and track completed labs.']
]
const toolLinks=list=>list.map(([id,title,ic,desc])=>row(title,desc,id,ic)).join('')
function theme(){
 let root=document.documentElement
 root.dataset.theme=themes.indexOf(prefs.theme)
 root.style.fontSize=prefs.size+'px'
 root.classList.toggle('reduce',!!prefs.motion)
 root.classList.toggle('cb',!!prefs.cb)
 root.dataset.quality=prefs.quality==='Automatic'?(navigator.hardwareConcurrency<=4?'Low':'High'):prefs.quality
}
function settings(){
 modal('Settings',`<div class="two form">${select('theme','Theme',themes,prefs.theme)}${select('quality','Visual quality',['Automatic','Low','Balanced','High','Ultra'],prefs.quality)}${select('size','Text size',[14,16,18,20,22],prefs.size)}${select('style','Audio waveform',['sine','triangle','square'],prefs.style)}${select('filter','Sound events',['All','Comparisons','Changes','Completion'],prefs.filter)}${input('volume','Volume',prefs.volume,'range','min="0" max="60"')}${[['audio','Algorithm sounds'],['motion','Reduce motion'],['cb','Colour-blind palette'],['badges','Show achievements']].map(([k,label])=>`<label class="row"><input id="${k}" type="checkbox" ${prefs[k]?'checked':''}>${label}</label>`).join('')}</div><p>Preferences are saved on this device.</p>${link('dashboard','My progress','user')}`)
 $$('#modal input, #modal select').forEach(el=>el.oninput=()=>{
   prefs[el.id]=el.type==='checkbox'?el.checked:el.value;persist('settings',prefs);theme()
   if(el.id==='motion')window.dispatchEvent(new Event('motionchange'))
 })
}
function head(active){
 $('#top').innerHTML=`<div class="wrap nav">${brand}<nav>${nav.map(([url,l])=>`<a href="#${url}" class="${url.split('/')[0]===active?'active':''}">${l}</a>`).join('')}</nav><div class="utilities"><button id="find" aria-label="Search modules">${icon('search',17)}<span>Search</span><kbd>Ctrl K</kbd></button>${ib('settings','Settings','gear')}<a href="#dashboard" title="My progress" class="ib" aria-label="My progress">${icon('chart',21)}</a>${ib('navMenu','Menu','menu')}</div></div>`
 on('settings',settings);on('find',palette)
 on('navMenu',()=>modal('Menu',nav.map(([id,label])=>row(label,'',id)).join('')+toolLinks(tools)))
 $('footer').innerHTML=`<div class="wrap between">${brand}<div class="row"><a href="#learn">Learning paths</a><a href="#glossary">Glossary</a><a href="#history">History</a><a href="#dashboard">My progress</a></div></div>`
}
const matches=(str,q)=>q.toLowerCase().trim().split(/\s+/).filter(s=>!['open','start','go','to','and','mode'].includes(s)).every(s=>str.toLowerCase().includes(s))
function results(q){
 const aliases={binary:'binary search half',linked:'linkedlist pointer',bfs:'breadth first',dfs:'depth first',dijkstra:'dijsktra djikstra dikstra',avl:'balanced tree',lcs:'longest common subsequence',array:'arrays',queue:'que fifo',stack:'lifo',bst:'binary search tree',merge:'mergesort',quick:'quicksort',bubble:'bubblesort',kmp:'knuth morris pratt'}
 let list=tools.filter(t=>matches(t.join(' '),q))
 if(/compare.*sort/i.test(q))list=[tools[2],...list]
 if(/random array|reset experiment|export visualization/i.test(q)){
   let action=/random/i.test(q)?'randomize':/reset/i.test(q)?'restart':'export'
   return `<button class="btn" data-command="${action}">${html(q)} · ${$('#'+action)?'current lab':'open a lab'}</button>`
 }
 let found=Object.values(labs).filter(d=>matches([d.name,d.id,d.idea,groups[d.group][0],aliases[d.id]].join(' '),q))
 return toolLinks(list)+found.map(d=>row(d.name,groups[d.group][0]+' · '+d.cost,'lab/'+d.id)).join('')+glossary.filter(t=>matches(t.join(' '),q)).map(t=>row(t[0],t[1],'glossary','book')).join('')||'<p>No matches. Try “tree”, “sort” or “queue”.</p>'
}
function palette(){
 modal('Search Dataforge','<input id="q" type="search" aria-label="Search" placeholder="Find a lab, lesson or tool…" autocomplete="off"><div class="palette" id="res"></div>')
 const q=$('#q')
 q.oninput=()=>{$('#res').innerHTML=results(q.value)}
 q.onkeydown=e=>{if(['Enter','ArrowDown'].includes(e.key)){e.preventDefault();$('#res a,#res button')?.[e.key==='Enter'?'click':'focus']()}}
 q.oninput();q.focus()
 $('#res').onclick=e=>{let c=e.target.closest('[data-command]')?.dataset.command;if(c){$('#modal').close();if($('#'+c))$('#'+c).click();else location.hash='lab/bubble'}}
}
function card(key){
 let [name,,c]=groups[key],n=names(key).length
 return `<a href="#explore/${key}" class="module" style="--tint:${c}"><div class="artbox">${art(key)}</div><div class="caption"><div><h3>${name}</h3><small>${n} interactive labs</small></div><span>${icon('right',18)}</span></div></a>`
}
function home(){
 show(`<section class="hero"><div class="wrap">
 <div class="hero-copy"><div class="eyebrow"><span></span> INTERACTIVE ALGORITHM LAB</div>
 <h1>DATA<span>FORGE</span></h1>
 <p class="subtitle">The Interactive Universe of<br>Data Structures &amp; Algorithms</p>
 <p class="tagline">Don’t just study algorithms. Watch them think.</p>
 <div class="actions">${link('explore','Begin Exploration','compass','primary')}${link('lab/bubble','Open Laboratory','lab')}</div>
 <div class="subactions">${link('learn','Learn from scratch','book','plain')}${link('universe','Data Universe','globe','plain')}</div></div>
 <div class="scene">${heroArt()}<div class="scene-control">${ib('pauseScene','Pause animation','pause')}<div id="dots">${scenes.map((s,i)=>`<button data-i="${i}" class="${i?'':'selected'}" aria-label="${s}" title="${s}"></button>`).join('')}</div><span id="sceneLabel">Memory blocks</span></div></div>
 </div></section>
 <div class="wrap below"><div class="between title"><h2>Explore modules</h2><a class="more" href="#explore">View all modules ${icon('right',16)}</a></div>
 <div class="modules">${Object.keys(groups).slice(0,4).map(card).join('')}</div>
 <div class="between title"><h2>Featured experiments</h2><a class="more" href="#explore/tools">All tools ${icon('right',16)}</a></div>
 <div class="grid3">${toolLinks([tools[2],tools[3],tools[5],tools[4],tools[6],tools[9]])}</div>
 <div class="two"><div><h2>Learning paths</h2>${toolLinks([tools[1],tools[13]])}</div><div><h2>${progress.recent.length?'Recently visited':'Start with the basics'}</h2>${(progress.recent.length?progress.recent:['bits','array']).slice(0,2).map(id=>row(labs[id].name,labs[id].idea,'lab/'+id)).join('')}</div></div></div>`,'home')
 let index=0,paused=prefs.motion,step=0
 function toggle(){
   $('#heroSvg')[paused?'pauseAnimations':'unpauseAnimations']?.()
   $('.scene').classList.toggle('paused',paused)
   $('#pauseScene').innerHTML=icon(paused?'play':'pause',16)
   $('#pauseScene').setAttribute('aria-label',paused?'Play animation':'Pause animation')
   $('#pauseScene').title=$('#pauseScene').getAttribute('aria-label')
 }
 toggle()
 on('pauseScene',()=>{paused=!paused;toggle()})
 $$('#dots button').forEach((el,i)=>el.onclick=()=>{
   $('#dots .selected').classList.remove('selected');el.classList.add('selected')
   $('#sceneLabel').textContent=scenes[i];index=i;step=0;changeScene(i,step)
 })
 const interval=setInterval(()=>{if(!paused&&index&&!document.hidden)changeScene(index,++step)},850)
 const motion=()=>{paused=prefs.motion;toggle()}
 window.addEventListener('motionchange',motion)
 return ()=>{clearInterval(interval);window.removeEventListener('motionchange',motion)}
}
function explore(id){
 const g=groups[id],all=!g&&id!=='tools'
 show(base(g?g[0]:all?'Explore modules':'Tools & experiments',g?g[1]:all?`Choose from ${Object.keys(labs).length} interactive labs or search for a concept.`:'Build, compare and experiment.',g?'Module directory':'Discover',link('universe','Data Universe','globe')+link('learn','Learning paths','book'))+
 `<div class="tabs"><a class="${all?'selected':''}" href="#explore">Modules</a><a class="${id==='tools'?'selected':''}" href="#explore/tools">Tools & experiments</a>${g?select('category','',Object.entries(groups).map(([k,v])=>[k,v[0]]),id):''}</div>`+
 (all?`<input id="directory" type="search" aria-label="Search modules" placeholder="Search algorithms, data structures and tools…"><div class="modules" id="directoryList">${Object.keys(groups).map(card).join('')}</div>`:`<div class="two">${g?names(id).map(([k,v])=>row(v,labs[k].idea,'lab/'+k)).join(''):toolLinks(tools)}</div>`))
 if(g)$('#category').onchange=e=>location.hash='explore/'+e.target.value
 if(all)$('#directory').oninput=e=>{
   let q=e.target.value.trim(),el=$('#directoryList')
   el.className=q?'two':'modules';el.innerHTML=q?results(q):Object.keys(groups).map(card).join('')
 }
}
let cleanup
function route(){
 if(typeof cleanup==='function')cleanup()
 $('#modal').close();document.body.className=''
 let [path='home',...args]=location.hash.slice(1).split('/')
 if(!Object.hasOwn(pages,path))path='home'
 head(path);document.title=(labs[args[0]]?.name||tools.find(a=>a[0]===path)?.[1]||'Data Structures & Algorithms')+' · DATAFORGE'
 cleanup=pages[path](...args)
 window.scrollTo(0,0)
}
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette()}
 if($('#modal').open&&['ArrowUp','ArrowDown'].includes(e.key)&&document.activeElement.closest('#res')){
   e.preventDefault();(e.key==='ArrowDown'?document.activeElement.nextElementSibling:document.activeElement.previousElementSibling||$('#q'))?.focus()
 }
})
$('#modal').addEventListener('click',e=>{if(e.target.closest('a'))$('#modal').close()})
window.addEventListener('hashchange',route)
theme();route()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>notice('Offline storage unavailable in this browser.'))

