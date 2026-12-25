// Confronto della stessa operazione. I dati e i risultati vengono dalle schede originali.
import { ctx } from '../contesto.js'
import { e } from '../util.js'
import { linkApi } from './legami.js'

const nomi = { wpf:'WPF', avalonia:'Avalonia', maui:'.NET MAUI', blazor:'Blazor' }
const famiglie = {
  desktop: {titolo:'WPF e Avalonia', cataloghi:['wpf','avalonia'], versione:10, zip:'desktop'},
  interfacce: {titolo:'.NET MAUI e Blazor', cataloghi:['maui','blazor'], versione:11, zip:'maui-blazor'}
}
const gruppo=cat=>famiglie.interfacce.cataloghi.includes(cat)?'interfacce':'desktop'
const scarica=via=>`<a href="moduli/laboratori-${famiglie[via].zip}.zip" download>Scarica i due progetti .NET</a>`
const link=(via,k,testo)=>`<a href="#confronta/${via}.${e(k)}">${e(testo)}</a>`
const passa=(v,k)=>!k.startsWith('net-')&&!k.startsWith('scorte-')&&famiglie[gruppo(v.cat)].cataloghi.every(cat=>ctx.D.perId.has(cat+'.'+k))
const estensione=cat=>cat==='avalonia'?'axaml':cat==='blazor'?'razor':'xaml'

export function azioniDesktop(c){
  if(!Object.hasOwn(nomi,c.id))return ''
  const via=gruppo(c.id)
  return `<nav class="modi" aria-label="Laboratori .NET">${link(via,'saluto',famiglie[via].titolo+' a confronto')}${scarica(via)}</nav>`
}

function istruzioni(v,figura){
  const k=v.id.split('.')[1]
  const file=`Vista_${k.replaceAll('-','_')}.${estensione(v.cat)}`
  if(gruppo(v.cat)==='interfacce'){
    const nativa=v.cat==='maui'
    const comando=nativa?'dotnet run --project maui/App/Laboratorio.csproj':
      'dotnet publish blazor/AtlanteBlazor.csproj -c Release -o ./sito-locale\nSet-Location sito-locale\ndotnet AtlanteBlazor.dll --urls http://127.0.0.1:5187'
    return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(file)}</summary>
      <p>Estrai lo ZIP e apri PowerShell nella cartella estratta. Occorrono l’SDK .NET 11${nativa?' e il workload MAUI per Windows':''}. Il primo ripristino può richiedere Internet.</p>
      ${figura(comando,'powershell',{titolo:nativa?'Avvia su Windows':'Avvia il sito locale'})}
      <p>${nativa?`Scegli <b>${e(k)}</b> dal menu. Per provare tutte le uscite senza schermo usa <code>dotnet run --project maui/Prove</code>. Il progetto Android condivide le viste.`:`Apri <code>http://127.0.0.1:5187/${e(k)}</code> e tieni acceso il server. Premi Ctrl+C per fermarlo.`}</p>
      <p>Vista in <code>${nativa?'maui/App':'blazor'}/Viste/${e(file)}</code>, logica nella classe parziale <code>${e(file)}.cs</code>.</p>
    </details>`
  }
  return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(file)}</summary>
    <p>Estrai lo ZIP e apri il terminale nella cartella <code>${v.cat}</code>. Serve l’SDK .NET 10${v.cat==='wpf'?' su Windows':' e, al primo ripristino, i pacchetti NuGet di Avalonia 12.2.2'}.</p>
    ${figura('dotnet run -- apri '+k,'powershell',{titolo:'Apri la finestra'})}
    <p>Modifica la vista in <code>${e(file)}</code> e la logica in <code>${e(file)}.cs</code>. Per controllare tutte le uscite, chiudi la finestra ed esegui <code>dotnet run -- verifica</code>.</p>
  </details>`
}

function sorgenti(v,figura){
  const xml=v.p?.find(b=>b.l==='xml'||b.l==='html')
  const vista=xml?figura(xml.t,xml.l,{titolo:'Vista · '+(v.cat==='blazor'?'Razor':estensione(v.cat).toUpperCase())}):''
  return vista+figura(v.k.t,'csharp',{titolo:v.cat==='blazor'?'C# · classe parziale':'C# · dopo InitializeComponent()',uscita:v.u})
}

export function esempioDesktop(v,figura){
  const k=v.id.split('.')[1]
  const via=gruppo(v.cat)
  return `<div class="modi">${passa(v,k)?link(via,k,'Confronta '+famiglie[via].titolo):''}${scarica(via)}</div>${istruzioni(v,figura)}${sorgenti(v,figura)}`
}

