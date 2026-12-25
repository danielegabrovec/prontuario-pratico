# Tredicesimo ciclo · Laboratorio frontend

Sviluppo locale del 25 dicembre 2026 sul ramo `sviluppo/frontend-13`. [Manuale locale](../manuale.html) · [Sorgenti delle viste](../moduli/laboratori-frontend.zip) · [Backend necessario](../moduli/laboratori-backend.zip) · [Indice](../strumenti/laboratori-frontend/INDICE.html) · [Primo giro](../strumenti/laboratori-frontend/LEGGIMI.md) · [Avvio](../strumenti/laboratori-frontend/AVVIO.md)

La [versione in produzione](https://prontuario-pratico.vercel.app/) e la cartella Drive corrispondono al [ciclo 12](RILASCIO-12.md), commit ec45e03. Dopo la pubblicazione ho verificato 19 interazioni su 19 sul dominio, l’HTML e 126 file statici riscaricati, lo ZIP della release GitHub e le impronte remote dello ZIP e del manuale su Drive. Vercel ha indicato dpl_6fPrKNjtpxvHKrAs6kVuxZjPzzjJ come deployment di produzione.

## Percorso

Apri [Laboratorio frontend](../manuale.html#confronta/client.righe.vue.angular). Scegli una delle dodici operazioni, poi due viste. Segui **Logica TypeScript** per passare alla funzione collegata e **Backend** per confrontare i servizi. Per usare i progetti estrai i due archivi in cartelle sorelle come descritto in AVVIO.md.

![Selezione per codice in Vue e Angular](schermate/frontend-confronto.png)

[Azioni del modulo](schermate/frontend-azioni.png) · [Cursori](schermate/frontend-client.png) · [Vue](schermate/frontend-vue.png) · [Angular](schermate/frontend-angular.png) · [Svelte](schermate/frontend-svelte.png) · [Angular LTS](schermate/frontend-lts.png) · [Vista a 390 px](schermate/frontend-angular-mobile.png)

## Architettura

Scelta condivisa con il ciclo 12. Il dominio TypeScript conserva quantità e prezzi in centesimi e non dipende dal browser. La sessione conserva una bozza distinta dalla riga salvata e attende la conferma prima di scartarla. L’adattatore HTTP distingue 204, 409 e 412. La richiesta legge una riga di controllo in più per decidere se abilitare Successiva. La somma riguarda solo i cinque prodotti visibili. Ogni vista sostituisce il riferimento allo stato quando il modello pubblica una modifica.

Il progetto riutilizza il ponte locale, lo stile base e il gestore dei processi di Backend. Non include chiavi o processi preavviati. I template sono compilati durante la preparazione. Angular usa AOT e due installazioni indipendenti di compilatore e TypeScript. Le firme appaiono in quattro moduli locali aggiunti dai tipi esportati. Lo script conserva i tipi dichiarati senza espandere ricorsivamente gli alias, perché la prima estrazione con espansione completa ha esaurito la memoria del processo Node.

Fonti per i componenti e la compatibilità degli ambienti. [Vue](https://vuejs.org/guide/scaling-up/sfc.html) · [Angular](https://angular.dev/reference/versions) · [Svelte](https://svelte.dev/docs/svelte/$state)

## Prove

[Esiti completi](frontend.json) · [20 abbinamenti e tempi](frontend-matrice.json)

| Vista | Servizio per il ciclo completo | Meccanismo della vista |
|---|---|---|
| Vue 3.5.48 | Django 6.1 | Componente .vue e shallowRef |
| Angular 22.3.4 | Spring Boot | Signal, template esterno e TypeScript 6.0.3 |
| Svelte 5.63.0 | Laravel | Componente .svelte e $state.raw |
| Angular 21.2.28 LTS | Flask | Stesso template e TypeScript 5.9.3 |

Il percorso completo verifica due schede concorrenti, conservazione della bozza dopo 412, rilettura, prezzo non valido e correzione, inserimenti, navigazione con ritorno, filtro contenente percentuale e trattino basso, cancellazione annullata e confermata, persistenza dopo ricarica e cinque larghezze da 320 a 1.360 px. Il primo test Angular leggeva il campo immediatamente dopo il clic. Adesso attende il riscontro di Annulla e controlla che il valore originale sia tornato nel campo. Nessun criterio sul valore è stato rimosso.

Tutte e quattro le viste sono state provate per apertura e ricerca anche con gli altri servizi, incluso Django 5.2 LTS. Venti combinazioni verificate complessivamente. Per le sedici combinazioni aggiuntive non è stato ripetuto l’intero ciclo di scrittura. Il test usa un browser Edge senza finestra a 1.140 × 840 e controlla il contenuto della pagina, l’elenco, la riga attiva e il totale. Mediana e p95 sui venti casi eterogenei, un campione per abbinamento con server già avviato. Per l’apertura 153 e 254 ms, per il filtro PEN 84 e 244 ms. Sono tempi fino al riscontro nel DOM, comprensivi di automazione. Non sono un confronto prestazionale tra tecnologie.

Sette prove locali coprono il dominio, la conservazione dei valori durante gli errori, il rifiuto della conferma e la protezione dal doppio invio. L’errore di rilettura dopo PUT confermata e un conflitto della sessione sono simulati nelle prove unitarie. Il conflitto è stato ripetuto anche fra due pagine su archivi SQLite reali. I lockfile hanno superato npm audit al momento del ripristino.

Dallo ZIP sono state reinstallate le dipendenze, ricompilate le quattro varianti e ripetuti i sette test e i quattro avvii con Django. Verificati 53 frammenti contro le righe dei sorgenti scaricati dal manuale, cinque larghezze, focus dopo la selezione, passaggi alla logica e alle API e filtri dell’indice indipendente. Sul sito statico isolato sono passati 19 controlli su 19. Sul lettore sono passati 104 controlli su 104. Restano 33 cataloghi introduttivi e la verifica generale del riferimento API e delle licenze.

La suite generale Node conta 93 prove riuscite su 93. Le 780 ricerche, di cui 16 aggiunte in questo ciclo, trovano la scheda prevista al primo posto nell’88,5% dei casi, nei primi tre nel 99,2% e nei primi cinque nel 100%. Media 19,9 ms, massimo 208,8 ms. Soglie del progetto 95% nei primi cinque e media sotto 60 ms.

Avvio di Edge a 1.360 × 840 senza finestra. Su tre aperture la mediana del primo disegno è 337 ms e quella dell’indice è 545 ms, sotto i limiti di 600 e 1.500 ms. A CPU rallentata quattro volte le mediane sono 1.767 e 2.933 ms entro la soglia di 3.000 ms. Il margine sull’indice resta ridotto. Su altre sette aperture con pagina riutilizzata le mediane sono 221 e 387 ms, i p95 281 e 504 ms.

## Riproduzione

Segui AVVIO.md dei due laboratori prima delle prove del repository. Ripristina entrambe le versioni Angular e i cinque servizi. Con Edge, Playwright e PHP CLI disponibili, dalla radice del libro in PowerShell esegui le seguenti operazioni. Se PHP non è nel PATH imposta SCORTE_PHP al suo eseguibile.

```powershell
$env:PP_BROWSER='msedge'
python -B strumenti/frontend/indici.py
node strumenti/frontend/collaudo.mjs
node strumenti/controlla.mjs --severo
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-frontend-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Per il collaudo sullo ZIP passa come argomento di prova-frontend-browser.mjs la cartella di estrazione stampata da pacchetto.py.

## Consegna locale

16.805 schede, 1.400 argomenti, 135 cataloghi. 118 moduli per 71 cataloghi e 1.005.859 righe incluse alternative e versioni. 936 collegamenti ad API senza destinazioni mancanti. Nessuna perdita di voce o argomento rispetto alla 1.1. L’HTML e i 131 file della cartella moduli coincidono fra pacchetto estratto, file locali e sito di collaudo. Gli archivi storici completi restano nella cartella locale Distribuzione.

- Manuale `de0c929ce5d4a7e7d79facd0c7ae6d32969fc246ab05634e2b6a72c5e55e477a`
- Progetto `3873948971e51918333ea5450495b91aad7b87bc073ec4cdb254f096ba811e68`
- Prontuario-Pratico-2.0-anteprima-frontend.zip `5b91d9cc0d823062d8f599921f41ea20e3ce5c23561bbb000b28bd48178d465c`
