# Magazzino · Rust, GPUI, Slint, Axum e Tokio

Estrai tutta la cartella in un percorso breve, per esempio `C:\Lab\Magazzino`. Apri PowerShell in quella cartella. Occorrono Rust con Cargo e gli strumenti di compilazione C++ per Windows. Su questo computer la prova usa Rust 1.100.1 MSVC. La prima compilazione dei framework grafici può richiedere diversi minuti e l’accesso a crates.io. L’archivio contiene i sorgenti e Cargo.lock, non i pacchetti delle dipendenze.

## 1. Prova il modello senza grafica

```powershell
rustc -V
cargo -V
cargo run --locked -p nucleo -- valore
cargo run --locked -p nucleo -- scarico
```

Il primo comando di esecuzione mostra 12,40 EUR. I quattro quaderni costano 10 euro, le due penne 2,40 euro e la gomma è esaurita. Il secondo mostra «Rimasti: 1» perché dal primo articolo vengono prelevati tre pezzi. Ogni avvio riparte dal campione.

Per vedere i 40 identificatori e i risultati usa `cargo run --locked -p nucleo`. ESEMPI.md indica il file di ciascuna scheda. In `nucleo/src/esercizi` trovi le operazioni suddivise per argomento.

## 2. Confronta le finestre

```powershell
cargo run --locked -p vista-gpui -- --caso scarico
cargo run --locked -p vista-slint -- --caso scarico
```

Esegui una riga alla volta. In entrambe le finestre premi **Esegui** due volte. La prima pressione lascia un pezzo, la seconda segnala «Scorta insufficiente». Premi **Ripristina** e verifica che la quantità torni a quattro. Passa a un’altra operazione con **Avanti** e torna con **Indietro**.

- In `vista-gpui/src/main.rs` la vista Rust compone elementi con Render e collega i clic al banco.
- In `vista-slint/ui/magazzino.slint` è definita l’interfaccia dichiarativa. `vista-slint/src/main.rs` collega le proprietà e la callback al banco.
- In `nucleo/src/banco.rs` si trovano le transizioni comuni. Le modifiche delle finestre riguardano la copia locale e si azzerano quando cambi esercizio.

## 3. Avvia il servizio con SQLite

Nel primo terminale, dalla radice estratta, esegui il servizio.

```powershell
cargo run --locked -p servizio -- --esempio
```

Il servizio usa il file `magazzino-demo.sqlite` nella cartella corrente e ascolta su 127.0.0.1, porta 8181. L’opzione `--esempio` aggiunge i tre prodotti solo se la tabella è vuota. Se la porta è occupata, imposta `$env:ATLANTE_PORTA = '8182'` prima di avviare e usa lo stesso numero negli altri comandi.

Nel secondo terminale, sempre dalla radice, leggi lo stato e i prodotti.

```powershell
$base = 'http://127.0.0.1:8181'
Invoke-RestMethod "$base/stato"
Invoke-RestMethod "$base/prodotti"
Invoke-RestMethod "$base/prodotti?q=enn&minimo=2"
Invoke-RestMethod "$base/riepilogo"
cargo run --locked -p vista-gpui -- --leggi 8181
cargo run --locked -p vista-slint -- --api 8181 --caso valore
```

Il filtro trova Penna. Con `--leggi` controlli la risposta senza aprire finestre. Con `--api` una finestra legge il servizio una volta, prima dell’apertura. Riavviala per vedere le modifiche successive. Il servizio è dimostrativo, locale e senza autenticazione. Usa soltanto dati sintetici.

## 4. Esegui una scrittura e verifica la persistenza

Nel secondo terminale aggiungi un prodotto di prova con un codice libero.

```powershell
$nuovo = @{ id = 21; nome = 'Matita'; pezzi = 4; centesimi = 70 } | ConvertTo-Json
Invoke-RestMethod "$base/prodotti" -Method Post -ContentType 'application/json' -Body $nuovo
Invoke-RestMethod "$base/prodotti/21/prelievo" -Method Post -ContentType 'application/json' -Body '{"pezzi":3}'
Invoke-RestMethod "$base/prodotti/21"
```

Deve rimanere una matita. Ripetendo il prelievo ricevi 409. Ferma il servizio con Ctrl+C nel primo terminale, riavvialo senza `--esempio` e rileggi il prodotto 21.

Per sostituire tutti i dati e poi cancellare solo il record dimostrativo:

```powershell
$dati = @{ id = 21; nome = 'Matita HB'; pezzi = 5; centesimi = 75 } | ConvertTo-Json
Invoke-RestMethod "$base/prodotti/21" -Method Put -ContentType 'application/json' -Body $dati
Invoke-RestMethod "$base/prodotti/21" -Method Delete
```

La cancellazione riuscita restituisce 204 senza corpo. Una lettura successiva restituisce 404.

## 5. Ripeti con PostgreSQL

Usa un database locale di prova vuoto e dedicato al laboratorio. Non indicare il database di un’applicazione reale. Se hai i programmi client di PostgreSQL nel PATH e un ruolo locale con i permessi necessari, prepara una base nuova. Il comando createdb crea solo il database, l’applicazione crea la tabella atlante_prodotti.

```powershell
createdb -h 127.0.0.1 -U postgres atlante_prova
$env:ATLANTE_DATABASE_URL = 'postgresql://postgres@127.0.0.1:5432/atlante_prova'
cargo run --locked -p servizio -- --esempio
```

Adatta ruolo e porta al tuo ambiente di prova. Il comando presuppone che il ruolo possa connettersi con le credenziali locali già configurate. Non scrivere password nei sorgenti. Ripeti i punti 3 e 4. Per tornare a SQLite chiudi il terminale del servizio e aprine uno nuovo senza quella variabile.

## 6. Esegui i test

```powershell
cargo test --locked -p nucleo
cargo test --locked -p servizio -- --show-output
cargo test --locked --workspace
```

I test del servizio usano un database SQLite in memoria. I test grafici usano il backend di prova dei due framework, quindi non sostituiscono il controllo visivo sulle diverse schede video. La prova PostgreSQL in rete è separata dai test Cargo.
