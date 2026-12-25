---
argomento: mag-vista
titolo: Magazzino · Costruire la vista
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Avviare l’applicazione {#mag-avvio}
sintassi: Magazzino::new() e run()
cosa: La finestra nasce dopo la scelta della sorgente dati. Senza argomenti i due programmi usano lo stesso campione.
cerca: slint rust magazzino startup main aprire app finestra
livello: medio
prova: compila

Il costruttore crea il componente generato. Collega i callback prima di entrare nel ciclo degli eventi.

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    let banco = nucleo::client::avvio()?;
    let ui = Magazzino::new()?;
    collega(&ui, banco);
    ui.run()?;
    Ok(())
}
```

## Definire le dimensioni della finestra {#mag-dimensioni}
sintassi: preferred-width e min-width
cosa: Imposta una dimensione iniziale e una minima per non comprimere troppo le informazioni.
cerca: slint rust magazzino bounds dimensione finestra larghezza altezza
livello: medio
prova: compila

La dimensione preferita e i limiti minimi si dichiarano nel componente Window.

```slint
export component Magazzino inherits Window {
    title: "Prontuario · Rust e Slint";
    preferred-width: 780px;
    preferred-height: 670px;
    min-width: 540px;
    min-height: 550px;
    background: #f1f6fc;
```

## Separare vista e stato {#mag-stato}
sintassi: RefCell::new(banco)
cosa: La struttura Banco gestisce dati e transizioni in entrambi i programmi. La vista traduce i gesti in comandi.
cerca: slint rust magazzino stato condiviso entity refcell dati
livello: medio
prova: compila

Il callback possiede lo stato tramite move. RefCell permette di modificarlo al momento del comando.

```rust
fn collega(ui: &Magazzino, banco: Banco) {
    mostra(ui, &banco);
    let debole = ui.as_weak();
    let stato = RefCell::new(banco);
    ui.on_azione(move |id| {
```

## Scegliere cosa mostrare {#mag-modello}
sintassi: in property e callback
cosa: Separa il dato completo dalle informazioni effettivamente necessarie alla finestra.
cerca: slint rust magazzino render proprietà input callback modello
livello: medio
prova: compila

Le proprietà di ingresso trasportano i valori da Rust alla vista. La callback comunica nella direzione opposta.

```slint
in property <string> posizione;
in property <string> gruppo;
in property <string> titolo;
in property <string> descrizione;
in property <string> origine;
in property <string> righe;
in property <string> esito;
in property <int> clic;
callback azione(int);
```

## Disporre i pannelli in colonna {#mag-colonna}
sintassi: VerticalBox
cosa: Mantieni il titolo sopra i dati e i comandi sotto il risultato.
cerca: slint rust magazzino layout verticale colonna flex margini
livello: medio
prova: compila

Il contenitore assegna spaziatura e margini ai suoi figli. Il testo lungo va a capo secondo le regole della vista.

```slint
VerticalBox {
    padding: 22px;
    spacing: 12px;
    Text { text: root.gruppo; color: #1559ad; }
    Text { text: root.titolo; font-size: 22px; font-weight: 700; wrap: word-wrap; color: #172f4a; }
    Text { text: root.descrizione; wrap: word-wrap; color: #172f4a; }
```

## Allineare titolo e posizione {#mag-testata}
sintassi: HorizontalLayout
cosa: Mostra il nome dell’app a sinistra e il numero dell’esercizio a destra.
cerca: slint rust magazzino header titolo riga posizione allineamento
livello: medio
prova: compila

Il secondo testo usa l’allineamento a destra e legge la proprietà posizione del componente.

```slint
Rectangle {
    height: 58px;
    background: #153765;
    HorizontalLayout {
        padding: 18px;
        Text { text: "Prontuario  /  Rust  /  Slint"; color: #fff; }
        Text { text: root.posizione; color: #fff; horizontal-alignment: right; }
    }
}
```

## Distinguere titolo e istruzioni {#mag-tipografia}
sintassi: font-size e font-weight
cosa: Cambia la gerarchia visiva senza introdurre nuovi campi nel modello.
cerca: slint rust magazzino testo carattere titolo font dimensione
livello: medio
prova: compila

Il testo dichiarativo segue le proprietà del componente. La descrizione si adatta alla larghezza disponibile.

```slint
Text { text: root.gruppo; color: #1559ad; }
Text { text: root.titolo; font-size: 22px; font-weight: 700; wrap: word-wrap; color: #172f4a; }
Text { text: root.descrizione; wrap: word-wrap; color: #172f4a; }
```

## Mostrare i dati della tabella {#mag-righe}
sintassi: Text { text: root.righe; }
cosa: Visualizza fino a quattro prodotti, con quantità e prezzo, e segnala eventuali righe ulteriori.
cerca: slint rust magazzino elenco children tabella dati prodotti
livello: medio
prova: compila

Il testo formattato arriva dal banco tramite una proprietà. Le interruzioni di riga sono conservate.

```slint
Rectangle {
    border-radius: 10px;
    background: #fff;
    VerticalBox {
        padding: 14px;
        Text { text: root.origine; color: #116c68; }
        Text { text: root.righe; color: #172f4a; wrap: word-wrap; }
    }
}
```

## Presentare un risultato che cambia {#mag-esito}
sintassi: root.esito e root.clic
cosa: Dopo il comando mostra il nuovo valore e il numero di esecuzioni.
cerca: slint rust magazzino risultato contatore pressione testo
livello: medio
prova: compila

Il legame tra proprietà e testo aggiorna l’uscita. Il riquadro di scorrimento contiene anche messaggi lunghi.

```slint
Rectangle {
    border-radius: 10px;
    background: #d8f2eb;
    VerticalBox {
        padding: 14px;
        Text { text: "Risultato · " + root.clic + " esecuzioni"; color: #0b554a; }
        ScrollView {
            Text { text: root.esito; font-size: 18px; color: #0b554a; wrap: word-wrap; }
        }
    }
}
```

## Affiancare quattro pulsanti {#mag-riga}
sintassi: HorizontalBox
cosa: I comandi hanno lo stesso ordine nelle due viste, per poter ripetere la prova.
cerca: slint rust magazzino layout pulsante riga comandi orizzontale
livello: medio
prova: compila

La riga contiene quattro Button. La finestra ha una dimensione minima per lasciare spazio alle etichette.

```slint
HorizontalBox {
    Button { text: "Indietro"; clicked => { root.azione(0); } }
    Button { text: "Avanti"; clicked => { root.azione(1); } }
    Button { text: "Esegui"; primary: true; clicked => { root.azione(2); } }
    Button { text: "Ripristina"; clicked => { root.azione(3); } }
}
```
