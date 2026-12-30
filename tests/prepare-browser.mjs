// Optional. Stage an isolated copy at a project subpath for interactive QA.
import {cpSync,mkdtempSync,copyFileSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const root=mkdtempSync(join(tmpdir(),'dataforge-qa-'))
const site=join(root,'repository')
mkdirSync(site)
for(let path of ['index.html','assets','src','sw.js','manifest.webmanifest']){
 cpSync(path,join(site,path),{recursive:true})
}
copyFileSync('tests/browser-check.html.txt',join(root,'index.html'))
console.log('Serve the temporary staging folder with a local HTTP server.')
console.log(root)
console.log('Use a fresh browser profile for this test. It creates sample local data.')

