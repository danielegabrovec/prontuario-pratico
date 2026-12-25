# Settimo ciclo · Magazzino .NET

Registro locale del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Progetto .NET e Python](../moduli/laboratori-net.zip) · [Guida operativa](../strumenti/laboratori-net/LEGGIMI.md) · [Copertura](copertura.html)

## Dalla richiesta al risultato

Apri **Tre API a confronto** dalla home. Scegli **Prelevare senza perdere aggiornamenti** e apri **Ripeti la richiesta**. Il caso invia due comandi concorrenti da tre pezzi contro una disponibilità di quattro. Una risposta è 200 e l’altra 409. Restano un quaderno e due penne per 4,90 euro. Il controllo finale ripristina i dati iniziali. Il lettore mostra le richieste e il codice. L’esecuzione richiede i progetti estratti.

![Confronto fra i tre servizi](schermate/atlante-net.png)

[Prelievo a 390 px](schermate/atlante-net-telefono.png) · [Razor Pages](schermate/net-razor.png) · [Blazor Server](schermate/net-blazor.png)

## Contenuti e architettura

- Il riferimento precedente aveva 439 schede C#, 138 ASP.NET Core e una scheda EF Core. Il ciclo aggiunge 46 schede C#, 18 ASP.NET Core, 20 EF Core, 16 FastAPI, 5 Razor Pages, 7 Blazor e 3 per ciascuno dei client WPF, Avalonia e MAUI. Le dieci schede Axum a confronto mantengono gli identificatori Rust esistenti.
- La guida espone i file e i comandi. I frammenti sono confrontati con le righe originali in build. 40 esercizi con uscita verificata, 78 frammenti compilati nei rispettivi progetti e 3 frammenti JavaScript con verifica sintattica. Il test di contratto JavaScript è stato inoltre eseguito per intero sui servizi.
- Il dominio separa normalizzazione e importi dalle viste. Il filtro del client C# opera sulla copia locale. La richiesta di aggiornamento legge il servizio su loopback. WPF, Avalonia e MAUI condividono notifiche e comandi con viste XAML o AXAML distinte. Razor Pages e Blazor riusano la tabella, rispettivamente in modalità statica e interattiva.
- Gli indici XML locali .NET 8.0.34, 10.0.16 e 11.0.1 aggiungono 286.926 righe in nove moduli per C#, ASP.NET Core ed EF Core. Sono nomi e firme di riferimento con possibili sovraccarichi, duplicazioni tra versioni e membri di infrastruttura. L’indice non certifica la presenza di ogni API pubblica o la compatibilità di ogni esempio con le tre versioni.
- Totale locale 16.020 schede, 1.302 argomenti, 131 cataloghi, 19 aree, 81 moduli in 52 cataloghi, 892.882 righe API. Tutti i 670 collegamenti diretti hanno una destinazione. Nessuna perdita di identificatori né duplicati rispetto al riferimento 951b313.

## Collaudo dei progetti estratti

Sistema Windows x64, SDK .NET 11.0.101, runtime .NET 10 e 11, Python 3.13 con FastAPI 0.168.4 e Uvicorn 0.58.0, Node 24, Edge senza finestra. Lo ZIP dedicato contiene 43 file confrontati con la copia estratta. Nessun programma compilato o database nel pacchetto.

| Ambiente | Verifica |
|---|---|
| .NET 10 ed EF Core 10.0.16 | 40 richieste ciascuno su SQLite, PostgreSQL 18, MySQL 8.0 e SQL Server LocalDB 17 |
| .NET 11 ed EF Core 10.0.16 | 40 richieste su SQLite |
| FastAPI con SQLite | 40 richieste |
| Axum con SQLite | 36 richieste comuni |
| Web | Nuove esecuzioni su .NET 10, .NET 11 e pubblicazione locale .NET 10, ciascuna con 40 richieste e due viste verificate in Edge |
| Client condiviso | Lettura HTTP, filtri, notifiche, comando e conservazione della copia dopo errore sui servizi avviati |
| WPF e Avalonia | Compilazione e prova bidirezionale fra il campo della finestra e il modello |
| MAUI Windows | Compilazione e verifica della vista in memoria. Assegnazione in entrambe le direzioni, casella e pulsante Azzera con dispatcher sincrono di prova |

Le sette configurazioni di base coprono 276 richieste. Le tre ripetizioni web portano a 396 il numero di richieste dello script di contratto. Le prove comprendono conflitti, prelievi concorrenti, rollback, accenti e apostrofi, filtri e verifica del campione dopo le modifiche. I quattro controlli aggiuntivi su .NET e Python riguardano chiave assente, chiave errata, ruolo di sola lettura e integrità dopo il rifiuto. Axum è il laboratorio locale precedente e non richiede chiavi. Le credenziali dimostrative sono effimere. La configurazione è destinata al solo laboratorio.

