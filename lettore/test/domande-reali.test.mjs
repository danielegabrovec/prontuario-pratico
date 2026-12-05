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

const accettabili = (atteso) => (typeof atteso === 'string' ? [atteso] : Array.isArray(atteso) ? atteso : atteso.tutti)
// Posto (1…) della voce attesa; 0 se non c’è. Con `tutti`: il posto della peggiore.
function posto(r, atteso) {
  const ids = r.voci.map((x) => x.v.id)
  if (atteso.tutti) {
    const posti = atteso.tutti.map((id) => ids.indexOf(id) + 1)
    return posti.includes(0) ? 0 : Math.max(...posti)
  }
  const at = ids.findIndex((id) => accettabili(atteso).includes(id))
  return at + 1
}

const esiti = []
if (indice) {
  for (const [q, atteso, opz = {}] of DOMANDE) {
    const t = performance.now()
    const r = cerca(indice, q)
    const ms = performance.now() - t
    esiti.push({ q, atteso, opz, posto: posto(r, atteso), ms, vicine: r.vicine, primi: r.voci.slice(0, 5).map((x) => x.v.id) })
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
  const mancanti = DOMANDE.flatMap(([q, atteso]) => accettabili(atteso).filter((id) => !ids.has(id)).map((id) => `«${q}»: ${id}`))
  assert.deepEqual(mancanti, [], 'id attesi che non esistono più nei contenuti')
  const coperti = new Set(DOMANDE.flatMap(([, atteso]) => accettabili(atteso).map((id) => id.split('.')[0])))
  const scoperti = dati.cataloghi.map((c) => c.id).filter((c) => !coperti.has(c))
  assert.deepEqual(scoperti, [], 'cataloghi senza nessuna domanda')
  assert.ok(DOMANDE.length >= 120, `servono almeno 120 domande, sono ${DOMANDE.length}`)
  assert.ok(DOMANDE.filter((d) => d[2]?.tipo === 'refuso').length >= 10, 'servono almeno 10 domande con refusi')
  assert.ok(DOMANDE.filter((d) => d[2]?.tipo === 'prefisso').length >= 10, 'servono almeno 10 domande con prefisso')
})

test('almeno il 95% delle domande trova la voce giusta fra i primi 5', () => {
  const n = esiti.length
  const entro = (k) => esiti.filter((e) => e.posto > 0 && e.posto <= k).length
  const pc = (x) => `${((100 * x) / n).toFixed(1)}%`
  console.log(`  ${n} domande: primo posto ${pc(entro(1))}, primi 3 ${pc(entro(3))}, primi 5 ${pc(entro(5))}`)
  for (const tipo of ['refuso', 'prefisso', 'inglese', 'parlato']) {
    const parte = esiti.filter((e) => e.opz.tipo === tipo)
    console.log(`    ${tipo}: ${parte.filter((e) => e.posto > 0 && e.posto <= 5).length}/${parte.length} fra i primi 5`)
  }
  if (process.env.DETTAGLIO) for (const e of esiti) console.log(`    ${String(e.posto || '-').padStart(2)} ${descrivi(e)}`)
  const fuori = esiti.filter((e) => !(e.posto > 0 && e.posto <= 5))
  if (fuori.length) console.log(`  fuori dai primi 5:\n    ${fuori.map(descrivi).join('\n    ')}`)
  assert.ok(entro(5) / n >= 0.95, `solo ${entro(5)}/${n} fra i primi 5`)
})

test('le domande importanti trovano la voce fra i primi 3', () => {
  const male = esiti.filter((e) => e.opz.imp && !(e.posto > 0 && e.posto <= 3))
  assert.deepEqual(male.map(descrivi), [])
})

test('un titolo identico alla domanda viene per primo (anche nella tavolozza, che apre il primo)', () => {
  // Un titolo ogni 40 voci, più i casi visti nel collaudo. Se più voci hanno lo stesso titolo,
  // va bene una qualsiasi di loro.
  const campione = dati.voci.filter((v, i) => i % 40 === 0).map((v) => v.t)
  campione.push('Ricerca binaria', 'Quick sort', 'Creare un dizionario', 'Mettere da parte le modifiche')
  const male = []
  for (const t of campione) {
    const r = cerca(indice, t, {}, { quante: 7 })
    const primo = r.voci[0]?.v
    const pulito = (s) => s.normalize('NFD').replace(/[^p{L}p{N}#+]+/gu, ' ').trim().toLowerCase()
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
  const tempi = DOMANDE.map(([q]) => { const t = performance.now(); cerca(indice, q); return performance.now() - t })
  const media = tempi.reduce((a, b) => a + b, 0) / tempi.length
  const peggiore = Math.max(...tempi)
  console.log(`  ${tempi.length} ricerche: media ${media.toFixed(1)} ms, peggiore ${peggiore.toFixed(1)} ms`)
  assert.ok(media < 60, `ricerca troppo lenta: media ${media.toFixed(1)} ms`)
})
