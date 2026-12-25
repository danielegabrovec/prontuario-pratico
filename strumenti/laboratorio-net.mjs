// I sorgenti distribuiti e quelli controllati dal compilatore coincidono.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {libro} from './schede.mjs'
import {verificaCodice} from './magazzino/progetto.mjs'
import registro from '../registro/laboratorio-net.json' with {type:'json'}

export const base=join(libro,'strumenti','laboratori-net')
export const files=new Map()
// Lista esplicita per lasciare fuori dati, impostazioni personali e prodotti di build.
const inclusi=[
  '.gitignore',
  'Avalonia/Avalonia.csproj',
  'Avalonia/Finestra.axaml',
  'Avalonia/Program.cs',
  'Directory.Build.props',
  'Esercizi/Esercizi.csproj',
  'Esercizi/Program.cs',
  'Esercizi/asincrono.cs',
  'Esercizi/dati.cs',
  'Esercizi/eventi.cs',
  'Esercizi/linq.cs',
  'Esercizi/tipi.cs',
  'Maui/Inventario.xaml',
  'Maui/Inventario.xaml.cs',
  'Maui/Maui.csproj',
  'Maui/Platforms/Windows/App.xaml',
  'Maui/Platforms/Windows/App.xaml.cs',
  'Modello/Catalogo.cs',
  'Modello/Modello.csproj',
  'Modello/Prodotto.cs',
  'Prove/contratto.mjs',
  'ProveClient/Program.cs',
  'ProveClient/ProveClient.csproj',
  'Python/requirements.txt',
  'Python/server.py',
  'Servizio/Accesso.cs',
  'Servizio/Archivio.cs',
  'Servizio/Pages/Indice.cshtml',
  'Servizio/Pages/Indice.cshtml.cs',
  'Servizio/Pannello.razor',
  'Servizio/Program.cs',
  'Servizio/Ricerca.razor',
  'Servizio/Ricerca.razor.cs',
  'Servizio/Rotte.cs',
  'Servizio/Servizio.csproj',
  'Servizio/Tabella.razor',
  'Servizio/wwwroot/stile.css',
  'Wpf/Finestra.xaml',
  'Wpf/Program.cs',
  'Wpf/Wpf.csproj',
  'LEGGIMI.md'
]
for(const nome of inclusi){
  files.set(nome,readFileSync(join(base,nome),'utf8').replaceAll('\r\n','\n'))
}
const hash=createHash('sha256').update(JSON.stringify(registro))
for(const [nome,testo] of files)if(!nome.endsWith('.md'))hash.update(nome).update(testo)
export const firma=hash.digest('hex').slice(0,16)
export function controlla(id,codice){verificaCodice(id,codice,files,registro)}

export async function pacchettoNet(dati){
  const JSZip=createRequire(new URL('./prova-ambiente/package.json',import.meta.url))('jszip')
  const zip=new JSZip()
  const voci=new Map(dati.voci.map(v=>[v.id,v]))
  const guida=['# Esempi del laboratorio','Apri prima LEGGIMI.md. Trovi qui le righe dei sorgenti e le verifiche da ripetere.']
  for(const [id,f] of Object.entries(registro)){
    const v=voci.get(id)
    controlla(id,v?.codice?.testo||'')
    guida.push('## '+v.titolo+' · '+v.catalogo,f.file+' · '+f.da+'–'+f.a,v.cosa,v.nota)
    if(f.caso)guida.push('    dotnet run --project Esercizi -- '+f.caso,'Risultato atteso · '+v.uscita)
    if(f.rich)guida.push(f.rich+' · '+f.esito)
  }
  const elementi=new Map(files)
  elementi.set('ESEMPI.md',guida.join('\n\n')+'\n')
  elementi.set('LICENSE',readFileSync(join(libro,'LICENSE'),'utf8'))
  for(const [nome,testo] of elementi)zip.file(nome,testo,{date:new Date('2026-01-01T00:00:00Z'),createFolders:false})
  writeFileSync(join(libro,'moduli','laboratori-net.zip'),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
}
