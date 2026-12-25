// I risultati sono vincolati ai sorgenti delle viste e dei servizi richiamati.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {base,firma} from './manifesto.mjs'
import {firma as firmaBackend} from '../backend/manifesto.mjs'
import {libro} from '../schede.mjs'

const impronta=firma(),backend=firmaBackend()
const run=(args,dir=base)=>execFileSync(process.execPath,args,{cwd:dir,windowsHide:true,encoding:'utf8',timeout:450000})
console.log(run(['prepara.mjs']))
const prove=run(['--test','prove/dominio.test.mjs','prove/sessione.test.mjs'])
if(!prove.includes('pass 7'))throw Error(prove)
const web=run(['strumenti/backend/browser.mjs','--frontend'],libro)
console.log(web)
const esiti=web.split(/\r?\n/).filter(s=>s.endsWith('riapertura OK')).map(s=>s.split(' ').slice(0,2).join(' '))
console.log(run(['strumenti/frontend/matrice.mjs'],libro))
if(firma()!==impronta||firmaBackend()!==backend||esiti.length!==4)throw Error('Ripeti il collaudo')
writeFileSync(join(libro,'verifiche/frontend.json'),JSON.stringify({firma:impronta,backend,esiti,test:7},null,2)+'\n')
