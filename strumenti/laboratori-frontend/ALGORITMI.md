# Laboratorio Frontend · sorgenti

Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.

## Montare la vista Vue con createApp · vue

[vue/main.js](vue/main.js) · 1–4

Importa il componente dal file .vue e montalo nel contenitore della pagina.

Il compilatore trasforma il template nella funzione di disegno durante la build.

## Conservare la sessione con shallowRef · vue

[vue/Scorte.vue](vue/Scorte.vue) · 1–9

Assegna il nuovo oggetto a stato.value quando il modello segnala una modifica.

Con shallowRef la sostituzione del riferimento è importante perché una mutazione interna isolata non notifica la vista.

## Cercare con submit.prevent in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 12–19

Intercetta la conferma del form senza ricaricare la pagina.

La pressione di Invio e il pulsante Cerca applicano lo stesso filtro.

## Aggiornare il criterio di ricerca Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 20–28

Associa il valore corrente al select e inoltra la scelta alla sessione.

Prova il criterio Simile con pena per ritrovare Penna.

## Collegare due soglie numeriche in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 29–38

Usa due campi vincolati allo stato.

Il controllo comune confronta gli estremi anche quando entrambi sono numeri validi.

## Selezionare una riga con v-for e key · vue

[vue/Scorte.vue](vue/Scorte.vue) · 48–54

La chiave è il codice del prodotto e rimane stabile quando cambia la posizione.

Se la ricerca non restituisce righe, v-if rende visibile il messaggio.

## Mostrare il totale della pagina in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 57–60

Leggi il totale già calcolato dalla sessione e il numero di cursori visitati.

Cercando PEN il totale iniziale si riduce da 12,40 a 2,40 euro.

## Abilitare la navigazione a cursore in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 61–65

Con una sola pagina visitata disabilita Prima e Precedente.

L’azione Successiva è disponibile solo se il server ha restituito una riga aggiuntiva.

## Bloccare il codice durante la modifica in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 67–73

Distingui la creazione dalla modifica tramite il prodotto corrente.

Nuovo svuota il codice e consente di specificare una chiave diversa.

## Mantenere una bozza del prezzo in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 78–85

Conserva i centesimi scritti con la virgola fino al submit.

Un valore come 1,009 rimane disponibile per la correzione.

## Separare salvataggio e annullamento in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 86–91

Solo Salva invia il modulo.

Gli altri pulsanti richiamano comandi espliciti, quindi Rileggi non può avviare anche una scrittura.

## Mostrare stato ed errore HTTP in Vue · vue

[vue/Scorte.vue](vue/Scorte.vue) · 95–98

Cambia lo stile insieme al testo e al codice di risposta.

Dopo 412 il messaggio orienta alla rilettura e la bozza rimane nel campo.

## Definire un componente Angular standalone · angular

[angular/main.ts](angular/main.ts) · 6–10

Usa un selettore coerente con la pagina HTML e collega il file esterno del template.

Entrambe le versioni Angular compilano lo stesso componente.

## Aggiornare un signal da una risposta API · angular

[angular/main.ts](angular/main.ts) · 11–18

All’avvio ngOnInit richiede la prima pagina.

Ogni risposta aggiorna il signal con set e il template legge il nuovo stato tramite una chiamata.

## Gestire il submit di ricerca in Angular · angular

[angular/scorte.html](angular/scorte.html) · 1–8

Impedisci il comportamento predefinito e richiedi i prodotti.

Il campo usa la proprietà value e l’evento input per mantenere separata la ricerca in preparazione.

## Leggere un select Angular al cambio · angular

[angular/scorte.html](angular/scorte.html) · 9–17

Estrai il valore dal target dell’evento.

In questa vista $any limita al solo target il punto in cui il template rinuncia alla verifica del tipo.

## Filtrare le scorte con due input Angular · angular

[angular/scorte.html](angular/scorte.html) · 18–27

Aggiorna minimo e massimo indipendentemente.

Il dominio rifiuta l’intervallo invertito prima di contattare il servizio.

## Elencare le righe con @for, track e @empty · angular

[angular/scorte.html](angular/scorte.html) · 37–46

Usa track p.id per identificare la riga e @empty per la lista vuota.

