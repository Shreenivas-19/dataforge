// A small parser and interpreter. User text is never passed to the JS engine.
export function interpret(source,input){
 const fail=s=>{throw Error(s)}
 if(source.length>6000||input.length>80)fail('Limit programs to 6,000 characters and arrays to 80 elements.')
 const token=[],lines=[]
 source.split('\n').forEach((line,i)=>{
   for(let s of line.replace(/\/\/.*$/,'').match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|===|!==|==|!=|<=|>=|\+\+|--|\+=|-=|\|\||&&|\S/g)||[]){
     token.push(s);lines.push(i+1)
   }
 })
 let at=0
 const precedence={'||':1,'&&':2,'===':3,'!==':3,'==':3,'!=':3,'<':4,'>':4,'<=':4,'>=':4,'+':5,'-':5,'*':6,'/':6,'%':6}
 const take=k=>{if(token[at]===k){at++;return true}return false}
 const need=k=>{if(!take(k))fail('Expected '+k+' near line '+(lines[at]??lines.at(-1))+'.')}
 function identifier(){
   let k=token[at++]
   if(!k||!/^[A-Za-z_]\w*$/.test(k))fail('Expected a variable name on line '+lines[at-1]+'.')
   return k
 }
 function expr(min=1){
   let node
   if(take('(')){node=expr();need(')')}
   else if(take('-'))node=['-',0,expr(7)]
   else if(take('!'))node=['!',expr(7)]
   else if(/^\d/.test(token[at]))node=+token[at++]
   else{
     let id=identifier()
     if(take('[')){node=['item',id,expr()];need(']')}
     else if(take('.')){
       const key=identifier()
       if(key==='length')node=['length',id]
       else if(['pop','shift'].includes(key)){need('(');need(')');node=[key,id]}
       else fail('Only length, pop and shift are available in an expression.')
     }else node=['get',id]
   }
   while(Object.hasOwn(precedence,token[at])&&precedence[token[at]]>=min){
     let op=token[at++];node=[op,node,expr(precedence[op]+1)]
   }
   return node
 }
 function simple(){
   let line=lines[at],declare=take('let')||take('var')||take('const'),id=identifier()
   if(take('.')){
     let op=identifier()
     if(id==='console'&&op==='log')op='print'
     else if(!['push','unshift','pop','shift'].includes(op))fail('Unsupported method '+op)
     need('(');let rhs=['shift','pop'].includes(op)?0:expr();need(')')
     return {op,line,id,rhs}
   }
   let index
   if(take('[')){index=expr();need(']')}
   let op=token[at++]
   if(!['++','--','=','+=','-='].includes(op))fail('Use an assignment or console.log(value) at line '+line+'.')
   return {line,id,declare,index,op,rhs:op==='++'||op==='--'?1:expr()}
 }
 function block(nested=false){
   let statements=[]
   if(nested)need('{')
   while(at<token.length&&token[at]!=='}'){
     let line=lines[at]
     if(take(';'))continue
     if(take('if')||take('while')){
       let op=token[at-1];need('(');let cond=expr();need(')')
       let body=block(true),other=op==='if'&&take('else')?block(true):[]
       statements.push({line,op,cond,body,other})
     }else if(take('for')){
       need('(');let init=simple();need(';');let cond=expr();need(';');let update=simple();need(')');let body=block(true)
       statements.push(init,{line,op:'while',cond,body:[...body,update]})
     }else{statements.push(simple());take(';')}
   }
   if(nested)need('}')
   return statements
 }
 const program=block()
 if(at<token.length)fail('Unexpected closing bracket.')
 const env=new Map([['a',input.slice()],['stack',[]],['queue',[]]]),events=[],output=[]
 const variable=k=>env.has(k)?env.get(k):fail('Unknown variable '+k+'.')
 const array=k=>Array.isArray(variable(k))?variable(k):fail(k+' is not an array.')
 const number=x=>Number.isFinite(x)?x:fail('Expected a finite number.')
 const idx=(id,node)=>{let j=value(node);if(!Number.isInteger(j)||j<0||j>=array(id).length)fail('Invalid index '+j+' in '+id+'.');return j}
 function value(node){
   if(typeof node==='number')return node
   let [op,x,y]=node
   if(op==='get')return variable(x)
   if(op==='item')return array(x)[idx(x,y)]
   if(op==='length')return array(x).length
   if(['pop','shift'].includes(op)){if(!array(x).length)fail('Cannot remove from an empty array.');return array(x)[op]()}
   const a=number(value(x));if(op==='!')return +!a
   if(op==='&&'&&!a||op==='||'&&a)return a
   const b=number(value(y))
   switch(op){
   case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return number(a/b);case '%':return number(a%b)
   case '>':return +(a>b);case '<':return +(a<b);case '>=':return +(a>=b);case '<=':return +(a<=b)
   case '===':case '==':return +(a===b);case '!==':case '!=':return +(a!==b)
   case '&&':case '||':return b
   default:fail('Unsupported operator.')
   }
 }
 let budget=3000
 function record(line,active){
   if(--budget<0)fail('Stopped at the 3,000-step program limit.')
   events.push({line,active,vars:Object.fromEntries([...env].map(([k,v])=>[k,Array.isArray(v)?v.slice():v])),output:output.slice(-20)})
 }
 function execute(stmts){
   for(let s of stmts){
     let {line,op,id,index,rhs}=s
     if(op==='if'||op==='while'){
       while(true){
         let yes=number(value(s.cond));record(line)
         if(!yes){if(s.other)execute(s.other);break}
         execute(s.body);if(op==='if')break
       }
       continue
     }
     const i=index==null?null:idx(id,index)
     let v=value(rhs)
     if(op==='print'){if(output.length>=300)fail('Output limit reached.');output.push(String(v))}
     else if(['push','unshift'].includes(op)){if(array(id).length>=80)fail('Array size limit reached.');array(id)[op](number(v))}
     else if(['shift','pop'].includes(op)){if(!array(id).length)fail('Empty container.');array(id)[op]()}
     else{
       if(!s.declare&&!env.has(id))fail('Declare '+id+' with let.')
       if(i==null&&['a','stack','queue'].includes(id))fail('Use an index or an array operation to edit '+id+'.')
       if(op!=='=')v=number(i==null?variable(id):array(id)[i])+(op.startsWith('+')?1:-1)*number(v)
       if(i==null)env.set(id,number(v));else array(id)[i]=number(v)
     }
     if(env.size>60)fail('Variable limit reached.')
     record(line,id==='a'?i:null)
   }
 }
 record(0);execute(program);return {events,output}
}
