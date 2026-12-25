---
argomento: scorte-tauri
titolo: Scorte · Tauri
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py tauri. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Creare la WebView del magazzino {#scorte-avvio}
sintassi: WebviewWindowBuilder
cosa: Registra i comandi e apri la vista locale.
cerca: tauri rust scorte webviewwindowbuilder avvio desktop database inventario gui
livello: medio
prova: esegui

Durante il test la finestra rimane nascosta e riceve i casi tramite uno script iniziale.

```rust
fn main(){
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![esegui,fine])
        .setup(|app|{
            let prova=env::var("SCORTE_PROVA").as_deref()==Ok("1");
            let mut vista=WebviewWindowBuilder::new(app,"main",WebviewUrl::App("index.html".into()))
                .title("Scorte · Tauri").inner_size(1060.,800.).min_inner_size(380.,510.).visible(!prova);
            if prova {
                let casi:serde_json::Value=serde_json::from_str(include_str!("../../../prove/casi.json"))?;
                vista=vista.initialization_script(format!("window.__SCORTE_PROVA__={};",casi));
            }
            vista.build()?;
```

## Distinguere i due submit in Tauri {#scorte-cerca}
sintassi: preventDefault
cosa: Associa ricerca e modifica a comandi diversi.
cerca: tauri ts scorte preventdefault cerca desktop database inventario gui
livello: medio
prova: esegui

Impedisci il caricamento di una nuova pagina quando premi Invio.

```ts
for(const [id,op] of [['ricerca','cerca'],['editor','salva']]){
  elemento(id).addEventListener('submit',e=>{e.preventDefault();void invia(op)})
}
```

## Delegare i clic delle righe dinamiche {#scorte-elenco}
sintassi: closest
cosa: Il gestore sul contenitore sopravvive alla sostituzione della tabella.
cerca: tauri ts scorte closest elenco desktop database inventario gui
livello: medio
prova: esegui

Leggi la chiave da data-id e inviala al ponte.

```ts
blocco.addEventListener('click',e=>{
  if(!(e.target instanceof HTMLElement))return
  const b=e.target.closest('button')
  if(b?.dataset.op)void invia(b.dataset.op)
  else if(b?.dataset.id)void invia('seleziona',Number(b.dataset.id))
})
```

## Mostrare un campo non valido nella WebView {#scorte-editor}
sintassi: aria-invalid
cosa: Sincronizza i valori e lo stato accessibile a ogni risposta.
cerca: tauri ts scorte aria invalid editor desktop database inventario gui
livello: medio
prova: esegui

Annullando la bozza scompare anche l’indicazione di errore.

```ts
function mostra(s:Stato){
  for(const k of campi){
    campo(k).value=s[k]
    campo(k).setAttribute('aria-invalid',String(s.campo===k))
  }
  elemento('totale').textContent=s.totale
  elemento('messaggio').textContent=s.messaggio
  document.body.dataset.esito=s.esito
```

## Richiamare Rust dalla vista TypeScript {#scorte-azioni}
sintassi: core.invoke
cosa: Usa il comando esegui quando la vista gira dentro Tauri.
cerca: tauri ts scorte core invoke azioni desktop database inventario gui
livello: medio
prova: esegui

Lo stesso oggetto viaggia su IPC con Electron.

```ts
function richiesta(comando:Comando){
  if(window.scorte)return window.scorte.invia(comando)
  return window.__TAURI__!.core.invoke<Stato>('esegui',{comando})
}
```

## Evitare di bloccare la WebView di Tauri {#scorte-attesa}
sintassi: spawn_blocking
cosa: Affida l’attesa del processo al runtime.
cerca: tauri rust scorte spawn_blocking attesa desktop database inventario gui
livello: medio
prova: esegui

Se il lavoro viene interrotto restituisci un errore alla vista.

```rust
#[tauri::command]
async fn esegui(comando:Comando)->Result<Stato,String>{
    tauri::async_runtime::spawn_blocking(move||comando.richiesta()).await
        .map_err(|_|"Operazione interrotta".to_string())?
}
```

## Verificare la risposta dopo ogni clic DOM {#scorte-test}
sintassi: querySelector
cosa: Cerca il pulsante relativo al caso e attendi la fine del comando.
cerca: tauri ts scorte queryselector test desktop database inventario gui
livello: medio
prova: esegui

Confronta codice, esito e campi con i valori previsti.

```ts
else{
  const selector=p.azione==='seleziona'?'[data-id="'+p.codice+'"]':
    p.azione==='salva'?'#editor [type=submit]':p.azione==='cerca'?'#ricerca [type=submit]':
    '[data-op="'+p.azione+'"]'
  document.querySelector<HTMLButtonElement>(selector)!.click()
  while(occupato)await new Promise(r=>setTimeout(r,12))
}
for(const [k,v] of Object.entries(p.atteso)){
  const letto=k==='id'?stato?.id:k==='esito'?document.body.dataset.esito:
    k==='totale'?elemento(k).textContent:campo(k).value
  if(letto!==v)throw Error('Passaggio '+n+' · '+k)
}
```
