// Esegue le coppie XAML/C# in un progetto per framework senza sorgenti NuGet remote.
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { ambienteFigli, esegui, nuovaCartella, normalizza } from './comune.mjs'
import { creaProgetto } from '../desktop/progetto.mjs'

async function lotto(cat,elementi){
  const dir=nuovaCartella(cat)
  creaProgetto(dir,cat,elementi)
  writeFileSync(join(dir,'NuGet.Config'),'<configuration><packageSources><clear /></packageSources></configuration>')
  const env=ambienteFigli({DOTNET_CLI_HOME:dir,DOTNET_ADD_GLOBAL_TOOLS_TO_PATH:'false',DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE:'true',
    NUGET_PACKAGES:join(homedir(),'.nuget','packages'),DOTNET_NOLOGO:'1'})
  const dotnet=args=>esegui('dotnet',args,{cwd:dir,env,timeout:120000})
  const build=await dotnet(['build','-nologo','-v:q','-p:NuGetAudit=false','-p:UseSharedCompilation=false','--disable-build-servers'])
  const motivo=r=>normalizza(r.stdout+'\n'+r.stderr,[dir]).trim().slice(0,1000)||'Nessuna risposta dal processo .NET'
  if(build.codice!==0)throw Error(motivo(build))
  const tfm=cat==='wpf'?'net10.0-windows':'net10.0'
  const r=await dotnet([join(dir,'bin','Debug',tfm,'Laboratorio.dll'),'verifica'])
  const righe=r.stdout.split(/\r?\n/).filter(t=>t.startsWith('{"id":')).map(t=>JSON.parse(t))
  if(righe.length!==elementi.length||r.scaduto||r.troppo||r.codice!==0&&!righe.some(x=>x.errore))throw Error(motivo(r))
  return new Map(righe.map(x=>[x.id,{ok:!x.errore,livello:'eseguito',uscita:normalizza(x.uscita),errore:x.errore||undefined,
    strumento:cat==='wpf'?'WPF · .NET 10 · STA':'Avalonia 12.2.2 · .NET 10 · Headless'}]))
}

// Una modifica agli stimoli o al generatore rende obsoleti gli esiti precedenti.
const versione=createHash('sha256')
  .update(readFileSync(new URL('../desktop/progetto.mjs',import.meta.url)))
  .update(readFileSync(new URL('../desktop/stimoli.mjs',import.meta.url)))
  .update(readFileSync(new URL(import.meta.url))).digest('hex').slice(0,12)

export default {
  nome:'desktop', versione,
  async strumento(){ return '.NET 10' },
  async prova(elementi){
    const risultati=new Map()
    for(const cat of new Set(elementi.map(x=>x.catalogo))){
      const gruppo=elementi.filter(x=>x.catalogo===cat)
      try{
        for(const [k,v] of await lotto(cat,gruppo))risultati.set(k,v)
      }catch(err){
        for(const x of gruppo)risultati.set(x.id,{ok:false,livello:'eseguito',errore:err.message})
      }
    }
    return elementi.map(x=>risultati.get(x.id))
  }
}
