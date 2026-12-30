import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/registry.js'
import {range,random,execute,labs} from '../src/core.js'
const rng=random(23)
const run=(id,p)=>execute(id,p).result
test('Balanced trees and ordinary search tree preserve order',()=>{
 function audit(z,id,lo=-Infinity,hi=Infinity){
   if(!z)return [0,0,[]]
   assert.ok(z.v>lo&&z.v<hi)
   let [l,bl,a]=audit(z.l,id,lo,z.v),[r,br,b]=audit(z.r,id,z.v,hi)
   if(id==='avl')assert.ok(Math.abs(l-r)<=1)
   if(id==='rb'){
     assert.equal(bl,br)
     assert.ok(!z.red||!z.l?.red&&!z.r?.red)
     assert.ok(!z.r?.red)
   }
   if(id==='treap')for(const child of [z.l,z.r])if(child)assert.ok(z.priority<=child.priority)
   return [1+Math.max(l,r),bl+Number(!z.red),[...a,z.v,...b]]
 }
 for(let id of ['bst','avl','splay','treap','rb'])for(let n=0;n<40;n++){
   let values=range(n%24,()=>Math.floor(rng()*40)-20)
   let value=values[0]??1,operation=n%2?'Build':'Delete'
   let root=run(id,{values,operation,value})
   if(id==='rb')assert.ok(!root?.red)
   assert.deepEqual(audit(root,id)[2],[...new Set(values)].sort((a,b)=>a-b).filter(v=>operation!=='Delete'||v!==value))
 }
})
test('Multiway trees with splits, merges and duplicates',()=>{
 for(let id of ['btree','bplus'])for(let n=0;n<60;n++){
   let values=range(n%29,()=>Math.floor(rng()*32)),degree=2+n%4,value=values[3]??1
   let result=run(id,{values,degree,operation:'Delete',value})
   assert.deepEqual(result,[...new Set(values)].filter(x=>x!==value).sort((a,b)=>a-b))
 }
})
test('Binary and d-ary heap order',()=>{
 for(let id of ['maxheap','minheap','dheap'])for(let i=0;i<20;i++){
   let d=id==='dheap'?3:2,values=range(20,()=>Math.floor(rng()*100)),trace=execute(id,{values,operation:'Extract root'}),a=trace.frames.at(-1).data
   assert.deepEqual(trace.result,[id==='minheap'?Math.min(...values):Math.max(...values)])
   assert.equal(a.length,19)
   a.slice(1).forEach((x,i)=>assert.ok(id==='minheap'?a[Math.floor(i/d)]<=x:a[Math.floor(i/d)]>=x))
 }
})

test('2,000 seeded red-black deletions restore black height and colours',()=>{
 let r=random(234)
 function audit(z,lo=-Infinity,hi=Infinity){
   if(!z)return 0
   assert.ok(z.v>lo&&z.v<hi&&!z.r?.red&&!(z.red&&z.l?.red))
   let l=audit(z.l,lo,z.v),b=audit(z.r,z.v,hi)
   assert.equal(l,b)
   return l+Number(!z.red)
 }
 for(let n=0;n<2000;n++){
   let values=range(n%30+1,()=>Math.floor(r()*500)),value=values[Math.floor(r()*values.length)]
   const root=execute('rb',{values,value,operation:'Delete'},true).result
   assert.ok(!root?.red)
   audit(root)
 }
})
test('Browser history and undo stacks discard a stale branch',()=>{
 assert.deepEqual(run('history-stack',{}),['Home','Library','Notes'])
 assert.deepEqual(run('history-stack',{scenario:'Undo and redo',actions:'1,2,Undo,3,Redo'}),['1','3'])
})
