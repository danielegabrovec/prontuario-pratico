---
argomento: rete
titolo: Rete
intro: Cenni ai socket in C: client TCP POSIX, differenze con Winsock su Windows e libcurl per HTTP. Gli esempi non vengono eseguiti.
---

## Connettersi a un server TCP con i socket POSIX {#rete-socket-tcp-client}
sintassi: socket(AF_INET, SOCK_STREAM, 0) · connect(s, indirizzo, dimensione) · send(s, dati, n, 0)
cosa: Crea un socket TCP, lo collega a indirizzo e porta con `connect` e invia byte con `send`. Su Linux e macOS è l’interfaccia di sistema.
cerca: socket tcp client connect send recv sockaddr_in inet_pton htons posix berkeley rete
livello: avanzato
prova: fermo
vedi: c.rete-winsock, c.rete-curl-get

Ogni funzione restituisce -1 in caso di errore e imposta `errno`: controllalo sempre. Il TCP è un flusso di byte, non di messaggi: una `recv` può restituire solo una parte di quello che è stato inviato.

```c
#include <arpa/inet.h>
#include <string.h>
#include <sys/socket.h>
#include <unistd.h>

int main(void) {
    int s = socket(AF_INET, SOCK_STREAM, 0);
    struct sockaddr_in indirizzo = {.sin_family = AF_INET, .sin_port = htons(8080)};
    inet_pton(AF_INET, "127.0.0.1", &indirizzo.sin_addr);
    if (connect(s, (struct sockaddr *)&indirizzo, sizeof indirizzo) == 0) {
        const char *messaggio = "ciao\n";
        send(s, messaggio, strlen(messaggio), 0);
    }
    close(s);
}
```

## Usare i socket su Windows con Winsock {#rete-winsock}
sintassi: WSAStartup(MAKEWORD(2, 2), &dati) · closesocket(s) · WSACleanup()
cosa: Su Windows l’interfaccia è quasi uguale a quella POSIX, ma va inizializzata con `WSAStartup`, il socket è di tipo `SOCKET` e si chiude con `closesocket`.
cerca: winsock ws2_32 WSAStartup closesocket SOCKET windows socket differenze posix WSAGetLastError
livello: avanzato
prova: fermo
vedi: c.rete-socket-tcp-client

Si collega con `-lws2_32`. Gli errori non stanno in `errno` ma si leggono con `WSAGetLastError()`.

```c
#include <winsock2.h>
#include <ws2tcpip.h>

int main(void) {
    WSADATA dati;
    if (WSAStartup(MAKEWORD(2, 2), &dati) != 0) return 1;
    SOCKET s = socket(AF_INET, SOCK_STREAM, 0);
    if (s == INVALID_SOCKET) {
        WSACleanup();
        return 1;
    }
    closesocket(s);
    WSACleanup();
}
```

## Fare una richiesta HTTP con libcurl {#rete-curl-get}
sintassi: curl_easy_init() · curl_easy_setopt(c, CURLOPT_URL, indirizzo) · curl_easy_perform(c)
cosa: Per HTTP e HTTPS conviene usare libcurl invece dei socket: gestisce TLS, reindirizzamenti e intestazioni. Per default scrive la risposta su stdout.
cerca: libcurl curl_easy http https richiesta get scaricare download rete client
concetto: rete.get
livello: medio
prova: fermo
vedi: c.rete-socket-tcp-client

Libreria esterna da installare, poi si collega con `-lcurl`. Controlla sempre il `CURLcode` restituito.

```c
#include <curl/curl.h>

int main(void) {
    CURL *c = curl_easy_init();
    if (c == NULL) return 1;
    curl_easy_setopt(c, CURLOPT_URL, "https://example.com");
    CURLcode esito = curl_easy_perform(c);
    curl_easy_cleanup(c);
    return esito == CURLE_OK ? 0 : 1;
}
```
