---
argomento: scorte-gpui
titolo: Scorte · GPUI
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py gpui. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Aprire la finestra e impostare il focus {#scorte-avvio}
sintassi: open_window
cosa: Crea lo stato nel contesto della nuova finestra.
cerca: gpui rust scorte open_window avvio desktop database inventario gui
livello: medio
prova: compila

Associa il focus alla vista prima di richiedere i dati.

```rust
fn main(){
    gpui_platform::application().run(|cx:&mut App|{
        cx.on_window_closed(|cx,_|if cx.windows().is_empty(){cx.quit()}).detach();
        let opzioni=WindowOptions{
            window_bounds:Some(WindowBounds::Windowed(Bounds::centered(None,size(px(820.),px(600.)),cx))),
            window_min_size:Some(size(px(680.),px(490.))),..Default::default()
        };
        cx.open_window(opzioni,|f,cx|cx.new(|cx|{
            let mut vista=Scorte::nuova(cx);
            f.focus(&vista.focus,cx);
            vista.invia("avvio",0,cx);
            vista
        })).detach_and_log_err(cx);
        cx.activate(true);
```

## Usare Invio e Tab nel filtro di GPUI {#scorte-cerca}
sintassi: KeyDownEvent
cosa: Nel filtro Invio cerca, negli altri campi salva.
cerca: gpui rust scorte keydownevent cerca desktop database inventario gui
livello: medio
prova: compila

Questo editor didattico gestisce la tastiera di base e non implementa IME o appunti.

```rust
fn digita(&mut self,evento:&KeyDownEvent,_:&mut Window,cx:&mut Context<Self>){
    if self.attesa{return;}
    let t=&evento.keystroke;
    let nome=CAMPI[self.campo];
    match t.key.as_str(){
        "tab"=>{self.campo=(self.campo+if t.modifiers.shift{3}else{1})%4;self.sostituisci=true;},
        "escape"=>self.invia("annulla",0,cx),
        "enter"=>self.invia(if self.campo==0{"cerca"}else{"salva"},0,cx),
        "s" if t.modifiers.control=>self.invia("salva",0,cx),
```

## Legare le righe a identificatori GPUI {#scorte-elenco}
sintassi: on_click
cosa: Usa un ID stabile per ogni elemento e conserva la chiave nel listener.
cerca: gpui rust scorte on_click elenco desktop database inventario gui
livello: medio
prova: esegui

Lo stato attivo determina il colore della riga.

```rust
let righe=d.righe.iter().map(|p|{
    let id=p.id;
    div().id(("riga",id as usize)).debug_selector(move||format!("riga-{id}"))
        .bg(rgb(if d.id==id{0xccece5}else{0xffffff})).p_2().rounded_md()
        .cursor_pointer().child(p.titolo(d.id))
        .on_click(cx.listener(move|v,_,_,cx|v.invia("seleziona",id,cx)))
}).collect::<Vec<_>>();
```

## Scegliere il campo da modificare in GPUI {#scorte-editor}
sintassi: FocusHandle
cosa: Il clic attiva un campo e prepara la sostituzione del testo.
cerca: gpui rust scorte focushandle editor desktop database inventario gui
livello: medio
prova: esegui

La prima digitazione sostituisce il valore e le successive lo estendono.

```rust
fn editor(&self,i:usize,etichetta:&str,valore:&str,cx:&mut Context<Self>)->impl IntoElement{
    div().id(CAMPI[i]).cursor_pointer().flex_1().px_3().py_2().rounded_md()
        .bg(rgb(if self.campo==i{0xccece5}else{0xffffff}))
        .child(format!("{etichetta}  ·  {valore}"))
        .on_click(cx.listener(move|v,_,f,cx|{
            f.focus(&v.focus,cx);
            v.campo=i;
            v.sostituisci=true;
            cx.notify();
        }))
}
```

## Collegare Salva a un listener di GPUI {#scorte-azioni}
sintassi: cx.listener
cosa: Il costruttore unico dei pulsanti usa l’ID per distinguere l’azione.
cerca: gpui rust scorte cx listener azioni desktop database inventario gui
livello: medio
prova: esegui

La conferma ha un colore diverso dalle altre operazioni.

```rust
fn tasto(&self,id:&'static str,titolo:&'static str,cx:&mut Context<Self>)->impl IntoElement{
    div().id(id).debug_selector(move||id.to_owned()).cursor_pointer()
        .bg(rgb(if id=="salva"{0x006655}else{0x194561})).text_color(rgb(0xffffff))
        .rounded_md().px_4().py_2().child(titolo)
        .on_click(cx.listener(move|v,_,_,cx|v.invia(id,0,cx)))
}
```

## Aggiornare la vista da un lavoro in background {#scorte-attesa}
sintassi: background_executor
cosa: Passa al lavoro una copia dei dati.
cerca: gpui rust scorte background_executor attesa desktop database inventario gui
livello: medio
prova: esegui

Al termine aggiorna la vista se esiste ancora, rilascia il blocco e richiedi un nuovo disegno.

```rust
if self.attesa{return;}
self.attesa=true;
cx.notify();
let comando=Comando::nuovo(azione,id,&self.dati);
let lavoro=cx.background_executor().spawn(async move{comando.esegui()});
cx.spawn(async move |vista,cx|{
    let dati=lavoro.await;
    let _=vista.update(cx,|v,cx|{
        if let Some(i)=CAMPI.iter().position(|k|*k==dati.campo){v.campo=i;}
        v.dati=dati;
        v.sostituisci=true;
        v.attesa=false;
        cx.notify();
    });
}).detach();
```

## Simulare il clic sul controllo renderizzato {#scorte-test}
sintassi: simulate_click
cosa: Trova il rettangolo tramite il selettore di debug.
cerca: gpui rust scorte simulate_click test desktop database inventario gui
livello: medio
prova: esegui

Il test preme il centro e attende il lavoro prima di verificare lo stato.

```rust
if passo.azione!="avvio"{
    let selettore=if passo.azione=="seleziona"{"riga-2"}else{
        ["precedente","successivo","annulla","rileggi","cerca","tutti","salva"]
            .into_iter().find(|k|*k==passo.azione).unwrap()
    };
    let area=ui.debug_bounds(selettore).expect("Controllo assente");
    ui.simulate_click(area.center(),Default::default());
    ui.run_until_parked();
}
ui.update(|_,cx|passo.verifica(&vista.read(cx).dati));
```
