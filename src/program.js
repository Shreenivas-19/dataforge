import {labs,nums,execute} from './core.js'
import {$,$$,html,btn,ib,link,select,input,on,show,base,notice,saveAs,wrap} from './ui.js'
import {visualize} from './render.js'
export const programPages={code,compose}
const algorithms={
 bubble:['Bubble sort','a',`for (let end = a.length - 1; end > 0; end--) {
  for (let j = 0; j < end; j++) {
    if (a[j] > a[j+1]) {
      let tmp = a[j];
      a[j] = a[j+1];
      a[j+1] = tmp;
    }
  }
}`,`for i in range(len(a)-1, 0, -1):
    for j in range(i):
        if a[j] > a[j+1]:
            a[j], a[j+1] = a[j+1], a[j]`],
 selection:['Selection sort','a',`for (let i = 0; i < a.length; i++) {
  let k = i;
  for (let j = i+1; j < a.length; j++) {
    if (a[j] < a[k]) {
      k = j;
    }
  }
  let tmp = a[i];
  a[i] = a[k];
  a[k] = tmp;
}`,`for i in range(len(a)):
    k = i
    for j in range(i+1, len(a)):
        if a[j] < a[k]:
            k = j
    a[i], a[k] = a[k], a[i]`],
 insertion:['Insertion sort','a',`for (let i = 1; i < a.length; i++) {
  let key = a[i];
  let j = i;
  while (j > 0 && a[j-1] > key) {
    a[j] = a[j-1];
    j--;
  }
  a[j] = key;
}`,`for i in range(1, len(a)):
    key, j = a[i], i
    while j > 0 and a[j-1] > key:
        a[j] = a[j-1]
        j -= 1
    a[j] = key`],
 'linear-search':['Linear search','answer',`let answer = -1;
let i = 0;
while (i < a.length && answer == -1) {
  if (a[i] == 7) {
    answer = i;
  }
  i++;
}`,`answer = -1
for i in range(len(a)):
    if a[i] == 7:
        answer = i
        break`],
 sum:['Array sum','total',`let total = 0;
for (let i = 0; i < a.length; i++) {
  total += a[i];
}`,`total = 0
for item in a:
    total += item`],
 'reverse':['Array reversal','a',`let i = 0;
let j = a.length - 1;
while (i < j) {
  let tmp = a[i];
  a[i] = a[j];
  a[j] = tmp;
  i++;
  j--;
}`,`i, j = 0, len(a)-1
while i < j:
    a[i], a[j] = a[j], a[i]
    i, j = i+1, j-1`]
}
function example(id,lang){
 let [title,out,js,py]=algorithms[id],note=title+(id==='linear-search'?' · target 7':'')
 if(lang==='JavaScript')return '// '+note+'\n'+js+'\nconsole.log('+out+');'
 if(lang==='Python')return '# '+note+'\na = [8, 3, 7, 1, 5]\n'+py+'\nprint('+out+')'
 if(lang==='Pseudocode')return note+'\nREAD a\n'+py.replaceAll('range(','range(').replaceAll('len(a)','length(a)').replaceAll('break','EXIT LOOP').replaceAll(' = ',' ← ').replaceAll('for ','FOR ').replaceAll('while ','WHILE ').replaceAll('if ','IF ')+'\nOUTPUT '+out
 let java=lang==='Java',cpp=lang==='C++',entry=java?'class Main {\n public static void main(String[] args) {':(cpp?'#include <cstdio>\nusing namespace std;':'#include <stdio.h>')+'\nint main(void) {'
 let print=java?'System.out.println('+out+');':'printf("%d\\n", '+out+');'
 if(out==='a')print=java?'System.out.println(java.util.Arrays.toString(a));':'for (int k = 0; k < n; k++) printf("%d ", a[k]);'
 return '// '+note+'\n'+entry+'\n  '+(java?'int[] a':'int a[]')+' = {8, 3, 7, 1, 5};\n  int n = 5;\n  '+js.replaceAll('let ','int ').replaceAll('a.length','n').replaceAll('\n','\n  ')+'\n  '+print+'\n'+(java?' }\n}':'  return 0;\n}')
}
function runner(getSource){
 let worker,timeout,events=[],at=0,source='',timer
 function stop(){
   worker?.terminate();clearTimeout(timeout);clearInterval(timer);timer=0;worker=null
   if($('#runtime')){$('#runtime').setAttribute('aria-busy','false');if($('#line').textContent==='Running…')$('#line').textContent='Stopped'}
 }
 function render(){
   let f=events[at];if(!f)return
   $('#programTime').max=events.length-1;$('#programTime').value=at
   $('#line').textContent='Step '+(at+1)+' / '+events.length+' · line '+f.line
   $('#sourcePreview').innerHTML=source.split('\n').map((v,i)=>`<span class="${f.line===i+1?'hot':''}"><i>${i+1}</i>${html(v).replace(/\b(if|else|for|let|while|console|var|const)\b/g,'<b>$1</b>')}</span>`).join('')
   $('#sourcePreview').scrollTop=Math.max(0,($('#sourcePreview .hot')?.offsetTop||0)-100)
   $('#programDrawing').innerHTML=visualize({view:'cells',op:'write',data:f.vars.a,focus:f.active==null?[]:[f.active],note:'Program data'})
   $('#variables').textContent=JSON.stringify(f.vars)
   $('#output').textContent=f.output.join('\n')||'No output yet.'
   $$('#blocks [data-block]').forEach(b=>b.classList.toggle('hotblock',+b.dataset.block===f.line))
 }
 function run(){
   stop();$('#error').textContent=''
   events=[];at=0
   for(let id of ['#variables','#output','#programDrawing','#sourcePreview','#line'])$(id).textContent=''
   $('#programTime').max=0
   let data=nums($('#programData').value,80)
   source=getSource()
   worker=new Worker(new URL('./program-worker.js',import.meta.url),{type:'module'})
   $('#runtime').setAttribute('aria-busy','true');$('#line').textContent='Running…'
   timeout=setTimeout(()=>{stop();$('#error').textContent='Stopped after two seconds.'},2000)
   worker.onerror=()=>{stop();$('#error').textContent='Worker unavailable. Use a local HTTP server or GitHub Pages.'}
   worker.onmessage=e=>{
     stop()
     if(e.data.error){$('#error').textContent=e.data.error;return}
     events=e.data.events;at=events.length-1;render()
   }
   worker.postMessage({source,input:data})
 }
 on('execute',wrap(run));on('abort',()=>{stop();$('#error').textContent='Stopped.'})
 $('#programTime').oninput=e=>{stop();at=+e.target.value;render()}
 on('programPlay',()=>{if(timer){stop();return}if(!events.length)return;if(at>=events.length-1)at=0;render();timer=setInterval(()=>{if(at<events.length-1)at++;render();if(at===events.length-1)stop()},350)})
 on('programStep',()=>{stop();at=at>=events.length-1?0:at+1;render()})
 return {run,stop}
}
const runnerUI=()=>`<div class="row">${btn('execute','Run program','play','primary')}${btn('abort','Stop','close')}</div><p id="error" role="alert"></p>`
const outputUI=()=>`<div class="panel flow" id="runtime"><div class="between"><h3>Execution</h3><code id="line"></code></div>
 <div class="row">${btn('programPlay','Play / pause','play')}${btn('programStep','Step','next')}<input type="range" min="0" value="0" max="0" id="programTime" aria-label="Program step"></div>
 <div class="scroll" id="programDrawing"></div><small>Variables</small><code id="variables"></code><h3>Output</h3><pre id="output"></pre><h3>Source</h3><pre id="sourcePreview"></pre></div>`
