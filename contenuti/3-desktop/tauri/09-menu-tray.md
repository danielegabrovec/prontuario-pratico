---
argomento: menu-tray
titolo: Menu e icona nell’area di notifica
intro: Il menu dell’applicazione, le voci con scorciatoie, gli eventi del menu e l’icona nella tray.
---

## Creare il menu dell’applicazione {#menu-crea}
sintassi: MenuBuilder::new(app).item(&sottomenu).build()?
cosa: `SubmenuBuilder` costruisce un menu a tendina e `MenuBuilder` raccoglie i sottomenu nella barra. `app.set_menu` lo applica a tutte le finestre.
cerca: MenuBuilder SubmenuBuilder set_menu barra menu applicazione File Modifica menu bar
concetto: web.menu
livello: base
vedi: tauri.menu-eventi, tauri.menu-scorciatoia, electron.menu-crea

Si chiama dentro `setup`: `crea_menu(app)?;`.

```rust
// src-tauri/src/lib.rs
use tauri::menu::{MenuBuilder, SubmenuBuilder};

fn crea_menu(app: &tauri::App) -> tauri::Result<()> {
    let file = SubmenuBuilder::new(app, "File")
        .text("nuovo", "Nuovo contatto")
        .separator()
        .quit()
        .build()?;
    let menu = MenuBuilder::new(app).item(&file).build()?;
    app.set_menu(menu)?;
    Ok(())
}
```

## Creare una voce di menu con scorciatoia {#menu-scorciatoia}
sintassi: MenuItem::with_id(app, id, testo, attiva, Some("CmdOrCtrl+N"))
cosa: `MenuItem::with_id` crea una voce con identificatore, testo, stato (attiva o no) e scorciatoia da tastiera. `CmdOrCtrl` vale Ctrl su Windows e Cmd su macOS.
cerca: MenuItem with_id accelerator scorciatoia tastiera CmdOrCtrl shortcut voce menu
livello: base
vedi: tauri.menu-crea, tauri.menu-eventi

L’ultimo argomento è `Option<&str>`: con `None` la voce non ha scorciatoia.

```rust
// src-tauri/src/lib.rs
use tauri::menu::MenuItem;
use tauri::App;

fn voce_nuovo(app: &App) -> tauri::Result<MenuItem<tauri::Wry>> {
    MenuItem::with_id(app, "nuovo", "Nuovo contatto", true, Some("CmdOrCtrl+N"))
}
```

## Reagire al clic su una voce {#menu-eventi}
sintassi: Builder::on_menu_event(|app, evento| …)
cosa: Ogni clic su una voce chiama la funzione con un evento il cui `id()` è l’identificatore scelto per la voce. Con `match` si distinguono le azioni.
cerca: on_menu_event MenuEvent id clic voce menu match azione emit evento
livello: base
vedi: tauri.menu-crea, tauri.emit-rust

Per far reagire la pagina, mandale un evento con `app.emit`.

```rust
// src-tauri/src/lib.rs
use tauri::Emitter;

pub fn run() {
    tauri::Builder::default()
        .on_menu_event(|app, evento| match evento.id().as_ref() {
            "nuovo" => app.emit("menu-nuovo", ()).unwrap(),
            "esci" => app.exit(0),
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Aggiungere voci di sistema: copia, incolla, esci {#menu-predefinite}
sintassi: PredefinedMenuItem::copy(app, None)
cosa: Le voci predefinite (`copy`, `paste`, `undo`, `quit`, `separator`…) hanno testo e comportamento del sistema, senza gestire eventi. Con `Some("testo")` cambi l’etichetta.
cerca: PredefinedMenuItem copy paste undo quit separator voci sistema Submenu with_items
livello: medio
vedi: tauri.menu-crea

Su macOS il menu Modifica senza queste voci blocca anche Cmd+C e Cmd+V nella pagina.

```rust
// src-tauri/src/lib.rs
use tauri::menu::{PredefinedMenuItem, Submenu};
use tauri::App;

