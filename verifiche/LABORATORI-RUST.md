# Quinto ciclo · Magazzino Rust

La copia locale del [Prontuario](../manuale.html) contiene 15.778 voci, 131 cataloghi e 19 aree. Il [pacchetto Cargo](../moduli/laboratori-rust.zip) contiene il modello Rust, l’API locale, le due interfacce, i test, Cargo.lock e la [guida operativa](../strumenti/laboratori-rust/LEGGIMI.md). I programmi compilati, i file dei database e le dipendenze scaricate restano fuori dall’archivio.

## Percorso di verifica

Apri **Magazzino Rust**. Il caso iniziale mostra lo scarico di tre quaderni da una disponibilità di quattro. Seleziona Inizio, Primo clic, Secondo clic e Ripristina. I risultati registrati devono mostrare quattro pezzi, un pezzo, ancora un pezzo con l’avviso di scorta insufficiente e infine quattro pezzi. Il lettore riproduce le uscite registrate dal programma Rust, non compila il sorgente nel browser.

Apri **GPUI e Slint** per confrontare lo stesso compito nei due toolkit. In **API e database** trovi le rotte HTTP, i task Tokio, i comandi SQL e le verifiche di concorrenza. I frammenti indicano il file e l’intervallo di righe. Apri ESEMPI.md nel pacchetto per passare alla versione completa.

## Contenuti

| Catalogo | Voci aggiunte | Voci totali | Verifica |
|---|---:|---:|---|
| Rust | 40 | 526 | Valore ottenuto dal programma e confronto con l’uscita attesa |
| GPUI | 20 | 21 | Frammenti del programma compilato e clic simulati nel backend di test |
| Slint | 20 | 97 | Dichiarazioni .slint, logica Rust e clic sui pulsanti nel backend di test |
| Axum | 16 | 136 | Router e gestori compilati, prove in memoria e HTTP su loopback |
| Tokio | 10 | 133 | Otto esempi con uscita controllata e due frammenti compilati |
| Database dal codice | 10 | 516 | SQLx, SQLite e PostgreSQL |

Le 116 voci aggiunte si dividono in 48 eseguite con uscita individuale e 68 estratte da unità compilate. Il nome del file, l’intervallo e il testo di ogni estratto sono confrontati con i sorgenti. Le prove aggiuntive sui programmi completi restano distinte dal badge della singola scheda.

## Cosa è stato provato

- Windows, Rust 1.100.1 MSVC, edizione Rust 2024. Versioni fissate nel lockfile per GPUI 0.3.0, Slint 1.19.1, Tokio 1.54.2, Axum 0.8.9 e SQLx 0.9.1. Clippy ha completato il controllo del workspace con gli avvisi trattati come errori.
- I due programmi grafici condividono Banco, i 40 esercizi e la logica di caricamento. GPUI individua le aree disegnate per selettore ed esegue clic simulati. Slint trova i comandi per etichetta accessibile e simula il clic con il backend di test. Le prove attraversano tutti gli esercizi e verificano il ripristino. Resta da controllare la resa delle due finestre sui backend nativi con GPU e schermo reali.
- L’API è stata avviata due volte per ciascun database di prova, con SQLite su un nuovo file e PostgreSQL 18 in un cluster temporaneo. Verificati creazione, lettura, filtri, modifica, cancellazione, conflitto, rollback del lotto, riepilogo, riapertura e lettura dai client con --leggi.
- Due POST simultanei da tre unità contro quattro disponibili restituiscono 200 e 409, lasciando un solo pezzo. Entrambi i client leggono la stessa quantità al riavvio. Le modifiche dimostrative nelle due interfacce restano locali. Il servizio è destinato a dati sintetici su loopback, senza autenticazione.
- Il lettore ha superato 93 test automatici, 104 controlli nel browser e 19 sul sito statico locale. Sono stati ricontrollati anche i laboratori Python e .NET, la gestione dei backup e l’assenza di rete durante la consultazione offline.
- Sul pacchetto estratto sono stati verificati i 116 sorgenti nel browser, tutti i 160 stati delle 40 sequenze, il download, i riferimenti e cinque larghezze da 320 a 1.360 pixel. Il workspace estratto è stato ricompilato usando la cache locale delle dipendenze e sono state ripetute le prove.
- Su 624 domande la risposta attesa è al primo posto nell’87,7% dei casi, nei primi tre nel 99% e nei primi cinque nel 100%. Media 22,9 ms, massimo 216,3 ms. Nel campione dedicato di 38 domande con indice già pronto, mediana 16,8 ms e p95 34,9 ms.
- Mediane su tre aperture in Edge per primo disegno e indice di ricerca, 243 e 443 ms con CPU normale, 1.162 e 2.176 ms con rallentamento quattro volte.

## Comandi di manutenzione

Dalla radice del Prontuario, in PowerShell, con i pacchetti già disponibili nella cache e gli ambienti degli altri cataloghi installati:

```powershell
$env:PP_BROWSER = 'msedge'
$env:CARGO_TARGET_DIR = "$PWD/tmp/rust-target"
$manifest = 'strumenti/laboratori-rust/Cargo.toml'
cargo build --manifest-path $manifest --offline --locked --workspace
cargo test --manifest-path $manifest --offline --locked --workspace
cargo clippy --manifest-path $manifest --offline --locked --workspace --all-targets --no-deps -- -D warnings
cargo doc --manifest-path $manifest --offline --locked --no-deps -p slint -p gpui -p gpui_platform -p sqlx -p axum -p tokio
python -IB strumenti/rustdoc-atlante.py
node strumenti/magazzino/prova.mjs
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/magazzino/verifica-zip.mjs
node strumenti/magazzino/prova-browser.mjs
```

Per ripetere le prove sull’estrazione finale, aggiungi come ultimo argomento ai due comandi Node la cartella che contiene manuale.html. Il test di rete usa il cluster temporaneo creato dall’adattatore PostgreSQL del progetto. Il file di configurazione personale del database non viene letto.

## Prima della pubblicazione

La revisione generale è ancora aperta. Restano 45 cataloghi introduttivi e la verifica delle versioni stabili e LTS. Sono presenti 70 moduli di riferimento in 49 cataloghi e 574.228 righe di indice. Le firme di rustdoc dipendono dal target e dalle funzionalità selezionate nel progetto. Prima del rilascio verificare disponibilità pubblica, versioni e condizioni di redistribuzione.

## Impronte SHA-256

- Manuale — `57923d953d9b8d207491a9c0dc42ac5ff4fe06cc9242a53e58531cdb34393c0a`
- Progetti Cargo — `58d66070e9b15bf2ac952e62f954685149b32a1c8e46026d64b08bab9a06b222`
- Anteprima offline — `52597ad9d99b5ad3c22099d7dc1ca0d71d38f66b037e4252a0b0e2d5f9669ef9`
