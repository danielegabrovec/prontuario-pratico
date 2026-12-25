---
argomento: scorte-iced
titolo: Scorte · iced
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py iced. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Caricare i dati con il primo Task {#scorte-avvio}
sintassi: Task
cosa: Restituisci stato e operazione iniziale insieme.
cerca: iced rust scorte task avvio desktop database inventario gui
livello: medio
prova: compila

Il runtime prende in carico la lettura dopo l’avvio.

```rust
fn avvio()->(Self,Task<Evento>){
    let mut app=Self::default();
    let lettura=app.aggiorna(Evento::Azione("avvio",0));
    (app,lettura)
}
```

## Comporre il filtro con row e column {#scorte-cerca}
sintassi: row!
cosa: Metti il campo sulla stessa riga dei due comandi.
cerca: iced rust scorte row cerca desktop database inventario gui
livello: medio
prova: esegui

Separa la parte scorrevole così la navigazione rimane raggiungibile.

```rust
let pannello=column![
    text(format!("Scorte  /  {}",s.totale)).size(26),
    row![editor("filtro","Nome prodotto",&s.filtro).on_submit(Evento::Azione("cerca",0)),
         tasto("Cerca","cerca"),tasto("Tutti","tutti")].spacing(8),
    scrollable(elenco).height(170),
    row![tasto("Precedente","precedente"),tasto("Successivo","successivo")].spacing(8),
```

## Generare pulsanti da una lista in iced {#scorte-elenco}
sintassi: on_press_maybe
cosa: Conserva l’ID dentro il messaggio di ogni riga.
cerca: iced rust scorte on_press_maybe elenco desktop database inventario gui
livello: medio
prova: esegui

Se l’applicazione è occupata passa None per impedire un secondo comando.

```rust
let elenco=column(s.righe.iter().map(|p|{
    button(text(p.titolo(s.id))).width(Length::Fill).padding(9)
        .on_press_maybe((!self.attesa).then_some(Evento::Azione("seleziona",p.id))).into()
})).spacing(5);
```

## Aggiornare una bozza con on_input {#scorte-editor}
sintassi: text_input
cosa: Restituisci il campo privo di callback durante il lavoro.
cerca: iced rust scorte text_input editor desktop database inventario gui
livello: medio
prova: esegui

Quando è attivo genera un messaggio con nome del campo e nuovo testo.

```rust
let editor=|k,etichetta:&'static str,valore:&String|{
    let campo=text_input(etichetta,valore).padding(10);
    if self.attesa{campo}else{campo.on_input(move|v|Evento::Testo(k,v))}
};
```

## Visualizzare comandi ed esito del modulo {#scorte-azioni}
sintassi: column!
cosa: Mantieni la bozza accanto al messaggio.
cerca: iced rust scorte column azioni desktop database inventario gui
livello: medio
prova: esegui

Con un prezzo errato il lettore vede sia il valore digitato sia la correzione richiesta.

```rust
    text("Nome, pezzi e prezzo unitario"),
    row![editor("nome","Nome",&s.nome),editor("pezzi","Pezzi",&s.pezzi),
         editor("prezzo","Euro",&s.prezzo)].spacing(8),
    row![tasto("Annulla","annulla"),tasto("Rileggi","rileggi"),tasto("Salva","salva")].spacing(8),
    text(if self.attesa{"Operazione in corso…"}else{&s.messaggio})
].spacing(12);
container(scrollable(pannello)).padding(18).into()
```

## Eseguire un lavoro bloccante in iced {#scorte-attesa}
sintassi: Task::perform
cosa: Sposta il processo sul pool di lavoro di Tokio.
cerca: iced rust scorte task perform attesa desktop database inventario gui
livello: medio
prova: compila

Il messaggio Ricevuto riporta il risultato nell’aggiornamento della vista.

```rust
Evento::Azione(op,id) if !self.attesa=>{
    self.attesa=true;
    let comando=Comando::nuovo(op,id,&self.stato);
    return Task::perform(async move {
        tokio::task::spawn_blocking(move||comando.esegui()).await.expect("Lavoro interrotto")
    },Evento::Ricevuto);
}
```

## Provare i messaggi senza aprire una finestra {#scorte-test}
sintassi: Evento::Ricevuto
cosa: Inserisci i valori con messaggi di testo e consegna al modello il risultato reale del comando.
cerca: iced rust scorte evento ricevuto test desktop database inventario gui
livello: medio
prova: esegui

La prova costruisce la vista senza avviare il runtime grafico.

```rust
for passo in ponte::casi(){
    for(k,v) in &passo.campi{
        let campo=*ponte::CAMPI.iter().find(|x|**x==k).unwrap();
        let _=app.aggiorna(Evento::Testo(campo,v.clone()));
    }
    let comando=Comando::nuovo(&passo.azione,passo.codice,&app.stato);
    let _=app.aggiorna(Evento::Ricevuto(comando.esegui()));
    let _=app.vista();
    passo.verifica(&app.stato);
}
```
