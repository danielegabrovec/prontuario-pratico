---
argomento: strumenti
titolo: Strumenti: curl, PowerShell e file .http
intro: Provare un’API a mano con curl, con Invoke-RestMethod di PowerShell e con i file .http di VS Code. Gli esempi usano un indirizzo di fantasia: non vengono eseguiti.
---

## curl: una richiesta GET {#curl-get}
sintassi: curl indirizzo
cosa: Senza opzioni curl fa una GET e stampa il corpo della risposta nel terminale. Metti l’indirizzo tra virgolette se contiene `&` o `?`.
cerca: curl get richiesta terminale scaricare base comando api prova
livello: base
prova: fermo
vedi: http.curl-includi, http.get-leggere

In PowerShell scrivi `curl.exe`: `curl` da solo è un alias di Invoke-WebRequest.

```bash
curl "https://api.example.com/contatti?citta=Roma"
```

## curl -i e -I: vedere stato e intestazioni {#curl-includi}
sintassi: curl -i indirizzo · curl -I indirizzo
cosa: `-i` stampa intestazioni e corpo; `-I` fa una richiesta HEAD e stampa solo le intestazioni. Il primo modo per capire che cosa risponde un server.
cerca: curl -i -I include head intestazioni risposta stato header dump
livello: base
prova: fermo
vedi: http.head-intestazioni, http.curl-verbose
ex: pl:http/http-header-autenticazione#4

```bash
curl -i https://api.example.com/contatti/7
curl -I https://api.example.com/documenti/guida.pdf
```

## curl -X: scegliere il metodo {#curl-metodo}
sintassi: curl -X METODO indirizzo
cosa: Imposta il metodo HTTP: `PUT`, `PATCH`, `DELETE`. Con `-d` curl usa già POST da solo: non serve scrivere `-X POST`.
cerca: curl -X metodo request delete put patch comando personalizzato
livello: base
prova: fermo
vedi: http.delete-eliminare, http.curl-corpo

```bash
curl -X DELETE -i https://api.example.com/contatti/7
```

## curl -H: aggiungere intestazioni {#curl-intestazioni}
sintassi: curl -H "Nome: valore" indirizzo
cosa: Aggiunge un’intestazione alla richiesta; si può ripetere. Serve per `Accept`, `Authorization`, `Content-Type` e per quelle personalizzate.
cerca: curl -H header intestazione accept authorization bearer token aggiungere
concetto: rete.intestazioni
livello: base
prova: fermo
vedi: http.accept, http.auth-bearer, dom.fetch-intestazioni

Il token mettilo in una variabile d’ambiente, non nel comando: resta nella cronologia della shell.

```bash
curl -H "Accept: application/json" \
     -H "Authorization: Bearer $TOKEN" \
     https://api.example.com/profilo
```

## curl -d: inviare un corpo {#curl-corpo}
sintassi: curl -d "corpo" indirizzo
cosa: Invia il corpo con una POST. Senza altro, curl dichiara `application/x-www-form-urlencoded`: per un JSON aggiungi l’intestazione `Content-Type`.
cerca: curl -d data post corpo body invio dati json form urlencoded
concetto: rete.post
livello: base
prova: fermo
vedi: http.curl-json, http.corpo-form

Con `@file` curl legge il corpo da un file: `-d @contatto.json`.

```bash
curl https://api.example.com/contatti \
     -H "Content-Type: application/json" \
     -d '{"nome":"Davide Marini","email":"davide@example.com"}'
```

## curl --json: inviare JSON in breve {#curl-json}
sintassi: curl --json 'corpo' indirizzo
cosa: Imposta da sola `Content-Type` e `Accept` a `application/json` e invia il corpo con POST. Disponibile da curl 7.82.
cerca: curl --json corpo json post scorciatoia content-type accept file
concetto: rete.post
livello: medio
prova: fermo
vedi: http.curl-corpo, http.json-corpo

In PowerShell le virgolette interne del JSON si perdono: salva il corpo in un file e usa `--json @contatto.json`.

```bash
curl --json '{"nome":"Sara Bruni"}' https://api.example.com/contatti
curl --json @contatto.json https://api.example.com/contatti
```

## curl -v: vedere tutta la conversazione {#curl-verbose}
sintassi: curl -v indirizzo
cosa: Mostra connessione, handshake TLS, richiesta inviata (`>`) e risposta ricevuta (`<`). Serve per capire perché una richiesta non funziona.
cerca: curl -v verbose debug tls handshake diagnostica richiesta risposta dettagli
livello: medio
prova: fermo
vedi: http.curl-includi, http.diagnosi-rete

Nell’output le righe che iniziano con `>` sono le tue, quelle con `<` del server.

```bash
curl -v https://api.example.com/contatti
```

## curl -u: autenticazione Basic {#curl-basic}
sintassi: curl -u utente:password indirizzo
cosa: Costruisce da solo l’intestazione `Authorization: Basic` a partire da utente e password. Se ometti la password, curl la chiede in modo interattivo.
cerca: curl -u user basic auth utente password autenticazione base64
livello: medio
prova: fermo
vedi: http.auth-basic

Con la password nel comando resta nella cronologia: scrivi solo `-u anna` e digitala quando richiesta.

```bash
curl -u anna https://api.example.com/profilo
```

## curl -F: inviare un file {#curl-form}
sintassi: curl -F "campo=valore" -F "campo=@file" indirizzo
cosa: Invia un `multipart/form-data`: ogni `-F` è una parte; con `@` carichi un file. curl genera da solo il `boundary`.
cerca: curl -F form upload file multipart caricare allegato immagine campo
livello: medio
prova: fermo
vedi: http.corpo-multipart, dom.fetch-form-data
ex: pl:http/http-ref-trasferimenti-cache#4