function colonna(v,{figura,badge}){
  return `<article class="lab-col" data-catalogo="${v.cat}">
    <header><h2>${nomi[v.cat]}</h2>${badge(v.st)}</header>
    <p>${v.c}</p>
    ${v.n?`<div class="nota">${v.n}</div>`:''}
    ${istruzioni(v,figura)}${sorgenti(v,figura)}
    <div class="modi"><a href="#v/${e(v.id)}">Scheda ${nomi[v.cat]}</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${e(v.id)}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${e(v.id)}">Note e codice</button></div>
  </article>`
}

const differenze={
  seleziona:'WPF riceve la lunghezza, Avalonia la posizione finale esclusa. Per prendere tre caratteri a partire da 3, usa rispettivamente 3 e 6.',
  visibilita:'In WPF Visibility distingue Hidden da Collapsed. Il booleano IsVisible di Avalonia non offre questa terza possibilità.',
  stile:'WPF applica una risorsa con chiave. Avalonia associa lo stile ai pulsanti che hanno la classe primario.',
  risorsa:'La chiave è identica. Cambia la dichiarazione del tipo numerico nelle risorse della vista.',
  suggerimento:'In WPF ToolTip appartiene al controllo. In Avalonia ToolTip.Tip è una proprietà associata.',
  segnaposto:'La prima vista usa un testo di aiuto esterno. Nella seconda il segnaposto è una proprietà del campo.',
  binding:'Il binding WPF viene elaborato dal dispatcher. Il progetto Avalonia usa ReflectionBinding e legge il nome della proprietà a runtime.',
  'cambio-contesto':'Il dato mostrato cambia due volte. In WPF la prova lascia al dispatcher il tempo di aggiornare il testo.',
  'filtro-live':'Il laboratorio simula tre modifiche del testo e conta le righe. In Avalonia attende la coda degli eventi tra una modifica e la successiva.',
  esempio:'Il clic modifica il contenuto del pulsante in WPF e il titolo della finestra in Avalonia.'
}
const noteWeb={
  esempio:'Due reazioni al primo comando. MAUI disabilita il pulsante, Blazor aggiorna il contatore della pagina.',
  'filtro-live':'MAUI riceve TextChanged e aggiorna i figli del pannello. Blazor riceve oninput e rigenera l’elenco con foreach.',
  saluto:'In MAUI leggi i campi della vista al clic. In Blazor @bind trasferisce i dati al componente quando il campo cambia e perde il focus.',
  menu:'In MAUI una selezione assente corrisponde a null. In questa pagina Razor la prima opzione ha un valore vuoto.',
  visibilita:'MAUI mantiene il controllo nella pagina e ne modifica IsVisible. Blazor crea o rimuove il nodo HTML.',
  aggiungi:'MAUI osserva una ObservableCollection. Blazor ridisegna il componente dopo l’evento e legge la List aggiornata.'
}
export function confrontoDesktop(k,componenti,via='desktop'){
  const famiglia=famiglie[via]
  const {briciole}=componenti
  const schede=famiglia.cataloghi.map(c=>ctx.D.perId.get(c+'.'+k))
  if(schede.some(v=>!v?.k))return null
  const gruppi=ctx.D.catPerId.get(famiglia.cataloghi[0]).argomenti.map(a=>ctx.D.argPerId.get(a))
  const indice=gruppi.map(a=>`<optgroup label="${e(a.titolo)}">${a.voci.map(id=>{
    const v=ctx.D.perId.get(id),chiave=id.split('.')[1]
    if(!passa(v,chiave))return ''
    return `<option value="${e(chiave)}"${chiave===k?' selected':''}>${e(v.t)}</option>`
  }).join('')}</optgroup>`).join('')
  return `<div class="vista-confronta lab-desktop">
    ${briciole([['Confronta','#confronta'],[famiglia.titolo]])}
    <header class="testata"><p class="occhiello">Laboratori · .NET ${famiglia.versione}</p>
    <h1>${e(famiglia.titolo)}</h1>
    <div class="modi"><label class="scelta"><span>Operazione</span><select id="caso-desktop" data-via-lab="${via}">${indice}</select></label>${scarica(via)}</div>
    <p class="intro">${e(via==='interfacce'?(noteWeb[k]||'Confronta lo stesso compito in una pagina XAML e in un componente Razor. Le uscite sono state verificate sui controlli MAUI in memoria e in Edge per Blazor.'):(differenze[k]||'Confronta la vista e il codice C# della stessa operazione. Ogni progetto contiene la propria finestra e la verifica del risultato.'))}</p>
    </header><div class="lab-coppia">${schede.map(v=>colonna(v,componenti)).join('')}</div>
  </div>`
}
