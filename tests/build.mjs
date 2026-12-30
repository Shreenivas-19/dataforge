// Run from the project root. Refresh source coordinates and offline assets.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
function update(p,s){if(read(p)!==s)writeFileSync(p,s)}
for(const name of ['sort','linear','trees','advanced','graph','dynamic','design']){
 const file='src/'+name+'.js'
 const raw=read(file).replace(/t\.at\('[a-z]+',\d+,/g,'t(').replace(/t\.mark\('[a-z]+',\d+,(\w+)\)/g,'$1')
 const lines=raw.split('\n').map((line,i)=>line
   .replace(/\bt\(/g,`t.at('${name}',${i+1},`)
   .replace(/(?<!function )\b(show|step|frame|draw|emit)\((?=['"`])/g,(_,fn)=>`t.mark('${name}',${i+1},${fn})(`))
 update(file,lines.join('\n'))
}
const files=['index.html','manifest.webmanifest',...['assets','src'].flatMap(dir=>readdirSync(dir).sort().map(f=>dir+'/'+f))]
let version=0
for(const f of files)for(const byte of readFileSync(f))version=(Math.imul(version,31)+byte)>>>0
const head='const version = '+version+'\nconst files = '+JSON.stringify(files,null,1)+'\n'
update('sw.js',head+read('tests/offline-template.txt'))
const {labs,groups}=await import('../src/core.js')
await import('../src/registry.js')
let md='# Experiment inventory\n\n'+Object.keys(labs).length+' runnable trace labs. Each entry has its own input form. The links use hash routes relative to the site root.\n'
for(let [g,[name]] of Object.entries(groups)){
 md+='\n## '+name+'\n\n'
 for(const d of Object.values(labs).filter(x=>x.group===g))md+='- **'+d.name+'** (`#lab/'+d.id+'`) · '+d.cost+'. '+d.idea+'\n'
}
md+='\n## Standalone tools\n\n'
for(let route of ['universe','learn','classroom','glossary','dashboard','memory','compare','race','complexity','city','paths','build','challenges','debug','detective','duel','predict','compose','code','history']){
 md+='- `#'+route+'`\n'
}
writeFileSync('docs/inventory.md',md)
console.log('Static files ready at project root.',files.length,'offline assets,',Object.keys(labs).length,'labs.')