Durante la prima prova interattiva lo script Blazor restituiva 404. Ripetuto il ripristino delle risorse dopo l’aggiunta delle pagine, il manifesto contiene lo script e la pagina risponde ai comandi. Prove a 320, 390, 768 e 1.060 px con Invio, disponibilità, nessun risultato e ripristino. In Razor Pages verificata anche la ricarica della URL. La pubblicazione locale tramite dotnet publish è stata provata dal suo percorso di destinazione.

Nella prima esecuzione LocalDB ha scritto i due file del database di prova nel profilo utente. Dopo lo spegnimento sono stati identificati e trasferiti nella cartella temporanea del progetto. Il collaudo ora assegna AttachDbFilename in una cartella temporanea dedicata. Le prove successive non hanno lasciato altri file nel profilo. L’adattatore dei tre server isolati è condiviso con il laboratorio Qt, ricollaudato con esito positivo.

## Lettore e prestazioni misurate

Build severa, zero errori e avvisi sui contenuti. 93 test Node superati, 104 controlli Edge e 19 su HTTP locale. Edge senza rete ha confrontato i 121 sorgenti, le dieci richieste, i collegamenti API campione e il download. Controllate cinque larghezze tra 320 e 1.360 px e ripetuti i test di backup, spazio di lavoro, filtri, Python, .NET desktop, Rust e Qt.

Su 657 domande, primo posto 88%, primi tre 99,1%, primi cinque 100%. Media 19,9 ms e massimo 203,2 ms. Il ciclo precedente misurava 22,9 ms su 639 domande. Soglie almeno 95% nei primi cinque e media sotto 60 ms. Per 18 casi nuovi ripetuti cinque volte con indice pronto, mediana 15,1 ms e p95 21,8 ms. In Edge desktop, 30 cambi di confronto fino al fotogramma successivo al disegno delle schede, mediana circa 31,8 ms e p95 32,1 ms.

Primo disegno e indice, mediane su tre aperture, 255 e 441 ms contro 259 e 481 ms nel ciclo Qt. Soglie 600 e 1.500 ms. Con rallentamento CPU quattro volte 1.134 e 2.069 ms. Le misure riguardano il computer di sviluppo.

## Riproduzione delle verifiche

Dalla radice del Prontuario. Occorrono i kit e i pacchetti della guida, le dipendenze in cache, il binario Rust di prova e i motori di database locali. Per gli esempi di sola consultazione basta estrarre lo ZIP del lettore.

```powershell
$env:PP_BROWSER='msedge'
dotnet restore strumenti/indici-net/Indici.csproj
python -B strumenti/indici-net/estrai.py
node --input-type=module -e "import {prova} from './strumenti/prova.mjs';const r=await prova({cataloghi:['cs','aspnet','efcore','fastapi','razor','blazor','wpf','avalonia','maui'],forza:true,seleziona:id=>id.includes('.net-')});process.exitCode=r.falliti.length?1:0"
node strumenti/controlla.mjs
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-net-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Passa la cartella contenente il manuale estratto come ultimo argomento di prova-net-browser.mjs per verificare la copia offline. Per compilare e provare i progetti estratti in una directory nuova usa i passaggi seguenti.

```powershell
Expand-Archive moduli/laboratori-net.zip tmp/net-riprova
node --input-type=module -e "import {compila} from './strumenti/adattatori/laboratorio-net.mjs';import {resolve} from 'node:path';console.log((await compila(resolve('tmp/net-riprova'))).size)"
node strumenti/prova-net.mjs tmp/net-riprova tutti
node strumenti/prova-net-maui.mjs tmp/net-riprova
dotnet publish tmp/net-riprova/Servizio -c Release -f net10.0 -o tmp/net-riprova/pubblicato
node strumenti/prova-net.mjs tmp/net-riprova pubblicato
```

## Limiti e consegna

Il servizio locale mantiene EF Core 10 per i quattro provider. I test su PostgreSQL, MySQL e SQL Server usano .NET 10. Le finestre non sono state valutate da una persona su schermo reale. La prova MAUI non comprende un dispositivo mobile. Il progetto usa database nuovi e non include migrazioni di archivi preesistenti. Restano 44 cataloghi introduttivi, il censimento di stabili e LTS, i diritti di redistribuzione e la verifica generale. La consegna con Cerebro, main, produzione e Drive è ancora aperta.

## SHA-256

- Manuale `b49fc5d5ad31292f4cf6d7555e235bf1ecd9293018408464ba77e7a5584f158a`
- Sorgenti `60a62bc42e1924f099101d236fb8a510c57cc28c79d64d03fd60e95c6e2c20d6`
- ZIP offline `973ea8db7871c41501e3f1291d8cc3f1a7069666034d6f760a9a23da2beda2fb`