function code(){
 show(base('Programming laboratory','Study examples in six languages or run the editable JavaScript subset. The worker accepts numbers, arrays, loops and conditions.','Programming',link('compose','Block composer','layers'))+
 `<div class="two"><div class="panel flow"><div class="form">${select('sample','Example',Object.entries(algorithms).map(([id,a])=>[id,a[0]]))}${select('language','Language',['JavaScript','C','C++','Java','Python','Pseudocode'])}</div>
 <div id="dataField">${input('programData','Input array a','8, 3, 7, 1, 5')}</div><textarea aria-label="Program editor" id="editorCode" spellcheck="false"></textarea>
 <div class="row">${btn('copyExample','Copy','code')}${btn('downloadExample','Export','download')}${btn('reloadExample','Reset','reset')}</div>
 <div id="controls">${runnerUI()}</div>
 <p id="exampleNote"></p>
 <details><summary>Supported syntax</summary><p>Use let, assignments, arithmetic, comparisons, if / else, while, for, braces, numeric variables, a[i], a.length, push, pop, shift, unshift and console.log(value). Variables share one scope. The preloaded arrays are a, stack and queue. Conditions yield 0 or 1. No browser APIs or imports. Runs stop at 3,000 steps or two seconds.</p></details></div>
 <div>${outputUI()}<div class="panel flow" id="study" hidden></div></div></div>`)
 const r=runner(()=>$('#editorCode').value)
 function change(){
   r.stop()
   let lang=$('#language').value,id=$('#sample').value,js=lang==='JavaScript'
   $('#editorCode').value=example(id,lang);$('#editorCode').readOnly=!js
   $('#runtime').hidden=$('#controls').hidden=$('#dataField').hidden=!js
   $('#study').hidden=js
   const result={bubble:'1, 3, 5, 7, 8',selection:'1, 3, 5, 7, 8',insertion:'1, 3, 5, 7, 8','linear-search':'2',sum:'24',reverse:'5, 1, 7, 3, 8'}
   $('#exampleNote').textContent=js?'The interpreter runs a teaching subset with local variables only. Scrub the result to inspect each line.':'Study example only. This browser does not compile '+lang+'.'
   $('#study').innerHTML=`<h3>Example result</h3><small>Input · [8, 3, 7, 1, 5]</small><code>${result[id]}</code><p>${labs[id]?.idea||'Swap opposite ends, moving inward until the pointers meet.'}</p>${link('lab/'+(id==='reverse'?'array':id),'Related lab','lab')}`
   if(js){$('#programData').value='8, 3, 7, 1, 5';r.run()}
 }
 $('#language').onchange=$('#sample').onchange=change
 on('reloadExample',change)
 on('copyExample',async()=>{try{await navigator.clipboard.writeText($('#editorCode').value);notice('Copied.')}catch{notice('Clipboard unavailable. Export the file instead.')}})
 on('downloadExample',()=>saveAs($('#language').value==='Java'?'Main.java':$('#sample').value+'.'+['js','c','cpp','java','py','txt'][$('#language').selectedIndex],$('#editorCode').value,'text/plain'))
 change();return r.stop
}
function compose(){
 const samples=['let i = 0;','let total = 0;','while (i < a.length) {','total += a[i];','i++;','}','console.log(total);','if (a[0] > a[1]) {','let tmp = a[0]; a[0] = a[1]; a[1] = tmp;','stack.push(a[0]);','let x = stack.pop();','queue.push(a[1]);','let y = queue.shift();']
 const labels=['Declare index','Declare sum','Loop','Read & add','Increment','End block','Output','Condition','Swap','Push','Pop','Enqueue','Dequeue']
 let blocks=samples.slice(0,7)
 show(base('Algorithm composer','Arrange and edit blocks. End every loop or condition with an End block. Run the sequence to animate it.','Visual programming',link('code','Code editor','code'))+
 `<div class="two"><div class="panel flow">${input('programData','Input array a','1, 2, 3, 4, 5')}<div class="row">${select('blockType','Block',labels)}${btn('append','Add block')}${ib('resetBlocks','Restore example','reset')}</div><div id="blocks" class="flow"></div>${runnerUI()}<div class="row">${btn('exportJS','JavaScript','download')}${btn('exportPseudo','Pseudocode','download')}</div><pre id="pseudo"></pre></div>${outputUI()}</div>`)
 const program=()=>blocks.join('\n'),r=runner(program)
 const pseudo=()=>program().replaceAll('let ','SET ').replaceAll('console.log','OUTPUT ').replaceAll('while','WHILE').replaceAll('if ','IF ').replaceAll('}', 'END').replaceAll('{','DO').replaceAll(';','').replaceAll(' = ',' ← ')
 let dragged
 function draw(){
   $('#blocks').innerHTML=blocks.map((s,i)=>`<div class="codeblock" draggable="true" data-block="${i+1}"><span>${i+1}</span><input aria-label="Instruction ${i+1}" value="${html(s)}" maxlength="180">${ib('up'+i,'Move up','chevron')}${ib('down'+i,'Move down','chevron')}${ib('remove'+i,'Remove','close')}</div>`).join('')
   $('#pseudo').textContent=pseudo()
   $$('#blocks .codeblock').forEach((el,i)=>{
     $('input',el).oninput=e=>{blocks[i]=e.target.value;$('#pseudo').textContent=pseudo()}
     const move=(a,b)=>{if(b>=0&&b<blocks.length){blocks.splice(b,0,blocks.splice(a,1)[0]);draw()}}
     on('up'+i,()=>move(i,i-1));on('down'+i,()=>move(i,i+1));on('remove'+i,()=>{blocks.splice(i,1);draw()})
     el.ondragstart=()=>dragged=i;el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.preventDefault();move(dragged,i)}
   })
 }
 on('append',()=>{if(blocks.length<40){blocks.push(samples[$('#blockType').selectedIndex]);draw()}})
 on('resetBlocks',()=>{blocks=samples.slice(0,7);draw();r.run()})
 on('exportJS',wrap(()=>saveAs('composition.js','let a = '+JSON.stringify(nums($('#programData').value,80))+', stack = [], queue = [];\n'+program(),'text/javascript')))
 on('exportPseudo',()=>saveAs('composition.txt',pseudo(),'text/plain'))
 draw();r.run();return r.stop
}
