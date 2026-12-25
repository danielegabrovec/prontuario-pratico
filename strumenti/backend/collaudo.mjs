// Lega a una stessa impronta il contratto HTTP, il client Scorte e il browser.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {base,firma} from './manifesto.mjs'
import {libro} from '../schede.mjs'

const impronta=firma()
const esegui=(nome,args=[])=>execFileSync(process.execPath,[nome,...args],{
  cwd:libro,windowsHide:true,encoding:'utf8',timeout:420000
}).trim()
const risposte=esegui(join(base,'prove.mjs'),['--gui'])
console.log(risposte)
const http=JSON.parse(risposte.split('\n').at(-1))
const web=esegui(join(import.meta.dirname,'browser.mjs'))
console.log(web)
const viste=web.split(/\r?\n/).filter(s=>s.endsWith('riapertura OK')).map(s=>s.split(' ')[0])
if(firma()!==impronta||viste.length!==5)throw Error('Ripeti la verifica')
const dati={firma:impronta,http,viste,scorte:risposte.split('\n').filter(s=>s.includes('client Scorte OK')).length}
writeFileSync(join(libro,'verifiche/backend.json'),JSON.stringify(dati,null,2)+'\n')
