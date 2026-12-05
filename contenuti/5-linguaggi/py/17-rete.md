---
argomento: rete
titolo: Rete e HTTP
intro: urllib per le richieste, http.server e socket in locale, requests e httpx come librerie esterne.
---

## Fare una richiesta GET con urllib {#urllib-get}
sintassi: urllib.request.urlopen(url, timeout=secondi)
cosa: `urlopen` apre l’indirizzo e restituisce una risposta da usare con `with`; `read()` dà i byte, `status` il codice HTTP.
cerca: urllib urlopen get scaricare pagina http richiesta standard library
concetto: rete.get
livello: base
prova: fermo
vedi: py.urllib-json, py.urllib-stato

Indica sempre `timeout`: senza, una risposta che non arriva ti blocca per sempre.

```python
from urllib.request import urlopen

with urlopen('https://example.com/', timeout=10) as risposta:
    print(risposta.status)
    html = risposta.read().decode('utf-8')
print(len(html) > 0)
```

## Leggere il JSON di un’API {#urllib-json}
sintassi: json.load(risposta)
cosa: La risposta si comporta come un file: `json.load` la legge e la converte in dizionari e liste.
cerca: json api rest risposta parse urllib load dizionario
concetto: rete.corpo-json
livello: base
prova: fermo
vedi: py.urllib-get

```python
import json
from urllib.request import urlopen

with urlopen('https://api.example.com/contatti/1', timeout=10) as risposta:
    contatto = json.load(risposta)
print(contatto['nome'])
```

## Inviare dati con una richiesta POST {#urllib-post}
sintassi: Request(url, data=byte, method='POST', headers={…})
cosa: Con `data` la richiesta diventa un invio; il corpo va passato come byte e il tipo con l’intestazione `Content-Type`.
cerca: post inviare json corpo body Request urllib method content-type
concetto: rete.post
livello: medio
prova: fermo

```python
import json
from urllib.request import Request, urlopen

dati = json.dumps({'nome': 'Anna'}).encode('utf-8')
richiesta = Request('https://api.example.com/contatti', data=dati, method='POST',
                    headers={'Content-Type': 'application/json'})
with urlopen(richiesta, timeout=10) as risposta:
    print(risposta.status)
```

## Impostare le intestazioni HTTP {#urllib-intestazioni}
sintassi: Request(url, headers={'Nome': 'valore'})   /   richiesta.add_header(nome, valore)
cosa: `Request` permette di aggiungere intestazioni come `Authorization` e `Accept` prima di inviare la richiesta.
cerca: header intestazioni authorization bearer token accept user-agent Request
concetto: rete.intestazioni
livello: medio

Per un token usa `Authorization: Bearer …`; non scriverlo nel codice, leggilo da una variabile d’ambiente.

```python
from urllib.request import Request

richiesta = Request('https://api.example.com/profilo', headers={'Accept': 'application/json'})
richiesta.add_header('Authorization', 'Bearer TOKEN')
print(richiesta.get_header('Accept'))
print(richiesta.has_header('Authorization'))
```

```uscita
application/json
True
```

## Gestire il codice di stato e gli errori HTTP {#urllib-stato}
sintassi: except urllib.error.HTTPError as errore: errore.code
cosa: Per i codici 4xx e 5xx `urlopen` solleva `HTTPError`: `code` è il numero e `reason` il testo; `URLError` copre i problemi di rete.
cerca: HTTPError URLError 404 500 status code errore rete except stato
concetto: rete.stato
livello: medio
prova: fermo

```python
from urllib.error import HTTPError
from urllib.request import urlopen

try:
    urlopen('https://example.com/non-esiste', timeout=10)
except HTTPError as errore:
    print(errore.code, errore.reason)
```

## Costruire i parametri di un indirizzo {#urllib-parametri}
sintassi: urllib.parse.urlencode(dizionario)
cosa: `urlencode` trasforma un dizionario in una query string, codificando spazi e caratteri speciali.
cerca: query string parametri urlencode codifica url get quote percento
concetto: rete.parametri-query
livello: base
vedi: py.urllib-url

```python
from urllib.parse import urlencode

parametri = {'nome': 'Anna Bianchi', 'citta': 'Roma'}
print('https://example.com/cerca?' + urlencode(parametri))
```

```uscita
https://example.com/cerca?nome=Anna+Bianchi&citta=Roma
```

