import {range,random,groups} from './core.js'
const many=(n,fn)=>range(n,fn).join('')
const poly=(pts,fill,stroke,opacity=1,width=1)=>`<polygon points="${pts.map(v=>v.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linejoin="round"/>`
const line=(x,y,X,Y,col,sw=1,op=1)=>`<path d="M${x} ${y} L${X} ${Y}" stroke="${col}" fill="none" stroke-width="${sw}" opacity="${op}"/>`
const dot=(x,y,r,col,opacity=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${opacity}"/>`
const halo=(x,y,r,c='aqua')=>dot(x,y,r,'url(#'+c+')')
const g=(x,y,inner,cl='')=>`<g transform="translate(${x} ${y})"><g class="${cl}">${inner}</g></g>`
const defs=`<defs>
<radialGradient id="aqua"><stop stop-color="#54fcff" stop-opacity=".84"/><stop offset=".19" stop-color="#00eaff" stop-opacity=".32"/><stop offset="1" stop-color="#05aaff" stop-opacity="0"/></radialGradient>
<radialGradient id="vio"><stop stop-color="#9d9cff" stop-opacity=".9"/><stop offset=".2" stop-color="#566bff" stop-opacity=".5"/><stop offset="1" stop-color="#455cff" stop-opacity="0"/></radialGradient>
<linearGradient id="ctop" x2="1" y2=".45"><stop stop-color="#08739b"/><stop offset=".57" stop-color="#0abcda"/><stop offset="1" stop-color="#094a9c"/></linearGradient>
<linearGradient id="cleft" x2=".6" y2="1"><stop stop-color="#047397"/><stop offset=".5" stop-color="#06315a"/><stop offset="1" stop-color="#061635"/></linearGradient>
<linearGradient id="cright" x1="1" x2=".4" y2="1"><stop stop-color="#254ca0"/><stop offset=".55" stop-color="#0e2361"/><stop offset="1" stop-color="#0b1642"/></linearGradient>
<linearGradient id="cubeGlow" x2="1" y2=".25"><stop stop-color="#03eacd"/><stop offset=".45" stop-color="#00e6ff"/><stop offset="1" stop-color="#404aff"/></linearGradient>
<filter id="bloom" x="-70%" width="240%" y="-70%" height="240%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>`
function voxel(x,y,size,height,lit=0,tone){
 const dx=size,dy=size*.49,u=[0,-dy],v=[dx,0],w=[0,dy],q=[-dx,0],l=[-dx,height],j=[0,dy+height],r=[dx,height]
 const c=tone||'#61fafa',b=tone||'#4d8aff',f=tone?c+'55':'url(#ctop)',bright=lit>0
 return g(x,y,
 poly([q,w,j,l],bright?c:tone?c+'24':'url(#cleft)',c,bright?.78:.9,1.15)+
 poly([w,v,r,j],bright?b:tone?c+'12':'url(#cright)',b,bright?.56:.9,1.1)+
 poly([q,u,v,w],bright?'#afffff':f,bright?'#efffff':c,.9,1.2)+
 line(0,dy,0,dy+height,'#c6ffff',1,.75)+
 (bright&&!tone?halo(0,dy,dx*1.9):''))
}
function circuit(){
 let r=random(817),s=''
 for(let i=-18;i<=18;i++){
   let y=414+i*32
   for(let a of [-1,1])s+=line(-80,y-a*244,940,y+a*256,'#5aade2',.7,.13)
 }
 for(let i=0;i<390;i++){
   let x=r()*940,y=r()*530
   s+=dot(x,y,r()**4*1.5+.3,i%3===0?'#56fff8':'#5995ff',r()*.72+.15)
 }
 for(let side of [-1,1])for(let i=0;i<25;i++){
   let x=450+side*(r()*142),y=384+r()*78-Math.abs(450-x)*.5
   let a=65+r()*240,b=25+r()*117,z=side*(a+b)
   let d=`M${x} ${y} l${a*side} ${-a*.49} h${b*side} l${side*210} ${-103*(i%3===0?-1:1)}`
   let c=side<0?'#18e7ec':'#507bff'
   s+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${i%5===0?1.6:.85}" opacity="${.14+r()*.48}"/>`
   if(i%2){
     s+=dot(x+z,y-a*.49,2.3,c)+halo(x+z,y-a*.49,10,side<0?'aqua':'vio')
     s+=`<circle class="signal" r="2.3" fill="#caffff"><animateMotion path="${d}" dur="${4+r()*6}s" begin="-${i}s" repeatCount="indefinite"/></circle>`
   }
 }
 return s
}
function cube(){
 let r=random(511),blocks='',glow='',d=33.6,ht=32.5
 for(let k=0;k<5;k++)for(let sum=0;sum<9;sum++)for(let i=0;i<5;i++){
   let j=sum-i
   if(j<0||j>4||!(i===4||j===4||k===4))continue
   let x=(i-j)*d,y=249+(sum-4)*d*.49-k*ht+65
   let a=[[0,3,4],[4,1,4],[3,4,3],[4,3,1],[1,4,1]].some(v=>v.join()===[i,j,k].join())
   if(a){y-=24;x+=Math.sign(x)*20}
   const lit=(i*5+j*3+k*7)%17===2||a
   let c=voxel(0,0,d-1,ht-1,lit)
   let face=k===4?[[0,-15],[32,0],[0,15],[-32,0]]:i===4?[[0,16],[32,0],[32,31],[0,47]]:[[-32,0],[0,16],[0,47],[-32,31]]
   c+=poly(face,x>10?'#253cfe':'#04ecfe','none',r()*.28)
   if(!lit)c+=`<g opacity="0" class="pulse" style="animation-delay:-${(i+j+k*.73).toFixed(2)}s">${poly(face,'#83fcff','white',.8)}${halo(0,10,38)}</g>`
   blocks+=g(x,y,c,a?'float':'')
   if(lit)glow+=halo(x,y,68,x>20?'vio':'aqua')
 }
 let s=''
 for(let i=0;i<5;i++)s+=poly([[-183-i*12,363],[0,274-i*6],[183+i*12,363],[0,453+i*6]],i?'none':'#0b2442','url(#cubeGlow)',i===0?.86:.5-i*.08,i===0?2:1)
 s+=`<ellipse cx="0" cy="351" rx="260" ry="111" fill="url(#aqua)" opacity=".48"/>`
 s+=`<g opacity=".34" filter="url(#bloom)">${blocks}</g>`+blocks+glow
 for(let [x,y,q] of [[-231,197,11],[222,145,17],[191,248,9],[-191,304,15],[-94,71,8],[289,290,7],[125,69,7],[-255,346,6],[197,362,13]]){
   s+=g(x,y,voxel(0,0,q,q,0)+halo(0,q*.4,q*1.5,x<0?'aqua':'vio'),'float')
 }
 for(let [x,y,w] of [[-264,269,1],[252,204,-1],[-189,117,1],[209,314,-1],[-115,393,1],[104,415,-1]]){
   s+=line(x,y,x+32*w,y+16,'#5dd6ff',1,.55)+dot(x,y,3,'#befcff')+halo(x,y,19)
   s+=`<text x="${x-w*8}" y="${y+4}" text-anchor="${w>0?'end':'start'}" fill="#67c7f1" opacity=".72" font-family="DM,monospace" font-size="12">0x${Math.floor(r()*244+11).toString(16).toUpperCase()}</text>`
 }
 return g(450,0,s)
}
export const scenes=['Memory blocks','Arrays','Linked lists','Binary trees','Graphs','Sorting','Hash tables','Stacks']
export function heroArt(){
 return `<svg viewBox="0 0 900 520" aria-hidden="true" id="heroSvg">${defs}${circuit()}<g id="liveArt">${cube()}</g></svg>`
}
export function changeScene(index,step){
 const el=document.getElementById('liveArt')
 if(!el)return
 if(!index){if(!step)el.innerHTML=cube();return}
 let s='',a=[7,2,6,3,1,5,4],pairs=[]
 for(let j=6;j>=0;j--)for(let i=0;i<j;i++)if(a[i]>a[i+1]){pairs.push([i,i+1]);[a[i],a[i+1]]=[a[i+1],a[i]]}
 a=[7,2,6,3,1,5,4]
 for(let [i,j] of pairs.slice(0,step%(pairs.length+2)))[a[i],a[j]]=[a[j],a[i]]
 if(index===3||index===4){
   let points=index===3?[[0,-137],[-115,-29],[115,-29],[-182,76],[-60,76],[60,76],[182,76]]:range(7,i=>[Math.sin(i*6.28/7)*192,Math.cos(i*6.28/7)*150])
   let edges=index===3?range(6,i=>[i+1,i>>1]):range(12,i=>[i%7,(i+1+Math.floor(i/7))%7])
   for(const [u,v] of edges.slice(0,step%(edges.length+3)+1))s+=line(...points[u],...points[v],'#53ddff',2)
   points.forEach(([x,y],i)=>s+=g(x,y,dot(0,0,23,'#043862')+halo(0,0,55)+`<circle r="23" stroke="#2cfdf6" fill="none"/>`+label(0,7,i+1)))
 }else if(index===7||index===6){
   let count=step%13;count=count>6?13-count:count
   let bins=[0,0,0]
   for(let i=0;i<(index===6?3:1);i++)s+=voxel(index===6?(i-1)*126:0,120,54,17,0)
   a.slice(0,count).forEach((v,i)=>{
     let b=index===6?v%3:0,x=index===6?(b-1)*126:0,y=82-bins[b]++*43
     s+=voxel(x,y,50,38,0)+label(x,y+15,v)
   })
 }else{
   a.forEach((v,i)=>{
     let x=(i-3)*(index===2?73:62),h=index===5?v*34:48,y=(index===5?115:0)-h+24
     if(index===2&&i<step%8&&i<6)s+=line(x,0,x+74,0,'#22f6ee',3)
     s+=voxel(x,y,index===2?27:30,h,0)+label(x,y+6,v)
   })
 }
 el.innerHTML=g(450,263,s)
}
function label(x,y,v){return `<text x="${x}" y="${y}" text-anchor="middle" font-size="21" font-family="DM,monospace" fill="white">${v}</text>`}
export function art(key){
 let c=groups[key]?.[2]||'#25e6dc',s=''
 const node=(x,y,r=10)=>g(x,y,dot(0,0,r*1.9,c,.07)+dot(0,0,r+3,c,.16)+dot(0,0,r,c)+dot(1,1,r-1.6,'#101b34')+dot(0,0,r-2,c,.36)+dot(-2,-3,r*.35,'white',.45))
 if(['trees','graph','recurse','advanced'].includes(key)){
   let graph=key==='graph',pts=graph?[[42,68],[79,21],[122,49],[172,17],[206,64],[148,93],[84,96]]:[[124,16],[73,51],[175,51],[40,89],[100,89],[148,89],[204,89]]
   let edges=graph?[[0,1],[1,2],[0,2],[1,6],[6,2],[6,5],[2,5],[2,3],[2,4],[3,4],[4,5],[0,6]]:range(6,i=>[i+1,i>>1])
   edges.forEach(([u,v])=>s+=line(...pts[u],...pts[v],c,1.8,.84))
   pts.forEach(([x,y],i)=>s+=node(x,y,graph?(i===2?12:8):i===0?12:9))
 }else if(key==='sort'||key==='design'){
   const bars=[20,34,25,47,64,48,80,94]
   bars.forEach((h,i)=>s+=voxel(38+i*24,100-h,11,h,false,c))
 }else if(['memory','hash','dynamic'].includes(key)){
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)s+=voxel(125+(i-j)*23,16+(i+j)*11,21,18,(i+j*3)%5===0,c)
 }else{
   for(let i=0;i<5;i++){
     const x=36+i*44,y=36+(i%2===0?3:-3)
     s+=voxel(x,y,20,35,false,c)+`<text x="${x}" y="${y+28}" fill="#fff" font-size="16" text-anchor="middle" font-family="DM">${key==='strings'?'FORGE'[i]:[8,3,7,1,5][i]}</text>`
     s+=`<text x="${x}" y="100" fill="${c}" opacity=".8" font-size="12" text-anchor="middle" font-family="DM">${i}</text>`
   }
 }
 return `<svg viewBox="0 0 248 116" aria-hidden="true" class="art">${s}</svg>`
}
