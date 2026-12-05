---
argomento: rete
titolo: Rete e HTTP
intro: Il client java.net.http.HttpClient e un server minimale con com.sun.net.httpserver; gli esempi con rete esterna non vengono eseguiti.
---

## Fare una richiesta GET {#rete-get}
sintassi: HttpClient.newHttpClient().send(richiesta, BodyHandlers.ofString())
cosa: Costruisci un `HttpRequest` con l’indirizzo e invialo con `HttpClient`; `body()` e `statusCode()` danno la risposta.
cerca: HttpClient HttpRequest GET richiesta http java.net.http send BodyHandlers ofString scaricare pagina
concetto: rete.get
livello: base
da: Java 11
vedi: java.rete-post-json, java.rete-timeout
prova: fermo

Il client va creato una volta e riusato: tiene aperte le connessioni.

```java
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

HttpClient client = HttpClient.newHttpClient();
HttpRequest richiesta = HttpRequest.newBuilder(URI.create("https://example.com/api/contatti")).build();
HttpResponse<String> risposta = client.send(richiesta, HttpResponse.BodyHandlers.ofString());
System.out.println(risposta.statusCode());
System.out.println(risposta.body());
```

## Inviare dati JSON con una richiesta POST {#rete-post-json}
sintassi: HttpRequest.newBuilder(uri).header("Content-Type", "application/json").POST(corpo)
cosa: `POST` con `BodyPublishers.ofString` invia il testo JSON; l’intestazione `Content-Type` dice al server come leggerlo.
cerca: POST JSON BodyPublishers ofString Content-Type invio dati corpo richiesta HttpClient
concetto: rete.post
livello: medio
vedi: java.rete-get, java.rete-server

Qui il server gira nello stesso programma e risponde con quello che ha ricevuto; Java non ha un parser JSON integrato: per leggere e scrivere oggetti usa Jackson o Gson.

```java
import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/contatti", s -> {
    s.sendResponseHeaders(201, 0);
    try (var out = s.getResponseBody()) { out.write(s.getRequestBody().readAllBytes()); }
});
server.start();
var uri = URI.create("http://localhost:" + server.getAddress().getPort() + "/contatti");
var json = HttpRequest.BodyPublishers.ofString("{\"nome\":\"Anna Bianchi\"}");
var richiesta = HttpRequest.newBuilder(uri).header("Content-Type", "application/json").POST(json).build();
var risposta = HttpClient.newHttpClient().send(richiesta, HttpResponse.BodyHandlers.ofString());
System.out.println(risposta.statusCode() + " " + risposta.body());
server.stop(0);
```

```uscita
201 {"nome":"Anna Bianchi"}
```

## Impostare un timeout {#rete-timeout}
sintassi: HttpClient.newBuilder().connectTimeout(Duration) · HttpRequest.newBuilder(uri).timeout(Duration)
cosa: `connectTimeout` limita l’apertura della connessione, `timeout` della richiesta limita l’attesa della risposta; allo scadere lancia `HttpTimeoutException`.
cerca: timeout connectTimeout HttpTimeoutException Duration tempo massimo attesa richiesta lenta
concetto: asincrono.timeout
livello: medio
vedi: java.rete-get, java.completable-timeout
prova: fermo

Senza timeout una richiesta verso un server bloccato può aspettare per sempre.

```java
import java.net.URI;
import java.net.http.*;
import java.time.Duration;

HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
HttpRequest richiesta = HttpRequest.newBuilder(URI.create("https://example.com/lento"))
    .timeout(Duration.ofSeconds(5)).build();
try {
    client.send(richiesta, HttpResponse.BodyHandlers.ofString());
} catch (HttpTimeoutException e) {
    System.out.println("tempo scaduto");
}
```

## Leggere il codice di stato HTTP {#rete-stato}
sintassi: risposta.statusCode()
cosa: `statusCode()` restituisce il numero della risposta; il client non lancia eccezioni per 404 o 500: li controlli tu.
cerca: statusCode codice stato 404 200 500 HttpResponse errore http controllare risposta
concetto: rete.stato
livello: base
vedi: java.rete-get, java.rete-server

