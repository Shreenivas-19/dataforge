import './sort.js'
import {execute,generate} from './core.js'
globalThis.onmessage=e=>{
 try{
   let {ids,size,seed,dist}=e.data
   const data=generate(size,dist,seed),values=data.join(', ')
   const rows=ids.map(id=>{
     let timings=[]
     for(let i=0;i<9;i++){
       const start=performance.now()
       execute(id,{values,seed},true)
       let time=performance.now()-start
       if(i>=2)timings.push(time)
     }
     timings.sort((a,b)=>a-b)
     return [id,timings[3]]
   })
   postMessage({rows})
 }catch(e){postMessage({error:e.message})}
}
