import { mkdirSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { esegui,ambienteFigli,nuovaCartella,normalizza } from './comune.mjs'
import { libro } from '../schede.mjs'
import { pagine } from '../python-gui/pagine.mjs'

export default {
  nome:'razor',versione:'1',
  async strumento(){ return 'Razor Pages · ASP.NET Core 11 · loopback' },
  async prova(elementi){
    const dir=nuovaCartella('razor')
    mkdirSync(join(dir,'Pages'))
    for(const [f,s] of pagine(elementi))writeFileSync(join(dir,f),s)
    writeFileSync(join(dir,'NuGet.Config'),'<configuration><packageSources><clear /></packageSources></configuration>')
    const env=ambienteFigli({DOTNET_CLI_HOME:dir,DOTNET_ADD_GLOBAL_TOOLS_TO_PATH:'false',
      NUGET_PACKAGES:join(libro,'.cache','pacchetti-maui'),DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE:'true'})
    const avvia=async args=>{
      const r=await esegui('dotnet',args,{cwd:dir,env,timeout:85000})
      if(r.codice!==0)throw Error(normalizza(r.stdout+r.stderr,[dir]).slice(-900))
      return r.stdout
    }
    await avvia(['build','--disable-build-servers','-p:UseSharedCompilation=false','-p:NuGetAudit=false','-v:q'])
    const testo=await avvia(['bin/Debug/net11.0/Laboratorio.dll','verifica'])
    const righe=testo.split(/\r?\n/).filter(r=>r.startsWith('{"caso":')).map(r=>JSON.parse(r))
    return elementi.map(x=>({ok:righe.some(r=>r.caso===x.id),livello:'eseguito',uscita:righe.find(r=>r.caso===x.id)?.uscita}))
  }
}