```java
import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/assente", s -> {
    s.sendResponseHeaders(404, -1);
    s.close();
});
server.start();
var uri = URI.create("http://localhost:" + server.getAddress().getPort() + "/assente");
var risposta = HttpClient.newHttpClient().send(HttpRequest.newBuilder(uri).build(), HttpResponse.BodyHandlers.discarding());
System.out.println(risposta.statusCode());
System.out.println(risposta.statusCode() / 100 == 2);
server.stop(0);
```

```uscita
404
false
```

## Impostare le intestazioni HTTP {#rete-intestazioni}
sintassi: HttpRequest.newBuilder(uri).header("Authorization", "Bearer " + token)
cosa: `header(nome, valore)` aggiunge un’intestazione alla richiesta: autenticazione, tipo di contenuto, lingua.
cerca: header Authorization Bearer token intestazioni autenticazione Accept Content-Type
concetto: rete.intestazioni
livello: medio
vedi: java.rete-post-json

Il token non va scritto nel codice: leggilo da una variabile d’ambiente.

```java
import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/privato", s -> {
    boolean ok = "Bearer segreto123".equals(s.getRequestHeaders().getFirst("Authorization"));
    s.sendResponseHeaders(ok ? 200 : 401, -1);
    s.close();
});
server.start();
var uri = URI.create("http://localhost:" + server.getAddress().getPort() + "/privato");
var richiesta = HttpRequest.newBuilder(uri).header("Authorization", "Bearer segreto123").build();
var risposta = HttpClient.newHttpClient().send(richiesta, HttpResponse.BodyHandlers.discarding());
System.out.println(risposta.statusCode());
server.stop(0);
```

```uscita
200
```

## Avviare un server HTTP minimale {#rete-server}
sintassi: HttpServer.create(new InetSocketAddress(porta), 0)
cosa: `com.sun.net.httpserver.HttpServer` è incluso nel JDK: `createContext` collega un percorso a un gestore e `start()` avvia il server.
cerca: HttpServer com.sun.net.httpserver createContext handler server http minimale porta localhost
concetto: rete.server
livello: medio
vedi: java.rete-risposta-json, java.rete-post-json

Con la porta `0` il sistema ne sceglie una libera, che leggi con `getAddress().getPort()`. È adatto a prove e strumenti: per un servizio vero usa un framework.

```java
import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/saluto", s -> {
    s.sendResponseHeaders(200, 0);
    try (var uscita = s.getResponseBody()) { uscita.write("Ciao dal server".getBytes()); }
});
server.start();
var uri = URI.create("http://localhost:" + server.getAddress().getPort() + "/saluto");
var risposta = HttpClient.newHttpClient().send(HttpRequest.newBuilder(uri).build(), HttpResponse.BodyHandlers.ofString());
System.out.println(risposta.statusCode() + " " + risposta.body());
server.stop(0);
```

```uscita
200 Ciao dal server
```

## Rispondere con JSON {#rete-risposta-json}
sintassi: scambio.getResponseHeaders().add("Content-Type", "application/json")
cosa: Per una risposta JSON imposta l’intestazione `Content-Type` prima di `sendResponseHeaders`, poi scrivi il testo nel corpo.
cerca: JSON risposta Content-Type getResponseHeaders sendResponseHeaders API server REST
concetto: rete.risposta-json
livello: medio
vedi: java.rete-server, java.rete-stato

Le intestazioni vanno impostate prima di `sendResponseHeaders`: dopo l’invio non si possono più cambiare.

