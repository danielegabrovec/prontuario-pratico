// Domande realistiche sui DATI VERI del prontuario (contenuti/ + registro/), come le
// scriverebbe un lettore italiano: anche sgrammaticate, miste italiano/inglese, con refusi,
// con il prefisso di catalogo («py: …»).
//
// Per ognuna: l’id (o gli id accettabili) della voce attesa, presa dai contenuti veri.
//  - la voce giusta deve stare fra i primi 5 risultati (obiettivo: almeno il 95% delle domande);
//  - le domande segnate `imp` (i temi più comuni di ogni linguaggio) fra i primi 3;
//  - `{ tutti: [...] }`: tutte quelle voci fra i primi 5.
// Se una voce attesa cambia id nei contenuti, il test «gli id attesi esistono» lo dice subito.
//
//   node --test lettore/test/domande-reali.test.mjs
//   DETTAGLIO=1 node --test lettore/test/domande-reali.test.mjs   (stampa il posto di ogni domanda)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { costruisci } from '../../strumenti/costruisci.mjs'
import { preparaDati } from '../dati.js'
import { cerca, creaIndice } from '../ricerca.js'

// [domanda, atteso, { imp: primi 3, tipo: 'refuso' | 'prefisso' | 'inglese' | 'parlato' }]
const DOMANDE = [
  // ── richieste esplicite ──
  ['togliere i doppioni da una lista python', 'py.togli-doppioni', { imp: true }],
  ['leggere un file riga per riga in c#', ['cs.file-leggi-righe', 'cs.file-leggi-righe-pigro'], { imp: true }],
  ['join sinistro', ['sql.join-sinistro', 'sql.join-sinistro-conta'], { imp: true }],
  ['annullare l’ultimo commit', ['git.ricetta-annulla-commit', 'git.reset-soft', 'git.reset-mixed', 'git.amend', 'git.revert'], { imp: true }],
  ['centrare un div', ['css.centra-flex', 'css.centra-grid', 'css.centra-blocco', 'css.box-margin-auto', 'css.pos-centra-assoluto'], { imp: true }],
  ['useEffect pulizia', 'react.effetto-pulizia', { imp: true }],
  ['tokio spawn', ['tokio.task-spawn', 'rust.async-tokio'], { imp: true }],
  ['rust stringa in numero', ['rust.string-parse', 'rust.ricetta-leggi-numero'], { imp: true }],
  ['docker compose postgres', ['docker.compose-file', 'ricette.progetto-docker-compose']],
  ['powershell rinominare file', ['ps.rinomina', 'ps.rinomina-blocco'], { imp: true }],
  ['redis scadenza chiave', ['redis.expire', 'redis.set-scadenza', 'redis.ttl-pttl'], { imp: true }],
  ['mongodb aggregazione raggruppa', ['mongo.group-conta', 'mongo.aggregate-base', 'mongo.driver-aggregate', 'mongo.group-sum', 'mongo.ricetta-conta-per-citta']],
  ['cmake libreria', ['cmake.bersaglio-statica', 'cmake.bersaglio-condivisa', 'cmake.ricetta-libreria', 'cmake.proprieta-collega']],
  ['regex email', ['regex.email-semplice', 'regex.email-perfetta'], { imp: true }],
  ['ordinamento veloce', 'algoritmi.ordina-quick'],
  ['creare database javascript', { tutti: ['ricette.dati-indexeddb-rubrica', 'ricette.dati-node-sqlite-rubrica'] }],
  ['sql classifica per gruppo', ['sql.finestra-top-n', 'sql.finestra-rank', 'sql.finestra-dense-rank']],
  ['json in oggetto java', 'json.java-jackson'],
  ['css griglia responsive', ['css.griglia-schede', 'css.grid-auto-fit', 'css.grid-auto-fill']],
  ['react form controllato', ['react.ricetta-form-contatto', 'react.form-testo'], { imp: true }],
  ['next metadata', ['next.metadata-statico', 'next.generate-metadata', 'next.ricetta-seo-dinamico']],
  ['electron ipc', ['electron.ipc-invoke', 'electron.ipc-handle', 'electron.ricetta-ipc-sicuro', 'ricette.desktop-electron-leggi-file'], { imp: true }],
  ['tauri comando', ['tauri.comando-minimo', 'tauri.ricetta-comando', 'tauri.invoke-ts', 'ricette.desktop-tauri-comando-errore'], { imp: true }],
  ['git rebase interattivo', 'git.rebase-i', { imp: true }],
  ['bash ciclo su file', 'bash.for-glob', { imp: true }],
  ['go goroutine aspettare', 'go.waitgroup', { imp: true }],
  ['kotlin data class', 'kotlin.data-class', { imp: true }],
  ['formattare data in italiano', ['js.data-italiana', 'py.ricetta-data-mesi', 'py.data-formatta', 'java.data-di-oggi', 'java.data-formatta', 'pg.data-to-char', 'cs.data-formatta', 'ps.formatta-data', 'go.formatta', 'js.data-intl']],

  // ── HTML e CSS ──
  ['tabella html', ['html.tabella', 'html.ricetta-tabella-rubrica'], { imp: true }],
  ['campo obbligatorio nel form html', 'html.validazione-required'],
  ['link che apre in una nuova scheda', 'html.nuova-scheda', { imp: true }],
  ['immagine responsive', ['html.ricetta-immagine-responsive', 'html.srcset-larghezze']],
  ['variabili css', ['css.var-dichiara', 'css.var-uso'], { imp: true }],
  ['tema scuro css', ['css.var-tema-data', 'css.colore-light-dark', 'css.resp-color-scheme', 'css.var-tema-sistema']],
  ['media query schermo piccolo', ['css.resp-max-width', 'css.resp-min-width']],
  ['spazio tra elementi flex', ['css.flex-gap', 'css.flex-space-between'], { imp: true }],
  ['intestazione che resta in alto quando scorro', 'css.pos-sticky', { tipo: 'parlato' }],

  // ── JavaScript, TypeScript, browser ──
  ['copiare un oggetto in profondità js', ['js.copia-profonda', 'node.structured-clone', 'dom.structured-clone'], { imp: true }],
  ['fetch post json', ['dom.fetch-post-json', 'node.fetch-post-json', 'node.fetch-post'], { imp: true }],
  ['debounce javascript', ['js.debounce', 'ricette.prestazioni-debounce-throttle']],
  ['aspettare più promise insieme', ['js.promise-all', 'js.promise-all-settled']],
  ['js ordinare array di oggetti per campo', 'js.ordina-per-campo', { imp: true }],
  ['rimuovere un elemento da un array javascript', ['js.array-rimuovi-valore', 'js.array-rimuovi-posizione', 'js.elenco-togli'], { imp: true }],
  ['optional chaining', 'js.accesso-sicuro'],
  ['tipo unione typescript', ['ts.unione', 'ts.unione-letterali'], { imp: true }],
  ['generics typescript', ['ts.generico-funzione', 'ts.generico-inferenza', 'ts.interfaccia-generica', 'ts.alias-generico', 'ts.classe-generica'], { imp: true }],
  ['partial typescript', 'ts.partial'],
  ['interface ts', 'ts.interface', { imp: true }],
  ['localstorage salvare oggetto', 'dom.storage-json', { imp: true }],
  ['copiare negli appunti', ['dom.appunti-scrivi', 'dom.ricetta-copia-appunti', 'electron.clipboard-scrivi', 'rn.clipboard']],
  ['creare un elemento html da javascript', 'dom.crea-elemento', { imp: true }],
  ['un solo listener per tanti elementi', 'dom.delegazione-eventi'],
  // dal collaudo: un nome di API esatto porta in cima la voce di base, non le varianti TypeScript
  ['querySelector', 'dom.query-selector', { imp: true }],

  // ── JSX, TSX, React, Next, React Native ──
  ['jsx valore di riserva se manca', 'jsx.fallback-or'],
  ['lista con key jsx', ['jsx.key-composta', 'jsx.key-posto-sbagliato', 'jsx.map-indice', 'react.lista-key', 'react.lista-map']],
  ['tipizzare le props tsx', ['tsx.props-type', 'tsx.props-interface-o-type'], { imp: true }],
  ['evento onChange tsx', ['tsx.evento-change', 'tsx.evento-inferito']],
  ['contesto react', ['react.contesto-crea', 'react.contesto-usa', 'react.contesto-provider'], { imp: true }],
  ['usememo', ['react.usememo-calcolo', 'react.usememo-riferimento']],
  ['useState oggetto aggiornare', ['react.stato-oggetto', 'react.stato-oggetto-annidato'], { imp: true }],
  ['react rendering condizionale', ['react.cond-ternario', 'react.cond-and', 'react.cond-return-anticipato', 'react.cond-zero'], { imp: true }],
  ['focus su un input react', 'react.ref-focus'],
  ['server action next', ['next.azione-form', 'next.use-server-file', 'next.ricetta-form-azione', 'next.azione-come-prop'], { imp: true }],
  ['route handler next get json', ['next.route-get', 'next.ricetta-api-json']],
  ['next immagine ottimizzata', ['next.image-public', 'next.image-import']],
  ['flatlist react native', 'rn.flatlist-base', { imp: true }],
  ['navigazione tra schermate react native', ['rn.rnav-stack', 'rn.rnav-navigate', 'rn.router-push']],

  // ── Desktop ──
  ['menu electron', ['electron.menu-crea', 'ricette.desktop-electron-menu']],
  ['finestra di dialogo apri file electron', 'electron.dialog-apri'],
  ['notifica di sistema electron', 'electron.notifica-mostra'],
  ['tauri evento', ['tauri.listen-ts', 'tauri.listen-rust', 'tauri.emit-rust', 'tauri.emit-ts']],
  ['tauri leggere file', ['tauri.fs-leggi-ts', 'tauri.ricetta-apri-file']],

  // ── Server ──
  ['variabili d’ambiente node', ['node.env-leggi', 'node.dotenv', 'ricette.sicurezza-segreti-env'], { imp: true }],
  ['server http node', ['node.server-crea', 'node.server-json'], { imp: true }],
  ['argomenti riga di comando node', ['node.argomenti-cli', 'node.argv']],
  ['node leggere file', 'node.file-leggi', { imp: true }],
  ['tokio timeout', 'tokio.tempo-timeout'],
  ['canale mpsc tokio', 'tokio.canale-mpsc'],
  ['tokio select', 'tokio.select-base'],
  ['axum parametro nel percorso', ['axum.rotta-parametro', 'axum.estr-path']],
  ['axum stato condiviso', ['axum.estr-state', 'axum.stato-with-state']],
  ['axum rispondere json', ['axum.risp-json', 'axum.risp-stato-json']],
  ['codici di stato http', 'http.classi-stato'],
  ['cors', ['http.cors-origine', 'dom.fetch-errore-cors', 'axum.mw-cors', 'http.cors-credenziali', 'next.route-cors', 'axum.ricetta-cors']],
  ['differenza put patch', ['http.put-sostituire', 'http.patch-modificare']],
  ['errore 401', 'http.stato-401'],

  // ── Linguaggi ──
  ['malloc c', 'c.memoria-malloc', { imp: true }],
  ['leggere file c', ['c.file-fgets-righe', 'c.file-leggi-tutto-memoria', 'c.file-fopen-fclose'], { imp: true }],
  ['confrontare stringhe c', 'c.confronta-strcmp', { imp: true }],
  ['printf decimali', ['c.decimali-printf', 'c.printf-formati']],
  ['smart pointer c++', ['cpp.uptr-crea', 'cpp.sptr-crea'], { imp: true }],
  ['lambda c++', 'cpp.lambda-base'],
  ['leggere file riga per riga c++', 'cpp.file-leggi-righe', { imp: true }],
  ['ordinare un vector c++', 'cpp.vector-ordina', { imp: true }],
  ['linq raggruppare', ['cs.linq-groupby', 'cs.raggruppa-contare-citta']],
  ['async await c#', 'cs.task-async-await', { imp: true }],
  ['c# leggere json', ['cs.file-json', 'cs.json-salva-rileggi', 'cs.rete-get-json']],
  ['stream filter java', 'java.stream-filter', { imp: true }],
  ['leggere file java', ['java.nio-leggi', 'java.leggi-file-righe', 'java.nio-leggi-righe'], { imp: true }],
  ['java hashmap scorrere', 'java.mappa-scorri'],
  ['leggere input da tastiera java', 'java.leggi-riga'],
  ['serde json rust', ['json.rust-serde-json', 'rust.macro-derive-serde', 'rust.rete-reqwest-json']],
  ['scorrere un vettore rust', ['rust.for-elementi', 'rust.iter-tre-forme'], { imp: true }],
  ['contare parole hashmap rust', ['rust.ricetta-conta-parole', 'rust.map-entry']],
  ['leggere json python', ['py.json-file-leggi', 'json.python-loads'], { imp: true }],
  ['list comprehension', 'py.comprensione-lista', { imp: true }],
  ['ambiente virtuale python', 'py.venv-crea', { imp: true }],
  ['ordinare dizionario per valore python', 'py.ricetta-ordina-dizionario', { imp: true }],
  ['python leggere csv', ['py.csv-leggi', 'py.ricetta-csv-dizionari'], { imp: true }],
  ['argparse', 'py.argparse-base'],
  ['python dataclass', 'py.dataclass-base'],
  ['go leggere file', ['go.file-leggi-tutto', 'go.file-leggi-righe'], { imp: true }],
  ['go json struct', ['go.json-unmarshal', 'go.json-marshal'], { imp: true }],
  ['golang mappa chiave esiste', 'go.mappa-esiste'],
  ['kotlin null safety', 'kotlin.valore-nullo'],
  ['kotlin filtrare lista', 'kotlin.lista-filtra'],
  ['swift optional', ['swift.valore-opzionale', 'swift.se-let', 'swift.accesso-opzionale']],
  ['swift struct', 'swift.struct-base'],
  ['php pdo query preparata', 'php.pdo-prepare'],
  ['array associativo php', 'php.array-associativo'],
  ['dart async await', 'dart.async-await'],
  ['dart togliere doppioni lista', 'dart.togli-doppioni'],

  // ── Database ──
  ['sottoquery sql', ['sql.sottoquery-from', 'sql.sottoquery-select', 'sql.sottoquery-in']],
  ['aggiornare righe sql', ['sql.update-where', 'sql.update-piu-righe'], { imp: true }],
  ['select distinct', 'sql.select-distinct', { imp: true }],
  ['sqlite importare csv', 'sqlite.importa-csv'],
  ['sqlite wal', 'sqlite.wal-attiva'],
  ['mysql creare utente', 'mysql.utente-crea'],
  ['backup mysql', 'mysql.backup-mysqldump'],
  ['postgres jsonb leggere campo', ['pg.jsonb-testo', 'pg.jsonb-freccia']],
  ['upsert postgres', 'pg.upsert-do-update'],
  ['pg_dump backup', 'pg.dump-testo'],
  ['redis pub sub', ['redis.publish', 'redis.subscribe', 'redis.node-pubsub']],
  ['redis coda di lavori', 'redis.coda-lavori'],
  ['mongo indice', 'mongo.create-index'],
  ['mongodb aggiornare un documento', ['mongo.update-one', 'mongo.driver-update-one']],
  ['dynamodb leggere elemento', 'nosql.dynamodb-get'],
  ['elasticsearch cercare parole', 'nosql.es-match'],
  ['inserire una riga con parametri python sqlite', ['dbcodice.py-sqlite-inserisci', 'py.sqlite3-inserisci']],
  ['transazione node postgres', 'dbcodice.node-pg-transazione'],

  // ── Terminale ──
  ['bash if file esiste', 'bash.test-file', { imp: true }],
  ['grep ricorsivo', 'bash.grep-r'],
  ['bash leggere argomenti script', 'bash.argomenti', { imp: true }],
  ['powershell ciclo', ['ps.foreach-oggetto', 'ps.for', 'ps.metodi-where-foreach'], { imp: true }],
  ['powershell variabile ambiente', 'ps.env'],
  ['cmd ciclo for file', 'cmd.for-in-file'],
  ['cmd impostare variabile', 'cmd.variabile-imposta'],
  ['cambiare messaggio commit', ['git.ricetta-correggi-messaggio', 'git.amend', 'git.rebase-i-reword'], { imp: true }],
  ['git stash', 'git.stash', { imp: true }],
  ['creare un nuovo branch e passarci', 'git.switch-c', { imp: true }],

  // ── Build e strumenti ──
  ['cmake standard c++17', ['cmake.proprieta-standard', 'cmake.variabile-standard']],
  ['makefile regola', 'make.makefile-minimo'],
  ['phony make', 'make.phony-dichiara'],
  ['gcc warning', ['compilatori.avvisi-wall', 'compilatori.avvisi-werror', 'cpp.debug-avvisi']],
  ['address sanitizer', 'compilatori.debug-sanitizer'],
  ['creare progetto vite', ['npm.vite-crea', 'react.vite-crea'], { imp: true }],
  ['npm installare dipendenza di sviluppo', 'npm.install-dev'],
  ['cargo aggiungere dipendenza', ['cargo.add', 'rust.mod-cargo-aggiungi'], { imp: true }],
  ['cargo compilare release', 'cargo.release'],
  ['dotnet nuovo progetto console', ['dotnet.new-console', 'cs.dotnet-new-console']],
  ['dotnet publish file singolo', 'dotnet.publish-file-singolo'],
  ['maven dipendenza', 'maven.dipendenza'],
  ['gradle build', 'maven.gradle-build'],
  ['jq filtrare', 'json.jq-select'],
  ['json schema campi obbligatori', 'json.schema-required'],
  ['yaml lista', 'formati.lista'],
  ['leggere toml python', 'formati.toml-python-leggi'],
  ['xml python', ['formati.xml-python-leggi', 'formati.xml-python-scrivi']],
  ['regex gruppi nominati', 'regex.nominato'],
  ['lookahead', ['regex.lookahead', 'regex.lookahead-negativo', 'regex.password-lookahead']],
  ['dockerfile node', 'docker.dockerfile-esempio-node'],
  ['docker volume', ['docker.volume-nome', 'docker.volume-gestione', 'docker.volume-bind-mount']],

  // ── Strutture dati e algoritmi ──
  ['lista concatenata', ['strutture.sd-lista-collegata-impl', 'cpp.list-base', 'strutture.sd-lista-java', 'strutture.sd-lista-cpp']],
  ['coda di priorità python', 'strutture.sd-heap-python'],
  ['trie', ['strutture.sd-trie-impl', 'strutture.sd-trie-completa']],
  ['ricerca binaria', 'algoritmi.ricerca-binaria', { imp: true }],
  ['dijkstra', 'algoritmi.grafo-dijkstra'],
  ['fibonacci memoizzazione', ['algoritmi.ricorsione-fibonacci-memo', 'algoritmi.dinamica-cache-py']],
  ['visita in ampiezza grafo', 'algoritmi.grafo-bfs'],

  // ── inglese e italiano parlato ──
  ['how to sort array js', ['js.ordina-copia', 'js.ordina-sul-posto', 'js.ordina-per-campo'], { tipo: 'inglese' }],
  ['python read file line by line', 'py.file-righe', { tipo: 'inglese' }],
  ['string contains python', 'py.str-contiene', { tipo: 'inglese' }],
  ['c# foreach', 'cs.foreach', { tipo: 'inglese' }],
  ['come faccio a sapere se un file esiste in python', 'py.pathlib-exists', { tipo: 'parlato' }],
  ['cm si fa a unire due liste in un dizionario', 'py.ricetta-unisci-in-dizionario', { tipo: 'parlato' }],
  ['voglio togliere gli spazi all inizio e alla fine di una stringa js', 'js.trim', { tipo: 'parlato' }],

  // ── refusi ──
  ['pyhton togliere doppioni', 'py.togli-doppioni', { tipo: 'refuso' }],
  ['javscript copia profonda', 'js.copia-profonda', { tipo: 'refuso' }],
  ['ordinamneto veloce', 'algoritmi.ordina-quick', { tipo: 'refuso' }],
  ['dizonario python leggere valore', ['py.dizionario-leggi', 'py.dizionario-get'], { tipo: 'refuso' }],
  ['docker compsoe postgres', ['docker.compose-file', 'ricette.progetto-docker-compose'], { tipo: 'refuso' }],
  ['git rebse interattivo', 'git.rebase-i', { tipo: 'refuso' }],
  ['useEfect pulizia', 'react.effetto-pulizia', { tipo: 'refuso' }],
  ['ricerca binara', 'algoritmi.ricerca-binaria', { tipo: 'refuso' }],
  ['mongodb agregazione raggruppa', ['mongo.group-conta', 'mongo.aggregate-base', 'mongo.driver-aggregate', 'mongo.group-sum', 'mongo.ricetta-conta-per-citta'], { tipo: 'refuso' }],
  ['leggere fiel riga per riga python', 'py.file-righe', { tipo: 'refuso' }],
  ['tipo unone typescript', ['ts.unione', 'ts.unione-letterali'], { tipo: 'refuso' }],
  ['kotiln data class', 'kotlin.data-class', { tipo: 'refuso' }],
  // dal collaudo: con un refuso e un linguaggio si mostrano già le voci della parola corretta
  ['dizonario python', ['py.dizionario-crea', 'py.dizionario-leggi', 'py.dizionario-get', 'py.dizionario-scrivi', 'py.dizionario-rimuovi', 'py.dizionario-in', 'py.dizionario-chiavi', 'py.dizionario-valori', 'py.dizionario-items', 'py.dizionario-update', 'py.dizionario-merge', 'py.dizionario-da-coppie', 'py.comprensione-dizionario'], { tipo: 'refuso', imp: true }],

  // ── prefisso di catalogo ──
  ['py: leggere json', 'py.json-file-leggi', { tipo: 'prefisso', imp: true }],
  ['rust: stringa in numero', ['rust.string-parse', 'rust.ricetta-leggi-numero'], { tipo: 'prefisso', imp: true }],
  ['js: copia profonda', 'js.copia-profonda', { tipo: 'prefisso', imp: true }],
  ['sql: classifica', ['sql.finestra-rank', 'sql.finestra-dense-rank', 'sql.finestra-top-n'], { tipo: 'prefisso' }],
  ['git: mettere da parte le modifiche', 'git.stash', { tipo: 'prefisso', imp: true }],
  ['go: leggere un file', ['go.file-leggi-tutto', 'go.file-leggi-righe'], { tipo: 'prefisso', imp: true }],
  ['c#: raggruppare', ['cs.linq-groupby', 'cs.raggruppa-contare-citta'], { tipo: 'prefisso' }],
  ['java: togliere doppioni', ['java.stream-distinct', 'java.lista-unici', 'java.togli-doppioni'], { tipo: 'prefisso', imp: true }],
  ['ts: unione', 'ts.unione', { tipo: 'prefisso' }],
  ['bash: ciclo sui file', 'bash.for-glob', { tipo: 'prefisso', imp: true }],
  ['c++: smart pointer', ['cpp.uptr-crea', 'cpp.sptr-crea'], { tipo: 'prefisso' }],
  ['docker: variabili d’ambiente', ['docker.contenitore-run-variabili', 'docker.dockerfile-env', 'docker.compose-variabili'], { tipo: 'prefisso' }],

  // ── framework: web (Tailwind, htmx, Three.js) ──
  ['tailwind centrare un div', ['tailwind.centra-grid', 'tailwind.centra-blocco'], { imp: true }],
  ['tema scuro con tailwind', ['tailwind.dark-sistema', 'tailwind.dark-classe', 'tailwind.dark-attributo', 'tailwind.dark-interruttore', 'tailwind.dark-colori']],
  ['tw stile al passaggio del mouse', 'tailwind.stato-hover'],
  ['le classi tailwind costruite con una variabile non funzionano', 'tailwind.classi-dinamiche', { tipo: 'parlato' }],
  ['htmx inviare form senza ricaricare', ['htmx.form-hx-post', 'htmx.hx-post', 'htmx.ricetta-modulo-validazione'], { imp: true }],
  ['htmx ricerca mentre scrivo', ['htmx.trigger-keyup-delay', 'htmx.ricetta-ricerca-attiva'], { tipo: 'parlato' }],
  ['hx-swap outerHTML', 'htmx.swap-outerhtml'],
  ['htmx indicatore di caricamento', ['htmx.hx-indicator', 'htmx.classe-htmx-request']],
  ['three.js cubo che ruota', ['threejs.ricetta-cubo-ruota', 'threejs.ruota-nel-tempo', 'threejs.loop-animazione'], { imp: true }],
  ['caricare un modello gltf con three', ['threejs.gltf-carica', 'threejs.gltf-async', 'threejs.ricetta-carica-modello']],
  ['threejs le ombre non si vedono', ['threejs.ombre-renderer', 'threejs.ombre-oggetti', 'threejs.ricetta-luce-ombra', 'threejs.ombre-qualita'], { tipo: 'parlato' }],
  ['three raycaster cliccare un oggetto', ['threejs.raycaster-mouse', 'threejs.ricetta-clic-oggetto']],

  // ── framework: desktop (Qt, PySide6, Tkinter, Slint, FTXUI) ──
  ['qt finestra di dialogo conferma', ['qt.messaggio-domanda', 'qt.ricetta-chiusura-conferma'], { imp: true }],
  ['qt connect segnale slot', ['qt.connect-membro', 'qt.connect-lambda', 'qt.slot-membro']],
  ['qt mostrare una tabella da sqlite', ['qt.ricetta-tabella-sqlite', 'qt.sql-modello-tabella', 'qt.tabella-vista']],
  ['qt cmake progetto', ['qt.cmake-minimo', 'qt.cmake-moduli']],
  ['pyside6 creare la prima finestra', ['pyside.prima-finestra', 'pyside.mainwindow'], { imp: true }],
  ['pyside thread con barra di avanzamento', ['pyside.ric-lavoro-progresso', 'pyside.thread-worker', 'pyside.thread-qthread', 'pyside.thread-segnale']],
  ['pyside salvare le impostazioni', ['pyside.settings-scrivi', 'pyside.ric-impostazioni-finestra', 'pyside.settings-finestra']],
  ['pyside6 eseguibile con pyinstaller', ['pyside.deploy-pyinstaller', 'pyside.deploy-pyside6']],
  ['tkinter tabella', ['tkinter.treeview-colonne', 'tkinter.ricetta-rubrica'], { imp: true }],
  ['tkinter centrare la finestra', 'tkinter.finestra-centra'],
  ['tk scegliere un file da aprire', 'tkinter.filedialog-apri', { tipo: 'parlato' }],
  ['tkinter eseguire una cosa dopo un ritardo', ['tkinter.after', 'tkinter.after-ripeti']],
  ['slint lista di elementi', ['slint.ciclo-for', 'slint.list-view', 'slint.modello-vec'], { imp: true }],
  ['slint callback del pulsante in rust', ['slint.callback-rust', 'slint.callback-nel-slint']],
  ['slint centrare un elemento', 'slint.centra-elemento'],
  ['slint animazione', 'slint.animate'],
  ['ftxui menu', ['ftxui.menu', 'ftxui.ricetta-menu'], { imp: true }],
  ['ftxui riempire lo spazio con flex', 'ftxui.flex'],
  ['ftxui input password', 'ftxui.input-password'],
  ['ftxui tabela', ['ftxui.table', 'ftxui.ricetta-tabella'], { tipo: 'refuso' }],

  // ── framework: server e servizi (ASP.NET, Supabase, Stripe, Resend, Claude) ──
  ['asp.net core api crud', ['aspnet.ricetta-crud-contatti', 'aspnet.ricetta-crud-memoria'], { imp: true }],
  ['aspnet autenticazione jwt', ['aspnet.ricetta-jwt', 'aspnet.auth-jwt-configura', 'aspnet.auth-jwt-emetti']],
  ['asp.net abilitare cors', ['aspnet.ricetta-cors', 'aspnet.mw-cors']],
  ['swagger openapi minimal api', ['aspnet.oa-interfaccia', 'aspnet.oa-abilita'], { tipo: 'parlato' }],
  ['supabase login con email', ['supabase.sign-in-password', 'supabase.accesso-email-password', 'supabase.sign-up'], { imp: true }],
  ['supabase rls policy', ['supabase.rls-abilita', 'supabase.rls-policy-select', 'supabase.rls-lettura-pubblica', 'supabase.rls-policy-insert']],
  ['supabase caricare un file', ['supabase.storage-upload', 'supabase.foto-profilo']],
  ['supabase realtime tabella', ['supabase.rt-postgres-changes', 'supabase.rt-pubblicazione', 'supabase.lista-tempo-reale']],
  ['pagamento stripe checkout', ['stripe.ricetta-checkout-next', 'stripe.sessione-pagamento'], { imp: true }],
  ['stripe webhook verificare la firma', 'stripe.verifica-firma'],
  ['stripe abbonamento mensile', ['stripe.ricetta-abbonamento', 'stripe.sessione-abbonamento', 'stripe.crea-abbonamento']],
  ['stirpe rimborso', ['stripe.rimborso', 'stripe.ricetta-rimborso'], { tipo: 'refuso' }],
  ['resend inviare email', ['resend.invia-html', 'resend.ricetta-benvenuto', 'resend.invia-testo'], { imp: true }],
  ['inviare email con react email', ['resend.react-prop', 'resend.email-struttura', 'resend.ricetta-conferma-ordine'], { tipo: 'parlato' }],
  ['resend allegato pdf', ['resend.allegato-contenuto', 'resend.allegato-url']],
  ['resend verificare il dominio spf dkim', ['resend.verifica-dominio', 'resend.spf', 'resend.dkim']],
  ['claude streaming risposta', ['claude.stream-testo', 'claude.streaming-pagina', 'claude.stream-eventi'], { imp: true }],
  ['api claude usare gli strumenti tool use', ['claude.strumento-definisci', 'claude.strumento-ciclo', 'claude.tool-runner', 'claude.assistente-cerca-contatto']],
  ['anthropic prompt caching', ['claude.cache-automatica', 'claude.cache-system']],
  ['claude errore 429 rate limit', 'claude.rate-limit'],
]