fn menu_modifica(app: &App) -> tauri::Result<Submenu<tauri::Wry>> {
    let copia = PredefinedMenuItem::copy(app, None)?;
    let incolla = PredefinedMenuItem::paste(app, None)?;
    let linea = PredefinedMenuItem::separator(app)?;
    Submenu::with_items(app, "Modifica", true, &[&copia, &linea, &incolla])
}
```

## Attivare o disattivare una voce {#menu-voce-stato}
sintassi: voce.set_enabled(false) · voce.set_text("…")
cosa: Si cerca la voce per identificatore con `menu.get` e si modifica con `set_enabled` o `set_text`: il menu si aggiorna subito.
cerca: set_enabled set_text menu get as_menuitem disabilitare voce grigia aggiornare menu
livello: medio
vedi: tauri.menu-eventi

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;

fn disabilita_nuovo(app: &AppHandle) -> tauri::Result<()> {
    if let Some(voce) = app.menu().and_then(|menu| menu.get("nuovo"))
        && let Some(voce) = voce.as_menuitem()
    {
        voce.set_enabled(false)?;
    }
    Ok(())
}
```

## Creare il menu dalla pagina {#menu-ts}
sintassi: Menu.new({ items: […] }) · menu.setAsAppMenu()
cosa: Il modulo `menu` dell’API JavaScript costruisce lo stesso menu del Rust. Ogni voce può avere un `action`: funzione chiamata al clic, senza eventi.
cerca: Menu.new setAsAppMenu items action accelerator menu javascript frontend voce
concetto: web.menu
livello: medio
vedi: tauri.menu-crea

Servono i permessi `core:menu:default` (già in `core:default`).

```ts
// src/main.ts
import { Menu } from '@tauri-apps/api/menu'

const menu = await Menu.new({
  items: [
    {
      text: 'File',
      items: [
        { id: 'nuovo', text: 'Nuovo contatto', accelerator: 'CmdOrCtrl+N', action: () => console.log('nuovo') },
        { item: 'Quit' },
      ],
    },
  ],
})
await menu.setAsAppMenu()
```

## Attivare l’icona nella tray con la feature {#tray-cargo}
sintassi: tauri = { version = "2", features = ["tray-icon"] }
cosa: Il supporto all’icona nell’area di notifica è una funzione facoltativa del crate `tauri`: senza `tray-icon` il modulo `tauri::tray` non esiste.
cerca: tray-icon feature Cargo.toml features area notifica system tray attivare modulo
livello: base
prova: sintassi
vedi: tauri.tray-crea, tauri.tray-ts

```toml
# src-tauri/Cargo.toml
[dependencies]
tauri = { version = "2", features = ["tray-icon"] }
```

## Mostrare un’icona nella tray con un menu {#tray-crea}
sintassi: TrayIconBuilder::new().icon(icona).menu(&menu).build(app)?
cosa: `TrayIconBuilder` crea l’icona accanto all’orologio, con tooltip e menu che si apre al clic. L’icona dell’app è `app.default_window_icon()`.
cerca: TrayIconBuilder tray icon area notifica menu tooltip default_window_icon system tray
concetto: web.icona-tray
livello: medio
vedi: tauri.tray-cargo, tauri.tray-eventi, electron.tray-crea

```rust
// src-tauri/src/lib.rs
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;

fn crea_tray(app: &tauri::App) -> tauri::Result<()> {
    let esci = MenuItem::with_id(app, "esci", "Esci", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&esci])?;
    TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .tooltip("Rubrica")
        .menu(&menu)
        .build(app)?;
    Ok(())
}
```

## Riaprire la finestra con un doppio clic sulla tray {#tray-eventi}
sintassi: .on_tray_icon_event(|tray, evento| …)
cosa: L’evento `TrayIconEvent` distingue `Click`, `DoubleClick`, `Enter`, `Move` e `Leave`. Dalla tray si risale all’app con `tray.app_handle()`.
cerca: on_tray_icon_event TrayIconEvent DoubleClick Click finestra mostrare riaprire tray evento
livello: medio
vedi: tauri.tray-crea, tauri.finestra-nascondi-rust

Con `show_menu_on_left_click(false)` il clic sinistro non apre il menu e resta libero per l’evento.

```rust
// src-tauri/src/lib.rs
use tauri::tray::{TrayIconBuilder, TrayIconEvent};
use tauri::Manager;

fn tray_doppio_clic(app: &tauri::App) -> tauri::Result<()> {
    TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .on_tray_icon_event(|tray, evento| {
            if let TrayIconEvent::DoubleClick { .. } = evento {
                let _ = tray.app_handle().get_webview_window("main").map(|f| f.show());
            }
        })
        .build(app)
        .map(|_| ())
}
```

