# Inventario · Vue, Angular e Svelte

Estrai due cartelle sorelle con i nomi `laboratori-frontend` e `laboratori-backend`. Il secondo archivio è incluso nella cartella moduli del Prontuario. Apri **INDICE.html** per leggere e filtrare gli esempi anche senza installare gli strumenti. Per eseguire il gestionale segui **AVVIO.md**.

## Cosa confrontare

Usa gli esempi nell’ordine **avvio**, **stato**, **ricerca**, **selezione**, **modifica**. Apri la stessa operazione nell’altra tecnologia e guarda quale dato riceve il gestore.

- Vue 3 usa un componente a file singolo, una shallowRef e direttive come v-for. Lo stato viene sostituito dopo ogni operazione.
- Angular usa un componente standalone, un signal e un template esterno. Le due build compilano gli stessi file in ambienti distinti.
- Svelte 5 conserva una copia immutabile con $state.raw. Gli eventi del template richiamano i metodi della sessione.
- TypeScript tiene il dominio in comune/dominio.ts, i comandi e la bozza in comune/sessione.ts e il trasporto HTTP in comune/api.ts. Il ponte Node copiato alla compilazione proviene da laboratori-backend/web. La chiave temporanea del servizio rimane fuori dal codice della pagina.

## Primo giro nel browser

1. Apri il collegamento stampato nella console. Con i tre prodotti iniziali il valore della pagina è 12,40 euro. Modifica i pezzi del Quaderno, premi **Annulla** e controlla che tornino a 4.
2. Scrivi PEN e premi Invio. Rimane Penna per un totale di 2,40 euro. Cerca una parola assente per vedere lo stato vuoto e torna a **Tutti**.
3. Premi **Nuovo** e inserisci un codice libero, un nome e una quantità. Con il prezzo 1,009 la conferma si ferma sul client. Con 1,09 il servizio risponde 201.
4. Crea i codici 4, 5 e 6 se ancora assenti. La pagina contiene al massimo cinque righe. Con **Successiva** vedi il codice 6 e con **Precedente** torni alla pagina appena visitata. Il totale considera solo le righe mostrate.
5. Apri lo stesso URL in due schede. Scegli Quaderno in entrambe, salva 8 pezzi nella prima e prova a salvarne 9 nella seconda. La seconda riceve HTTP 412 e conserva 9. **Rileggi** chiede se vuoi scartare la bozza e mostra 8 dopo la conferma.
6. Seleziona un prodotto che hai creato, prova **Elimina** e rifiuta la prima conferma. La riga rimane. Accetta la seconda per ottenere 204. Il client non tenta di interpretare un JSON vuoto.

I test simulano anche l’errore di rilettura dopo una scrittura confermata. In quel caso si aggiorna la lista senza ripetere la modifica. Per i risultati delle prove eseguite nel browser consulta RISULTATI.json. Per ricostruire gli intervalli dei frammenti consulta ALGORITMI.md.