// Ondata 7: i contenuti nuovi (DOM e API del browser, formati di file in più linguaggi, NumPy, pandas,
// PyTorch, database dal codice, I/O nei linguaggi, errori TypeScript, React 19, Next 16, Electron, Tauri).
// Le voci attese sono quelle che rispondono davvero alla domanda: dove la domanda non nomina un
// linguaggio vanno bene le voci di tutti i linguaggi. `{ cat: 'dom' }`: basta una voce di quel catalogo.
const NUOVE = [
  ['vue shallowref', 'vue.vista-stato', { imp: true }],
  ['vue v-for key', 'vue.vista-righe', { imp: true }],
  ['vue submit prevent', 'vue.vista-cerca', { imp: true }],
  ['vue prezzo bozza', 'vue.vista-prezzo', { imp: true }],
  ['angular signal', 'angular.vista-stato', { imp: true }],
  ['angular track empty', 'angular.vista-righe', { imp: true }],
  ['angular readonly codice', 'angular.vista-codice', { imp: true }],
  ['angular precedente cursori', 'angular.vista-pagine', { imp: true }],
  ['svelte mount', 'svelte.vista-avvio', { imp: true }],
  ['svelte state raw', 'svelte.vista-stato', { imp: true }],
  ['svelte each righe', 'svelte.vista-righe', { imp: true }],
  ['svelte onclick inventario', 'svelte.vista-azioni', { imp: true }],
  ['typescript cursori cronologia', 'ts.vista-cronologia', { imp: true }],
  ['typescript prezzo centesimi', 'ts.vista-valida', { imp: true }],
  ['typescript comunicazione if-match', 'ts.vista-http', { imp: true }],
  ['typescript scrittura errore rete', 'ts.vista-interruzione', { imp: true }],
  ['django sqlite connessione', 'django.servizi-connessione', { imp: true }],
  ['django filtro queryset', 'django.servizi-filtro', { imp: true }],
  ['django versione if match', 'django.servizi-modifica', { imp: true }],
  ['django json etag', 'django.servizi-risposta', { imp: true }],
  ['flask sqlalchemy sqlite', 'flask.servizi-connessione', { imp: true }],
  ['flask session get', 'flask.servizi-lettura', { imp: true }],
  ['flask etag', 'flask.servizi-risposta', { imp: true }],
  ['spring boot jdbc sqlite', 'spring.servizi-connessione', { imp: true }],
  ['spring transazione versione', 'spring.servizi-modifica', { imp: true }],
  ['spring jdbc queryforstream', 'spring.servizi-filtro', { imp: true }],
  ['spring putmapping', 'spring.servizi-put-java', { imp: true }],
  ['laravel eloquent sqlite', 'laravel.servizi-modello', { imp: true }],
  ['laravel cancellare versione', 'laravel.servizi-elimina', { imp: true }],
  ['laravel findorfail', 'laravel.servizi-lettura', { imp: true }],
  ['laravel middleware chiave', 'laravel.servizi-accesso', { imp: true }],
  ['laravel paginazione', 'laravel.servizi-filtro', { imp: true }],
  ['php distanza parole', 'laravel.servizi-distanza-php', { imp: true }],
  ['javascript modulo post put', 'js.servizi-salva', { imp: true }],
  ['node chiave browser', 'node.servizi-origine', { imp: true }],
  ['http cinque scritture simultanee', 'http.servizi-conflitto', { imp: true }],
  ['tkinter selezionare treeview', 'tkinter.scorte-elenco', { imp: true }],
  ['pyside6 scorte quiloader', 'pyside.scorte-avvio', { imp: true }],
  ['qml ricerca invio', 'qml.scorte-cerca', { imp: true }],
  ['qt scorte qprocess', 'qt.scorte-attesa', { imp: true }],
  ['qt quick filtro scorte', 'qt.scorte-quick-cerca', { imp: true }],
  ['gpui focus campo', 'gpui.scorte-editor', { imp: true }],
  ['slint prezzo pezzi', 'slint.scorte-editor', { imp: true }],
  ['egui scrollarea', 'egui.scorte-elenco', { imp: true }],
  ['iced on input', 'iced.scorte-editor', { imp: true }],
  ['wpf itemscontrol', 'wpf.scorte-elenco', { imp: true }],
  ['avalonia scorte headless', 'avalonia.scorte-test', { imp: true }],
  ['winui datacontext', 'winui.scorte-avvio', { imp: true }],
  ['maui bindablelayout', 'maui.scorte-elenco', { imp: true }],
  ['electron mittente ipc', 'electron.scorte-azioni', { imp: true }],
  ['tauri spawn blocking', 'tauri.scorte-attesa', { imp: true }],
  ['python scorte centesimi', 'py.scorte-prezzo', { imp: true }],
  ['sqlite aggiornamenti persi', 'dbcodice.scorte-versione', { imp: true }],
  ['rust scorte json', 'rust.scorte-json', { imp: true }],
  ['c# bozza scorte', 'cs.scorte-invia', { imp: true }],
  ['gestire http 412', 'dbcodice.scorte-invia', { imp: true }],
  ['fastapi if match', 'fastapi.crud-condizione', { imp: true }],
  ['node etag versione', 'node.crud-etag', { imp: true }],
  ['aspnet aggiornare versione', 'aspnet.crud-modifica', { imp: true }],
  ['axum eliminare versione', 'axum.crud-elimina', { imp: true }],
  ['sqlalchemy rollback transazione', 'sqlalchemy.crud-annulla', { imp: true }],
  ['drizzle inserire prodotto', 'drizzle.crud-crea', { imp: true }],
  ['prisma leggere prodotto', 'prisma.crud-leggi', { imp: true }],
  ['efcore concorrenza versione', 'efcore.crud-modifica', { imp: true }],
  ['diesel rollback', 'diesel.crud-annulla', { imp: true }],
  ['sqlx rollback transazione', 'sqlx.crud-annulla', { imp: true }],
  ['sqlite bm25', 'sqlite.crud-bm25', { imp: true }],
  ['sqlite backup ripristino nuovo file', 'sqlite.crud-ripristina', { imp: true }],
  ['sqlite aggiornare indice fts5', 'sqlite.fts5-contenuto-esterno', { imp: true }],
  ['python sql filtri dinamici', 'sqlite.crud-dinamica', { imp: true }],
  ['ricerca levenshtein fastapi', 'fastapi.crud-distanza', { imp: true }],
  ['mysql mysqldump ripristino', 'mysql.crud-dump', { imp: true }],
  ['postgresql pg_dump ripristino', 'pg.crud-dump', { imp: true }],
  ['qt sql transazione modifica', 'qt.sql-transazione', { imp: true }],
  ['redis versione hiredis', 'dbcodice.crud-cppredis', { imp: true }],
  ['mongodb cpp conteggio', 'dbcodice.crud-cppmongocambia', { imp: true }],
  ['typescript sette motori', 'dbcodice.crud-tsscrivi', { imp: true }],
  ['simulare due modifiche versione', 'dbcodice.crud-gara', { imp: true }],
  ['supabase postgrest revisione', 'supabase.crud-ruoli', { imp: true }],
  ['python connettere postgresql', 'dbcodice.arch-py-pg', { imp: true }],
  ['python connessione sql server', 'dbcodice.arch-py-sqlserver', { imp: true }],
  ['c++ connettere mysql', 'dbcodice.arch-cpp-mysql', { imp: true }],
  ['pyside6 postgresql connessione', 'dbcodice.arch-pyside', { imp: true }],
  ['rust connessione mongodb', 'dbcodice.arch-rust-mongo', { imp: true }],
  ['rust sql server odbc', 'dbcodice.arch-rust-sqlserver', { imp: true }],
  ['c# connettere redis', 'dbcodice.arch-cs-redis', { imp: true }],
  ['typescript connessione supabase', 'dbcodice.arch-ts-supabase', { imp: true }],
  ['javascript mysql database', 'dbcodice.arch-js-mysql', { imp: true }],
  ['sqlite indice fts5', 'sqlite.fts5-crea', { imp: true }],
  ['sql server indice filtrato', 'sqlserver.arch-filtrato', { imp: true }],
  ['postgresql indice gin', 'pg.jsonb-indice-gin', { imp: true }],
  ['postgresql cerca prefisso', 'pg.arch-prefisso', { imp: true }],
  ['mongodb ricerca prefisso', 'mongo.arch-prefisso', { imp: true }],
  ['redis ricerca prefisso', 'redis.arch-prefisso', { imp: true }],
  ['mysql fulltext indice', 'mysql.arch-fulltext', { imp: true }],
  ['supabase cambio proprietario', 'supabase.arch-rls', { imp: true }],
  ['supabase allegato privato', 'supabase.arch-storage', { imp: true }],
  ['fastapi database ricerca prefisso', 'dbcodice.arch-prefisso', { imp: true }],
  ['backend node database', 'dbcodice.arch-node', { imp: true }],
  ['asp.net core database query', 'dbcodice.arch-aspnet', { imp: true }],
  ['axum scegliere driver', 'dbcodice.arch-axum', { imp: true }],
  ['sqlite prodotti senza movimenti', 'sqlite.arch-mancanti', { imp: true }],
  ['mysql evitare doppio prelievo', 'mysql.arch-preleva', { imp: true }],
  ['sql server saldo progressivo', 'sqlserver.arch-progressivo', { imp: true }],
  ['js magazzino filter', 'js.scorta-filtra', { imp: true }],
  ['typescript magazzino Partial', 'ts.scorta-copia', { imp: true }],
  ['typescript magazzino Awaited', 'ts.scorta-promesse', { imp: true }],
  ['typescript magazzino tuple slice', 'ts.scorta-pagina', { imp: true }],
  ['html magazzino template', 'html.scorta-riga', { imp: true }],
  ['css magazzino minmax', 'css.scorta-pannelli', { imp: true }],
  ['css magazzino stampa', 'css.scorta-stampa', { imp: true }],
  ['dom magazzino closest', 'dom.scorta-delega', { imp: true }],
  ['react magazzino useMemo', 'react.scorta-memo', { imp: true }],
  ['react magazzino useRef', 'react.scorta-azzera', { imp: true }],
  ['react magazzino onChange', 'react.scorta-campo', { imp: true }],
  ['nextjs magazzino server action', 'next.scorta-azione', { imp: true }],
  ['nextjs magazzino notFound', 'next.scorta-assente', { imp: true }],
  ['node magazzino transazione', 'node.scorta-transazione', { imp: true }],
  ['node magazzino prelievo', 'node.scorta-prelievo', { imp: true }],
  ['node magazzino chiave ruolo', 'node.scorta-permessi', { imp: true }],
  ['electron magazzino contextBridge', 'electron.scorta-ponte', { imp: true }],
  ['electron magazzino ipcMain', 'electron.scorta-mittente', { imp: true }],
  ['electron magazzino pacchetto', 'electron.scorta-pacchetto', { imp: true }],
  ['csharp magazzino linq join', 'cs.net-join', { imp: true }],
  ['cs magazzino with record', 'cs.net-record', { imp: true }],
  ['csharp magazzino propertychanged', 'cs.net-evento', { imp: true }],
  ['csharp magazzino semaphoreslim', 'cs.net-semaforo', { imp: true }],
  ['aspnet magazzino autenticazione', 'aspnet.net-identita', { imp: true }],
  ['aspnet magazzino 401 403', 'aspnet.net-permessi', { imp: true }],
  ['aspnet magazzino prelievo', 'aspnet.net-prelievo', { imp: true }],
  ['efcore magazzino sqlite', 'efcore.net-sqlite', { imp: true }],
  ['efcore magazzino mysql', 'efcore.net-mysql', { imp: true }],
  ['efcore magazzino rollback', 'efcore.net-annulla', { imp: true }],
  ['efcore magazzino ExecuteUpdateAsync', 'efcore.net-preleva', { imp: true }],
  ['efcore magazzino postgresql', 'efcore.net-postgres', { imp: true }],
  ['razor magazzino filtro', 'razor.net-filtro', { imp: true }],
  ['blazor magazzino invio', 'blazor.net-filtro', { imp: true }],
  ['fastapi magazzino prelievo', 'fastapi.net-prelievo', { imp: true }],
  ['avalonia magazzino filtro', 'avalonia.net-campo', { imp: true }],
  ['maui magazzino comandi', 'maui.net-comandi', { imp: true }],
  ['wpf magazzino campo', 'wpf.net-campo', { imp: true }],
  ['cpp magazzino unique_ptr', 'cpp.banco-esclusivo', { imp: true }],
  ['cpp magazzino jthread', 'cpp.banco-thread', { imp: true }],
  ['cpp span magazzino', 'cpp.banco-vista', { imp: true }],
  ['cpp magazzino lock_guard', 'cpp.banco-mutex', { imp: true }],
  ['cpp magazzino ranges sort', 'cpp.banco-ordina', { imp: true }],
  ['qt sql transazione rollback', 'qt.banco-rollback', { imp: true }],
  ['qt sql server localdb', 'qt.banco-sqlserver', { imp: true }],
  ['qt mysql postgresql', 'qt.banco-postgres', { imp: true }],
  ['qt network json magazzino', 'qt.banco-client', { imp: true }],
  ['qt magazzino designer griglia', 'qt.banco-griglia', { imp: true }],
  ['qml magazzino preleva', 'qml.banco-preleva', { imp: true }],
  ['pyside6 magazzino aprire', 'pyside.banco-avvio', { imp: true }],
  ['pyqt6 magazzino annullare', 'pyqt.banco-ripristina', { imp: true }],
  ['cmake qt distribuire windows', 'cmake.banco-installa', { imp: true }],
  ['cmake qt risorse qml', 'cmake.banco-risorse', { imp: true }],
  // Il progetto Magazzino collega Rust, GPUI, Slint, Axum, Tokio e SQLx.
  ['rust magazzino valore totale', 'rust.mag-valore', { imp: true }],
  ['rust split_at_mut magazzino', 'rust.mag-separa', { imp: true }],
  ['rust recuperare valore precedente', 'rust.mag-sostituisci', { imp: true }],
  ['rust lifetime magazzino', 'rust.mag-durata', { imp: true }],
  ['rust trait magazzino', 'rust.mag-trait', { imp: true }],
  ['rust hashmap indice magazzino', 'rust.mag-mappa', { imp: true }],
  ['rust option cercare codice', 'rust.mag-trova', { imp: true }],
  ['rust importazione atomica', 'axum.mag-lotto', { imp: true }],
  ['gpui aprire finestra', 'gpui.mag-avvio', { imp: true }],
  ['gpui clic listener', 'gpui.mag-eventi', { imp: true }],
  ['gpui cx.notify', 'gpui.mag-aggiorna', { imp: true }],
  ['gpui stato banco', 'gpui.mag-stato', { imp: true }],
  ['gpui pulsante hover', 'gpui.mag-pulsante', { imp: true }],
  ['gpui layout verticale', 'gpui.mag-colonna', { imp: true }],
  ['gpui simulare clic', 'gpui.mag-clic', { imp: true }],
  ['gpui debug_bounds', 'gpui.mag-clic', { imp: true }],
  ['slint callback magazzino', 'slint.mag-modello', { imp: true }],
  ['slint magazzino stato', 'slint.mag-stato', { imp: true }],
  ['slint finestra dimensioni', 'slint.mag-dimensioni', { imp: true }],
  ['slint test simulare clic', 'slint.mag-clic', { imp: true }],
  ['slint setter origine', 'slint.mag-dati', { imp: true }],
  ['axum magazzino middleware', 'axum.mag-middleware', { imp: true }],
  ['axum importare lista json', 'axum.mag-lotto', { imp: true }],
  ['axum magazzino post', 'axum.mag-crea', { imp: true }],
  ['axum modificare put', 'axum.mag-modifica', { imp: true }],
  ['axum get prodotti', 'axum.mag-lista', { imp: true }],
  ['axum prelievo', 'axum.mag-prelievo', { imp: true }],
  ['tokio prelievi concorrenti', 'tokio.mag-prelievi', { imp: true }],
  ['tokio magazzino canale limitato', 'tokio.mag-coda', { imp: true }],
  ['tokio magazzino timeout', 'tokio.mag-scadenza', { imp: true }],
  ['tokio magazzino oneshot', 'tokio.mag-risposta', { imp: true }],
  ['tokio magazzino joinset', 'tokio.mag-paralleli', { imp: true }],
  ['tokio magazzino mutex', 'tokio.mag-condiviso', { imp: true }],
  ['sqlx magazzino sqlite postgresql', 'dbcodice.mag-connessione', { imp: true }],
  ['sqlx magazzino rollback', 'dbcodice.mag-transazione', { imp: true }],
  ['sqlx magazzino prelievo', 'dbcodice.mag-scorta', { imp: true }],
  ['rust sqlx prelievo atomico', 'dbcodice.mag-scorta', { imp: true }],
  ['rust server api magazzino', 'axum.mag-rotte', { imp: true }],
  // Percorsi prioritari e operazioni reali dei laboratori Python, delle API e dei database.
  ['tkinter nome e cognome', 'tkinter.lab-saluto', { imp: true }],
  ['pyside6 nome e cognome', 'pyside.lab-saluto', { imp: true }],
  ['pyqt6 nome e cognome', 'pyqt.lab-saluto', { imp: true }],
  ['qml nome e cognome', 'qml.lab-saluto', { imp: true }],
  ['tkinter ricerca mentre si scrive', 'tkinter.lab-filtro', { imp: true }],
  ['pyqt6 comboBox', 'pyqt.lab-menu', { imp: true }],
  ['qml filtro live', 'qml.lab-filtro', { imp: true }],
  ['qml sqlite inserire contatto', 'qml.lab-sql-inserisci', { imp: true }],
  ['pyside6 sqlite rollback', 'pyside.lab-sql-rollback', { imp: true }],
  ['tkinter riaprire sqlite', 'tkinter.lab-sql-riapri', { imp: true }],
  ['pyqt6 righe vuote', 'pyqt.lab-multiriga', { imp: true }],
  ['qml leggere prezzo', 'qml.lab-decimale', { imp: true }],
  ['fastapi get', 'fastapi.stato', { imp: true }],
  ['fastapi creare risorsa post', 'fastapi.crea', { imp: true }],
  ['fastapi sqlite', 'fastapi.sqlite', { imp: true }],
  ['fastapi 404', 'fastapi.errore', { imp: true }],
  ['fastapi openapi', 'fastapi.schema', { imp: true }],
  ['fastapi put', 'fastapi.sostituisci', { imp: true }],
  ['sql server top', 'sqlserver.prime', { imp: true }],
  ['sqlserver json', 'sqlserver.json', { imp: true }],
  ['mssql paginazione', 'sqlserver.pagina', { imp: true }],
  ['SQL Server row_number', 'sqlserver.ultimo', { imp: true }],
  ['sql server left join', 'sqlserver.join', { imp: true }],
  ['razor pages handler', 'razor.handler', { imp: true }],
  ['razor pages validazione', 'razor.validazione', { imp: true }],
  ['blazor onclick', 'blazor.esempio', { imp: true }],
  ['rust creare api', 'axum.ricetta-crud', { imp: true }],
  ['rust axum api', 'axum.ricetta-crud', { imp: true }],
  ['gpui testo', 'gpui.esempio', { imp: true }],
  ['slint finestra', 'slint.run-finestra', { imp: true }],
  ['C++ Qt6', 'qt.qml-motore', { imp: true }],
  ['Qt Quick pulsante', 'qml.lab-contatore', { imp: true }],
  ['C# ASP.NET Core', 'aspnet.ricetta-crud-contatti', { imp: true }],
  ['Next.js dati', 'next.ricetta-pagina-dati', { imp: true }],
  ['postgresql indice', 'pg.indice-btree', { imp: true }],
  ['supabase autenticazione', 'supabase.accesso-email-password', { imp: true }],
  ['redis scadenza chiave', 'redis.expire', { imp: true }],
  ['mongodb aggregazione', 'mongo.aggregate-base', { imp: true }],
  ['mysql join', 'mysql.join', { imp: true }],
  ['SQLite chiave esterna', 'sqlite.pragma-foreign-keys', { imp: true }],
  // Operazioni equivalenti nelle interfacce native e nei componenti Razor.
  ['maui nome e cognome', 'maui.saluto', { imp: true }],
  ['blazor nome e cognome', 'blazor.saluto', { imp: true }],
  ['maui filtrare nomi mentre si digita', 'maui.filtro-live', { imp: true }],
  ['blazor filtrare elenco oninput', 'blazor.filtro-live', { imp: true }],
  ['maui data italiana', 'maui.data', { imp: true }],
  ['blazor data italiana', 'blazor.data', { imp: true }],
  ['maui picker formato', 'maui.menu', { imp: true }],
  ['blazor selezionare formato', 'blazor.menu', { imp: true }],
  ['maui slider percentuale', 'maui.cursore', { imp: true }],
  ['blazor cursore percentuale', 'blazor.cursore', { imp: true }],
  ['maui spazio campo trim', 'maui.testo', { imp: true }],
  ['blazor trim spazi', 'blazor.testo', { imp: true }],
  ['maui validare numero intero', 'maui.intero', { imp: true }],
  ['blazor validare quantità', 'blazor.intero', { imp: true }],
  ['maui aggiungere nome elenco', 'maui.aggiungi', { imp: true }],
  ['blazor aggiungere nome raccolta', 'blazor.aggiungi', { imp: true }],
  ['maui importo virgola', 'maui.decimale', { imp: true }],
  ['blazor importo virgola', 'blazor.decimale', { imp: true }],
  ['maui contare caratteri', 'maui.lunghezza', { imp: true }],
  ['blazor lunghezza caratteri', 'blazor.lunghezza', { imp: true }],
  ['maui lista pagine', 'maui.pagine', { imp: true }],
  ['blazor paginazione', 'blazor.pagine', { imp: true }],
  ['maui sommare numeri', 'maui.lista-numeri', { imp: true }],
  ['blazor sommare numeri', 'blazor.lista-numeri', { imp: true }],
  ['maui riconoscere ora', 'maui.ora', { imp: true }],
  ['blazor convalidare ora', 'blazor.ora', { imp: true }],
  ['maui casella spunta', 'maui.spunta', { imp: true }],
  ['blazor cambiare notifiche', 'blazor.interruttore', { imp: true }],
  ['maui eliminare ultima voce', 'maui.elimina', { imp: true }],
  ['blazor rimuovere ultima riga', 'blazor.elimina', { imp: true }],
  ['maui progressbar', 'maui.avanzamento', { imp: true }],
  ['blazor azzerare modulo', 'blazor.svuota', { imp: true }],
  // Richieste brevi che distinguono i nuovi cataloghi dalle semplici citazioni.
  ['wpf pulsante clic', 'wpf.esempio'],
  ['wpf filtrare elenco mentre scrivo', 'wpf.filtro-live', { imp: true }],
  ['avalonia filtrare elenco mentre scrivo', 'avalonia.filtro-live', { imp: true }],
  ['wpf dati binding', 'wpf.binding', { imp: true }],
  ['avalonia dati binding', 'avalonia.binding', { imp: true }],
  ['avalonia watermark', 'avalonia.segnaposto', { imp: true }],
  ['wpf segnaposto', 'wpf.segnaposto', { imp: true }],
  ['wpf nome e cognome', 'wpf.saluto', { imp: true }],
  ['avalonia nome e cognome', 'avalonia.saluto', { imp: true }],
  ['wpf textbox selezionare testo', 'wpf.seleziona', { imp: true }],
  ['avalonia selectionstart', 'avalonia.seleziona', { imp: true }],
  ['avalonia layout griglia', 'avalonia.griglia', { imp: true }],
  ['wpf layout griglia', 'wpf.griglia', { imp: true }],
  ['wpf checkbox', 'wpf.spunta', { imp: true }],
  ['avalonia checkbox', 'avalonia.spunta', { imp: true }],
  ['avalonia combobox', 'avalonia.menu', { imp: true }],
  ['wpf combobox', 'wpf.menu', { imp: true }],
  ['wpf validare numero positivo', 'wpf.intero', { imp: true }],
  ['avalonia validare numero positivo', 'avalonia.intero', { imp: true }],
  ['avalonia nascondere controllo', 'avalonia.visibilita', { imp: true }],
  ['wpf nascondere controllo', 'wpf.visibilita', { imp: true }],
  ['wpf stili pulsante', 'wpf.stile', { imp: true }],
  ['avalonia stili pulsante', 'avalonia.stile', { imp: true }],
  ['wpf lista dinamica', 'wpf.osservabile', { imp: true }],
  ['avalonia lista dinamica', 'avalonia.osservabile', { imp: true }],
  ['avalonia azzerare modulo', 'avalonia.svuota', { imp: true }],
  ['wpf azzerare modulo', 'wpf.svuota', { imp: true }],
  ['avalonia titolo finestra', 'avalonia.esempio'],
  ['maui disattivare pulsante', 'maui.esempio'],
  ['gpui div testo', 'gpui.esempio'],
  ['pyqt pulsante chiudere', 'pyqt.esempio'],
  ['winui pulsante conferma', 'winui.esempio'],
  ['flutter pulsante attivo', 'flutter.esempio'],
  ['compose remember', 'compose.esempio'],
  ['swiftui pressioni', 'swiftui.esempio'],
  ['egui contare clic', 'egui.esempio'],
  ['iced messaggio', 'iced.esempio'],
  ['blazor onclick', 'blazor.esempio'],
  ['vue ref clic', 'vue.esempio'],
  ['angular contatore', 'angular.esempio'],
  ['svelte onclick', 'svelte.esempio'],
  ['django JsonResponse', 'django.esempio'],
  ['flask rotta get', 'flask.esempio'],
  ['fastapi parametro intero', 'fastapi.esempio'],
  ['spring endpoint get', 'spring.esempio'],
  ['laravel rotta stato', 'laravel.esempio'],
  ['efcore OrderBy', 'efcore.esempio'],
  ['sqlalchemy scalar', 'sqlalchemy.esempio'],
  ['godot delta', 'godot.esempio'],
  ['unity Translate', 'unity.esempio'],
  ['unreal AddActorLocalOffset', 'unreal.esempio'],
  ['pygame colliderect', 'pygame.esempio'],
  ['phaser rettangolo', 'phaser.esempio'],
  ['svg cerchio', 'svg.esempio'],
  ['webgl colore', 'webgl.esempio'],
  ['blender cubo', 'blender.esempio'],
  ['webaudio durata buffer', 'webaudio.esempio'],
  ['ffmpeg silenzio', 'ffmpeg.esempio'],
  ['opencv canali', 'opencv.esempio'],
  ['sklearn regressione', 'sklearn.esempio'],
  ['tensorflow reduce_mean', 'tensorflow.esempio'],
  ['keras Dense', 'keras.esempio'],
  ['playwright getByRole', 'playwright.esempio'],
  ['selenium trovare ID', 'selenium.esempio'],
  ['socket porta locale', 'socket.esempio'],
  ['grpc canale', 'grpc.esempio'],
  ['mqtt filtro', 'mqtt.esempio'],
  ['aws leggere chiavi', 'aws.esempio'],
  ['azure blob', 'azure.esempio'],
  ['gcloud bucket', 'gcloud.esempio'],
  ['composefile servizio', 'composefile.esempio'],
  ['actions avvio manuale', 'actions.esempio'],
  ['kubernetes Pod', 'kubernetes.esempio'],
  ['terraform output', 'terraform.esempio'],
  ['arduino LED', 'arduino.esempio'],
  ['esp32 microsecondi', 'esp32.esempio'],
  ['micropython Pin', 'micropython.esempio'],
  ['freertos ritardo', 'freertos.esempio'],
  // ── DOM e API del browser (pagine disegnate solo con il DOM, componenti web, eventi, PWA) ──
  ['dom', { cat: 'dom' }, { imp: true }],
  ['selezionare un elemento dom', ['dom.query-selector', 'dom.query-selector-all', 'dom.get-element-by-id', 'dom.seleziona-attributo', 'dom.seleziona-scope', 'dom.seleziona-piu-selettori', 'dom.seleziona-stato', 'dom.seleziona-posizione', 'dom.seleziona-has', 'dom.seleziona-per-testo', 'dom.seleziona-assente'], { imp: true }],
  ['renderizzare una lista senza framework', ['dom.render-lista-array', 'dom.render-lista-map'], { imp: true }],
  ['router vanilla js', ['dom.app-router-hash', 'dom.app-router-parametri', 'dom.app-router-history', 'dom.ricetta-router-tre-pagine']],
  ['web component shadow dom', ['dom.componente-definisci', 'dom.attacca-ombra', 'dom.ombra-modalita', 'dom.ombra-stili']],
  ['slot di un web component', ['dom.slot-predefinito', 'dom.slot-con-nome', 'dom.slot-riserva']],
  ['creare una pagina solo con js senza framework', ['dom.render-pagina-da-zero'], { tipo: 'parlato' }],
  ['mostrare una pagina offline con il service worker', ['dom.sw-intercetta', 'dom.sw-offline-pagina']],
  ['pwa installabile manifest', ['dom.manifest-pwa', 'dom.install-prompt']],
  ['scroll infinito', ['dom.app-scroll-infinito']],
  ['aggiungere un record indexeddb', ['dom.idb-add', 'dom.idb-put']],
  ['annullare una fetch', ['dom.fetch-abort']],
  ['fetch con timeout', ['dom.fetch-timeout', 'dom.fetch-segnali-insieme']],
  ['sapere quando un elemento entra nello schermo', ['dom.ricetta-compare', 'dom.intersection-observer', 'dom.intersection-soglia', 'dom.visibile-nella-finestra', 'react.hu-in-vista'], { tipo: 'parlato' }],
  ['leggere i tasti premuti', ['dom.tastiera-keydown']],
  ['creare un evento personalizzato', ['dom.custom-event', 'dom.custom-event-annulla']],
  ['messaggio di errore personalizzato nel form', ['dom.ricetta-validazione-form', 'dom.form-custom-validity'], { tipo: 'parlato' }],
  ['cambiare tema con una variabile css da js', ['dom.style-variabile', 'dom.variabile-css-tema']],
  ['disegnare un cerchio su canvas', ['dom.canvas-cerchio']],
  ['web worker', ['dom.worker-crea', 'dom.worker-messaggio']],
  ['store reattivo senza framework', ['dom.render-store-eventtarget', 'dom.render-store-subscribe', 'dom.render-segnali', 'dom.render-segnali-dom']],

  // ── PDF (cataloghi multilingua: Python, JavaScript, C#, Java, Rust, Go) ──
  ['aprire un pdf in python', ['pdf.py-pypdf-testo-pagina', 'pdf.py-pypdf-tutto', 'pdf.py-pdfplumber-testo'], { imp: true }],
  ['unire pdf', ['pdf.r-py-unisci', 'pdf.r-js-unisci', 'pdf.r-java-unisci', 'pdf.r-go-unisci', 'pdf.r-cs-unisci', 'pdf.sh-qpdf-unisci'], { imp: true }],
  ['estrarre testo da pdf java', ['pdf.java-testo-tutto', 'pdf.java-testo-pagine', 'pdf.java-testo-zona']],
  ['dividere un pdf in pagine', ['pdf.r-py-dividi', 'pdf.py-estrai-pagine']],
  ['creare un pdf con reportlab', ['pdf.r-py-reportlab', 'pdf.py-rl-pagine', 'pdf.py-rl-formato', 'pdf.py-rl-paragrafi']],
  ['pdf con password', ['pdf.r-py-cifra', 'pdf.py-pypdf-cifrato', 'pdf.py-togli-password', 'pdf.cs-pdfsharp-cifra']],
  ['ruotare le pagine di un pdf', ['pdf.r-py-ruota', 'pdf.py-ruota-una', 'pdf.cs-pdfsharp-ruota', 'pdf.rust-lopdf-ruota']],
  ['estrarre tabelle da un pdf python', ['pdf.py-pdfplumber-tabella', 'pdf.py-pdfplumber-tabelle']],
  ['filigrana su un pdf', ['pdf.r-py-filigrana', 'pdf.py-filigrana-sotto']],

  // ── Excel e CSV ──
  ['leggere un file excel python', ['excel.py-openpyxl-apri', 'excel.py-openpyxl-leggi-data'], { imp: true }],
  ['scrivere un file xlsx c#', ['excel.cs-closedxml-nuovo', 'excel.cs-closedxml-tabella', 'excel.cs-closedxml-stile', 'excel.cs-closedxml-formula']],
  ['csv con punto e virgola', ['py.csv-punto-e-virgola', 'formati.csv-separatore', 'excel.py-ricetta-xlsx-csv', 'excel.py-csv-excel-leggi', 'excel.trappole-separatore']],
  ['leggere csv in javascript', ['dom.csv-leggi-file', 'node.csv-leggi', 'excel.js-csv-papaparse-leggi', 'excel.js-csv-parse-leggi']],
  ['formula excel con openpyxl', ['excel.py-openpyxl-formula']],
  ['grafico excel con python', ['excel.py-openpyxl-grafico-barre', 'excel.py-openpyxl-grafico-torta', 'excel.py-xlsxwriter-grafico']],
  ['convertire csv in xlsx', ['excel.py-ricetta-csv-xlsx', 'excel.js-ricetta-csv-xlsx', 'excel.cs-ricetta-csv-xlsx', 'excel.go-ricetta-csv-xlsx']],
  ['apache poi leggere il valore di una cella', ['excel.java-poi-apri', 'excel.java-poi-cella', 'excel.java-poi-righe']],
  ['csv powershell', ['ps.importa-csv', 'ps.esporta-csv', 'excel.ps-csv-importa', 'excel.ps-csv-esporta']],

  // ── Word e PowerPoint ──
  ['creare un documento word', ['office.py-docx-crea', 'office.js-docx-crea', 'office.cs-word-crea', 'office.java-xwpf-crea'], { imp: true }],
  ['leggere un docx python', ['office.py-docx-leggi-testo', 'office.py-docx-leggi-run', 'office.py-docx-leggi-tabella']],
  ['sostituire il testo in un docx', ['office.py-docx-sostituisci', 'office.py-docx-sostituisci-run', 'office.py-docx-sostituisci-ovunque']],
  ['creare una presentazione powerpoint', ['office.py-pptx-crea', 'office.js-pptx-crea', 'office.cs-pptx-crea', 'office.java-xslf-crea']],
  ['leggere un word da javascript', ['office.js-mammoth-testo', 'office.js-mammoth-html']],

  // ── XML ──
  ['leggere xml', ['formati.xml-python-leggi', 'xml.py-et-parse', 'xml.js-fxp-parse', 'xml.js-xmldom-parse', 'xml.cs-xdocument-load', 'xml.java-dom-parse', 'xml.ps-xml-leggi'], { imp: true }],
  ['xpath java', ['xml.java-xpath']],
  ['validare xml con xsd', ['xml.py-lxml-xsd', 'xml.cs-xsd', 'xml.java-xsd', 'xml.ps-xml-xsd']],
  ['xxe', ['xml.sicurezza-xxe', 'xml.sicurezza-defusedxml', 'xml.sicurezza-java-factory']],
  ['leggere un feed rss', ['xml.formati-rss-leggi', 'xml.formati-rss-node', 'xml.formati-atom-leggi']],
  ['xml c# linq', ['xml.cs-xdocument-load', 'xml.cs-xdocument-elements', 'xml.cs-linq-filtra']],
  ['creare un file xml', ['xml.py-et-crea', 'xml.py-et-scrivi', 'xml.py-lxml-crea', 'xml.js-dom-crea', 'xml.cs-xelement-crea', 'xml.java-dom-crea', 'xml.ps-xml-crea', 'xml.formati-rss-crea', 'xml.formati-sitemap-crea', 'xml.formati-svg-crea']],

  // ── Immagini ──
  ['ridimensionare un’immagine con pillow', ['immagini.py-ridimensiona', 'immagini.py-miniatura', 'immagini.py-riempi'], { imp: true }],
  ['ridimensionare immagine c#', ['immagini.cs-ridimensiona']],
  ['convertire png in jpg', ['immagini.py-converti', 'immagini.js-converti', 'immagini.cs-converti', 'immagini.java-converti', 'immagini.rust-converti', 'immagini.go-converti']],
  ['leggere i dati exif di una foto', ['immagini.py-exif', 'immagini.py-exif-ripresa', 'immagini.py-exif-gps']],
  ['ritagliare un’immagine', ['immagini.py-riempi', 'immagini.py-ritaglia', 'immagini.js-riempi', 'immagini.js-ritaglia', 'immagini.cs-ritaglia', 'immagini.java-ritaglia', 'immagini.rust-ritaglia', 'immagini.go-ritaglia']],
  ['scrivere un testo sopra un’immagine', ['immagini.py-testo', 'immagini.py-testo-centro', 'immagini.py-filigrana-testo']],
  ['creare una gif animata', ['immagini.py-gif-crea']],
  ['sfocare un’immagine', ['immagini.py-sfoca']],

  // ── Archivi e compressione ──
  ['estrarre uno zip', ['bash.zip-estrai', 'ps.expand-archive', 'archivi.py-zip-estrai', 'archivi.js-zip-estrai', 'archivi.cs-zip-estrai', 'archivi.java-zip-estrai'], { imp: true }],
  ['creare un archivio zip in python', ['archivi.py-zip-crea', 'archivi.py-zip-cartella']],
  ['comprimere una cartella in zip c#', ['archivi.cs-zip-crea', 'archivi.cs-zip-cartella']],
  ['creare un tar.gz', ['bash.tar-crea', 'archivi.py-tar-crea', 'archivi.cs-tar-crea', 'archivi.java-tar-crea', 'archivi.rust-tar-crea', 'archivi.go-tar-crea']],
  ['gzip javascript', ['archivi.js-fflate-gzip', 'archivi.js-gzip-flusso']],
  ['zip slip', ['archivi.py-zip-slip', 'archivi.js-zip-slip', 'archivi.cs-zip-slip', 'archivi.rust-zip-slip', 'archivi.go-zip-slip', 'archivi.py-tar-filtro-sicurezza']],

  // ── Markdown, HTML e altri formati (QR, vCard, iCalendar, Base64, EML) ──
  ['convertire markdown in html', ['md.py-markdown-base', 'md.js-marked-base', 'md.js-mdit-base', 'md.cs-markdig-base', 'md.go-goldmark-base'], { imp: true }],
  ['creare un qr code', ['md.py-qr-png', 'md.js-qr-png', 'md.cs-qr-png', 'md.java-qr-png', 'md.go-qr-png'], { imp: true }],
  ['vcard', ['md.r-rubrica-vcard', 'md.py-vcf-leggi', 'md.py-vcf-crea', 'md.js-vcf-leggi', 'md.cs-vcf-leggi']],
  ['creare un file ics per un evento', ['md.py-ics-crea', 'md.py-ics-ricorrenza', 'md.js-ics-crea', 'md.cs-ics-crea']],
  ['base64 in python', ['py.base64-base', 'py.base64-urlsafe', 'py.base64-data-uri']],
  ['leggere un file eml', ['md.py-eml-leggi']],
  ['parsare html con beautifulsoup', ['md.py-bs4-apri', 'md.py-bs4-seleziona', 'md.py-bs4-testo', 'md.py-bs4-attributi', 'md.py-bs4-tabella', 'md.py-bs4-testo-pagina']],
  ['scraping con cheerio', ['md.js-cheerio-apri', 'md.js-cheerio-seleziona', 'md.js-cheerio-testo']],
  ['leggere il front matter di una nota markdown', ['md.js-matter-leggi', 'md.py-front-matter-meta', 'md.py-front-matter-separa', 'md.cs-front-matter-leggi', 'md.java-front-matter-leggi', 'md.go-front-matter-leggi']],
  ['da html a markdown', ['md.js-turndown-base', 'md.py-markdownify-base']],

  // ── NumPy, pandas, PyTorch ──
  ['numpy array da lista', ['numpy.avvio-array-lista', 'numpy.crea-da-lista'], { imp: true }],
  ['cambiare la forma di un array numpy', ['numpy.forma-reshape', 'numpy.forma-reshape-meno1']],
  ['trasporre una matrice', ['numpy.forma-trasponi', 'numpy.forma-transpose-assi']],
  ['salvare un array numpy su file', ['numpy.file-save', 'numpy.file-savez', 'numpy.file-savetxt']],
  ['numeri interi casuali numpy', ['numpy.rng-integers']],
  ['pandas leggere csv', ['pandas.csv-leggi'], { imp: true }],
  ['pandas leggere un excel', ['pandas.excel-leggi']],
  ['filtrare le righe di un dataframe', ['pandas.filtra-condizione', 'pandas.filtra-combina', 'pandas.filtra-query']],
  ['rinominare le colonne pandas', ['pandas.col-rinomina', 'pandas.col-rinomina-tutte']],
  ['valori mancanti in pandas', ['pandas.mancanti-conta', 'pandas.mancanti-percentuale', 'pandas.mancanti-righe', 'pandas.mancanti-fillna', 'pandas.mancanti-fillna-dizionario', 'pandas.mancanti-media', 'pandas.mancanti-ffill', 'pandas.mancanti-dropna', 'pandas.mancanti-dropna-subset', 'pandas.mancanti-colonne', 'pandas.mancanti-interpola', 'pandas.mancanti-vuoti', 'pandas.mancanti-tipi', 'pandas.mancanti-somma']],
  ['convertire una colonna in data pandas', ['pandas.data-to-datetime']],
  ['leggere un json con pandas', ['pandas.json-leggi', 'pandas.json-normalize']],
  ['addestrare una rete pytorch', ['pytorch.ricetta-classificatore', 'pytorch.cnn-addestra-sintetiche']],
  ['dataloader', ['pytorch.dati-dataloader'], { imp: true }],
  ['salvare un modello pytorch', ['pytorch.salva-pesi', 'pytorch.salva-modello-intero'], { imp: true }],
  ['definire una rete con nn.module', ['pytorch.modulo-classe']],
  ['cross entropy loss', ['pytorch.perdita-cross-entropy']],
  ['backward gradiente', ['pytorch.grad-backward']],
  ['ottimizzatore adam', ['pytorch.ottim-adam']],
  ['disattivare il calcolo dei gradienti', ['pytorch.grad-no-grad', 'pytorch.grad-inference-mode']],
  ['dividere i dati in train e validation', ['pytorch.dati-random-split']],

  // ── Database dal codice ──
  ['sqlalchemy insert', ['dbcodice.sa-core-inserisci', 'dbcodice.sa-orm-inserisci'], { imp: true }],
  ['transazione jdbc', ['java.jdbc-transazione', 'dbcodice.java-transazione'], { imp: true }],
  ['entity framework migrazione', ['dbcodice.cs-ef-migrazioni']],
  ['inserire una riga con parametri in java', ['dbcodice.java-inserisci']],
  ['sqlx rust', ['dbcodice.rust-sqlx-connetti', 'dbcodice.rust-sqlx-query', 'dbcodice.rust-sqlx-inserisci', 'dbcodice.rust-sqlx-transazione', 'dbcodice.rust-sqlx-pool']],
  ['connection pool go database sql', ['dbcodice.go-pool']],
  ['drizzle transazione', ['dbcodice.orm-drizzle-transazione']],
  ['prisma inserire', ['dbcodice.orm-prisma-inserisci']],
  ['leggere tutte le righe python sqlite', ['py.sqlite3-fetchall', 'py.sqlite3-row', 'dbcodice.py-sqlite-tutte']],
  ['mysql2 pool node', ['dbcodice.node-mysql-pool']],
  ['evitare sql injection nel codice', ['node.sec-sql-injection', 'py.sqlite3-parametri', 'dbcodice.sicurezza-injection', 'dbcodice.sicurezza-parametri', 'ricette.sicurezza-sql-injection-python'], { tipo: 'parlato' }],

  // ── I/O nei linguaggi ──
  ['leggere stdin rust', ['rust.stdin-riga', 'rust.io-stdin-righe', 'rust.io-stdin-tutto'], { imp: true }],
  ['file binario c', ['c.file-fwrite-binario', 'c.file-fread-binario', 'c.io-struct-binario', 'c.io-fread-blocchi']],
  ['leggere tutte le righe da stdin in go', ['go.io-stdin-righe']],
  ['leggere input da tastiera in python', ['py.avvio-input']],
  ['leggere stdin in node', ['node.stdin-testo', 'node.stdin-leggi', 'node.readline-righe']],

  // ── TypeScript, React, Next, Electron, Tauri, Python, Node ──
  ['errore TS2322', ['ts.ts2322-non-assegnabile', 'ts.ts2322-letterale']],
  ['ts2345 argomento non valido', ['ts.ts2345-argomento']],
  ['errore ts forse undefined', ['ts.ts2532-undefined']],
  ['useActionState', ['tsx.azione-stato-tipi', 'tsx.azione-stato-payload', 'react.azione-stato', 'react.azione-stato-precedente', 'next.use-action-state'], { imp: true }],
  ['useOptimistic', ['next.use-optimistic']],
  ['usare use con una promessa react', ['react.use-promessa', 'react.use-promessa-stabile']],
  ['react compiler', ['react.compiler-attiva', 'react.compiler-regole', 'next.react-compiler']],
  ['proxy next 16', ['next.proxy-base', 'next.middleware-in-proxy', 'next.proxy-matcher'], { imp: true }],
  ['use cache next', ['next.use-cache']],
  ['revalidatetag', ['next.azione-revalidate-tag']],
  ['electron deep link', ['electron.deep-link-windows', 'electron.deep-link-mac', 'electron.deep-link-valida'], { imp: true }],
  ['electron auto update', ['electron.auto-update']],
  ['electron contextbridge', ['electron.context-bridge']],
  ['electron firmare l’app', ['electron.firma-codice']],
  ['tauri store', ['tauri.store-ts', 'tauri.store-rust'], { imp: true }],
  ['tauri aggiornamento automatico updater', ['tauri.updater-rust', 'tauri.updater-config', 'tauri.updater-ts', 'tauri.updater-json', 'tauri.updater-segnaposto']],
  ['tauri tray icona', ['tauri.ricetta-tray', 'tauri.tray-crea', 'tauri.tray-ts']],
  ['python typing protocol', ['py.typing-protocol']],
  ['python match case', ['py.cond-match', 'py.cond-match-pattern']],
  ['python percorso pathlib', ['py.pathlib-unisci', 'py.pathlib-parti']],
  ['node stream pipeline', ['node.pipeline']],
  ['node parseargs', ['node.parseargs']],
  ['node leggere un file riga per riga', ['node.leggi-righe', 'node.file-leggi-righe', 'node.readline-righe']],

  // ── altre domande: pandas, NumPy, PyTorch, parlato, inglese, refusi e prefissi dei nuovi cataloghi ──
  ['usare la gpu in pytorch', ['pytorch.ricetta-dispositivo', 'pytorch.avvio-dispositivo', 'pytorch.avvio-to-device']],
  ['groupby pandas', ['pandas.raggr-riepiloghi', 'pandas.raggr-somma', 'pandas.raggr-agg', 'pandas.raggr-piu-chiavi', 'pandas.raggr-size'], { imp: true }],
  ['unire due tabelle pandas merge', ['pandas.unisci-merge', 'pandas.unisci-how', 'pandas.unisci-chiavi-diverse', 'pandas.unisci-join']],
  ['pivot table pandas', ['pandas.pivot-table']],
  ['broadcasting numpy', ['numpy.op-broadcasting', 'numpy.op-broadcasting-media', 'numpy.op-broadcasting-errore']],
  ['media di un array numpy', ['numpy.agg-media']],
  ['array di zeri numpy', ['numpy.crea-zeros']],
  ['creare un tensore da una lista', ['pytorch.tensore-lista']],
  ['ordinare un dataframe per colonna', ['pandas.ordina-colonna', 'pandas.ordina-piu-colonne']],
  ['how to read excel file in python', ['excel.py-openpyxl-apri', 'excel.py-openpyxl-leggi-data', 'pandas.excel-leggi'], { tipo: 'inglese' }],
  ['merge pdf files python', ['pdf.r-py-unisci'], { tipo: 'inglese' }],
  ['unzip file python', ['archivi.py-zip-estrai-uno', 'archivi.py-zip-estrai'], { tipo: 'inglese' }],
  ['resize image python', ['immagini.py-ridimensiona', 'immagini.py-miniatura', 'immagini.py-riempi'], { tipo: 'inglese' }],
  ['ridimensionre immagine python', ['immagini.py-ridimensiona', 'immagini.py-miniatura', 'immagini.py-riempi'], { tipo: 'refuso' }],
  ['unire pdf pyton', ['pdf.r-py-unisci'], { tipo: 'refuso' }],
  ['estrarre il testo da un pdf con javscript', ['pdf.js-pdfjs-pagine', 'pdf.js-pdfjs-tutto', 'pdf.js-pdfjs-posizione'], { tipo: 'refuso' }],
  ['pdf: ruotare', ['pdf.r-py-ruota', 'pdf.py-ruota-una', 'pdf.js-pdflib-ruota', 'pdf.cs-pdfsharp-ruota', 'pdf.rust-lopdf-ruota'], { tipo: 'prefisso' }],
  ['py: leggere excel', ['excel.py-openpyxl-apri', 'excel.py-openpyxl-leggi-data', 'pandas.excel-leggi'], { tipo: 'prefisso' }],
  ['word: creare una tabella', ['office.py-docx-tabella', 'office.js-docx-tabella', 'office.cs-word-tabella', 'office.java-xwpf-tabella'], { tipo: 'prefisso' }],
  ['numpy: matrice identità', ['numpy.crea-eye'], { tipo: 'prefisso' }],
  ['torch: salvare i pesi', ['pytorch.salva-pesi'], { tipo: 'prefisso' }],
  ['rust: leggere un csv', ['excel.rust-csv-leggi'], { tipo: 'prefisso' }],
  ['creare un file xlsx con javascript', ['excel.js-ricetta-csv-xlsx', 'excel.js-exceljs-nuovo', 'excel.js-exceljs-colonne', 'excel.js-exceljs-buffer']],
  ['leggere un file excel in rust', ['excel.rust-calamine-apri', 'excel.rust-calamine-cella', 'excel.rust-calamine-righe']],
  ['aprire un file docx in java', ['office.java-xwpf-apri']],
  ['come si legge un xml in python', ['formati.xml-python-leggi', 'xml.py-et-parse', 'xml.py-et-da-testo'], { tipo: 'parlato' }],
  ['leggere da postgresql con pandas', ['pandas.sql-leggi', 'pandas.sql-sqlalchemy', 'pandas.sql-postgres']],
  ['scrivere un dataframe su excel', ['pandas.excel-scrivi', 'pandas.excel-piu-fogli', 'pandas.excel-aggiungi-foglio']],
  ['grafico a barre con pandas', ['pandas.grafico-barre']],
  ['addestrare una lstm in pytorch', ['pytorch.seq-lstm', 'pytorch.seq-gru', 'pytorch.seq-classifica-testi']],
  ['transformer attention pytorch', ['pytorch.att-multihead', 'pytorch.att-encoder-layer', 'pytorch.att-encoder']],
  ['esportare un modello pytorch in onnx', ['pytorch.espo-onnx', 'pytorch.espo-onnxruntime']],
  ['learning rate scheduler', ['pytorch.ottim-scheduler', 'pytorch.reg-scheduler-coseno', 'pytorch.reg-scheduler-onecycle', 'pytorch.reg-scheduler-plateau']],
  ['fermare l’addestramento quando non migliora', ['pytorch.addestra-early-stopping', 'pytorch.reg-early-stopping-pesi']],
  ['dapper join c#', ['dbcodice.cs-dapper-multimappa']],
  ['hibernate entità java', ['dbcodice.java-jpa-config', 'dbcodice.java-jpa-entita']],
  ['pool di connessioni hikari', ['dbcodice.java-pool-hikari']],
  ['mongodb con node collegarsi', ['dbcodice.node-mongo-connetti']],
]