## Creare l’icona nella tray dalla pagina {#tray-ts}
sintassi: TrayIcon.new({ icon, tooltip, menu, action })
cosa: La classe `TrayIcon` fa lo stesso lavoro del Rust: `action` riceve gli eventi di clic. Serve la feature `tray-icon` e il permesso `core:tray:default`.
cerca: TrayIcon new tray javascript icona tooltip action defaultWindowIcon frontend area notifica
concetto: web.icona-tray
livello: medio
vedi: tauri.tray-crea, tauri.tray-cargo

```ts
// src/main.ts
import { defaultWindowIcon } from '@tauri-apps/api/app'
import { TrayIcon } from '@tauri-apps/api/tray'

const icona = await defaultWindowIcon()

await TrayIcon.new({
  icon: icona ?? undefined,
  tooltip: 'Rubrica',
  action: (evento) => console.log(evento.type),
})
```

## Creare una voce di menu con segno di spunta {#menu-spunta}
sintassi: CheckMenuItem::with_id(app, id, testo, attiva, spuntata, scorciatoia)
cosa: `CheckMenuItem` è una voce che si accende e si spegne (per esempio «Mostra barra laterale»). Con `is_checked` leggi lo stato e con `set_checked` lo cambi dal codice.
cerca: CheckMenuItem with_id is_checked set_checked spunta checkbox voce menu attiva disattiva vista
livello: base
vedi: tauri.menu-crea, tauri.menu-eventi

```rust
// src-tauri/src/lib.rs
use tauri::menu::{CheckMenuItem, Menu, Submenu};

fn menu_vista(app: &tauri::App) -> tauri::Result<Menu<tauri::Wry>> {
    let barra = CheckMenuItem::with_id(app, "barra", "Mostra barra laterale", true, true, None::<&str>)?;
    let vista = Submenu::with_items(app, "Vista", true, &[&barra])?;
    barra.set_checked(false)?;
    Menu::with_items(app, &[&vista])
}
```

## Aprire un menu contestuale con il clic destro {#menu-contestuale-ts}
sintassi: Menu.new({ items }) · menu.popup()
cosa: `popup` mostra un menu nativo nel punto del cursore. Si apre dall’evento `contextmenu` della pagina, dopo `preventDefault`; ogni voce ha un `action` che parte al clic.
cerca: popup contextmenu menu contestuale clic destro Menu.new items action preventDefault menu nativo
concetto: gui.menu-contestuale
livello: base
vedi: tauri.menu-ts, tauri.menu-predefinite

```ts
// src/main.ts
import { Menu } from '@tauri-apps/api/menu'

document.addEventListener('contextmenu', async (evento) => {
  evento.preventDefault()
  const menu = await Menu.new({
    items: [
      { id: 'copia', text: 'Copia email', action: () => console.log('copia') },
      { item: 'Separator' },
      { id: 'elimina', text: 'Elimina contatto', action: () => console.log('elimina') },
    ],
  })
  await menu.popup()
})
```

## Dare un menu diverso a ogni finestra {#menu-finestra-rust}
sintassi: finestra.set_menu(menu) · finestra.hide_menu() · finestra.remove_menu()
cosa: Su Windows e Linux il menu è legato alla finestra: ognuna può avere il suo. `hide_menu` lo nasconde, `remove_menu` lo toglie. Su macOS il menu è unico per tutta l’app.
cerca: set_menu hide_menu show_menu remove_menu menu finestra window diverso nascondere barra
livello: medio
vedi: tauri.menu-crea, tauri.finestra-builder

```rust
// src-tauri/src/lib.rs
use tauri::menu::{Menu, MenuItem};
use tauri::WebviewWindow;

fn menu_impostazioni(finestra: &WebviewWindow) -> tauri::Result<()> {
    let chiudi = MenuItem::with_id(finestra, "chiudi", "Chiudi", true, None::<&str>)?;
    let menu = Menu::with_items(finestra, &[&chiudi])?;
    finestra.set_menu(menu)?;
    finestra.hide_menu()
}
```