## Scomporre un indirizzo URL {#urllib-url}
sintassi: urllib.parse.urlparse(url)   /   parse_qs(query)
cosa: `urlparse` separa schema, host, porta, percorso, query e frammento; `parse_qs` trasforma la query in un dizionario di liste.
cerca: urlparse parse_qs url scomporre host porta path query fragment
concetto: rete.url
livello: base
vedi: py.urllib-parametri

```python
from urllib.parse import parse_qs, urlparse

url = urlparse('https://example.com:8080/contatti/anna?gruppo=Famiglia#top')
print(url.scheme, url.hostname, url.port, url.path)
print(parse_qs(url.query), url.fragment)
```

```uscita
https example.com 8080 /contatti/anna
{'gruppo': ['Famiglia']} top
```

## Scaricare un file da internet {#urllib-scarica}
sintassi: urllib.request.urlretrieve(url, nome_file)
cosa: Scarica l’indirizzo e lo salva su disco in un colpo solo; restituisce il percorso del file e le intestazioni.
cerca: download scaricare file urlretrieve salvare disco internet
concetto: rete.scarica
livello: base
prova: fermo

Per file grandi o con controlli sugli errori è meglio leggere la risposta a blocchi e scriverla tu.

```python
from urllib.request import urlretrieve

percorso, _ = urlretrieve('https://example.com/rubrica.csv', 'rubrica.csv')
print(percorso)
```

## Avviare un server HTTP e interrogarlo {#httpserver-base}
sintassi: HTTPServer((indirizzo, porta), Gestore).serve_forever()
cosa: `http.server` è un server di prova nella libreria standard: un gestore con `do_GET` risponde alle richieste; la porta `0` fa scegliere una porta libera.
cerca: http.server HTTPServer BaseHTTPRequestHandler server web locale do_GET porta
concetto: rete.server
livello: medio
vedi: py.httpserver-rotta

È adatto a prove e strumenti, non a un sito in produzione. `shutdown()` ferma `serve_forever`.

```python
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import urlopen

class Gestore(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'Ciao dal server')

server = HTTPServer(('127.0.0.1', 0), Gestore)
threading.Thread(target=server.serve_forever, daemon=True).start()
print(urlopen(f'http://127.0.0.1:{server.server_port}/').read().decode())
server.shutdown()
```

```uscita
Ciao dal server
```

## Rispondere in modo diverso a ogni percorso {#httpserver-rotta}
sintassi: self.path
cosa: Dentro `do_GET` l’attributo `self.path` contiene il percorso richiesto: con un `if` o un dizionario scegli la risposta.
cerca: rotta route path http.server percorso richiesta 404 do_GET routing
concetto: rete.rotta
livello: medio
vedi: py.httpserver-base

Qui `handle_request` serve una sola richiesta e poi il thread finisce: il server si chiude da solo.

```python
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import urlopen

class Gestore(BaseHTTPRequestHandler):
    def do_GET(self):
        testi = {'/': 'home', '/contatti': 'elenco contatti'}
        self.send_response(200 if self.path in testi else 404)
        self.end_headers()
        self.wfile.write(testi.get(self.path, 'non trovato').encode())

server = HTTPServer(('127.0.0.1', 0), Gestore)
threading.Thread(target=server.handle_request).start()
print(urlopen(f'http://127.0.0.1:{server.server_port}/contatti').read().decode())
```

```uscita
elenco contatti
```

## Leggere i parametri della query nel server {#httpserver-query}
sintassi: parse_qs(self.path.partition('?')[2])
cosa: Il percorso richiesto comprende la query: la parte dopo il `?` si legge con `parse_qs`, che restituisce liste di valori.
cerca: query string parametri richiesta parse_qs server get cerca
concetto: rete.query-richiesta
livello: medio
vedi: py.urllib-url

```python
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs
from urllib.request import urlopen

class Gestore(BaseHTTPRequestHandler):
    def do_GET(self):
        parametri = parse_qs(self.path.partition('?')[2])
        self.send_response(200)
        self.end_headers()
        self.wfile.write(f'cerco {parametri["nome"][0]}'.encode())

server = HTTPServer(('127.0.0.1', 0), Gestore)
threading.Thread(target=server.handle_request).start()
print(urlopen(f'http://127.0.0.1:{server.server_port}/cerca?nome=Anna').read().decode())
```

```uscita
cerco Anna
```