// ---------- dati veri e indice (una volta sola) ----------
const t0 = performance.now()
const costruito = await costruisci({ scrivi: false, bozza: true })
const tempoDati = performance.now() - t0
const dati = costruito.blob ? preparaDati(costruito.blob) : null
let tempoIndice = 0
let indice = null
if (dati) {
  const t1 = performance.now()
  indice = creaIndice(dati).tutto()
  tempoIndice = performance.now() - t1
}

const accettabili = (atteso) => (typeof atteso === 'string' ? [atteso] : Array.isArray(atteso) ? atteso : atteso.tutti ?? [])
// Posto (1…) della voce attesa; 0 se non c’è. Con `tutti`: il posto della peggiore. Con `cat`: la prima voce di quel catalogo.
function posto(r, atteso) {
  const ids = r.voci.map((x) => x.v.id)
  if (atteso.cat) return r.voci.findIndex((x) => x.v.cat === atteso.cat) + 1
  if (atteso.tutti) {
    const posti = atteso.tutti.map((id) => ids.indexOf(id) + 1)
    return posti.includes(0) ? 0 : Math.max(...posti)
  }
  const at = ids.findIndex((id) => accettabili(atteso).includes(id))
  return at + 1
}

// «vecchie»: le domande di prima dell’ondata 7 (non devono peggiorare); «nuove»: quelle dell’ondata 7.
const TUTTE = [...DOMANDE.map(([q, a, o = {}]) => [q, a, o, 'vecchie']), ...NUOVE.map(([q, a, o = {}]) => [q, a, o, 'nuove'])]
const esiti = []
if (indice) {
  for (const [q, atteso, opz = {}, gruppo] of TUTTE) {
    const t = performance.now()
    const r = cerca(indice, q)
    const ms = performance.now() - t
    esiti.push({ q, atteso, opz, gruppo, posto: posto(r, atteso), ms, vicine: r.vicine, primi: r.voci.slice(0, 5).map((x) => x.v.id) })
  }
}
const descrivi = (e) => `«${e.q}» → ${e.posto ? `${e.posto}°` : 'assente'}${e.vicine ? ' (vicine)' : ''}; attesa ${JSON.stringify(e.atteso)}; primi: ${e.primi.join(', ')}`

