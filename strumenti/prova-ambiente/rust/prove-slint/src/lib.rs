//! Piattaforma di prova per gli esempi del catalogo slint (strumenti/adattatori/slint.mjs).
//!
//! L’adattatore aggiunge `prove_slint::prova();` all’inizio di `main` di ogni esempio. Da lì in
//! poi Slint usa questa piattaforma: finestre disegnate in memoria (mai sullo schermo) e un ciclo
//! degli eventi che elabora timer e richieste per al massimo 1 secondo e poi ritorna, così
//! `ui.run()` e `slint::run_event_loop()` finiscono da soli.

use std::cell::Cell;
use std::rc::Rc;
use std::sync::Mutex;
use std::time::{Duration, Instant};

use slint::platform::software_renderer::{MinimalSoftwareWindow, RepaintBufferType};
use slint::platform::{EventLoopProxy, Platform, WindowAdapter};
use slint::{EventLoopError, PlatformError};

const LIMITE: Duration = Duration::from_secs(1);

type Lavoro = Box<dyn FnOnce() + Send>;
static IN_CODA: Mutex<Vec<Lavoro>> = Mutex::new(Vec::new());
static FERMA: Mutex<bool> = Mutex::new(false);

thread_local! {
    static INSTALLATA: Cell<bool> = const { Cell::new(false) };
}

struct Proxy;

impl EventLoopProxy for Proxy {
    fn quit_event_loop(&self) -> Result<(), EventLoopError> {
        *FERMA.lock().unwrap() = true;
        Ok(())
    }

    fn invoke_from_event_loop(&self, lavoro: Box<dyn FnOnce() + Send>) -> Result<(), EventLoopError> {
        IN_CODA.lock().unwrap().push(lavoro);
        Ok(())
    }
}

struct Prova;

impl Platform for Prova {
    fn create_window_adapter(&self) -> Result<Rc<dyn WindowAdapter>, PlatformError> {
        let finestra = MinimalSoftwareWindow::new(RepaintBufferType::NewBuffer);
        finestra.set_size(slint::PhysicalSize::new(800, 600));
        Ok(finestra)
    }

    fn run_event_loop(&self) -> Result<(), PlatformError> {
        *FERMA.lock().unwrap() = false;
        let fine = Instant::now() + LIMITE;
        loop {
            let lavori: Vec<Lavoro> = std::mem::take(&mut *IN_CODA.lock().unwrap());
            let fatto_qualcosa = !lavori.is_empty();
            for lavoro in lavori {
                lavoro();
            }
            slint::platform::update_timers_and_animations();
            if *FERMA.lock().unwrap() || Instant::now() >= fine {
                break;
            }
            match slint::platform::duration_until_next_timer_update() {
                None if !fatto_qualcosa && IN_CODA.lock().unwrap().is_empty() => break,
                None => {}
                Some(attesa) => std::thread::sleep(attesa.min(Duration::from_millis(10))),
            }
        }
        Ok(())
    }

    fn new_event_loop_proxy(&self) -> Option<Box<dyn EventLoopProxy>> {
        Some(Box::new(Proxy))
    }
}

/// Installa la piattaforma di prova (una volta sola; le chiamate successive non fanno niente).
pub fn prova() {
    if INSTALLATA.with(|i| i.replace(true)) {
        return;
    }
    let _ = slint::platform::set_platform(Box::new(Prova));
}
