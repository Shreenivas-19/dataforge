import {labs,groups,range,execute,random} from './core.js'
import {$,$$,html,ib,btn,link,select,modal,on,show,row,base,prefs,progress,persist,score,table,saveAs,notice} from './ui.js'
export const learnPages={learn,classroom,dashboard,history:timeline,glossary:dictionary}
export const glossary=[
 ['Algorithm','ಕ್ರಮವಿಧಿ','A sequence of steps that solves a problem.'],
 ['Data','ದತ್ತಾಂಶ','Facts encoded for processing.'],
 ['Bit','ದ್ವಿಮಾನ ಅಂಕೆ','One binary digit, 0 or 1.'],
 ['Memory','ಸ್ಮರಣೆ','Storage where a program keeps its data.'],
 ['Address','ವಿಳಾಸ','A location identifier in memory.'],
 ['Pointer','ಸೂಚಕ','A value representing an address.'],
 ['Array','ಸರಣಿ','An indexed collection, typically stored in adjacent slots.'],
 ['Index','ಸೂಚ್ಯಂಕ','The position of an item, starting from 0 here.'],
 ['Linked list','ಸಂಪರ್ಕಿತ ಪಟ್ಟಿ','Nodes connected by references.'],
 ['Node','ಗಂಟು','One unit of data and connections.'],
 ['Stack','ರಾಶಿ','Last in, first out.'],
 ['Queue','ಸರದಿ ಸಾಲು','First in, first out.'],
 ['Tree','ವೃಕ್ಷ','A connected, acyclic undirected graph, often organized from a root.'],
 ['Root','ಮೂಲ','The starting node of a rooted tree.'],
 ['Graph','ಗ್ರಾಫ್','Vertices connected by edges.'],
 ['Edge','ಅಂಚು','A connection between vertices.'],
 ['Search','ಹುಡುಕಾಟ','Locate a requested value.'],
 ['Sorting','ವಿಂಗಡಣೆ','Arrange items by a chosen rule.'],
 ['Recursion','ಪುನರಾವರ್ತಿತ ಸ್ವಯಂ ಕರೆ','Solving a problem by calling the same procedure on smaller cases.'],
 ['Complexity','ಸಂಕೀರ್ಣತೆ','How work or storage changes as the input grows.'],
 ['Hash collision','ಹ್ಯಾಶ್ ಘರ್ಷಣೆ','Two different keys map to the same bucket.'],
 ['Traversal','ಕ್ರಮಬದ್ಧ ಭೇಟಿ','Visit the elements of a structure systematically.']
]
function dictionary(){
 show(base('Glossary · ಕನ್ನಡ','English computer science terms with short Kannada meanings.','Quick reference')+
 `<div class="panel flow"><input type="search" id="term" aria-label="Find a term" placeholder="Search in English or ಕನ್ನಡ"><label class="row"><input id="kannada" type="checkbox" checked> Show Kannada</label><div id="terms"></div></div>`)
 function draw(){
   let q=$('#term').value.trim().toLowerCase(),kn=$('#kannada').checked
   $('#terms').innerHTML=table(kn?['English','ಕನ್ನಡ','Meaning']:['Term','Meaning'],glossary.filter(t=>t.join(' ').toLowerCase().includes(q)).map(t=>kn?t:[t[0],t[2]]))
 }
 $('#term').oninput=$('#kannada').onchange=draw;draw()
}
const paths={
 Beginner:['bits','array','dynamic-array','linked','stack','queue','linear-search','binary','bubble'],
 Intermediate:['factorial','fib','binary-tree','bst','chaining','minheap','bfs','dfs','merge','quick'],
 Advanced:['avl','rb','dijkstra','kruskal','memo','knapsack','lcs','queens','bplus','segment','bound-pack']
}
const teaching={
 linear:['A class register has numbered rows. A queue at a counter has a front and a rear.','Trace a three-item example on paper. Mark which slot or link changes first.','An index is a position. A value can appear at several positions.','What index refers to the first item?','0','1','The last index'],
 trees:['A college directory branches into departments and courses.','Compare the height before and after inserting one key. Trace the path from the root.','Heap order only compares parents with children. It does not sort an entire level.','How many edges connect n nodes in a tree?','n − 1','n','n + 1'],
 sort:['Sort examination marks. Two students can have the same mark.','Try 44, 12, 44, 7. Watch the two records with key 44.','Fewer swaps need not imply fewer comparisons.','What does a stable sort preserve?','Relative order of equal keys','All original positions','The first element'],
 graph:['Road junctions are vertices. Travel time can be an edge weight.','Change one weight. Compare the visited order and selected edges.','A minimum-hop path can have a high travel cost.','Which structure serves the BFS frontier?','FIFO queue','LIFO stack','Search tree'],
 search:['Look for a roll number in a register. First decide if the numbers are in order.','Try a target at the end and then one above the maximum. Compare inspections.','A sorted-input method can discard a real match on unordered data.','Which search needs ordered keys?','Binary search','Linear search','Hash lookup'],
 memory:['A byte is like eight switches. Each switch contributes a different weight.','Enter 8, then 9. Identify the bit that changes.','The largest unsigned byte is 255. There are 256 possible values including zero.','How many bits form a byte?','8','4','16'],
 hash:['Imagine sorting library cards into a fixed set of drawers.','Repeat an input key. Watch whether an existing record changes.','A matching bucket does not prove the keys are equal.','What happens when two keys choose the same bucket?','A collision','A stack overflow','A tree rotation'],
 recurse:['A student asks the next student to finish a smaller task, then waits for the reply.','Reduce the stack limit to 2. Restore it and find the first return event.','Always make progress toward a reachable base case.','What ends a chain of recursive calls?','A base case','A larger argument','A new array'],
 dynamic:['Reuse a solved part of a timetable when planning a larger one.','Find the first cell that depends on a previous answer. Change one input and compare it.','A cell must be computed after its dependencies.','Why keep a table?','To reuse earlier answers','To sort every input','To prevent all loops'],
 strings:['Search a library catalogue for a repeated part of a title.','Try text ABABA with pattern ABA. Look for overlapping starts.','A match can overlap the previous one.','How many times does ABA occur in ABABA?','2','1','3'],
 advanced:['An index trades extra storage for faster queries.','Change one input. Compare which entries need to be recomputed.','A fast query can require expensive preprocessing.','Which cost belongs in a full comparison?','Build time and query time','Only query time','Only display time'],
 design:['Plan tasks under a time limit. A locally attractive choice may block a better schedule.','Change one constraint. Compare the accepted and rejected choices.','A greedy choice needs a correctness argument.','When may a branch be pruned?','When it cannot improve the answer','Whenever it is long','After the first choice']
}
const custom={
 array:['Use student roll numbers in a row of fixed seats.','Insert 45 at index 1. Repeat at the end and compare shifts.','Writing the new value first overwrites a student’s number.','In a five-item array, how many shifts does insertion at index 1 require?','4','1','5'],
 linked:['Each student has a slip bearing the next student’s address.','Insert a node at index 2. Pause after connecting its next field.','Keep the old next reference until the new node points to it.','What links two nodes?','A reference','Equal values','Adjacent addresses'],
 stack:['Use browser Back to undo the latest visit.','Push 45 after 14, 32, 21. Predict the next pop.','Popping an empty stack causes underflow.','Push 9 and then 4. What is popped first?','4','9','Both'],
 queue:['Three passengers reach a KSRTC counter in order.','Load Dequeue with 11, 22, 33. Compare with Pop in the Stack lab.','Rear insertion does not change who arrived first.','Who is served first in a FIFO queue?','The earliest arrival','The highest value','The last arrival'],
 avl:['Think of an index that must avoid becoming a long line.','Build 30, 10, 20 and pause before each rotation. Try 30, 20, 10 next.','In a zigzag, rotate the child before the parent.','Which imbalance follows insertion of 30, 10, 20?','LR','LL','RR'],
 binary:['Find roll 34 in an ordered attendance register.','Set the target to 35 and follow low, mid and high until the window closes.','After a mismatch exclude mid from the new interval.','Which value should become low if a[mid] is too small?','mid + 1','mid','mid − 1'],
 dijkstra:['Choose a bus route by total minutes.','Reduce the weight of 2 → 4 to 1. Compare the final path.','A negative edge can invalidate an already finalized distance.','Which vertex is settled next?','Smallest tentative distance','Largest weight','Latest discovery']
}
export function guide(id){
 const d=labs[id],a=custom[id]||teaching[d.group],answers=a.slice(4).map((s,i)=>[s,i])
 const example=execute(id).frames,mid=Math.min(example.length-1,Math.max(1,Math.floor(example.length/2)))
 const prompt='Start with the default input. Pause at step '+(mid+1)+' of '+example.length+'. Predict the next change and check it with Next.'
 answers.unshift(answers.pop())
 modal(d.name+' · lesson',`<p>${d.idea}</p><h3>Picture it</h3><p>${a[0]}</p><h3>Guided experiment</h3><p>${a[1]}</p><code>${html(d.cost)}</code><details><summary>Walk through the default run</summary><p>${prompt}</p><p>${html(example[mid].note)}</p></details><h3>Common mistake</h3><p>${a[2]}</p><h3>${a[3]}</h3><div class="row">${answers.map(([s,i])=>btn('a'+i,s)).join('')}</div><p id="feedback"></p><small>Mini challenge · Predict the next event correctly three times. Inspect Code to check your answer.</small>${link('lab/'+id+'/predict','Try the challenge','brain','primary')}`)
 let scored=false
 answers.forEach(([s,i])=>on('a'+i,()=>{if(!scored)score(!i);scored=true;$('#feedback').textContent=(!i?'Correct. ':'Answer · '+a[4]+'. ')+a[2]}))
}
function learn(){
 show(base('Learning paths','Finish the timeline of a lab to record its completion. Open Lesson inside a lab for the guided activity and a quiz.','Self-paced study',link('dashboard','My progress','chart'))+`<div class="grid3">${Object.entries(paths).map(([name,ids])=>`<section class="panel flow"><h2>${name}</h2><small>${ids.filter(id=>progress.done.includes(id)).length} of ${ids.length} complete</small>${ids.map(id=>row(labs[id].name,labs[id].cost,'lab/'+id,progress.done.includes(id)?'check':'lab')).join('')}${name==='Beginner'?link('memory','Try simulated RAM','layers'):name==='Intermediate'?link('complexity','Study growth rates','chart'):link('challenges','Try challenges','trophy')}</section>`).join('')}</div>`)
}
const presets=[
 ['array','Exam marks','Insert a new mark between two existing marks.'],
 ['linked','Pointer changes','Follow references during node insertion.'],
 ['stack','Undo a change','See the last item leave first.'],
 ['queue','KSRTC queue','Compare the arrival and service order.'],
 ['binary-tree','College folders','Visit a binary tree in order.'],
 ['binary','Roll number lookup','Find a student by a sorted roll number.'],
 ['bubble','First sorting pass','Track a high mark moving right.'],
 ['bfs','Campus paths','Find nearby buildings first.'],
 ['avl','Balanced library index','Inspect height and rotations.'],
 ['dijkstra','Bus connections','Minimize travel time instead of hops.']
]
function classroom(){
 show(base('Classroom mode','Open a demonstration with large explanations and manual stepping. Press Space to play or use the left and right keys.','Teaching studio',link('glossary','ಕನ್ನಡ glossary','book'))+
 `<div class="row">${btn('quiz','Quick quiz','brain','primary')}${btn('worksheet','Worksheet','book')}${btn('answerKey','Answer key','check')}${btn('randomDemo','Random demo','shuffle')}${link('race','Sorting race','bolt')}${link('complexity','Time complexity','chart')}${link('memory','Pointers & RAM','layers')}</div>
 <div class="two help">${presets.map(([id,title,desc])=>row(title,desc,'lab/'+id+'/class','class')).join('')}</div>`)
 on('quiz',()=>guide(presets[Math.floor(Math.random()*presets.length)][0]))
 on('randomDemo',()=>location.hash='lab/'+['array','stack','queue','bubble','binary'][Math.floor(Math.random()*5)]+'/class/random')
 function sheet(answers){
   const tasks=[['Insert 45 at index 2 of [10, 20, 30, 40]. How many shifts?', '2 shifts. [10, 20, 45, 30, 40]'],
   ['Push 7, 9 and 2. Pop twice. What remains?', '7'],['Arjun, Meera and Rani join a KSRTC queue. A passenger leaves from the front. Who is next?', 'Meera'],
   ['Search for roll 19 in [4, 8, 15, 19, 28] using binary search. List the midpoint indices.', '2 then 3, using the lower midpoint.'],
   ['Build a BST from 8, 4, 12, 2, 6. Give its inorder traversal.', '2, 4, 6, 8, 12'],
   ['Why does a linked list need a reference to the next node?', 'The next node can live at a separate address.'],
   ['Sort [7, 4, 8, 2] for one forward bubble pass.', '[4, 7, 2, 8]'],
   ['A hospital queue has priorities 2, 7 and 4. Highest number first. What is the service order?', '7, 4, 2'],
   ['How many visits do two nested loops of size 12 make?', '144 visits'],
   ['Find the shortest path from A to C if AB = 2, BC = 3 and AC = 7.', 'A → B → C, cost 5']]
   modal(answers?'Answer key':'Data structures worksheet',`<p>Name ____________________ &nbsp; Roll __________</p><ol class="sheet">${tasks.map(([q,a])=>`<li>${q}${answers?'<p>'+a+'</p>':'<br>_____________________________'}</li>`).join('')}</ol>${btn('printSheet','Print / save as PDF','download','primary')}`,'paper')
   on('printSheet',()=>window.print())
 }
 on('worksheet',()=>sheet(false));on('answerKey',()=>sheet(true))
}
function dashboard(){
 let now=new Date(),day=Math.floor((now.getTime()-now.getTimezoneOffset()*60000)/86400000),streak=0
 if(!progress.days.includes(day))day--
 while(progress.days.includes(day--))streak++
 let list=Object.values(paths).flat().filter(id=>!progress.done.includes(id))
 const stat=(v,name)=>`<section class="panel"><h2>${v}</h2><p>${name}</p></section>`
 const awards=[['linked','Pointer Master'],['stack','Stack Architect'],['avl','Tree Explorer'],['bfs','Graph Navigator'],['merge','Sorting Scientist'],['binary','Search Specialist'],['debug','Debugging Detective']]
 show(base('My progress','Lab completions, answers and experiments are stored in this browser.','Learning dashboard',btn('progressExport','Export progress','download'))+
 `<div class="grid4">${stat(progress.done.length,'Completed labs')}${stat(progress.total?Math.round(100*progress.correct/progress.total)+'%':'—','Quiz accuracy')}${stat(streak,'Study days in a row')}${stat(progress.saved.length,'Saved experiments')}</div>
 <div class="two help"><section class="panel flow"><h3>Saved experiments</h3>${progress.saved.map((v,i)=>row(labs[v.id].name,'Step '+(v.step+1)+' · '+html(v.date),'lab/'+v.id+'/saved/'+i,'save')).join('')||'<p>Use the save button in a lab to keep a run here.</p>'}<h3>Recently visited</h3>${progress.recent.map(id=>row(labs[id].name,labs[id].cost,'lab/'+id)).join('')||link('explore','Explore modules','layers')}</section>
 <section class="panel flow"><h3>Suggested next</h3>${list.slice(0,3).map(id=>row(labs[id].name,labs[id].idea,'lab/'+id)).join('')||link('challenges','Challenges','trophy')}
 ${prefs.badges?'<h3>Achievements</h3>'+awards.map(([id,title])=>`<p>${progress.done.includes(id)||progress.wins.includes(id)?'✓ ':'○ '}${title} · ${labs[id]?.name||'Repair a bug'}</p>`).join(''):''}
 <details><summary>Completed labs</summary>${progress.done.map(id=>row(labs[id].name,'Replay','lab/'+id,'check')).join('')||'No completed labs yet.'}</details></section></div>`)
 on('progressExport',()=>saveAs('dataforge-progress.json',progress))
}
function timeline(){
 const history=[
 ['1843','Ada Lovelace','Her notes on the Analytical Engine described steps for calculating Bernoulli numbers.','compose','https://www.computerhistory.org/babbage/history'],
 ['1936','Alan Turing','He described a mathematical machine that follows rules to read and write symbols.','code','https://computerhistory.org/events/csirac-one-only-intact/'],
 ['1945','John von Neumann','His EDVAC draft described a computer architecture with memory for instructions and data.','memory','https://archive.computerhistory.org/resources/text/Knuth_Don_X4100/PDF_index/k-8-pdf/k-8-u2593-Draft-EDVAC.pdf'],
 ['1952','Grace Hopper','She completed A-0 for UNIVAC I, an early step in the history of compilers.','code','https://www.computerhistory.org/timeline/1952/'],
 ['1959','Edsger Dijkstra','He published a method for finding a shortest path in a weighted graph.','lab/dijkstra','https://www.cs.cornell.edu/courses/cs2110/2017sp/online/shortestPath/1959dijkstra.pdf'],
 ['1962','Tony Hoare','His paper in The Computer Journal described Quicksort, a partition-based method.','lab/quick','https://doi.org/10.1093/comjnl/5.1.10'],
 ['1962','Robert Floyd','Algorithm 97 described a method for finding shortest paths between all pairs of vertices.','lab/floyd','https://gtl.csa.iisc.ac.in/dsa/node164.html'],
 ['1968','Donald Knuth','The first volume of The Art of Computer Programming brought fundamental algorithms and their analysis together.','complexity','https://cs-faculty.stanford.edu/~knuth/brochure.pdf']
 ]
 show(base('Algorithm time machine','Explore a milestone, then try a related modern experiment. Source links require an internet connection.','History')+`<div class="two">${history.map(([year,name,desc,url,ref])=>`<div class="panel flow"><span class="over">${year}</span><h2>${name}</h2><p>${desc}</p><div class="row">${link(url,'Try experiment','lab')}<a class="btn plain" href="${ref}" target="_blank" rel="noopener noreferrer">Read source</a></div></div>`).join('')}</div>`)
}