test('i dati veri si caricano e l’indice si costruisce', () => {
  const errori = costruito.problemi.filter((p) => p.livello === 'errore')
  assert.ok(dati, `costruisci non ha prodotto il blob: ${errori.map((p) => p.messaggio).join('; ')}`)
  assert.ok(dati.voci.length > 5000, `poche voci: ${dati.voci.length}`)
  console.log(`  dati: ${dati.voci.length} voci in ${dati.cataloghi.length} cataloghi, letti in ${tempoDati.toFixed(0)} ms; indice in ${tempoIndice.toFixed(0)} ms`)
})

test('gli id attesi esistono e coprono tutti i cataloghi', () => {
  const ids = new Set(dati.voci.map((v) => v.id))
  const mancanti = TUTTE.flatMap(([q, atteso]) => accettabili(atteso).filter((id) => !ids.has(id)).map((id) => `«${q}»: ${id}`))
  assert.deepEqual(mancanti, [], 'id attesi che non esistono più nei contenuti')
  const cataloghi = new Set(dati.cataloghi.map((c) => c.id))
  const senzaCatalogo = TUTTE.filter(([, atteso]) => atteso.cat && !cataloghi.has(atteso.cat)).map(([q]) => q)
  assert.deepEqual(senzaCatalogo, [], 'domande che aspettano un catalogo che non esiste')
  const coperti = new Set(TUTTE.flatMap(([, atteso]) => [...accettabili(atteso).map((id) => id.split('.')[0]), ...(atteso.cat ? [atteso.cat] : [])]))
  const scoperti = dati.cataloghi.map((c) => c.id).filter((c) => !coperti.has(c))
  assert.deepEqual(scoperti, [], 'cataloghi senza nessuna domanda')
  assert.ok(DOMANDE.length >= 120, `servono almeno 120 domande vecchie, sono ${DOMANDE.length}`)
  assert.ok(NUOVE.length >= 150, `servono almeno 150 domande nuove, sono ${NUOVE.length}`)
  assert.ok(TUTTE.filter((d) => d[2]?.tipo === 'refuso').length >= 10, 'servono almeno 10 domande con refusi')
  assert.ok(TUTTE.filter((d) => d[2]?.tipo === 'prefisso').length >= 10, 'servono almeno 10 domande con prefisso')
})

