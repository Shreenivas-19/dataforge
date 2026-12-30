import {add,choice,check,field,dataset,int,range,nums,random} from './core.js'
// Convert an ordered rooted tree into immutable, renderer-neutral arrays.
export function treeState(t,root,children=z=>[z.l,z.r],label=z=>z.v,sub=()=>'',extra={}){
 const edges=[],levels=[],nodes=[],labels=[],colors=[],sides=[]
 function visit(z,depth,parent,side){
   if(!z)return
   const i=nodes.length
   nodes.push(z);levels.push(depth);labels.push(sub(z));colors.push(z.red?'red':z.red===false?'black':'')
   if(parent!=null){edges.push([parent,i]);sides[i]=side}
   children(z).forEach((c,j)=>visit(c,depth+1,i,j))
 }
 visit(root,0)
 t.a=nodes.map(label);t.view='tree';t.meta={edges,levels,labels,colors,sides,...extra}
 return nodes
}
const traversals=['Inorder','Preorder','Postorder','Level order']
const actions=['Build','Insert','Delete','Search',...traversals,'Height','Depth','Minimum','Maximum','Ancestors','Lowest common ancestor','Successor','Predecessor']
for(const [id,name,cost,idea] of [
 ['bst','Binary search tree','O(h) per key','Smaller keys branch left and larger keys branch right. Duplicate insertions are ignored.'],
 ['avl','AVL tree','O(log n) per key','Restore balance when left height minus right height leaves −1 to 1. LL and RR need one rotation. LR and RL need two.'],
 ['rb','Red-black tree','O(log n) insertion','In a left-leaning red-black tree, rotate right-leaning red links left. Split temporary four-nodes with a colour flip.'],
 ['splay','Splay tree','O(log n) amortized','Rotate a newly inserted or accessed key toward the root to favour recent requests.'],
 ['treap','Treap','Expected O(log n) per key','Keys obey BST order. Seeded priorities obey a min heap.'],
 ['binary-tree','Binary tree shapes','O(n) traversal','Level-order filling gives a complete tree. A full tree has zero or two children at every node. All leaves in a perfect tree have the same depth.']
]){
 const shapes=id==='binary-tree'
 add(id==='treap'?'advanced':'trees',id,name,cost,idea,{
 ...dataset(id==='avl'?'30, 20, 40, 35, 50, 45':id==='rb'?'10, 20, 30, 5, 8, 15, 25':'40, 20, 60, 10, 30, 50, 70'),
 ...(shapes?{shape:choice('Shape',['Complete','Full','Perfect','General · three children','Left chain'])}:{}),
 operation:choice('Operation',shapes?['Build',...traversals,'Height']:actions,['bst','binary-tree'].includes(id)?'Inorder':'Build'),
 ...(!shapes?{value:field('Key',30),second:field('Second key · LCA',50)}:{}),
 ...(id==='treap'?{seed:field('Seed',31)}:{})
 },binaryTree)
}
function binaryTree(t,p,id){
 const a=nums(p.values,31),x=int(p.value??0),y=int(p.second??0),op=p.operation,rng=random(p.seed)
 let root=null,building=op==='Build',verbose=building
 const height=z=>!z?0:1+Math.max(height(z.l),height(z.r),height(z.m))
 const bal=z=>height(z.l)-height(z.r)
 const red=z=>z?.red===true
 const kids=z=>p.shape?.startsWith('General')?[z.l,z.m,z.r]:[z.l,z.r]
 const badge=z=>id==='avl'?'BF '+bal(z):id==='rb'?(red(z)?'R':'B'):id==='treap'?'p '+z.priority:''
 function draw(ev,note,z,vars={}){
   if(!verbose)return
   const ns=treeState(t,root,kids,z=>z.v,badge)
   t.at('trees',46,ev,note,z?[ns.indexOf(z)]:[],{key:z?.v,height:height(root),...vars})
 }
 const attach=(par,dir,z)=>{if(!par)root=z;else par[dir]=z;if(z)z.parent=par}
 function rotate(z,left){
   let key=left?'r':'l',opp=left?'l':'r',b=z[key],par=z.parent,d=par?.l===z?'l':'r'
   check(b,'A rotation needs a child on that side.')
   t.mark('trees',52,draw)('read',`Save ${b.v} and its inner subtree before changing links.`,b,{parent:z.v,promote:b.v,inner:b[opp]?.v??'null'})
   attach(z,key,b[opp]);attach(par,d,b);attach(b,opp,z)
   if(id==='rb'){b.red=z.red;z.red=true}
   t.mark('trees',55,draw)('rotate',`Rotate ${left?'left':'right'} at ${z.v}. ${b.v} takes its place.`,b,{oldRoot:z.v,newRoot:b.v})
   return b
 }
 function splay(z){
   while(z?.parent){
     let b=z.parent,g=b.parent
     if(g){
       if((g.l===b)===(b.l===z))rotate(g,g.r===b)
       else rotate(b,b.r===z)
     }
     rotate(z.parent,z.parent.r===z)
   }
 }
 function fix(z){
   while(z){
     if(id==='avl'){
       let b=bal(z)
       t.mark('trees',72,draw)('update',`Height ${height(z)}. Balance factor ${b} at ${z.v}.`,z,{balance:b})
       if(Math.abs(b)>1){
         let side=b>1?'l':'r',inner=b>1?bal(z.l)<0:bal(z.r)>0
         const type=b>1?(inner?'LR':'LL'):(inner?'RL':'RR')
         t.mark('trees',76,draw)('compare',`${type} imbalance at ${z.v}. ${inner?'Rotate the child first.':'A single rotation restores balance.'}`,z,{balance:b,case:type})
         if(inner)rotate(z[side],b>1)
         z=rotate(z,b<0)
       }
     }else if(id==='rb'){
       if(red(z.r)&&!red(z.l))z=rotate(z,true)
       if(red(z.l)&&red(z.l.l))z=rotate(z,false)
       if(red(z.l)&&red(z.r)){
         z.red=!z.red;z.l.red=z.r.red=false
         t.mark('trees',85,draw)('update','Flip colours. Push the middle key up one black level.',z)
       }
     }
     z=z.parent
   }
   if(id==='rb'&&root?.red){root.red=false;t.mark('trees',90,draw)('update','Colour the root black.',root)}
 }
 // Top-down deletion in a left-leaning red-black tree. Rotations update
 // the parent link immediately, keeping the drawn root current.
 function flip(z){
   z.red=!z.red;z.l.red=!z.l.red;z.r.red=!z.r.red
   t.mark('trees',96,draw)('update','Transfer a red link between the parent and children.',z)
 }
 function moveLeft(z){
   flip(z)
   if(red(z.r?.l)){rotate(z.r,false);z=rotate(z,true);flip(z)}
   return z
 }
 function moveRight(z){
   flip(z)
   if(red(z.l?.l)){z=rotate(z,false);flip(z)}
   return z
 }
 function eraseRed(z,v){
   if(v<z.v){
     if(!red(z.l)&&!red(z.l?.l))z=moveLeft(z)
     eraseRed(z.l,v)
   }else{
     if(red(z.l))z=rotate(z,false)
     if(v===z.v&&!z.r){
       let par=z.parent
       attach(par,par?.l===z?'l':'r',null)
       t.mark('trees',117,draw)('delete','Remove the leaf after preparing a red link.',par)
       return
     }
     if(!red(z.r)&&!red(z.r?.l))z=moveRight(z)
     if(v===z.v){
       let b=z.r
       while(b.l)b=b.l
       t.mark('trees',124,draw)('read','Find the inorder successor for replacement.',b)
       const successor=b.v
       eraseRed(z.r,successor)
       z.v=successor
       t.mark('trees',128,draw)('write','Move the successor key into the vacated position.',z)
     }else eraseRed(z.r,v)
   }
   if(red(z.r))z=rotate(z,true)
   if(red(z.l)&&red(z.l.l))z=rotate(z,false)
   if(red(z.l)&&red(z.r))flip(z)
 }

 function locate(v){
   let z=root,par=null,dir=null
   while(z){
     t.mark('trees',139,draw)('compare',`Compare ${v} with ${z.v}. ${v===z.v?'Match.':v<z.v?'Follow the left link.':'Follow the right link.'}`,z,{target:v})
     if(z.v===v)break
     par=z;dir=v<z.v?'l':'r';z=z[dir]
   }
   return {z,par,dir}
 }
 function insert(v){
   let {z,par,dir}=locate(v)
   if(z){t.mark('trees',147,draw)('read','Duplicate key. Keep a single node.',z);if(id==='splay')splay(z);return}
   z={v}
   if(id==='rb')z.red=true
   if(id==='treap')z.priority=Math.floor(rng()*1000)
   attach(par,dir,z);t.mark('trees',151,draw)('insert','Attach '+v+' at the vacant link.',z)
   if(id==='splay')splay(z)
   else if(id==='treap'){while(z.parent&&z.priority<z.parent.priority)rotate(z.parent,z.parent.r===z)}
   else fix(z.parent)
 }
 if(building)t.mark('trees',156,draw)('start','Begin with an empty tree.')
 if(id==='binary-tree'){
   if(p.shape==='Perfect')check((a.length&(a.length+1))===0,'Perfect trees use 1, 3, 7, 15 or 31 nodes.')
   if(p.shape==='Full')check(a.length%2===1,'Use an odd number of entries for this full tree.')
   const arity=p.shape==='Left chain'?1:p.shape.startsWith('General')?3:2,all=[]
   a.forEach((v,i)=>{
     let z={v};all.push(z);attach(all[Math.floor((i-1)/arity)]??null,(arity===3?['l','m','r']:['l','r'])[(i-1)%arity],z)
     t.mark('trees',163,draw)('insert','Attach the next node.',z)
   })
 }else a.forEach(insert)
 verbose=true
 if(!building)t.mark('trees',167,draw)('start','The tree is ready. Run '+op.toLowerCase()+'.')
 let output=[],message='Construction complete.'
 function visit(z,stack){
   output.push(z.v);t.mark('trees',170,draw)('visit',`Visit ${z.v}.`,z,{output,stack})
 }
 if(op==='Insert'){insert(x);message='Insertion complete.'}
 else if(traversals.includes(op)){
   check(!(op==='Inorder'&&p.shape?.startsWith('General')),'Inorder here requires a binary shape. Choose preorder, postorder or level order.')
   function traverse(z,path){
     if(!z)return
     const stack=[...path,z.v]
     t.mark('trees',178,draw)('recurse','Enter the subtree at '+z.v+'.',z,{stack,output})
     if(op==='Preorder')visit(z,stack)
     traverse(z.l,stack)
     if(op==='Inorder')visit(z,stack)
     traverse(z.m,stack);traverse(z.r,stack)
     if(op==='Postorder')visit(z,stack)
     t.mark('trees',184,draw)('return','Return from '+z.v+'.',z,{stack:path,output})
   }
   if(op==='Level order'){
     let q=root?[root]:[]
     while(q.length){
       let z=q.shift();q.push(...kids(z).filter(Boolean));output.push(z.v)
       t.mark('trees',190,draw)('dequeue','Visit '+z.v+' and queue its children.',z,{queue:q.map(k=>k.v),output})
     }
   }else traverse(root,[])
   message='Visit order · '+(output.join(' → ')||'empty')
 }else if(op==='Height')message='Height in nodes · '+height(root)
 else if(['Minimum','Maximum'].includes(op)){
   let dir=op==='Minimum'?'l':'r',z=root
   while(z?.[dir]){z=z[dir];t.mark('trees',197,draw)('visit','Follow the extreme branch.',z)}
   message=op+' · '+(z?.v??'empty')
 }else if(!building){
   let {z,par}=locate(x)
   if(!z){message='Key absent.';if(id==='splay')splay(par)}
   else if(op==='Delete'&&id==='rb'){
     if(!red(root.l)&&!red(root.r))root.red=true
     eraseRed(root,x)
     if(root){root.red=false;t.mark('trees',205,draw)('update','Restore the black root.',root)}
     message='Deletion complete. All root-to-null paths have equal black height.'
   }else if(op==='Delete'){
     if(id==='treap'){
       while(z.l&&z.r)rotate(z,z.l.priority>z.r.priority)
     }else if(z.l&&z.r){
       let b=z.r;while(b.l)b=b.l
       t.mark('trees',212,draw)('read','Replace the deleted key with its inorder successor.',b)
       z.v=b.v;z=b
     }
     par=z.parent;attach(par,par?.l===z?'l':'r',z.l||z.r);t.mark('trees',215,draw)('delete','Splice out the removed node.',par)
     if(id==='splay')splay(par);else fix(par)
     message='Deletion complete.'
   }else if(op==='Search'){message='Found '+x+'.';if(id==='splay')splay(z)}
   else if(op==='Ancestors'||op==='Depth'){
     for(let k=z.parent;k;k=k.parent){output.unshift(k.v);t.mark('trees',220,draw)('visit','Follow the parent link.',k)}
     message=op==='Depth'?'Depth · '+output.length:'Ancestors · '+(output.join(', ')||'none')
   }else if(op==='Lowest common ancestor'){
     if(!locate(y).z)message='Second key absent.'
     else{
       z=root
       while(z.v<Math.min(x,y)||z.v>Math.max(x,y)){z=z.v<x?z.r:z.l;t.mark('trees',226,draw)('visit','Both keys lie on this side.',z)}
       message='Lowest common ancestor · '+z.v
     }
   }else{
     let b=op==='Successor'?'r':'l',c=b==='r'?'l':'r'
     if(z[b]){z=z[b];while(z[c])z=z[c]}
     else{while(z.parent&&z===z.parent[b])z=z.parent;z=z.parent}
     t.mark('trees',233,draw)('visit','Check the closest key in the chosen direction.',z)
     message=op+' · '+(z?.v??'none')
   }
 }
 t.mark('trees',237,draw)('done',message,null,{output})
 const encode=z=>z?{v:z.v,red:z.red,priority:z.priority,l:encode(z.l),r:encode(z.r)}:null
 return traversals.includes(op)?output:encode(root)
}
for(const [id,name] of [['minheap','Min heap'],['maxheap','Max heap'],['dheap','D-ary heap']])add('trees',id,name,'O(n) build · O(d log_d n) sift down','Store a complete tree in an array. Parent index = floor((i − 1) / d). Children start at d × i + 1.',{
 ...dataset('16, 8, 40, 21, 5, 29, 3'),operation:choice('Operation',['Build','Insert','Extract root','Peek','Update priority','Delete index','Heap sort']),
 value:field('Value',47),index:field('Index',2),...(id==='dheap'?{arity:field('Children per node',3),type:choice('Order',['Max','Min'])}:{})
},(t,p,id)=>{
 let a=nums(p.values,31),d=int(p.arity??2,2,6),min=id==='minheap'||p.type==='Min',out=[]
 const better=(i,j)=>min?a[i]<a[j]:a[i]>a[j]
 function step(op,note,focus=[]){
   t.a=a;t.view='tree';t.meta={edges:range(Math.max(0,a.length-1),k=>[Math.floor(k/d),k+1]),dual:true}
   t.at('trees',249,op,note,focus,{arity:d,size:a.length,output:out})
 }
 function swap(i,j){[a[i],a[j]]=[a[j],a[i]];t.mark('trees',251,step)('swap',`Swap slots ${i} and ${j} to restore heap order.`,[i,j])}
 function up(i){
   while(i>0){
     let j=Math.floor((i-1)/d);t.mark('trees',254,step)('compare',`Parent of ${i} is floor((${i} − 1) / ${d}) = ${j}.`,[i,j])
     if(!better(i,j))break
     swap(i,j);i=j
   }
 }
 function down(i){
   while(i<a.length){
     let b=i
     for(let j=i*d+1;j<=i*d+d&&j<a.length;j++){
       t.mark('trees',263,step)('compare',`Compare child ${j} with candidate ${b}.`,[b,j])
       if(better(j,b))b=j
     }
     if(b===i)break
     swap(i,b);i=b
   }
 }
 function remove(i){
   check(i<a.length,'The selected index is empty.')
   out.push(a[i]);let v=a.pop();if(i<a.length)a[i]=v
   t.mark('trees',273,step)('delete','Replace the removed node with the last item.',[i])
   if(i<a.length){if(i&&better(i,Math.floor((i-1)/d)))up(i);else down(i)}
 }
 t.mark('trees',276,step)('start','The tree and array show the same slots.')
 for(let i=Math.floor((a.length-2)/d);i>=0;i--)down(i)
 let x=int(p.value),i=int(p.index,0,31)
 switch(p.operation){
 case 'Insert':a.push(x);t.mark('trees',280,step)('insert','Append at the next leaf.',[a.length-1]);up(a.length-1);break
 case 'Delete index':remove(i);break
 case 'Extract root':remove(0);break
 case 'Peek':check(a.length,'Cannot peek into an empty heap.');out.push(a[0]);t.mark('trees',283,step)('read','Read the root.',[0]);break
 case 'Update priority':check(i<a.length,'Choose an occupied slot.');a[i]=x;t.mark('trees',284,step)('write','Change the priority.',[i]);if(i&&better(i,Math.floor((i-1)/d)))up(i);else down(i);break
 case 'Heap sort':while(a.length)remove(0)
 }
 t.mark('trees',287,step)('done',out.length?'Output · '+out.join(', '):'Heap order restored.')
 return out.length?out:a
})