## Cambiare icona e suggerimento della tray {#tray-aggiorna-rust}
sintassi: app.tray_by_id("id") · tray.set_icon(Some(img)) · tray.set_tooltip(Some(testo))
cosa: Dai un id all’icona con `TrayIconBuilder::with_id` e ritrovala più tardi con `tray_by_id`: puoi cambiare icona, tooltip e menu per segnalare uno stato (notifiche, sincronizzazione).
cerca: tray_by_id with_id set_icon set_tooltip set_menu Image new_owned aggiornare tray stato notifica badge
livello: medio
vedi: tauri.tray-crea, tauri.tray-nascondi-rust

```rust
// src-tauri/src/lib.rs
use tauri::{image::Image, AppHandle};

fn segnala_nuovi(app: &AppHandle, nuovi: u32) -> tauri::Result<()> {
    if let Some(tray) = app.tray_by_id("principale") {
        let rosso = Image::new_owned([255, 0, 0, 255].repeat(16 * 16), 16, 16);
        tray.set_icon(Some(rosso))?;
        tray.set_tooltip(Some(format!("Rubrica: {nuovi} nuovi contatti")))?;
    }
    Ok(())
}
```

## Reagire solo al clic sinistro sulla tray {#tray-clic-sinistro}
sintassi: show_menu_on_left_click(false) · TrayIconEvent::Click { button, button_state, .. }
cosa: Il clic genera due eventi, pressione e rilascio: controlla `button_state: Up` per agire una volta sola. Con `show_menu_on_left_click(false)` il menu resta al clic destro.
cerca: TrayIconEvent Click MouseButton Left MouseButtonState Up show_menu_on_left_click clic sinistro tray doppio evento
livello: medio
vedi: tauri.tray-eventi, tauri.tray-crea

```rust
// src-tauri/src/lib.rs
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::Manager;
fn tray_clic_sinistro(app: &tauri::App) -> tauri::Result<()> {
    TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .show_menu_on_left_click(false)
        .on_tray_icon_event(|tray, evento| {
            if matches!(evento, TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. }) {
                let _ = tray.app_handle().get_webview_window("main").map(|f| f.show());
            }
        })
        .build(app)
        .map(|_| ())
}
```

## Nascondere o togliere l’icona dalla tray {#tray-nascondi-rust}
sintassi: tray.set_visible(false) · app.remove_tray_by_id("id")
cosa: `set_visible(false)` nasconde l’icona e la si può rimostrare; `remove_tray_by_id` la distrugge. Serve per un’opzione «mostra l’icona nell’area di notifica» nelle impostazioni.
cerca: set_visible remove_tray_by_id tray_by_id nascondere rimuovere icona area notifica impostazione mostra tray
livello: medio
vedi: tauri.tray-aggiorna-rust, tauri.tray-crea

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;

#[tauri::command]
fn mostra_tray(app: AppHandle, visibile: bool) -> Result<(), String> {
    let tray = app.tray_by_id("principale").ok_or("tray non trovata")?;
    tray.set_visible(visibile).map_err(|e| e.to_string())
}
```

## Mostrare la finestra Informazioni dal menu {#menu-informazioni}
sintassi: SubmenuBuilder::about_with_text(testo, Some(AboutMetadata))
cosa: La voce predefinita `about` apre la finestra «Informazioni su» del sistema; `AboutMetadataBuilder` imposta nome, versione, copyright e sito.
cerca: about AboutMetadata AboutMetadataBuilder informazioni su versione copyright credits website finestra info
concetto: web.finestra-informazioni
livello: medio
vedi: tauri.menu-predefinite, tauri.info-app-ts, electron.about-panel

Alcuni campi dipendono dal sistema: `authors`, `license` e `website` non si vedono su macOS, `credits` esiste solo su macOS.

```rust
// src-tauri/src/lib.rs
use tauri::menu::{AboutMetadataBuilder, MenuBuilder, SubmenuBuilder};

fn menu_aiuto(app: &tauri::App) -> tauri::Result<()> {
    let info = AboutMetadataBuilder::new()
        .name(Some("Rubrica"))
        .version(Some("1.4.0"))
        .copyright(Some("© 2026 Studio Esempio"))
        .build();
    let aiuto = SubmenuBuilder::new(app, "Aiuto")
        .about_with_text("Informazioni su Rubrica", Some(info))
        .build()?;
    app.set_menu(MenuBuilder::new(app).item(&aiuto).build()?)?;
    Ok(())
}
```
