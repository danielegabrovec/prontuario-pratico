// Costruisce i progetti. Per i servizi in esecuzione usare prova-net.mjs.
import {join} from 'node:path'
import {homedir} from 'node:os'
import {ambienteFigli,esegui,libro} from './comune.mjs'
import {base,controlla,firma} from '../laboratorio-net.mjs'

export async function compila(dir=base){
  async function lancia(exe,args,maui=false){
    const env=ambienteFigli({DOTNET_CLI_HOME:join(libro,'tmp','dotnet-home'),DOTNET_NOLOGO:'1',
      DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE:'true',
      NUGET_PACKAGES:maui?join(libro,'.cache','pacchetti-maui'):join(homedir(),'.nuget','packages')})
    const r=await esegui(exe,args,{cwd:dir,env,timeout:240000})
    if(r.codice!==0||r.scaduto||r.troppo)throw Error(exe+' '+args.join(' ')+' '+(r.stderr+'\n'+r.stdout).slice(-900))
    return r.stdout.trim()
  }
  for(const progetto of ['Esercizi','Servizio','ProveClient','Wpf','Avalonia','Maui']){
    await lancia('dotnet',['build',progetto,'-c','Release','-v:q'],progetto==='Maui')
    if(progetto==='Wpf'||progetto==='Avalonia')
      await lancia('dotnet',['run','--project',progetto,'-c','Release','--no-build','--','--verifica'])
  }
  await lancia('node',['--check','Prove/contratto.mjs'])
  await lancia('python',['-IB','-c',"import pathlib; p=pathlib.Path('Python/server.py'); compile(p.read_bytes(),str(p),'exec')"])
  const esercizi=await lancia('dotnet',['Esercizi/bin/Release/net10.0/Esercizi.dll'])
  const risultati=new Map(esercizi.split(/\r?\n/).map(x=>x.split('\t')))
  if(risultati.size!==40)throw Error('Mancano esercizi C#')
  return risultati
}
let verifica
export default {
  nome:'laboratorioNet',versione:'1-'+firma,
  async strumento(){return 'Magazzino · .NET 10 e 11 · Python e Node'},
  async prova(elementi){
    for(const el of elementi)controlla(el.id,el.testo)
    const risultati=await (verifica??=compila())
    return elementi.map(el=>el.prova==='esegui'
      ?{ok:true,livello:'eseguito',uscita:risultati.get(el.id.split('.net-')[1])}
      :{ok:true,livello:el.lingua==='js'?'sintassi':'compilato'})
  }
}
