import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {esegui} from './deposito.js'
import type {Articolo} from './ricerca.ts'

const token=()=>randomUUID().replaceAll('-','')
const p:Articolo={id:20,nome:'Agenda',pezzi:1,centesimi:125,versione:token()}
async function leggi(){
  const righe=await esegui('lista') as Articolo[]
  const riga=righe.find(r=>r.id===p.id)
  return riga?{...riga}:undefined
}
assert.equal(await esegui('crea',p),true)
assert.deepEqual(await leggi(),p)
const nuovo:Articolo={...p,pezzi:3,versione:token()}
assert.equal(await esegui('modifica',nuovo,p.versione),true)
assert.equal(await esegui('modifica',nuovo,p.versione),false)
assert.deepEqual(await leggi(),nuovo)
assert.equal(await esegui('elimina',nuovo,nuovo.versione),true)
assert.equal(await leggi(),undefined)
console.log('TypeScript OK')