test('almeno il 95% delle domande trova la voce giusta fra i primi 5 (le vecchie non peggiorano)', () => {
  const misure = {}
  for (const gruppo of ['vecchie', 'nuove', 'tutte']) {
    const parte = gruppo === 'tutte' ? esiti : esiti.filter((e) => e.gruppo === gruppo)
    const n = parte.length
    const entro = (k) => parte.filter((e) => e.posto > 0 && e.posto <= k).length
    const pc = (x) => `${((100 * x) / n).toFixed(1)}%`
    misure[gruppo] = { n, e1: entro(1), e5: entro(5) }
    console.log(`  ${gruppo}: ${n} domande: primo posto ${pc(entro(1))}, primi 3 ${pc(entro(3))}, primi 5 ${pc(entro(5))}`)
  }
  for (const tipo of ['refuso', 'prefisso', 'inglese', 'parlato']) {
    const parte = esiti.filter((e) => e.opz.tipo === tipo)
    console.log(`    ${tipo}: ${parte.filter((e) => e.posto > 0 && e.posto <= 5).length}/${parte.length} fra i primi 5`)
  }
  if (process.env.DETTAGLIO) for (const e of esiti) console.log(`    ${String(e.posto || '-').padStart(2)} ${e.gruppo === 'nuove' ? '+' : ' '} ${descrivi(e)}`)
  const fuori = esiti.filter((e) => !(e.posto > 0 && e.posto <= 5))
  if (fuori.length) console.log(`  fuori dai primi 5:\n    ${fuori.map(descrivi).join('\n    ')}`)
  const { vecchie, nuove, tutte } = misure
  assert.ok(tutte.e5 / tutte.n >= 0.95, `solo ${tutte.e5}/${tutte.n} fra i primi 5`)
  assert.ok(nuove.e5 / nuove.n >= 0.95, `domande nuove: solo ${nuove.e5}/${nuove.n} fra i primi 5`)
  // Prima dell’ondata 7: 99,2% fra i primi 5 e 86,3% al primo posto su 263 domande.
  assert.ok(vecchie.e5 / vecchie.n >= 0.985, `domande vecchie: solo ${vecchie.e5}/${vecchie.n} fra i primi 5`)
  assert.ok(vecchie.e1 / vecchie.n >= 0.8, `domande vecchie: solo ${vecchie.e1}/${vecchie.n} al primo posto`)
})

