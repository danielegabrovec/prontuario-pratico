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
vedi: tauri.menu-eventi, tauri.menu-scorciatoia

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

## Voce di menu con scorciatoia {#menu-scorciatoia}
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

## Voci di sistema: copia, incolla, esci {#menu-predefinite}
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
vedi: tauri.tray-cargo, tauri.tray-eventi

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
