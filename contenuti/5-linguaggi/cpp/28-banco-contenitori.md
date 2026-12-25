---
argomento: banco-contenitori
titolo: Magazzino · Contenitori STL
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Riservare spazio e aggiungere {#banco-vettore}
sintassi: std::vector::reserve
cosa: reserve cambia la capacità.
cerca: cpp cplusplus magazzino std vector reserve vettore contenitori stl
livello: medio
prova: esegui

La dimensione cresce solo quando aggiungi il nuovo prodotto.

```cpp
string caso_vettore() {
    auto r = campione();
    r.reserve(12);
    r.emplace_back(4, "Agenda", 2, 300);
    return to_string(r.size());
}
```

```uscita
4
```

## Usare una sequenza a dimensione fissa {#banco-array}
sintassi: std::array
cosa: Il numero di corsie fa parte del tipo.
cerca: cpp cplusplus magazzino std array array contenitori stl
livello: medio
prova: esegui

at controlla l’indice anche con le ottimizzazioni attive.

```cpp
string caso_array() {
    array<int, 3> corsie{10, 20, 30};
    return to_string(corsie.at(2));
}
```

```uscita
30
```

## Indicizzare per codice {#banco-mappa}
sintassi: std::map
cosa: La chiave identifica il nome.
cerca: cpp cplusplus magazzino std map mappa contenitori stl
livello: medio
prova: esegui

at segnala una chiave assente senza creare una voce vuota.

```cpp
string caso_mappa() {
    map<Intero, string> nomi;
    for (const auto& p : campione()) nomi.emplace(p.id, p.nome);
    return nomi.at(2);
}
```

```uscita
Penna
```

## Sommare le quantità per nome {#banco-hash}
sintassi: std::unordered_map
cosa: La prima lettura con le parentesi quadre inizializza il contatore a zero.
cerca: cpp cplusplus magazzino std unordered_map hash contenitori stl
livello: medio
prova: esegui

La tabella non garantisce un ordine.

```cpp
string caso_hash() {
    unordered_map<string, Intero> pezzi;
    for (const auto& p : campione()) pezzi[p.nome] += p.pezzi;
    return to_string(pezzi.at("Quaderno"));
}
```

```uscita
4
```

## Eliminare i codici doppi {#banco-insieme}
sintassi: std::set
cosa: L’inserimento di una chiave già presente non modifica l’insieme.
cerca: cpp cplusplus magazzino std set insieme contenitori stl
livello: medio
prova: esegui

I codici restano ordinati.

```cpp
string caso_insieme() {
    set<int> codici{3, 1, 1, 2};
    return to_string(codici.size());
}
```

```uscita
3
```

## Servire il primo ordine arrivato {#banco-coda}
sintassi: std::queue
cosa: Leggi il primo elemento prima di rimuoverlo.
cerca: cpp cplusplus magazzino std queue coda contenitori stl
livello: medio
prova: esegui

pop cambia la coda e non restituisce il valore.

```cpp
string caso_coda() {
    queue<string> ordini;
    ordini.push("A");
    ordini.push("B");
    ordini.pop();
    return ordini.front();
}
```

```uscita
B
```

## Recuperare l’ultimo salvataggio {#banco-pila}
sintassi: std::stack
cosa: La cima contiene l’istantanea più recente.
cerca: cpp cplusplus magazzino std stack pila contenitori stl
livello: medio
prova: esegui

Una copia dei dati permette di annullare una modifica.

```cpp
string caso_pila() {
    stack<Righe> storia;
    auto r = campione();
    storia.push(r);
    r.clear();
    return euro(valore(storia.top()));
}
```

```uscita
12,40
```

## Aggiungere in testa alla coda {#banco-deque}
sintassi: std::deque
cosa: Con una coda a due estremità puoi inserire un ordine urgente prima degli altri..
cerca: cpp cplusplus magazzino std deque deque contenitori stl
livello: medio
prova: esegui

on una coda a due estremità puoi inserire un ordine urgente prima degli altri.

```cpp
string caso_deque() {
    deque<string> ordini{"normale"};
    ordini.push_front("urgente");
    return ordini.front();
}
```

```uscita
urgente
```
