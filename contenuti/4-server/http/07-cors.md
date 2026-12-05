---
argomento: cors
titolo: CORS
intro: Quando il browser blocca una richiesta tra siti diversi e quali intestazioni del server la permettono.
---

## Che cos’è CORS e quando interviene {#cors-origine}
sintassi: origine = schema + dominio + porta
cosa: Il browser lascia a una pagina leggere solo le risposte della sua origine. Per un’altra il server deve dare il permesso con intestazioni `Access-Control-*`. Il blocco avviene nel browser.
cerca: cors origine same-origin cross-origin bloccato browser policy errore console
livello: base
vedi: http.cors-allow-origin, dom.fetch-errore-cors

Curl e i programmi lato server non applicano CORS: se funziona con curl e non nel browser, controlla le intestazioni.

```text
Pagina:    https://app.example.com
Chiamata:  https://api.example.com/contatti

Origine diversa: dominio diverso, serve il permesso del server.
```

## Access-Control-Allow-Origin {#cors-allow-origin}
sintassi: Access-Control-Allow-Origin: https://origine · *
cosa: Il server dice quale origine può leggere la risposta. Con un’origine precisa solo quella passa; con `*` passano tutte, ma senza cookie né credenziali.
cerca: access-control-allow-origin cors origine consentita asterisco header risposta permesso
concetto: rete.cors
livello: base
vedi: http.cors-preflight, http.cors-credenziali, node.server-cors, aspnet.mw-cors
ex: pl:http/http-timeout-diagnosi#5

Per più origini il server confronta l’intestazione `Origin` con un elenco e rimanda quella trovata, aggiungendo `Vary: Origin`.

```http
GET /contatti HTTP/1.1
Host: api.example.com
Origin: https://app.example.com

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
Vary: Origin
```

## Preflight: la richiesta OPTIONS prima della vera {#cors-preflight}
sintassi: OPTIONS + Access-Control-Request-Method
cosa: Per metodi come PUT e DELETE, per `Authorization` e per il JSON il browser prima manda una OPTIONS. Il server risponde con metodi, intestazioni e durata del permesso.
cerca: preflight options access-control-allow-methods access-control-allow-headers max-age cors richiesta preliminare
livello: medio
vedi: http.options-capacita, http.cors-allow-origin

Con `Access-Control-Max-Age` il browser ricorda la risposta e non ripete il preflight per quel tempo.

```http
OPTIONS /contatti/7 HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: DELETE
Access-Control-Request-Headers: authorization

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 600
```

## CORS con cookie e credenziali {#cors-credenziali}
sintassi: Access-Control-Allow-Credentials: true
cosa: Per inviare cookie tra origini il client usa `credentials: 'include'` e il server risponde con `Access-Control-Allow-Credentials: true` e un’origine precisa, mai `*`.
cerca: access-control-allow-credentials cookie credentials include cors sessione cross-site asterisco
livello: medio
vedi: http.cookie, http.attributi-cookie, dom.fetch-errore-cors

Il cookie deve anche avere `SameSite=None; Secure`, altrimenti il browser non lo invia tra siti.

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
Vary: Origin
```

## Intestazioni leggibili: Expose-Headers {#cors-intestazioni-esposte}
sintassi: Access-Control-Expose-Headers: nome, nome
cosa: In una richiesta tra origini lo script legge solo poche intestazioni di risposta. Per le altre (`Link`, `X-Totale`) il server le elenca in `Access-Control-Expose-Headers`.
cerca: access-control-expose-headers intestazioni leggibili javascript headers.get cors link totale
livello: avanzato
vedi: http.cors-allow-origin, http.rest-paginazione

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Expose-Headers: Link, X-Totale
X-Totale: 8
```
