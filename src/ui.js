import {labs,groups,random,range} from './core.js'
export const $=(sel,el=document)=>el.querySelector(sel)
export const $$=(sel,el=document)=>[...el.querySelectorAll(sel)]
export const html=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M18 6 6 18',chevron:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 lab:'M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8M10 17h.3',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 cube:'m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 play:'M6 4v16l13-8z',pause:'M8 5v14M16 5v14',back:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
 reset:'M3 4v6h6M4 9a8.5 8.5 0 1 1 1.5 9',reverse:'M19 5v14L6 12z',loop:'M4 11V9q0-4 4-4h12l-3-3M20 13v2q0 4-4 4H4l3 3M17 8l3-3M7 16l-3 3',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',star:'m12 3 2.9 5.9L21 10l-4.5 4.3 1.1 6.2L12 17.6l-5.6 2.9 1.1-6.2L3 10l6.1-1.1z',
 chart:'M4 20v-6M10 20V8M16 20V4M22 20V11',dash:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 brain:'m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7zM20 1v5m-2.5-2.5h5',
 globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 class:'M2 4h20v13H2zM12 17v5M7 22h10M5 13l4-4 4 3 5-5',
 gear:'M10 3l.5-1h3L14 4l2.2 1 2.3-.8 1.8 1.9-.7 2.4.9 2.1L22 11v3l-2 .6-1 2.3.8 2-2 1.9-2.2-.9-2 .7-.6 1.4h-3L9 20l-2-1-2 .8-1.8-2 .9-2.1L3 13.5 2 13v-3l2-.7L5 7l-.8-2 2-1.8 2 .9 2-.6zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 5 0 1 1 16 0v2',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',compass:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
 trophy:'M7 3h10v7a5 5 0 1 1-10 0zM7 5H3q0 7 5 7M17 5h4q0 7-5 7M12 15v5M7 21h10',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 shuffle:'M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
 layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',check:'m4 12 5 5L20 6',
 clock:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M12 6v6l4 2'
}
export const icon=(key,w=19)=>key?`<svg class="icon" width="${w}" height="${w}" viewBox="0 0 24 24" fill="${['play','reverse'].includes(key)?'currentColor':'none'}" stroke="currentColor" stroke-width="${key==='pause'?3:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]||paths.cube}"/></svg>`:''
export const btn=(id,label,ic='',cl='')=>`<button type="button" id="${id}" class="btn ${cl}">${icon(ic)}${label}</button>`
export const ib=(id,label,ic,cl='')=>`<button type="button" id="${id}" title="${label}" aria-label="${label}" class="ib ${cl}">${icon(ic,20)}</button>`
export const link=(url,label,ic='',cl='')=>`<a href="#${url}" class="btn ${cl}">${icon(ic)}${label}</a>`
export const opts=(arr,current)=>arr.map(v=>{let [val,label]=Array.isArray(v)?v:[v,v];return `<option value="${html(val)}" ${String(current)===String(val)?'selected':''}>${html(label)}</option>`}).join('')
export const select=(id,label,arr,current)=>`<label>${label}<select id="${id}">${opts(arr,current)}</select></label>`
export const input=(id,label,value,type='text',pass='')=>`<label>${label}<input id="${id}" type="${type}" value="${html(value)}" ${pass}></label>`
export const base=(title,sub,tag='Dataforge',actions='')=>`<div class="heading"><div><span class="over">${tag}</span><h1>${title}</h1><p>${sub}</p></div><div class="row">${actions}</div></div>`
export const row=(title,sub,url,ic='lab')=>`<a class="rowlink" href="#${url}">${icon(ic,22)}<div><b>${title}</b><small>${sub}</small></div>${icon('right',16)}</a>`
export function show(markup,cl='page'){const main=$('main');main.className=cl;main.innerHTML=markup}
export function modal(title,body,cl=''){
 let d=$('#modal');d.className=cl
 d.innerHTML=`<div class="between"><h2 id="dialogTitle">${title}</h2>${ib('closeModal','Close','close')}</div>${body}`
 $('#closeModal').onclick=()=>d.close()
 if(!d.open)d.showModal()
}
export function on(id,f){const el=document.getElementById(id);if(el)el.onclick=f}
let timer
export function notice(s){$('#notice').textContent=s;$('#notice').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('#notice').classList.remove('on'),3600)}
export function saveAs(name,content,type='application/json'){
 let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(content instanceof Blob?content:new Blob([typeof content==='string'?content:JSON.stringify(content,null,2)],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function readStore(k,fallback){try{return JSON.parse(localStorage.getItem('df.'+k))??fallback}catch{return fallback}}
export function persist(k,v){try{localStorage.setItem('df.'+k,JSON.stringify(v));return true}catch{notice('Local storage unavailable. Export your work to keep it.');return false}}
export const prefs=readStore('settings',{theme:'Midnight Laboratory',size:16,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,quality:'Automatic',volume:15,audio:false,style:'sine',filter:'All',cb:false,badges:true})
export const progress=readStore('progress',{recent:[],done:[],correct:0,total:0,saved:[],days:[],wins:[]})
export function track(id,done=false){
 if(id)progress.recent=[id,...progress.recent.filter(x=>x!==id)].slice(0,10)
 if(done&&!progress.done.includes(id))progress.done.push(id)
 const now=new Date(),key=Math.floor((now.getTime()-now.getTimezoneOffset()*60000)/86400000)
 if(!progress.days.includes(key))progress.days.push(key)
 persist('progress',progress)
}
export function score(right){progress.total++;if(right)progress.correct++;track()}
export const names=g=>Object.values(labs).filter(x=>x.group===g).map(x=>[x.id,x.name])
export function wrap(fn,where='#error'){
 return (...args)=>{const el=$(where);if(el)el.textContent='';try{return fn(...args)}catch(e){if(el)el.textContent=e.message;else notice(e.message)}}
}
export const table=(head,rows)=>`<div class="scroll"><table><thead><tr>${head.map(v=>'<th>'+html(v)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(s=>'<td>'+html(s)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`

