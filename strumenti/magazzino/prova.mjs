import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { libro } from '../schede.mjs'
import { firma } from './progetto.mjs'
import { prova } from '../prova.mjs'
import fonti from '../../registro/magazzino.json' with {type:'json'}
const cataloghi=[...new Set(Object.keys(fonti).map(id=>id.split('.')[0]))]
const esito=await prova({cataloghi,forza:true,seleziona:id=>Object.hasOwn(fonti,id)})
if(esito.risultati.size!==Object.keys(fonti).length||esito.falliti.length||esito.senza.length)process.exitCode=1
else {
  const bin=join(libro,'tmp','rust-target','debug',process.platform==='win32'?'nucleo.exe':'nucleo')
  const tracce=JSON.parse(execFileSync(bin,['--traccia'],{encoding:'utf8'}))
  writeFileSync(join(libro,'verifiche','magazzino.json'),JSON.stringify({firma:firma(),tracce},null,2)+'\n')
}
