import {range} from './core.js'
import {html,prefs,$,saveAs,notice} from './ui.js'
const val=(x)=>x==null?'·':String(x)
const text=(x,y,v,c='var(--ink)',sz=16,other='')=>`<text x="${x}" y="${y}" fill="${c}" font-family="DM,monospace" text-anchor="middle" dominant-baseline="central" font-size="${sz}" ${other}>${html(val(v))}</text>`
const rect=(x,y,w,h,c,fill='var(--panel)',r=8,sw=1.6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" stroke="${c}" fill="${fill}" stroke-width="${sw}"/>`
const circ=(x,y,r,c,fill='var(--panel)',sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`
const path=(d,c,sw=2,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" ${extra}/>`
const soft=(c,q=16)=>`color-mix(in srgb,${c} ${q}%,var(--panel))`
export function opColor(op){
 return 'var(--'+(op==='done'?'green':['reject','error','collision'].includes(op)?'red':op==='compare'?'orange':['swap','shift','link','rotate','write','update'].includes(op)?'purple':op==='start'?'blue':'yellow')+')'
}
function tone(f,i){
 if(f.focus.includes(i))return opColor(f.op)
 if(f.finished?.includes(i)||f.op==='done'&&!f.focus.length&&!f.window)return 'var(--green)'
 if(f.window&&(i<f.window[0]||i>f.window[1]))return 'var(--line)'
 return 'var(--blue)'
}
const group=(i,inner,movable=false)=>`<g data-index="${i}" ${movable?'class="movable"':''}>${inner}</g>`
const makeSvg=(w,h,body,label)=>`<svg class="diagram" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${html(label)}" viewBox="0 0 ${w} ${h}" style="min-width:${Math.min(w,Math.max(270,w*.7))}px;max-height:${Math.max(h,310)}px"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>${body}</svg>`
export function visualize(f,style='',positions={}){
 const a=f.data,n=a.length,type=style||f.view
 let body='',w=760,h=324;const narrow=globalThis.innerWidth<=620
 if(!n&&!f.capacity)return makeSvg(w,h,text(380,158,'Empty structure','var(--muted)',20),f.note)
 if(['bars','dots','horizontal','tiles'].includes(type)){
   let lo=Math.min(0,...a),hi=Math.max(0,...a),span=hi-lo||1
   let hori=type==='horizontal'
   if(hori)h=Math.max(300,n*34+44)
   else{
     const digits=Math.max(1,...a.map(v=>val(v).length))
     w=Math.max(narrow?422:w,n*Math.max(38,digits*11+10)+56)
   }
   const dx=(w-56)/n,dy=(h-42)/n,zero=37+hi/span*228
   if(type==='bars'||type==='dots')body+=path(`M16 ${zero}H${w-16}`,'var(--line)')
   a.forEach((v,i)=>{
     const x=28+dx*(i+.5),c=tone(f,i),y=zero-228*v/span,len=Math.max(3,Math.abs(y-zero)),bw=Math.min(dx*.73,72),on=f.focus.includes(i),tag=f.records?String.fromCharCode(65+f.records[i]%26)+(f.records[i]>=26?2:''):''
     let s=''
     if(hori){
       let ly=20+(i+.5)*dy
       s=rect(86+(Math.min(0,v)-lo)/span*570,ly-10,Math.max(2,Math.abs(v)*570/span),20,c,soft(c,54),5)+text(42,ly,v,c,16)+text(708,ly,i+' '+tag,'var(--muted)',14)
     }else{
       const place=type==='tiles'?140:y+(v<0?17:-17)
       if(type==='bars')s=rect(x-bw/2,Math.min(y,zero),bw,len,c,soft(c,on?70:39),Math.min(7,len/2),on?2.8:1.6)
       else if(type==='dots')s=circ(x,y,7,c,c)
       else s=rect(x-bw/2,103,bw,76,c,soft(c,20+Math.round((v-lo)*65/span)))
       s+=text(x,place,v,on?c:'var(--ink)',n>15?13:18)+text(x,304,i+(tag?'·'+tag:''),on?c:'var(--muted)',13)
       if(on)s+=text(x,282,'▲',c,12)
     }
     body+=group(i,s)
   })
 }else if(type==='ring'){
   const m=Math.max(1,f.capacity??n,n),r=Math.max(116,m*10)
   w=Math.max(narrow?410:w,r*2+152);h=2*r+114
   for(let i=0;i<m;i++){
     const angle=i*2*Math.PI/m,x=w/2+r*Math.sin(angle),y=h/2-r*Math.cos(angle),c=tone(f,i)
     body+=group(i,circ(x,y,24,c,soft(c))+text(x,y,a[i])+text(x,y-34,`${i} ${f.labels?.[i]||''}`,c,14))
   }
   body+=text(w/2,h/2,'mod '+m,'var(--accent)',20)
 }else if(type==='stack'){
   let m=Math.max(3,n);h=Math.max(296,m*48+84)
   body+=path(`M236 26V${h-28}H524V26`,'var(--muted)',3)
   a.forEach((v,i)=>{
     let y=h-75-i*48,c=tone(f,i)
     body+=group(i,rect(245,y,270,41,c,soft(c,26))+text(380,y+21,v,undefined,String(v).length>20?12:18)+(i===n-1?text(568,y+21,'TOP',c):''))
   })
 }else if(type==='hash'){
   h=Math.max(300,n*46+32)
   a.forEach((v,i)=>{
     let y=16+i*46,c=tone(f,i),count=f.counts[i]
     body+=group(i,text(55,y+18,i,'var(--muted)')+rect(90,y,462,36,c,soft(c))+text(322,y+18,v??'empty',v==null?'var(--muted)':'var(--ink)',Math.max(8,Math.min(16,700/val(v).length)))+rect(581,y+7,1+110*count/Math.max(1,...f.counts),22,c,soft(c,65),4)+text(714,y+18,count,c,14))
   })
 }else if(type==='list'){
   let ns=f.nodes,cols=Math.min(5,n);w=Math.max(760,cols*168+50);h=Math.max(296,Math.ceil(n/cols)*162+82)
   let pt=ns.map((z,i)=>positions[i]||[w/2+((i%cols)-(cols-1)/2)*168,Math.ceil(n/cols)===1?h/2:106+Math.floor(i/cols)*162])
   ns.forEach((z,i)=>{
     for(let field of f.dbl?['next','prev']:['next']){
       let to=ns.findIndex(x=>x.id===z[field]);if(to===-1)continue
       let [x,y]=pt[i],[u,v]=pt[to],sign=field==='next'?1:-1
       let d=`M${x+65*sign} ${y-sign*9} L${u-67*sign} ${v-sign*9}`
       if(i===to||Math.sign(u-x)!==sign||Math.abs(u-x)>230||v!==y)d=`M${x} ${y+26*sign} C${x+90} ${y+120*sign} ${u-70} ${v+120*sign} ${u} ${v+28*sign}`
       body+=path(d,sign===1?'var(--accent)':'var(--purple)',2,'marker-end="url(#arrow)"')
     }
   })
   ns.forEach((z,i)=>{
     let [x,y]=pt[i],c=tone(f,i),tag=[f.head===z.id?'HEAD':'',f.tail===z.id?'TAIL':''].filter(Boolean).join(' · ')
     let s=rect(x-64,y-27,128,54,c,soft(c,15))+text(x,y-10,z.v,c,18)+text(x,y+12,(f.dbl?'←'+(z.prev??'∅')+'   ':'')+'→'+(z.next??'∅'),'var(--ink)',14)
     s+=text(x,y-43,tag,c,13)+text(x,y+47,`#${z.id} · 0x${(4096+32*((z.id*13)%31)).toString(16)}`,'var(--muted)',13)
     body+=group(i,s,true)
   })
 }else if(type==='tree'||type==='graph'){
   let edges=f.edges??[],pts=[],tree=type==='tree',r=tree?23:25
   if(tree){
     const kids=range(n,()=>[]),parents=new Set()
     edges.forEach(([u,v])=>{kids[u].push(v);parents.add(v)})
     let next=0,depth=0,maxWidth=Math.min(220,Math.max(64,...a.map(v=>val(v).length*10+28)))
     function layout(i,d){
       depth=Math.max(depth,d)
       let xs=kids[i].map(j=>layout(j,d+1))
       let x=xs.length?(xs[0]+xs.at(-1))/2:next++
       if(xs.length===1&&f.sides&&typeof f.sides[kids[i][0]]==='number'&&f.sides[kids[i][0]]<2){
         x+=f.sides[kids[i][0]]===0?.32:-.32
       }
       pts[i]=[x,d];return x
     }
     a.forEach((v,i)=>{if(!parents.has(i))layout(i,0)})
     let left=Math.min(0,...pts.map(v=>v[0])),right=Math.max(next-1,...pts.map(v=>v[0]))
     next=right-left+1
     w=Math.max(narrow?420:w,next*(maxWidth+20)+70,f.dual?n*43+60:0);h=Math.max(270,depth*98+110)+(f.dual?82:0)
     pts=pts.map(([x,y],i)=>positions[i]||[35+(x-left+.5)*(w-70)/next,48+y*98])
     if(f.dual){
       w=Math.max(w,n*43+60)
       a.forEach((v,i)=>{let x=w/2+(i-(n-1)/2)*43;body+=rect(x-20,h-67,40,36,tone(f,i),soft(tone(f,i)),4)+text(x,h-49,v)+text(x,h-18,i,'var(--muted)',13)})
     }
   }else{
     h=n>10?545:415
     pts=range(n,i=>positions[i]||[w/2+(n>1?290:0)*Math.sin(i*2*Math.PI/n),h/2-(n>1?h/2-62:0)*Math.cos(i*2*Math.PI/n)])
   }
   edges.forEach(([u,v,weight],k)=>{
     let [x,y]=pts[u],[X,Y]=pts[v],len=Math.hypot(X-x,Y-y)||1,a=(X-x)/len,b=(Y-y)/len
     let active=f.edge===k,picked=f.selected?.includes(k),col=active?opColor(f.op):picked?'var(--green)':'var(--muted)'
     const dx=f.directed&&edges.some(([i,j])=>u===j&&v===i)?34:0
     let d=u===v?`M${x-12} ${y-20}c-65 -47 88 -47 25 0`:`M${x} ${y} Q${(x+X)/2-b*dx} ${(y+Y)/2+a*dx} ${X-a*(r+3)-b*dx*.17} ${Y-b*(r+3)+a*dx*.17}`
     body+=path(d,col,active||picked?3.6:1.7,f.directed?'marker-end="url(#arrow)"':'')
     if(weight!==undefined){
       let cx=(x+X)/2-b*dx*.55,cy=(y+Y)/2+a*dx*.55-(u===v?50:0)
       body+=rect(cx-15,cy-11,30,22,'none','var(--panel)',5)+text(cx,cy,weight,col,14)
     }
   })
   a.forEach((v,i)=>{
     let [x,y]=pts[i],c=tone(f,i),red=f.colors?.[i]==='red',black=f.colors?.[i]==='black',fill=red?'#a12143':black?'#090a10':soft(c,24)
     const bw=Math.min(220,Math.max(54,val(v).length*10+22))
     let s=val(v).length>3?rect(x-bw/2,y-21,bw,42,c,fill):circ(x,y,r,c,fill,f.focus.includes(i)?4:2)
     s+=text(x,y,v,red||black?'white':'var(--ink)',Math.min(18,300/val(v).length))
     if(f.labels?.[i]!=null&&f.labels[i]!==''){
       const pad=String(f.labels[i]).length*4.5+4
       s+=rect(x-pad,y+28,2*pad,20,'none','var(--bg)',4)+text(x,y+38,f.labels[i],c,14)
     }
     if(f.focus.includes(i))s+=text(x,y-r-12,'▼',c,12)
     body+=group(i,s,true)
   })
 }else{
   const cap=Math.max(n,f.capacity||0),cols=f.cols||Math.min(narrow?6:10,cap),rows=Math.ceil(cap/cols),dx=Math.max(61,Math.min(112,(narrow?372:700)/cols),...a.map(v=>Math.min(182,val(v).length*10+16))),dy=f.cols?54:84
   w=Math.max(narrow?380:w,cols*dx+(narrow?30:56));h=Math.max(262,rows*dy+45)
   for(let i=0;i<cap;i++){
     const x=w/2+(i%cols-(cols-1)/2)*dx,y=h/2+(Math.floor(i/cols)-(rows-1)/2)*dy,c=tone(f,i),vac=a[i]==null
     let s=rect(x-dx/2+3,y-24,dx-6,48,vac?'var(--line)':c,soft(c,vac?3:19),7,f.focus.includes(i)?3:1.5)+text(x,y,a[i],vac?'var(--muted)':'var(--ink)',Math.min(20,dx*1.35/val(a[i]).length))
     if(!f.cols)s+=text(x,y+39,f.labels?.[i]||i,'var(--muted)',14)
     if(!f.cols&&f.focus.includes(i))s+=text(x,y-38,'▼',c,13)
     body+=group(i,s)
   }
 }
 return makeSvg(w,h,body,`${f.note} ${a.map(val).join(', ')}`)
}
export function draggable(el,positions,draw){
 let drag=null
 el.onpointerdown=e=>{
   let item=e.target.closest('.movable');if(!item)return
   e.preventDefault();drag=+item.dataset.index;el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
   if(drag===null)return
   let svg=$('svg',el),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),b=svg.viewBox.baseVal
   positions[drag]=[Math.max(40,Math.min(b.width-40,p.x)),Math.max(45,Math.min(b.height-50,p.y))]
   draw()
 }
 el.onpointercancel=el.onpointerup=()=>{drag=null}
}
export function downloadSvg(svg,name,png=false){
 if(!svg)return notice('There is no diagram to export.')
 const clone=svg.cloneNode(true),css=getComputedStyle(document.documentElement)
 clone.removeAttribute('style')
 const {width,height}=svg.viewBox.baseVal
 clone.setAttribute('width',width);clone.setAttribute('height',height)
 clone.setAttribute('style','background:'+css.getPropertyValue('--bg'))
 const raw=new XMLSerializer().serializeToString(clone).replace(/var\((--[\w-]+)\)/g,(_,v)=>css.getPropertyValue(v))
 if(!png)return saveAs(name+'.svg',raw,'image/svg+xml')
 let img=new Image()
 img.onload=()=>{
   let canvas=document.createElement('canvas'),factor=Math.min(2,4096/width,4096/height)
   canvas.width=width*factor;canvas.height=height*factor
   let ctx=canvas.getContext('2d');ctx.fillStyle=css.getPropertyValue('--bg');ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
   canvas.toBlob(b=>b?saveAs(name+'.png',b):notice('Could not create this PNG.'))
 }
 img.onerror=()=>notice('Use SVG for this diagram.')
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(raw)
}
