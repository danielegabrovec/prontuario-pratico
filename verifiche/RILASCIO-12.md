# Prontuario Pratico 2.0 · anteprima 12

[Apri il prontuario](https://prontuario-pratico.vercel.app/) · [Scarica il pacchetto offline](https://github.com/danielegabrovec/prontuario-pratico/releases/download/v2.0.0-preview.12/Prontuario-Pratico.zip) · [Prove sui backend](BACKEND.md) · [Copertura](copertura.html)

## Installazione e dati personali

Estrai l’intero ZIP prima di aprire `manuale.html`. Conserva `moduli` accanto al file, perché contiene i 114 indici API e i 12 archivi dei laboratori. Per passare da un browser o un computer a un altro, esporta prima lo spazio personale e importa il backup nella destinazione. La pubblicazione non trasferisce note o raccolte del lettore.

## Contenuto e verifiche

L’edizione comprende 16.752 schede e 1.396 argomenti in 135 cataloghi. Usa il confronto per seguire uno stesso esempio dal modulo alla richiesta e alla scrittura nel database. In Laboratorio backend trovi Django, Flask, Spring Boot e Laravel con SQLite. I servizi si eseguono sul computer dopo la preparazione descritta nello ZIP del laboratorio. Il sito Vercel distribuisce il lettore e i file statici.

Risultati locali del 25 dicembre 2026. Controllo severo senza errori o avvisi, 104 controlli del lettore e 93 test Node superati. Su 764 ricerche la voce attesa compare sempre fra le prime cinque. Il confronto con la 1.1 non rileva voci o argomenti persi. [Dettagli e limiti delle prove](BACKEND.md).

È un’anteprima pubblica. Restano 36 cataloghi introduttivi e 68 dispongono di un indice API locale. Le 1.001.813 righe comprendono versioni, sovraccarichi e dipendenze. Sono ancora aperte la revisione dei simboli pubblici e delle versioni stabili e LTS, le verifiche di redistribuzione dei singoli indici e le prove native su ulteriori piattaforme. I riferimenti tecnici sono elencati in [registro/api.json](../registro/api.json).

## Identificazione e ripristino

Tag `v2.0.0-preview.12`. L’archivio della release corrisponde al pacchetto del dodicesimo ciclo. La [release 1.1](https://github.com/danielegabrovec/prontuario-pratico/releases/tag/v1.1) e il suo commit `951b313` restano disponibili. In caso di regressione del sito è possibile ripristinare il deployment statico precedente dal progetto Vercel. Il ripristino non va applicato automaticamente al profilo locale degli utenti.

| File | SHA-256 |
|---|---|
| manuale.html | `d2f6acd5f02e1b15a4e85b80e94fa65ac5ca444093d1e16e808488a79456e754` |
| Prontuario-Pratico.zip | `256d73c4f3ab43f708f4f438cf616c76afef2ba6b6d9d4f6b1517c8f1bda1f4a` |
| moduli/laboratori-backend.zip | `75ce6d9d8d495b6bcec725063a5b85703dccc014108a67e5e95f9581c8551a6c` |