La selezione è leggibile anche con aria-pressed.

## Leggere i valori derivati in Angular · angular

[angular/scorte.html](angular/scorte.html) · 49–52

Il signal contiene il valore delle sole righe visibili.

Il sesto prodotto serve alla paginazione e non entra nel totale.

## Associare disabled alla pila dei cursori · angular

[angular/scorte.html](angular/scorte.html) · 53–57

La cronologia conserva l’ID di partenza di ogni pagina.

Precedente rimuove un cursore e Prima pagina torna direttamente a zero.

## Proteggere il codice con readOnly in Angular · angular

[angular/scorte.html](angular/scorte.html) · 59–65

Imposta la proprietà DOM del campo e non un attributo testuale.

Quando esiste una riga selezionata la chiave viene mostrata senza consentire modifiche.

## Leggere quantità e prezzo da Angular · angular

[angular/scorte.html](angular/scorte.html) · 70–77

Usa la tastiera numerica per la quantità e l’indicazione decimal per il prezzo.

La conversione definitiva avviene solo alla conferma.

## Collegare il modulo ai comandi Angular · angular

[angular/scorte.html](angular/scorte.html) · 78–83

Annulla ripristina la copia in memoria.

Rileggi interroga il servizio e richiede il consenso se ci sono modifiche da perdere.

## Visualizzare l’esito di una API in Angular · angular

[angular/scorte.html](angular/scorte.html) · 87–90

Aggiorna messaggio e classe con lo stato della sessione.

Il test attende il messaggio della nuova operazione prima di confrontare il campo ripristinato.

## Montare un componente con Svelte 5 · svelte

[svelte/main.js](svelte/main.js) · 1–4

Indica il componente compilato e il nodo in cui inserirlo.

Lo script è un modulo e trova il contenitore dopo il parsing della pagina.

## Inizializzare la vista con $state.raw e onMount · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 1–9

Sostituisci lo stato intero alla notifica della sessione.

onMount richiede l’elenco e non restituisce la promessa come funzione di pulizia.

## Intercettare Invio nel form Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 11–18

Ferma la navigazione del form e invoca la ricerca.

Il gestore oninput salva il testo del campo senza interrogare il server a ogni carattere.

## Leggere il modo di ricerca in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 19–27

Usa currentTarget per risalire al select che ha registrato il gestore.

La scelta modifica il criterio in preparazione.

## Gestire i limiti di quantità in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 28–37

Conserva le due soglie finché l’utente conferma la ricerca.

Un intervallo da due a quattro pezzi esclude la Gomma con giacenza zero.

## Ripetere le righe con #each in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 47–56

Usa il codice tra parentesi come chiave e il ramo else quando il risultato è vuoto.

Il pulsante di ogni prodotto richiama il dettaglio corretto.

## Aggiornare il totale della pagina in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 59–62

Leggi il totale e la pagina dallo stesso aggiornamento.

La cifra si riferisce ai prodotti visibili dopo il filtro.

## Tornare alla pagina precedente in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 63–67

Al clic invia il nome del comando alla sessione.

Il pulsante per avanzare dipende dall’esistenza della riga aggiuntiva.

## Cambiare fra inserimento e modifica in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 69–75

Mostra Nuovo articolo quando manca la selezione.

Il codice si può inserire una sola volta prima della creazione.

## Editare quantità e prezzo in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 80–87

Scegli il tipo di input in base al dato.

Il prezzo rimane testuale per accettare sia 1.50 sia 1,50.

## Collegare azioni distinte in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 88–93

Invia il form soltanto con Salva.

Disabilita Elimina quando la bozza non ha ancora un corrispondente in archivio.

## Mostrare errori e conferme in Svelte · svelte

[svelte/Scorte.svelte](svelte/Scorte.svelte) · 97–100

Associa il messaggio alla zona di stato.

Quando il controllo del prezzo avviene sul client non viene indicato un codice HTTP inventato.

## Preparare la bozza senza mutare il prodotto · ts

[comune/dominio.ts](comune/dominio.ts) · 9–11

Trasforma i dati ricevuti in stringhe adatte al modulo.

Il prezzo nasce dai centesimi e la riga originale resta separata.

## Rilevare modifiche in sospeso nel form · ts

