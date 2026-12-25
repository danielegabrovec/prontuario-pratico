# Prontuario Pratico 2.0 · anteprima 13

[Apri il lettore](https://prontuario-pratico.vercel.app/) · [Confronta Vue e Angular](https://prontuario-pratico.vercel.app/#confronta/client.righe.vue.angular) · [Scarica il pacchetto offline](https://github.com/danielegabrovec/prontuario-pratico/releases/download/v2.0.0-preview.13/Prontuario-Pratico.zip) · [Rapporto di copertura](copertura.html)

## Novità del 25 dicembre 2026

Il [Laboratorio frontend](FRONTEND.md) aggiunge 53 schede. Si possono affiancare Vue 3, Angular 22 e Svelte 5 per seguire dodici operazioni, dalla prima lettura alla gestione di una modifica concorrente. **Logica TypeScript** apre la funzione che riceve i dati dalla vista. **Backend** porta ai servizi che li salvano su SQLite. Il laboratorio include anche una build separata per Angular 21 LTS.

Il lettore comprende 16.805 schede in 1.400 argomenti, 135 cataloghi e 19 aree. I 118 moduli locali coprono 71 cataloghi con 1.005.859 righe di riferimento, comprese firme alternative e versioni diverse. Le verifiche hanno trovato tutte le destinazioni dei 936 collegamenti dalle schede alle API.

## Consultazione ed esercizi

Estrai l’intero ZIP prima di aprire `manuale.html`. Conserva la cartella `moduli` accanto al file. Contiene gli indici e 13 archivi di sorgenti. Per provare l’inventario, estrai `laboratori-frontend.zip` e `laboratori-backend.zip` in due cartelle sorelle con i rispettivi nomi e segui [AVVIO.md](../strumenti/laboratori-frontend/AVVIO.md). Il sito distribuisce file statici. Le applicazioni di esercizio vengono eseguite sul proprio computer con dati sintetici.

Prima di cambiare browser o computer, esporta lo spazio personale e importa il backup nella destinazione. Le copie online e offline mantengono dati locali separati.

## Prove e limiti

Il lettore ha superato 104 controlli in Edge, 93 test Node e 780 ricerche con il risultato atteso fra i primi cinque. Il nuovo progetto ha superato sette test di dominio e sessione. Apertura e filtro sono stati verificati nei 20 abbinamenti fra viste e servizi. Quattro abbinamenti hanno coperto anche salvataggio, cancellazione e conflitto. I [risultati del laboratorio](FRONTEND.md) distinguono i controlli reali dai casi simulati.

Restano 33 cataloghi introduttivi. Sono aperte la revisione delle firme pubbliche, la copertura di stabili e LTS, le verifiche di redistribuzione dei singoli indici e ulteriori prove native. Vedi la [roadmap](../ROADMAP.md).

## Identificazione e ripristino

Tag `v2.0.0-preview.13`. I sorgenti del laboratorio provengono dal commit `31e6170`. Il [pacchetto del ciclo 12](https://github.com/danielegabrovec/prontuario-pratico/releases/tag/v2.0.0-preview.12) resta disponibile. In caso di regressione del sito si può ripristinare il deployment statico precedente dal pannello del progetto Vercel. Il ripristino non va applicato automaticamente ai dati degli utenti.

| File | SHA-256 |
|---|---|
| manuale.html | `de0c929ce5d4a7e7d79facd0c7ae6d32969fc246ab05634e2b6a72c5e55e477a` |
| Prontuario-Pratico.zip | `5b91d9cc0d823062d8f599921f41ea20e3ce5c23561bbb000b28bd48178d465c` |
| moduli/laboratori-frontend.zip | `3873948971e51918333ea5450495b91aad7b87bc073ec4cdb254f096ba811e68` |
