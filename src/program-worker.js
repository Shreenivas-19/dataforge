import {interpret} from './interpreter.js'
self.onmessage=e=>{
 try{postMessage(interpret(e.data.source,e.data.input))}
 catch(error){postMessage({error:error.message})}
}