[comune/dominio.ts](comune/dominio.ts) · 13–16

Confronta ogni campo con la sua rappresentazione originale.

Anche una variazione soltanto nella formattazione del prezzo richiede conferma.

## Convalidare il prezzo e calcolare i centesimi · ts

[comune/dominio.ts](comune/dominio.ts) · 24–34

Accetta al massimo due decimali e costruisci i centesimi dalle cifre.

La versione viene inviata nella richiesta HTTP e rimane fuori dal corpo.

## Costruire il percorso di ricerca · ts

[comune/dominio.ts](comune/dominio.ts) · 36–42

Codifica il filtro con URLSearchParams per preservare percentuali, spazi e simboli.

Controlla che il minimo non superi il massimo.

## Sommare il valore delle sole righe visibili · ts

[comune/dominio.ts](comune/dominio.ts) · 44–47

Moltiplica quantità per centesimi su ciascuna riga e formatta soltanto alla fine.

Il limite di cinque prodotti e le soglie del dominio mantengono il totale entro gli interi esatti.

## Inviare If-Match e leggere ETag con fetch · ts

[comune/api.ts](comune/api.ts) · 17–25

Unisci token e richiesta senza passare al browser la chiave del servizio.

Una risposta 204 non ha un corpo da convertire in JSON.

## Pubblicare lo stato alle tre viste · ts

[comune/sessione.ts](comune/sessione.ts) · 19–22

Crea ogni volta un oggetto nuovo e consegnalo alla funzione della vista.

Vue, Angular e Svelte possono rilevare la sostituzione del riferimento.

## Bloccare il doppio invio e sbloccare il form · ts

[comune/sessione.ts](comune/sessione.ts) · 31–40

Controlla attesa prima di avviare il lavoro e azzerala anche dopo un errore.

Un problema di rete lascia disponibile la bozza.

## Chiedere conferma prima di cambiare riga · ts

[comune/sessione.ts](comune/sessione.ts) · 42–47

Se ci sono modifiche, usa la funzione di conferma fornita dalla vista.

Nel test puoi sostituirla con una scelta ripetibile.

## Annullare senza interrogare il server · ts

[comune/sessione.ts](comune/sessione.ts) · 53–56

Ripristina l’ultima copia letta e cancella il messaggio di errore.

Dopo una modifica esterna serve Rileggi per ottenere i dati correnti.

## Richiedere un articolo con la versione · ts

[comune/sessione.ts](comune/sessione.ts) · 58–62

La sessione conserva separatamente il corpo e il valore completo dell’intestazione ETag.

Senza token interrompe la selezione.

## Riconoscere la sesta riga di una pagina · ts

[comune/sessione.ts](comune/sessione.ts) · 72–77

Chiedi una riga di controllo in più ma presenta solo cinque articoli.

Calcola il totale e lo stato del pulsante Successiva su due insiemi distinti.

## Conservare la cronologia dei cursori · ts

[comune/sessione.ts](comune/sessione.ts) · 79–92

Per avanzare aggiungi l’ultimo ID visibile e per tornare rimuovi l’ultimo cursore.

Una nuova ricerca riparte dal codice zero.

## Rileggere la bozza dopo un conflitto HTTP · ts

[comune/sessione.ts](comune/sessione.ts) · 94–104

Aggiorna elenco e dettaglio soltanto dopo la conferma.

Se l’utente rifiuta, il valore digitato resta disponibile.

## Gestire una scrittura seguita da errore di rete · ts

[comune/sessione.ts](comune/sessione.ts) · 106–113

Se la scrittura è riuscita ma il caricamento fallisce, mantieni il token ricevuto.

Indica che la lista è da aggiornare senza ripetere il salvataggio.

## Creare o modificare con una sola azione · ts

[comune/sessione.ts](comune/sessione.ts) · 114–123

Seleziona POST o PUT a partire dall’ID della riga corrente.

Conserva subito la nuova versione prima di ricaricare la lista.

## Eliminare con conferma e versione · ts

[comune/sessione.ts](comune/sessione.ts) · 124–132

Chiedi una decisione esplicita sul nome selezionato.

Dopo la conferma del server azzera la selezione e aggiorna la prima pagina.