test('le domande importanti trovano la voce fra i primi 3', () => {
  const male = esiti.filter((e) => e.opz.imp && !(e.posto > 0 && e.posto <= 3))
  assert.deepEqual(male.map(descrivi), [])
})

test('un titolo identico alla domanda viene per primo (anche nella tavolozza, che apre il primo)', () => {
  // Un titolo ogni 40 voci, più i casi visti nel collaudo. Se più voci hanno lo stesso titolo,
  // va bene una qualsiasi di loro.
  const campione = dati.voci.filter((v, i) => i % 40 === 0).map((v) => v.t)
  campione.push('Attivare React Compiler', 'Attivare React Compiler nel progetto', 'Ricerca binaria', 'Quick sort', 'Creare un dizionario', 'Mettere da parte le modifiche')
  const male = []
  for (const t of campione) {
    const r = cerca(indice, t, {}, { quante: 7 })
    const primo = r.voci[0]?.v
    const pulito = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}#+]+/gu, ' ').trim().toLowerCase()
    if (!primo || pulito(primo.t) !== pulito(t)) male.push(`«${t}» → ${primo ? `«${primo.t}» (${primo.id})` : 'niente'}`)
  }
  console.log(`  ${campione.length} titoli cercati così come sono`)
  assert.deepEqual(male, [])
})

test('un refuso con altre parole giuste mostra subito le voci giuste e propone la correzione', () => {
  const r = cerca(indice, 'dizonario python')
  assert.equal(r.vicine, false)
  assert.equal(r.suggerimento, 'dizionario python')
  assert.ok(r.voci.slice(0, 5).every((x) => x.v.id.startsWith('py.') && /dizionario/i.test(`${x.v.t} ${x.v.id}`)), r.voci.slice(0, 5).map((x) => x.v.id).join(', '))
})

test('una ricerca sull’indice vero resta sotto i 60 ms in media', () => {
  // Un secondo giro: il primo ha già scaldato il motore JIT.
  const tempi = TUTTE.map(([q]) => { const t = performance.now(); cerca(indice, q); return performance.now() - t })
  const media = tempi.reduce((a, b) => a + b, 0) / tempi.length
  const peggiore = Math.max(...tempi)
  console.log(`  ${tempi.length} ricerche: media ${media.toFixed(1)} ms, peggiore ${peggiore.toFixed(1)} ms`)
  assert.ok(media < 60, `ricerca troppo lenta: media ${media.toFixed(1)} ms`)
})
