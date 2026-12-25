// Le prove eseguono il workspace come insieme. Una scheda di codice estratto
// è classificata compilata, salvo che il risultato sia stato letto dal programma.
import { join } from 'node:path'
import { libro } from '../schede.mjs'
import { ambienteFigli, esegui, normalizza } from './comune.mjs'
import { base,fileProgetto,firma,verificaCodice } from '../magazzino/progetto.mjs'

export async function verificaCargo(dir, target, elementi){
  const env=ambienteFigli({CARGO_TERM_COLOR:'never',CARGO_TARGET_DIR:target,CARGO_BUILD_JOBS:'4'})
  async function lancia(exe,args){
    const r=await esegui(exe,args,{cwd:dir,env,timeout:1200000})
    if(r.codice!==0||r.scaduto||r.troppo)throw Error(normalizza(r.stderr+'\n'+r.stdout,[dir]).slice(-1200))
    return r.stdout
  }
  const flag=['--workspace','--offline','--locked']
  await lancia('cargo',['build',...flag])
  const prove=await lancia('cargo',['test',...flag,'--','--show-output','--test-threads=1'])
  const casi=await lancia(join(target,'debug',process.platform==='win32'?'nucleo.exe':'nucleo'),[])
  const elenco=new Map(casi.trim().split(/\r?\n/).map(x=>x.split('\t')))
  if(elenco.size!==40)throw Error('Il programma deve restituire i 40 risultati previsti')
  if((prove.match(/test test::interazione \.\.\. ok/g)||[]).length!==2)throw Error('Manca una verifica delle finestre')
  return elementi.map(el=>{
    const id=el.id.split('.mag-')[1]
    if(el.prova==='compila')return {ok:true,livello:'compilato'}
    const uscita=el.catalogo==='rust'?elenco.get(id):prove.split(/\r?\n/).find(s=>s.startsWith(id+'='))
    if(!uscita)throw Error('Manca il risultato di '+el.id)
    return {ok:true,livello:'eseguito',uscita}
  })
}
export default {
  nome:'magazzino',versione:'1-'+firma(),
  async strumento(){return 'Cargo · test del magazzino Rust'},
  async prova(elementi){
    const files=fileProgetto()
    for(const el of elementi)verificaCodice(el.id,el.testo,files)
    return verificaCargo(base,join(libro,'tmp','rust-target'),elementi)
  }
}
