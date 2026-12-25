---
argomento: scorte-slint
titolo: Scorte · Slint
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py slint. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Dichiarare il contratto della vista Slint {#scorte-avvio}
sintassi: in-out property
cosa: Esponi in entrambe le direzioni solo i valori modificabili.
cerca: slint scorte in out property avvio desktop database inventario gui
livello: medio
prova: esegui

La lista e il totale arrivano dal modello e il callback trasmette le intenzioni.

```slint
in property <bool> attesa;
in property <string> messaggio;
in property <string> totale;
in property <[RigaVista]> righe;
in-out property <string> filtro;
in-out property <string> nome;
in-out property <string> pezzi;
in-out property <string> prezzo;
callback comando(string,int);
```

## Filtrare alla conferma di LineEdit {#scorte-cerca}
sintassi: accepted
cosa: Collega filtro in entrambe le direzioni e usa Invio per cercare.
cerca: slint scorte accepted cerca desktop database inventario gui
livello: medio
prova: esegui

La proprietà attesa blocca la modifica durante la richiesta.

```slint
LineEdit {
    text <=> root.filtro;
    placeholder-text: "Cerca un prodotto";
    accessible-label: "Cerca un prodotto";
    enabled: !root.attesa;
    accepted => { root.comando("cerca",0); }
}
```

## Mostrare una riga per elemento in Slint {#scorte-elenco}
sintassi: for r in root.righe
cosa: Ripeti un pulsante nel contenitore scorrevole.
cerca: slint scorte for r in root righe elenco desktop database inventario gui
livello: medio
prova: esegui

L’etichetta è leggibile e il comando trasporta il codice numerico.

```slint
ScrollView {
    VerticalLayout {
        spacing: 5px;
        for r in root.righe: Button {
            text: r.testo;
            enabled: !root.attesa;
            clicked => { root.comando("seleziona",r.id); }
        }
        Rectangle { vertical-stretch: 1; }
    }
}
```

## Collegare quantità e prezzo in Slint {#scorte-editor}
sintassi: text <=> root.prezzo
cosa: Usa un collegamento bidirezionale per ogni valore.
cerca: slint scorte text root prezzo editor desktop database inventario gui
livello: medio
prova: esegui

Il separatore decimale viene interpretato dal dominio solo al salvataggio.

```slint
LineEdit {
    text <=> root.pezzi;
    placeholder-text: "Pezzi";
    accessible-label: "Pezzi";
    enabled: !root.attesa;
    accepted => { root.comando("salva",0); }
}
LineEdit {
    text <=> root.prezzo;
    placeholder-text: "Prezzo in euro";
    accessible-label: "Prezzo in euro";
    enabled: !root.attesa;
    accepted => { root.comando("salva",0); }
}
```

## Leggere la bozza nel callback Rust {#scorte-azioni}
sintassi: on_comando
cosa: Recupera la finestra dal riferimento debole e copia i campi prima di avviare il lavoro.
cerca: slint rust scorte on_comando azioni desktop database inventario gui
livello: medio
prova: esegui

Evita una seconda richiesta se il flag è attivo.

```rust
fn collega(ui:&Scorte,stato:Rc<RefCell<Stato>>){
    let debole=ui.as_weak();
    ui.on_comando(move|azione,id|{
        let Some(ui)=debole.upgrade() else{return};
        if ui.get_attesa(){return;}
        let mut s=stato.borrow().clone();
        s.nome=ui.get_nome().to_string();
        s.pezzi=ui.get_pezzi().to_string();
        s.prezzo=ui.get_prezzo().to_string();
        s.filtro=ui.get_filtro().to_string();
        let comando=Comando::nuovo(azione.as_str(),id,&s);
        ui.set_attesa(true);
```

## Rientrare nel ciclo degli eventi Slint {#scorte-attesa}
sintassi: upgrade_in_event_loop
cosa: Esegui la richiesta su un thread di lavoro.
cerca: slint rust scorte upgrade_in_event_loop attesa desktop database inventario gui
livello: medio
prova: compila

Riporta il risultato alla finestra tramite un riferimento debole, così la chiusura rimane possibile.

```rust
let ui=ui.as_weak();
std::thread::spawn(move||{
    let prossimo=comando.esegui();
    let _=ui.upgrade_in_event_loop(move|ui|{
        STATO.with(|b|*b.borrow_mut()=prossimo.clone());
        mostra(&ui,&prossimo);
    });
});
```

## Individuare un pulsante con la sua etichetta {#scorte-test}
sintassi: mock_single_click
cosa: Usa una build di debug con informazioni sugli elementi.
cerca: slint rust scorte mock_single_click test desktop database inventario gui
livello: medio
prova: esegui

La prova usa il backend di test e invoca direttamente avvio e selezione.

```rust
if ["avvio","seleziona"].contains(&passo.azione.as_str()){
    ui.invoke_comando(passo.azione.as_str().into(),passo.codice);
}else{
    let mut nome=passo.azione.clone();
    nome[..1].make_ascii_uppercase();
    let b=i_slint_backend_testing::ElementHandle::find_by_accessible_label(&ui,&nome).next().unwrap();
    b.mock_single_click(slint::platform::PointerEventButton::Left);
}
passo.verifica(&stato.borrow());
assert_eq!(ui.get_pezzi().as_str(),stato.borrow().pezzi);
```
