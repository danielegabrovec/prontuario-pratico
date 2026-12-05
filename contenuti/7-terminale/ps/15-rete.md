---
argomento: rete
titolo: Rete e HTTP
intro: Chiamare API, leggere risposte, scaricare file e controllare la raggiungibilità di un server.
---

## Leggere dati da un’API {#rest-get}
sintassi: Invoke-RestMethod -Uri indirizzo
cosa: Fa una richiesta GET e, se la risposta è JSON, la converte subito in oggetti: non serve `ConvertFrom-Json`.
cerca: api rest get json richiesta http invoke-restmethod irm curl chiamare
concetto: rete.get
livello: base
prova: fermo
vedi: ps.rest-post, ps.web-request

Il comando dipende dalla rete: usa `-TimeoutSec` per non restare bloccato. In Windows PowerShell 5.1 `curl` e `wget` sono alias di `Invoke-WebRequest`, non i programmi curl e wget.

```powershell
$contatti = Invoke-RestMethod -Uri 'https://api.example.com/contatti'
$contatti | Select-Object -First 3 -Property nome, email
```

## Inviare dati in JSON {#rest-post}
sintassi: Invoke-RestMethod -Method Post -Body json -ContentType 'application/json'
cosa: Invia un corpo JSON con una richiesta POST. Converti prima l’oggetto con `ConvertTo-Json` e indica il tipo di contenuto.
cerca: post json body invio dati api invoke-restmethod contenttype creare risorsa
concetto: rete.post
livello: base
prova: fermo
vedi: ps.rest-get, ps.in-json

Per un invio di campi di form passa una hashtable a `-Body`, senza `ConvertTo-Json`.

```powershell
$richiesta = @{
    Uri         = 'https://api.example.com/contatti'
    Method      = 'Post'
    Body        = @{ nome = 'Anna'; email = 'anna@example.com' } | ConvertTo-Json
    ContentType = 'application/json'
}
Invoke-RestMethod @richiesta
```

## Impostare intestazioni e token {#rest-token}
sintassi: -Headers @{ Nome = valore }   /   -Authentication Bearer -Token $token
cosa: `-Headers` aggiunge intestazioni a piacere; per un token di accesso `-Authentication Bearer` con un `SecureString` evita di scrivere a mano l’intestazione.
cerca: headers intestazioni token bearer autenticazione authorization api key securestring
concetto: rete.autenticazione
livello: avanzato
da: PowerShell 6
prova: fermo
vedi: ps.rest-get

Non scrivere mai il token nel codice: leggilo da una variabile d’ambiente.

```powershell
$token = ConvertTo-SecureString $env:API_TOKEN -AsPlainText -Force
Invoke-RestMethod -Uri 'https://api.example.com/profilo' -Authentication Bearer -Token $token
Invoke-RestMethod -Uri 'https://api.example.com/profilo' -Headers @{ Accept = 'application/json' }
```

## Leggere stato e intestazioni della risposta {#web-request}
sintassi: Invoke-WebRequest -Uri indirizzo -SkipHttpErrorCheck
cosa: Restituisce la risposta intera: `StatusCode`, `Headers` e `Content`. Con `-SkipHttpErrorCheck` anche i codici 404 e 500 non lanciano errori.
cerca: statuscode codice stato http invoke-webrequest iwr headers risposta 404 contenuto
concetto: rete.stato
livello: medio
da: PowerShell 7
prova: fermo
vedi: ps.rest-get

Senza `-SkipHttpErrorCheck` un errore HTTP diventa un’eccezione da catturare con `try` e `catch`.

```powershell
$risposta = Invoke-WebRequest -Uri 'https://example.com' -SkipHttpErrorCheck
$risposta.StatusCode
$risposta.Headers['Content-Type']
$risposta.Content.Length
```

## Scaricare un file {#scarica-file}
sintassi: Invoke-WebRequest -Uri indirizzo -OutFile file
cosa: Salva il contenuto dell’indirizzo direttamente su un file, senza passare dalla memoria.
cerca: download scaricare file outfile wget curl invoke-webrequest salvare
concetto: rete.scarica
livello: base
prova: fermo
vedi: ps.web-request

Scarica soltanto da fonti di cui ti fidi, e controlla il file prima di eseguirlo.

```powershell
Invoke-WebRequest -Uri 'https://example.com/lista.csv' -OutFile lista.csv
(Get-Item -Path lista.csv).Length
```

## Costruire un indirizzo con parametri {#query}
sintassi: [uri]::EscapeDataString(testo)
cosa: Codifica un valore per metterlo in un indirizzo: spazi e caratteri speciali diventano sequenze con `%`.
cerca: query string parametri url encode escape codifica indirizzo escapedatastring
concetto: rete.parametri-query
livello: medio
prova: esegui
vedi: ps.url

Costruire l’indirizzo non invia nessuna richiesta.

```powershell
$testo = [uri]::EscapeDataString('rosso e blu')
$indirizzo = "https://example.com/cerca?testo=$testo&pagina=2"
$indirizzo
```

```uscita
https://example.com/cerca?testo=rosso%20e%20blu&pagina=2
```

## Scomporre un indirizzo URL {#url}
sintassi: [uri]'indirizzo'
cosa: Il tipo `[uri]` divide un indirizzo nelle sue parti: `Host`, `Port`, `AbsolutePath`, `Query`, `Fragment`.
cerca: url uri host porta percorso query fragment parse analizzare indirizzo componenti
concetto: rete.url
livello: medio
prova: esegui
vedi: ps.query

```powershell
$url = [uri]'https://example.com:8080/rubrica/anna?citta=roma#top'
$url.Host
$url.Port
$url.AbsolutePath
$url.Query
$url.Fragment
```

```uscita
example.com
8080
/rubrica/anna
?citta=roma
#top
```

## Verificare che un server risponda {#ping}
sintassi: Test-Connection -TargetName host -Count n
cosa: Invia richieste ping e mostra il tempo di risposta. Con `-Quiet` restituisce solo `$true` o `$false`.
cerca: ping raggiungibile connessione host test-connection latenza rete rispondere
livello: base
da: PowerShell 7
prova: fermo
vedi: ps.test-porta

Molti server bloccano il ping: una risposta mancante non prova che il server sia spento.

```powershell
Test-Connection -TargetName example.com -Count 2
```

## Verificare che una porta sia aperta {#test-porta}
sintassi: Test-Connection -TargetName host -TcpPort porta
cosa: Prova una connessione TCP alla porta indicata e dice se riesce. Su Windows esiste anche `Test-NetConnection -ComputerName host -Port porta`.
cerca: porta tcp aperta test-netconnection telnet netcat nc connessione servizio
livello: medio
da: PowerShell 7
prova: fermo
vedi: ps.ping

`-TcpPort` funziona su tutti i sistemi con PowerShell 7; `Test-NetConnection` solo su Windows.

```powershell
Test-Connection -TargetName example.com -TcpPort 443
```
