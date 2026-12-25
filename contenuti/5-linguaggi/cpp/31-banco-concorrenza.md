---
argomento: banco-concorrenza
titolo: Magazzino · Concorrenza e sincronizzazione
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Attendere con un jthread {#banco-thread}
sintassi: std::jthread
cosa: Il distruttore attende la fine del thread prima della lettura.
cerca: cpp cplusplus magazzino std jthread thread concorrenza e sincronizzazione
livello: medio
prova: esegui

Il contatore resta vivo per tutto il blocco.

```cpp
string caso_thread() {
    int n = 0;
    { jthread lavoro([&n]{ n = 6; }); }
    return to_string(n);
}
```

```uscita
6
```

## Proteggere un aggiornamento {#banco-mutex}
sintassi: std::lock_guard
cosa: I due thread usano lo stesso mutex.
cerca: cpp cplusplus magazzino std lock_guard mutex concorrenza e sincronizzazione
livello: medio
prova: esegui

Ogni guardia rilascia il blocco quando termina la lambda.

```cpp
string caso_mutex() {
    mutex m;
    int n = 0;
    auto aggiungi = [&]{ lock_guard blocco(m); n += 3; };
    { jthread a(aggiungi), b(aggiungi); }
    return to_string(n);
}
```

```uscita
6
```

## Incrementare un contatore atomico {#banco-atomico}
sintassi: std::atomic
cosa: fetch_add rende indivisibile l’incremento.
cerca: cpp cplusplus magazzino std atomic atomico concorrenza e sincronizzazione
livello: medio
prova: esegui

Attendi entrambe le operazioni prima di leggere il totale.

```cpp
string caso_atomico() {
    atomic<int> n{0};
    auto incrementa = [&]{ n.fetch_add(1); };
    { jthread a(incrementa), b(incrementa); }
    return to_string(n.load());
}
```

```uscita
2
```

## Calcolare il totale in parallelo {#banco-futuro}
sintassi: std::async
cosa: La copia catturata evita riferimenti pendenti.
cerca: cpp cplusplus magazzino std async futuro concorrenza e sincronizzazione
livello: medio
prova: esegui

get attende il risultato e propaga eventuali eccezioni.

```cpp
string caso_futuro() {
    auto lavoro = async(launch::async, [r = campione()]{ return valore(r); });
    return euro(lavoro.get());
}
```

```uscita
12,40
```

## Consegnare un risultato al chiamante {#banco-promessa}
sintassi: std::promise
cosa: Il produttore imposta il valore una volta.
cerca: cpp cplusplus magazzino std promise promessa concorrenza e sincronizzazione
livello: medio
prova: esegui

Il consumatore aspetta tramite il future associato.

```cpp
string caso_promessa() {
    promise<int> consegna;
    auto risultato = consegna.get_future();
    jthread produttore([&]{ consegna.set_value(4); });
    return to_string(risultato.get());
}
```

```uscita
4
```

## Richiedere un arresto cooperativo {#banco-arresto}
sintassi: std::stop_token
cosa: La richiesta non interrompe da sola il lavoro.
cerca: cpp cplusplus magazzino std stop_token arresto concorrenza e sincronizzazione
livello: medio
prova: esegui

Il produttore deve leggere il token nei punti opportuni.

```cpp
string caso_arresto() {
    stop_source controllo;
    auto token = controllo.get_token();
    controllo.request_stop();
    return token.stop_requested() ? "ferma" : "continua";
}
```

```uscita
ferma
```

## Inizializzare una sola volta {#banco-singola}
sintassi: std::call_once
cosa: Il flag appartiene a questo gruppo di thread.
cerca: cpp cplusplus magazzino std call_once singola concorrenza e sincronizzazione
livello: medio
prova: esegui

Una sola chiamata completa l’inizializzazione.

```cpp
string caso_singola() {
    once_flag flag;
    int n = 0;
    auto avvia = [&]{ call_once(flag, [&]{ ++n; }); };
    { jthread a(avvia), b(avvia); }
    return to_string(n);
}
```

```uscita
1
```

## Aspettare due produttori {#banco-attesa}
sintassi: std::latch
cosa: Ogni produttore scrive in una posizione distinta prima del segnale.
cerca: cpp cplusplus magazzino std latch attesa concorrenza e sincronizzazione
livello: medio
prova: esegui

wait termina quando il contatore raggiunge zero.

```cpp
string caso_attesa() {
    latch pronti(2);
    int a = 0, b = 0;
    jthread uno([&]{ a = 4; pronti.count_down(); });
    jthread due([&]{ b = 2; pronti.count_down(); });
    pronti.wait();
    return to_string(a + b);
}
```

```uscita
6
```