```bash
curl -F "titolo=Gita al lago" -F "file=@lago.png" https://api.example.com/foto
```

## curl: seguire i redirect e salvare in un file {#curl-redirect-salva}
sintassi: curl -L -o file indirizzo
cosa: `-L` segue le risposte 3xx fino alla destinazione; `-o` salva il corpo in un file; `-f` fa uscire curl con errore se il codice è 400 o superiore.
cerca: curl -L -o -O -f redirect location scaricare salvare file fail follow
livello: medio
prova: fermo
vedi: http.stato-301, http.location
ex: pl:http/http-ref-trasferimenti-cache#2

Senza `-f` curl esce con successo anche con un 404 e salva la pagina di errore nel file.

```bash
curl -fL -o guida.pdf https://www.example.com/documenti/guida.pdf
```

## curl: stampare solo il codice di stato {#curl-write-out}
sintassi: curl -s -o /dev/null -w "%{http_code}" indirizzo
cosa: Con `-w` curl stampa informazioni sulla richiesta dopo la fine: il codice di stato, il tempo totale, la dimensione. Con `-s -o /dev/null` nasconde il resto.
cerca: curl -w write-out http_code tempo time_total silenzioso script controllo stato
livello: avanzato
prova: fermo
vedi: http.curl-verbose
ex: pl:http/http-timeout-diagnosi#3

Utile negli script: controlli il codice invece di leggere tutta la risposta.

```bash
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" https://api.example.com/contatti
```

## curl: tempi massimi e nuovi tentativi {#curl-tempi}
sintassi: curl --connect-timeout s --max-time s --retry n indirizzo
cosa: `--connect-timeout` limita l’attesa della connessione, `--max-time` la durata totale, `--retry` ripete in caso di errori temporanei (timeout, 408, 429, 500, 502, 503, 504).
cerca: curl timeout connect-timeout max-time retry tentativi lenta errore temporaneo
livello: medio
prova: fermo
vedi: http.metodi-idempotenti, http.retry-after
ex: pl:http/http-timeout-diagnosi#1

Ritenta solo richieste idempotenti: una POST ripetuta può creare due ordini.

```bash
curl --connect-timeout 3 --max-time 10 --retry 2 https://api.example.com/contatti
```

## Invoke-RestMethod: leggere un’API in PowerShell {#invoke-restmethod-get}
sintassi: Invoke-RestMethod -Uri indirizzo
cosa: Fa la richiesta e converte da solo la risposta JSON in oggetti PowerShell: leggi le proprietà con il punto. Non restituisce intestazioni né stato.
cerca: invoke-restmethod irm powershell get json oggetti api rest
livello: base
prova: fermo
vedi: http.invoke-webrequest, http.invoke-restmethod-post

```powershell
$contatti = Invoke-RestMethod -Uri 'https://api.example.com/contatti'
$contatti | ForEach-Object { "$($_.nome) - $($_.email)" }
```

## Invoke-RestMethod: inviare JSON con POST {#invoke-restmethod-post}
sintassi: Invoke-RestMethod -Method Post -Body json -ContentType 'application/json'
cosa: Converti l’oggetto in JSON con `ConvertTo-Json` e dichiara il tipo. Con `-Authentication Bearer -Token` (PowerShell 7) invii un token senza scrivere l’intestazione.
cerca: invoke-restmethod post body convertto-json contenttype bearer token powershell invio
livello: medio
prova: fermo
vedi: http.invoke-restmethod-get, http.post-creare

Il token deve essere un `SecureString`: `ConvertTo-SecureString $env:TOKEN -AsPlainText`.

```powershell
$corpo = @{ nome = 'Paolo Galli'; email = 'paolo@example.com' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'https://api.example.com/contatti' `
  -Body $corpo -ContentType 'application/json'
```

## Invoke-WebRequest: stato e intestazioni {#invoke-webrequest}
sintassi: Invoke-WebRequest -Uri indirizzo -SkipHttpErrorCheck
cosa: Restituisce l’intera risposta: `StatusCode`, `Headers` e `Content`. Con `-SkipHttpErrorCheck` (PowerShell 7) non lancia eccezioni sui codici 4xx e 5xx.
cerca: invoke-webrequest iwr powershell statuscode headers content errore http risposta completa
livello: medio
prova: fermo
vedi: http.invoke-restmethod-get, http.curl-includi

```powershell
$risposta = Invoke-WebRequest -Uri 'https://api.example.com/contatti/999' -SkipHttpErrorCheck
$risposta.StatusCode
$risposta.Headers['Content-Type']
```

## File .http in VS Code {#http-file-vscode}
sintassi: ### separatore · @variabile = valore · {{variabile}}
cosa: In un file `.http` scrivi le richieste come testo, le separi con `###` e le lanci con un clic (estensione REST Client, o il supporto integrato in altri editor). Resta nel progetto come documentazione.
cerca: file .http vs code rest client richieste variabili test api estensione documentazione
livello: medio
vedi: http.curl-get, http.rest-crud

Una riga vuota separa le intestazioni dal corpo. Non scrivere token veri nel file se lo condividi.

```http
@host = https://api.example.com

### Elenco dei contatti
GET {{host}}/contatti
Accept: application/json

### Nuovo contatto
POST {{host}}/contatti
Content-Type: application/json

{"nome":"Luca Ferri"}
```
