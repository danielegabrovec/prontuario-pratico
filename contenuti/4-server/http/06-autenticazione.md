---
argomento: autenticazione
titolo: Autenticazione
intro: Basic, Bearer, cookie di sessione, JWT, chiavi API e token di rinnovo: come si presenta chi fa la richiesta.
---

## Autenticazione Basic {#auth-basic}
sintassi: Authorization: Basic base64(utente:password)
cosa: Il client invia utente e password uniti da due punti e codificati in Base64. Base64 non è cifratura: funziona solo su HTTPS.
cerca: basic auth utente password base64 authorization curl -u credenziali semplice
livello: base
vedi: http.authorization, http.curl-basic

Va bene per strumenti interni e per le prove con curl; per i login degli utenti preferisci sessioni o token.

```http
GET /profilo HTTP/1.1
Host: api.example.com
Authorization: Basic YW5uYTpwcm92YTEyMw==
```

## Token Bearer {#auth-bearer}
sintassi: Authorization: Bearer token
cosa: Il client presenta un token ottenuto prima (dopo il login). Chi lo possiede viene accettato: per questo il token va protetto e deve scadere.
cerca: bearer token authorization api accesso oauth access token intestazione
livello: base
vedi: http.authorization, http.auth-jwt, dom.fetch-bearer

Non mettere il token nell’indirizzo (`?token=...`): finisce nei log e nella cronologia.

```http
GET /profilo HTTP/1.1
Host: api.example.com
Authorization: Bearer 9f2c7a41d8e04b6aa1c3

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="invalid_token"
```

## Sessione con cookie {#auth-sessione}
sintassi: Set-Cookie: sessione=id; HttpOnly; Secure
cosa: Dopo il login il server crea una sessione, tiene lo stato e manda al browser un cookie con il suo identificatore. Le richieste seguenti portano il cookie e il server riconosce l’utente.
cerca: sessione cookie login session id stato server browser logout
livello: base
vedi: http.set-cookie, http.attributi-cookie, aspnet.auth-cookie

Al logout il server cancella la sessione e invia lo stesso cookie con `Max-Age=0`.

```http
POST /accedi HTTP/1.1
Content-Type: application/json

{"email":"anna@example.com","password":"prova123"}

HTTP/1.1 204 No Content
Set-Cookie: sessione=a8f3k2; Path=/; HttpOnly; Secure; SameSite=Lax
```

## JWT in breve {#auth-jwt}
sintassi: intestazione.contenuto.firma
cosa: Un JWT è un token di tre parti in Base64URL separate da punti. Il contenuto (payload) è leggibile da chiunque; la firma garantisce che non sia stato alterato.
cerca: jwt json web token payload firma claims exp sub hs256 decodificare
livello: medio
prova: sintassi
vedi: http.auth-bearer, http.auth-refresh, aspnet.auth-jwt-configura

Il payload non è segreto: non metterci password o dati riservati. Il server deve sempre controllare firma e scadenza (`exp`).

```json
{
  "sub": "7",
  "nome": "Anna Bianchi",
  "exp": 1796464800
}
```

## Chiave API {#auth-api-key}
sintassi: X-API-Key: chiave
cosa: Una stringa segreta che identifica l’applicazione che chiama, non l’utente. Si invia in un’intestazione (il nome è una convenzione) e il server la usa per limiti e fatturazione.
cerca: api key chiave x-api-key applicazione segreto limite quota intestazione
livello: base
vedi: http.auth-bearer, http.stato-429

Tieni la chiave sul server o in una variabile d’ambiente: nel codice di una pagina web la vede chiunque.

```http
GET /meteo?citta=Roma HTTP/1.1
Host: api.example.com
X-API-Key: k_live_51f0c2d9
```

## Token di accesso e token di rinnovo {#auth-refresh}
sintassi: POST /token { "refresh_token": "..." }
cosa: Il token di accesso dura pochi minuti; il token di rinnovo, più longevo, serve solo a ottenerne uno nuovo senza rifare il login. Se il rinnovo fallisce, l’utente rientra.
cerca: refresh token rinnovo scadenza access token sessione lunga rotazione login
livello: avanzato
vedi: http.auth-jwt, http.stato-401

Quando una chiamata dà 401, prova un solo rinnovo e ripeti la richiesta; se fallisce di nuovo, vai al login.

```http
POST /token HTTP/1.1
Content-Type: application/json

{"refresh_token":"r_7d41b0"}

HTTP/1.1 200 OK

{"access_token":"9f2c7a41","expires_in":900}
```
