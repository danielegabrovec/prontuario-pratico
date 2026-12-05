<p align="center"><img src="assets/icona.png" alt="" width="120"></p>
<h1 align="center">Prontuario Pratico</h1>
<p align="center">La programmazione in tabelle: 15.207 voci da cercare, confrontare e copiare.<br><strong>Un libro di Daniele Gabrovec</strong></p>

![La pagina iniziale: la ricerca, alcune domande di esempio e le undici aree con i loro cataloghi](verifiche/schermate/01-home.png)

## Che cos'è

Un prontuario non si legge dall'inizio alla fine: lo apri quando ti serve una cosa precisa. Come tolgo i doppioni da una lista in Python? Come si scrive un join sinistro? Come annullo l'ultimo commit? Come apro un PDF, leggo un foglio Excel o disegno una pagina web solo con il DOM?

Ogni voce è una riga di tabella: il nome, la sintassi, che cosa fa e un esempio breve. Apri la riga e trovi il codice intero, quello che stampa e una nota per non sbagliare. Gli esempi sono stati provati davvero: più di otto su dieci sono stati eseguiti o compilati.

## Leggi il prontuario

**Online**: apri **[prontuario-pratico.vercel.app](https://prontuario-pratico.vercel.app)**, dal computer o dal telefono.

**Sul tuo computer**:

1. Scarica **[manuale.html](https://github.com/danielegabrovec/prontuario-pratico/releases/latest/download/manuale.html)**.
2. Aprilo con un doppio clic.

È un file solo. Funziona senza internet e senza installare niente, anche sul telefono. I preferiti, le raccolte e la cronologia restano nel browser che usi: quelli della versione online e quelli del file scaricato sono separati, e con **Esporta** e **Importa** li porti dall'una all'altro.

## Che cosa contiene

15.207 voci in 76 cataloghi, divisi in undici aree: i linguaggi, ma anche i framework e i servizi che si usano davvero, da Tailwind a Qt, da ASP.NET Core a Stripe e all'API di Claude, i documenti (PDF, Excel, Word, XML, immagini, archivi) e i dati con NumPy, pandas e PyTorch.

| Area | Voci | Cataloghi |
|---|---:|---|
| 1. Web | 2.913 | HTML 364 · CSS 406 · JavaScript 744 · DOM e API del browser 628 · TypeScript 492 · Tailwind CSS 109 · HTMX 83 · Three.js 87 |
| 2. Interfacce con React | 1.460 | JSX 196 · TSX 195 · React 499 · Next.js 397 · React Native 173 |
| 3. App desktop e interfacce | 1.029 | Electron 269 · Tauri 265 · Qt 6 in C++ 134 · PySide6 120 · Tkinter 102 · Slint 77 · FTXUI 62 |
| 4. Server, servizi e IA | 1.260 | Node.js 479 · Tokio 123 · Axum 120 · HTTP e REST 109 · ASP.NET Core 138 · Supabase 86 · Stripe 76 · Resend 44 · API di Claude 85 |
| 5. Linguaggi | 3.294 | C 314 · C++ 439 · C# 439 · Java 452 · Rust 486 · Python 754 · Go 211 · Kotlin 49 · Swift 50 · PHP 50 · Dart 50 |
| 6. Database | 1.611 | SQL 259 · SQLite 129 · MySQL e MariaDB 120 · PostgreSQL 201 · Redis 126 · MongoDB 172 · Altri NoSQL 98 · Database dal codice 506 |
| 7. Terminale | 688 | Bash 218 · PowerShell 225 · Prompt dei comandi 72 · Git 173 |
| 8. Build, pacchetti e formati | 838 | CMake 133 · Make e Ninja 40 · Compilatori 69 · npm e Vite 95 · Cargo 73 · dotnet 68 · Maven e Gradle 68 · JSON 85 · YAML, TOML, XML e INI 62 · Espressioni regolari 94 · Docker 51 |
| 9. Algoritmi e ricette | 399 | Strutture dati 129 · Algoritmi 150 · Ricette pratiche 120 |
| 10. File e documenti | 1.036 | PDF 177 · Excel, CSV e fogli di calcolo 220 · Word e PowerPoint 141 · XML dal codice 163 · Immagini 114 · Archivi e compressione 93 · Markdown, HTML e altri formati 128 |
| 11. Dati e IA | 679 | NumPy 176 · pandas 213 · PyTorch 290 |

Ogni catalogo è diviso in argomenti. I linguaggi hanno tutti gli stessi argomenti, nello stesso ordine: dalle ricette pronte e dall'avvio fino ai file, ai test e al debug. Così passi da Python a Rust senza perderti.

Alcuni cataloghi sono collegati: la pagina di JavaScript mostra anche gli argomenti del DOM e di Node.js, quella di Python anche NumPy e pandas. I cataloghi dei documenti (PDF, Excel, Word, XML, immagini, archivi) e «Database dal codice» sono multilingua: la stessa operazione in Python, JavaScript, C#, Java, Rust e Go, con le librerie più usate.

![L'argomento «Liste, tuple, dizionari e insiemi» di Python: a sinistra l'indice, a destra la tabella con voce, sintassi, che cosa fa ed esempio](verifiche/schermate/03-argomento.png)

## Come si cerca

Scrivi quello che vuoi fare, con parole tue. Premi `/` da qualsiasi pagina per andare alla ricerca.

| Scrivi | Trovi |
|---|---|
| `togliere i doppioni da una lista python` | la voce di Python, per prima, e le ricette che lo fanno |
| `leggere file riga per riga` | la stessa operazione in Bash, Go, C++, Python, Node.js e negli altri linguaggi |
| `join sinistro` | il `LEFT JOIN` in SQL e nei database |
| `git annullare ultimo commit` | `reset --soft`, `reset --mixed`, `revert` e la ricetta |
| `py: ordinare` | solo le voci in Python: prima il catalogo Python, poi gli algoritmi, le ricette e i framework scritti in Python. Il prefisso può essere la sigla o il nome: `rust:`, `pg:`, `postgres:`, `c#:` |
| `?.` oppure `std::vector<int>` | le voci che contengono quel codice, simboli compresi |
| `"variabile d'ambiente"` | la frase intera, parola per parola |
| `unire pdf java` | la voce di PDFBox, e accanto le stesse operazioni con pypdf, pdf-lib e le altre librerie |
| `renderizzare una lista senza framework` | le voci del DOM che disegnano pagine con JavaScript puro |

I risultati sono divisi per catalogo e si filtrano per area, catalogo, livello (base, medio, avanzato) e raccolta. Se una parola è scritta male, il prontuario ti propone quella giusta; se nessuna voce contiene tutte le parole, ti mostra le più vicine.

![I risultati di «togliere doppioni python», divisi per catalogo, con i filtri in alto](verifiche/schermate/05-risultati.png)

`Ctrl` `K` apre la finestra dei comandi: cerca voci, argomenti, cataloghi e concetti da confrontare. Se scrivi `>` all'inizio trovi i comandi, per esempio il tema scuro o l'esportazione delle raccolte.

## Preferiti e raccolte

Premi la stella accanto a una voce, o il tasto `s` con la voce aperta, e la voce va nei **Preferiti**. Con il pulsante **Raccolte** la metti in una raccolta tua, per esempio «Esame di giugno» o «Progetto rubrica».

Le raccolte restano nel browser. Per portarle su un altro computer, o per tenerle al sicuro, **esportale** in un file `.json` e **importale** dall'altra parte: le voci si aggiungono a quelle che hai già.

![La pagina delle raccolte con i pulsanti Esporta tutte e Importa](verifiche/schermate/07-raccolte.png)

## Confronta i linguaggi

La stessa operazione scritta in linguaggi diversi, una accanto all'altra. Scegli da 2 a 4 linguaggi e un dominio, per esempio «Testi» o «Liste e array»: una tabella mette in fila i concetti e, per ogni linguaggio, la voce con la sintassi e l'esempio. Un concetto aperto da solo mostra tutti i linguaggi che lo hanno.

Anche dentro le voci che esistono in più linguaggi trovi «Lo stesso negli altri linguaggi».

![Confronta, dominio «Testi»: Python, JavaScript, Java e Rust affiancati](verifiche/schermate/06-confronta.png)

## Voci, ricette e algoritmi

- **Voce**: una cosa sola, con un esempio di poche righe e la sua uscita. Gli esempi di JavaScript puro hanno il pulsante **Prova**, che li esegue nella pagina.
- **Ricetta**: un compito pratico in più passi, per esempio un CRUD con SQLite o un'API JSON con Axum. Una tabella spiega i passi, poi c'è il programma completo, provato. Le ricette sono 629: 120 nel catalogo «Ricette pratiche», le altre nei cataloghi dei linguaggi e degli strumenti.
- **Algoritmo**: i passi in parole, il costo in tempo e in spazio, il codice in almeno tre linguaggi (JavaScript, Python e C) e fino a otto (anche C++, C#, Java, Rust e Go). Tutte le versioni stampano lo stesso risultato. Gli algoritmi sono 154, fra il catalogo «Algoritmi» e le strutture dati.

Ogni voce ha il pulsante **Copia** sul codice e **Copia collegamento**, che porta dritto a quella voce.

![L'algoritmo della ricerca binaria: passi, tempo e spazio, il codice in Rust e la sua uscita](verifiche/schermate/09-algoritmo.png)

<details>
<summary>Una ricetta intera</summary>

![Una ricetta: la tabella dei passi, il programma completo e la sua uscita](verifiche/schermate/08-ricetta.png)

</details>

## Come sono verificati gli esempi

Ogni voce ha un segno che dice come è stato controllato il suo esempio.

| Segno | Che cosa vuol dire | Esempi |
|---|---|---:|
| **E** Eseguito | l'esempio è stato eseguito e quello che stampa è stato controllato | 11.851 |
| **C** Compilato | il codice è stato compilato, o controllato nei tipi, senza errori | 1.883 |
| **S** Sintassi | il codice non si può eseguire qui (comandi che installano o cambiano il sistema, la shell di MongoDB): è stato controllato che sia scritto bene | 672 |
| **D** Da documentazione | non si può provare su un computer solo (Redis, HTTP, Docker, Kotlin, Swift, PHP, Dart, i servizi in rete come Stripe o Supabase): è stato confrontato con la documentazione ufficiale | 1.336 |

In tutto 15.742 esempi, perché un algoritmo ne ha uno per linguaggio. Nessuno è fallito, e l'87,2% è stato eseguito o compilato davvero. Le prove usano i programmi veri: Node.js, Chromium, Python, GCC, .NET, Java, Go, Rust, SQLite, PostgreSQL 18, MariaDB, MongoDB, Git, Bash, PowerShell, CMake e Qt 6. I documenti vengono creati, letti e modificati davvero con le librerie di ogni linguaggio, partendo da file campione (una rubrica in PDF, Excel, Word, XML, ZIP…); NumPy, pandas e PyTorch girano sul processore. Gli esempi dei servizi in rete (Stripe, Resend, Supabase, l'API di Claude) sono compilati con i tipi veri delle loro librerie, e quelli che non chiamano il servizio sono anche eseguiti: niente chiavi e niente spese. Le app per il desktop girano senza aprire finestre.

## Chiaro o scuro, computer o telefono

Il pulsante con la luna cambia il tema. Dalla finestra dei comandi scegli anche la densità delle tabelle, compatta o comoda, e stampi la pagina che hai davanti.

<p><img src="verifiche/schermate/10-scuro.png" alt="Il prontuario con il tema scuro" width="68%"> <img src="verifiche/schermate/11-telefono-home.png" alt="La pagina iniziale sul telefono" width="21%"></p>

| Tasto | Che cosa fa |
|---|---|
| `/` | va alla ricerca |
| `Ctrl` `K` | apre la finestra dei comandi |
| `s` | aggiunge o toglie dai preferiti la voce aperta |
| `↑` `↓` | passa da una riga all'altra della tabella |
| `Esc` | chiude la riga, il menu o l'indice |

## Che cosa c'è nelle cartelle

| Cartella o file | Contenuto |
|---|---|
| `manuale.html` | il prontuario |
| `contenuti` | le voci in Markdown: una cartella per area e catalogo, un file per argomento |
| `registro` | aree e cataloghi, concetti da confrontare, sinonimi per la ricerca, la rubrica usata negli esempi |
| `lettore` | l'aspetto e il funzionamento di `manuale.html` |
| `strumenti` | i programmi che costruiscono, controllano e provano il libro |
| `verifiche` | gli esiti delle prove e le schermate del collaudo |
| `assets` | l'icona |

## Costruire e controllare il libro

Serve [Node.js](https://nodejs.org) 24 o successivo. La prima volta, nella cartella `strumenti`, lancia `npm install`. Poi, dalla cartella del libro:

| Comando | Che cosa fa |
|---|---|
| `node strumenti/costruisci.mjs` | rifà `manuale.html` e `LICENZE-TERZE-PARTI.md` dai contenuti e dagli esiti delle prove. Con `--severo` si ferma anche se una prova è fallita, scaduta o mancante: è il modo giusto per la consegna |
| `node strumenti/controlla.mjs` | controlla le voci (struttura, lunghezze, rimandi, stile) e stampa per ogni catalogo voci, livelli e prove. `--catalogo py` per uno solo, `--json` per leggerlo da un programma |
| `node strumenti/prova.mjs py` | esegue gli esempi di un catalogo e scrive gli esiti in `verifiche/esiti`. `--tutti` per tutto il libro. Riprova solo gli esempi cambiati; `--forza` li rifà tutti |
| `node strumenti/verifica.mjs` | apre `manuale.html` in Chromium, come chi legge, e prova ricerca, raccolte, Confronta, ricette, tastiera, tema, stampa e tre larghezze di finestra. `--schermate` salva le immagini di questa pagina in `verifiche/schermate` |
| `node strumenti/sito.mjs` | prepara in `sito` la versione online: `manuale.html` diventa la pagina del sito, senza niente da costruire sul server |
| `npm test` (in `strumenti`) | i test dei programmi che costruiscono il libro |

Per `verifica` serve il Chromium di Playwright: in `strumenti` lancia `npx playwright install chromium`. Playwright è fissato alla versione 1.61.1.

Per `prova` servono i programmi dei linguaggi: Python 3, GCC e G++ (MSYS2, con FTXUI e SQLite), .NET 10, un JDK, Go, Rust con Cargo, PostgreSQL 18, MariaDB, Git per Windows con Git Bash, PowerShell, CMake con Ninja e Qt 6 per MinGW. PostgreSQL e MariaDB partono da soli in una cartella temporanea e si fermano alla fine. Le librerie che servono solo alle prove stanno in `strumenti/prova-ambiente`: lì lancia `npm install --ignore-scripts --omit=optional --legacy-peer-deps` (Tailwind, HTMX, Three.js, Stripe, Resend, Supabase, l'SDK di Claude), per Python crea `python/.venv` con `python/requirements.txt` (PySide6, le librerie dei documenti, NumPy, pandas e PyTorch per CPU), e Slint si scarica da solo con Cargo. I cataloghi dei documenti e «Database dal codice» usano anche i jar di Maven in `java/lib`, i pacchetti NuGet in `nuget`, il modulo Go in `go`, i progetti Cargo in `rust-doc`, un `mongod` locale e i file campione di `campioni`: come ricrearli è scritto in `strumenti/prova-ambiente/LEGGIMI.md`. Le finestre di Qt, PySide6, Tkinter e Slint non si aprono: le prove girano senza schermo. Se un programma manca, i suoi esempi restano senza prova e gli altri vengono provati lo stesso.

## Hai trovato un errore?

Apri una [segnalazione](https://github.com/danielegabrovec/prontuario-pratico/issues) e indica la voce: il suo nome è la parte dell'indirizzo dopo `#v/`, per esempio `py.togli-doppioni`. Con **Copia collegamento** lo copi intero.

## Diritti

© 2026 Daniele Gabrovec. **Tutti i diritti riservati.**

Puoi leggere il prontuario, tenerne una copia e provare gli esempi per studio personale. Per ripubblicarlo, tradurlo, venderlo o usarlo in un corso a pagamento serve un permesso scritto: leggi la [licenza](LICENSE).

I caratteri e gli altri [componenti inclusi](LICENZE-TERZE-PARTI.md) appartengono ai rispettivi autori. I nomi dei linguaggi, dei programmi e dei prodotti citati appartengono ai loro titolari: il libro è indipendente e non è collegato a nessuno di loro.
