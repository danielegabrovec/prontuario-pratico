import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { ambienteFigli, esegui, normalizza, nuovaCartella } from './comune.mjs'
import { creaMaui } from '../interfacce/maui.mjs'
import { creaBlazor } from '../interfacce/blazor.mjs'
import { verificaWeb } from '../interfacce/prove-web.mjs'
import { libro } from '../schede.mjs'

export async function collauda(dir,cat,elementi){
  const env=ambienteFigli({DOTNET_CLI_HOME:dir,DOTNET_ADD_GLOBAL_TOOLS_TO_PATH:'false',
    NUGET_PACKAGES:join(libro,'.cache','pacchetti-maui'),DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE:'true',
    ASPNETCORE_ENVIRONMENT:'Production',DOTNET_NOLOGO:'1'})
  writeFileSync(join(dir,'NuGet.Config'),'<configuration><packageSources><clear /></packageSources></configuration>')
  const dotnet=async(args)=>{
    const r=await esegui('dotnet',args,{cwd:dir,env,timeout:120000})
    if(r.codice!==0||r.scaduto||r.troppo)throw Error(normalizza(r.stdout+'\n'+r.stderr,[dir]).slice(0,1100))
    return r.stdout
  }
  const build=p=>dotnet(['build',p,'--disable-build-servers','-p:UseSharedCompilation=false','-p:NuGetAudit=false','-v:q'])
  if(cat==='blazor'){
    await dotnet(['publish','AtlanteBlazor.csproj','-c','Release','-o','pubblicato','--disable-build-servers','-p:NuGetAudit=false','-p:UseSharedCompilation=false','-v:q'])
    return verificaWeb(dir,env,elementi)
  }
  await build('App/Laboratorio.csproj')
  await build('Prove/Prove.csproj')
  const diagnostica=await dotnet(['Prove/bin/Debug/net11.0/Prove.dll'])
  const esiti=diagnostica.split(/\r?\n/).filter(l=>l.startsWith('{"id":')).map(l=>JSON.parse(l))
  if(esiti.length!==elementi.length)throw Error('Risultati incompleti')
  return elementi.map(el=>{
    const r=esiti.find(x=>x.id===el.id)
    return {ok:!r.errore,livello:'eseguito',uscita:normalizza(r.uscita),errore:r.errore||undefined,
      strumento:'MAUI 11 · app Windows compilata · controlli in memoria'}
  })
}
const hash=createHash('sha256')
for(const f of ['../interfacce/azioni.mjs','../interfacce/maui.mjs','../interfacce/blazor.mjs','../interfacce/prove-web.mjs','interfacce.mjs']){
  hash.update(readFileSync(new URL(f,import.meta.url)))
}
export default {
  nome:'interfacce',versione:hash.digest('hex').slice(0,12),
  async strumento(){return '.NET 11'},
  async prova(elementi){
    const risultati=new Map()
    for(const cat of ['maui','blazor']){
      const elenco=elementi.filter(x=>x.catalogo===cat)
      if(!elenco.length)continue
      const dir=nuovaCartella(cat)
      try{
        const crea=cat==='maui'?creaMaui:creaBlazor
        crea(dir,elenco.map(x=>({...x,titolo:x.id.split('.')[1]})))
        const esiti=await collauda(dir,cat,elenco)
        elenco.forEach((x,i)=>risultati.set(x.id,esiti[i]))
      }catch(e){
        for(const x of elenco)risultati.set(x.id,{ok:false,livello:'eseguito',errore:e.message})
      }
    }
    return elementi.map(x=>risultati.get(x.id))
  }
}