```java
import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/contatti", s -> {
    s.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
    s.sendResponseHeaders(200, 0);
    try (var uscita = s.getResponseBody()) { uscita.write("{\"nome\":\"Anna Bianchi\"}".getBytes()); }
});
server.start();
var uri = URI.create("http://localhost:" + server.getAddress().getPort() + "/contatti");
var risposta = HttpClient.newHttpClient().send(HttpRequest.newBuilder(uri).build(), HttpResponse.BodyHandlers.ofString());
System.out.println(risposta.headers().firstValue("content-type").orElse("?"));
System.out.println(risposta.body());
server.stop(0);
```

```uscita
application/json; charset=utf-8
{"nome":"Anna Bianchi"}
```

## Mettere parametri nell’indirizzo {#rete-parametri-query}
sintassi: URLEncoder.encode(valore, StandardCharsets.UTF_8)
cosa: Codifica ogni valore con `URLEncoder` prima di metterlo nella query: spazi e accenti diventano sequenze sicure.
cerca: URLEncoder query string parametri URL encode codifica percent encoding spazi accenti
concetto: rete.parametri-query
livello: base
vedi: java.rete-url

Codifica solo i valori, non l’indirizzo intero: altrimenti rovini `?`, `&` e `=`.

```java
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

String citta = URLEncoder.encode("San Donà", StandardCharsets.UTF_8);
URI uri = URI.create("https://example.com/cerca?q=" + citta + "&max=5");
System.out.println(uri);
```

```uscita
https://example.com/cerca?q=San+Don%C3%A0&max=5
```

## Analizzare un indirizzo URL {#rete-url}
sintassi: URI.create(testo).getHost()
cosa: `URI` separa schema, host, porta, percorso e query di un indirizzo, senza fare connessioni.
cerca: URI URL parse host path query porta schema getHost getPath analizzare
concetto: rete.url
livello: base
vedi: java.rete-parametri-query

`getPort()` restituisce `-1` quando la porta non è scritta nell’indirizzo.

```java
import java.net.URI;

URI uri = URI.create("https://example.com:8443/rubrica/anna?lingua=it#contatti");
System.out.println(uri.getScheme() + " " + uri.getHost() + " " + uri.getPort());
System.out.println(uri.getPath());
System.out.println(uri.getQuery());
System.out.println(uri.getFragment());
```

```uscita
https example.com 8443
/rubrica/anna
lingua=it
contatti
```

## Scaricare un file da internet {#rete-scarica}
sintassi: client.send(richiesta, BodyHandlers.ofFile(percorso))
cosa: `BodyHandlers.ofFile` scrive il corpo della risposta direttamente su disco, senza caricarlo in memoria.
cerca: scaricare download file BodyHandlers ofFile salvare risposta su disco wget curl
concetto: rete.scarica
livello: medio
vedi: java.rete-get
prova: fermo

```java
import java.net.URI;
import java.net.http.*;
import java.nio.file.Path;

HttpClient client = HttpClient.newHttpClient();
HttpRequest richiesta = HttpRequest.newBuilder(URI.create("https://example.com/rubrica.pdf")).build();
HttpResponse<Path> risposta = client.send(richiesta, HttpResponse.BodyHandlers.ofFile(Path.of("rubrica.pdf")));
System.out.println(risposta.body());
```

## Fare una richiesta senza bloccare {#rete-asincrona}
sintassi: client.sendAsync(richiesta, BodyHandlers.ofString())
cosa: `sendAsync` restituisce subito un `CompletableFuture`: puoi concatenare `thenApply` e fare più richieste insieme.
cerca: sendAsync CompletableFuture richiesta asincrona non bloccante thenApply parallelo HttpClient
livello: avanzato
vedi: java.rete-get, java.completable-supply
prova: fermo

```java
import java.net.URI;
import java.net.http.*;

HttpClient client = HttpClient.newHttpClient();
HttpRequest richiesta = HttpRequest.newBuilder(URI.create("https://example.com/api/contatti")).build();
String corpo = client.sendAsync(richiesta, HttpResponse.BodyHandlers.ofString())
    .thenApply(HttpResponse::body)
    .join();
System.out.println(corpo.length());
```