## Rispondere con JSON {#httpserver-json}
sintassi: self.send_header('Content-Type', 'application/json')
cosa: Per una risposta JSON imposta l’intestazione `Content-Type` e scrivi nel corpo il testo JSON codificato in byte.
cerca: json risposta api content-type server http.server dumps rest
concetto: rete.risposta-json
livello: medio
vedi: py.httpserver-base

```python
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import urlopen

class Gestore(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(b'{"nome": "Anna", "citta": "Roma"}')

server = HTTPServer(('127.0.0.1', 0), Gestore)
threading.Thread(target=server.handle_request).start()
print(json.load(urlopen(f'http://127.0.0.1:{server.server_port}/')))
```

```uscita
{'nome': 'Anna', 'citta': 'Roma'}
```

## Leggere il JSON inviato dal client {#httpserver-post}
sintassi: self.rfile.read(int(self.headers['Content-Length']))
cosa: Nel metodo `do_POST` il corpo si legge da `self.rfile`, per tanti byte quanti dice l’intestazione `Content-Length`.
cerca: post corpo body json rfile content-length server ricevere do_POST
concetto: rete.json-entrata
livello: medio
vedi: py.httpserver-json

```python
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.request import urlopen

class Gestore(BaseHTTPRequestHandler):
    def do_POST(self):
        dati = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        self.send_response(200)
        self.end_headers()
        self.wfile.write(f'ricevuto {dati["nome"]}'.encode())

server = HTTPServer(('127.0.0.1', 0), Gestore)
threading.Thread(target=server.handle_request).start()
print(urlopen(f'http://127.0.0.1:{server.server_port}/', data=b'{"nome": "Anna"}').read().decode())
```

```uscita
ricevuto Anna
```

## Servire i file di una cartella {#httpserver-statici}
sintassi: python -m http.server porta --directory cartella
cosa: Da terminale avvia un server che pubblica i file di una cartella: comodo per provare una pagina HTML in locale.
cerca: server statico file cartella http.server python -m anteprima html locale
concetto: rete.file-statici
livello: base
prova: fermo

Si ferma con Ctrl+C; apri `http://localhost:8000` nel browser.

```bash
python -m http.server 8000 --directory public
```

## Comunicare con un socket TCP {#socket-eco}
sintassi: socket.create_server((host, porta))  ·  socket.create_connection((host, porta))
cosa: Un server in ascolto accetta una connessione e ne riceve i byte; il client si collega, invia e legge la risposta (qui un’eco in maiuscolo).
cerca: socket tcp client server accept recv sendall rete connessione basso livello
livello: avanzato

`recv(1024)` legge fino a 1024 byte: su messaggi lunghi va ripetuto in un ciclo.

```python
import socket
import threading

server = socket.create_server(('127.0.0.1', 0))

def eco():
    connessione, _ = server.accept()
    with connessione:
        connessione.sendall(connessione.recv(1024).upper())

threading.Thread(target=eco).start()
with socket.create_connection(server.getsockname()) as cliente:
    cliente.sendall('ciao rete'.encode())
    print(cliente.recv(1024).decode())
server.close()
```

```uscita
CIAO RETE
```

## Chiamare un’API con requests {#requests-get}
sintassi: requests.get(url, params={…}, timeout=secondi)
cosa: `requests` è la libreria esterna più usata per l’HTTP: più semplice di `urllib`, con `.json()` e `raise_for_status()` pronti.
cerca: requests get api http libreria esterna pip raise_for_status json ModuleNotFoundError rest
concetto: rete.get
livello: base
prova: fermo
vedi: py.urllib-get

Non fa parte della libreria standard: si installa con `python -m pip install requests`.

```python
import requests

risposta = requests.get('https://api.example.com/contatti', params={'citta': 'Roma'}, timeout=10)
risposta.raise_for_status()
print(risposta.json())
```

## Fare richieste asincrone con httpx {#httpx-async}
sintassi: async with httpx.AsyncClient() as client: await client.get(url)
cosa: `httpx` ha un’interfaccia simile a `requests` e funziona anche con `asyncio`, così più richieste possono viaggiare insieme.
cerca: httpx async asyncio client libreria esterna http2 richieste parallele
livello: medio
prova: fermo
vedi: py.requests-get, py.asyncio-gather

Libreria esterna: `python -m pip install httpx`.

```python
import asyncio
import httpx

async def principale():
    async with httpx.AsyncClient(timeout=10) as client:
        risposta = await client.get('https://api.example.com/contatti')
        print(risposta.status_code)

asyncio.run(principale())
```
