---
argomento: rete
titolo: Rete e HTTP
intro: La libreria standard del C++ non ha la rete: si usano librerie esterne come libcurl, Asio e cpp-httplib. Qui solo i cenni.
---

## Fare una richiesta HTTP GET con libcurl {#rete-curl-get}
sintassi: curl_easy_init() · curl_easy_setopt(curl, CURLOPT_URL, indirizzo) · curl_easy_perform(curl)
cosa: La libreria standard non ha un client HTTP: `libcurl` è la scelta più diffusa. L’interfaccia «easy» imposta le opzioni e poi esegue la richiesta.
cerca: libcurl http get richiesta scaricare curl_easy rete client esterna https
concetto: rete.get
livello: medio
prova: fermo
vedi: cpp.rete-asio-connetti

Si compila collegando la libreria: `g++ main.cpp -lcurl`. Per leggere la risposta in una stringa si imposta `CURLOPT_WRITEFUNCTION`.

```cpp
#include <curl/curl.h>

int main() {
    CURL* curl = curl_easy_init();
    curl_easy_setopt(curl, CURLOPT_URL, "https://example.com/");
    CURLcode esito = curl_easy_perform(curl);
    curl_easy_cleanup(curl);
    return esito == CURLE_OK ? 0 : 1;
}
```

## Aprire una connessione TCP con Asio {#rete-asio-connetti}
sintassi: asio::connect(socket, resolver.resolve(host, servizio))
cosa: Asio è la libreria di rete più usata in C++ (esiste anche come Boost.Asio) e ha ispirato la proposta per lo standard. Risolve il nome, si connette e dà accesso al socket.
cerca: asio boost tcp socket connessione resolver io_context rete cliente indirizzo
livello: avanzato
prova: fermo
vedi: cpp.rete-asio-server

```cpp
#include <asio.hpp>
#include <print>

int main() {
    asio::io_context io;
    asio::ip::tcp::resolver risolutore(io);
    asio::ip::tcp::socket socket(io);
    asio::connect(socket, risolutore.resolve("example.com", "80"));
    std::println("connesso a {}", socket.remote_endpoint().address().to_string());
}
```

## Aprire un server TCP con Asio {#rete-asio-server}
sintassi: asio::ip::tcp::acceptor acceptor(io, endpoint); acceptor.accept(socket);
cosa: L’`acceptor` ascolta su una porta e `accept` aspetta il primo client. Con `asio::write` invii dei byte sulla connessione ottenuta.
cerca: asio server tcp acceptor accept ascolta porta socket write endpoint rete
concetto: rete.server
livello: avanzato
prova: fermo
vedi: cpp.rete-asio-connetti

```cpp
#include <asio.hpp>
#include <string>

int main() {
    asio::io_context io;
    asio::ip::tcp::acceptor acceptor(io, asio::ip::tcp::endpoint(asio::ip::tcp::v4(), 8080));
    asio::ip::tcp::socket socket(io);
    acceptor.accept(socket);
    std::string messaggio = "ciao\n";
    asio::write(socket, asio::buffer(messaggio));
}
```

## Rispondere a una richiesta HTTP con cpp-httplib {#rete-httplib-rotta}
sintassi: server.Get("/percorso", [](const Request&, Response& risposta) { … });
cosa: `cpp-httplib` è una libreria a singolo header che offre un server HTTP in poche righe: registri una rotta con una lambda e chiami `listen`.
cerca: httplib cpp-httplib server http rotta route get listen risposta set_content web
concetto: rete.rotta
livello: avanzato
prova: fermo
vedi: cpp.rete-asio-server

Va in un solo file `httplib.h` da copiare nel progetto; per HTTPS serve OpenSSL.

```cpp
#include <httplib.h>

int main() {
    httplib::Server server;
    server.Get("/saluto", [](const httplib::Request&, httplib::Response& risposta) {
        risposta.set_content("Ciao dal server!", "text/plain");
    });
    server.listen("127.0.0.1", 8080);
}
```
