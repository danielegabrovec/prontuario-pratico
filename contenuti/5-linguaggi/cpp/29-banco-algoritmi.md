---
argomento: banco-algoritmi
titolo: Magazzino · Algoritmi e intervalli
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Ordinare per nome {#banco-ordina}
sintassi: std::ranges::sort
cosa: La proiezione indica il campo da confrontare.
cerca: cpp cplusplus magazzino std ranges sort ordina algoritmi e intervalli
livello: medio
prova: esegui

L’operazione riordina lo stesso vettore.

```cpp
string caso_ordina() {
    auto r = campione();
    ranges::sort(r, {}, &Prodotto::nome);
    return r.front().nome;
}
```

```uscita
Gomma
```

## Cercare un codice {#banco-trova}
sintassi: std::ranges::find
cosa: Confronta l’iteratore con la fine del vettore prima di leggere la riga..
cerca: cpp cplusplus magazzino std ranges find trova algoritmi e intervalli
livello: medio
prova: esegui

onfronta l’iteratore con la fine del vettore prima di leggere la riga.

```cpp
string caso_trova() {
    auto r = campione();
    auto it = ranges::find(r, 2, &Prodotto::id);
    return it == r.end() ? "assente" : it->nome;
}
```

```uscita
Penna
```

## Contare le scorte basse {#banco-conta}
sintassi: std::ranges::count_if
cosa: La lambda acquisisce la soglia per valore.
cerca: cpp cplusplus magazzino std ranges count_if conta algoritmi e intervalli
livello: medio
prova: esegui

Il risultato include il prodotto esaurito.

```cpp
string caso_conta() {
    auto r = campione();
    int limite = 2;
    auto n = ranges::count_if(r, [limite](auto& p){ return p.pezzi <= limite; });
    return to_string(n);
}
```

```uscita
2
```

## Filtrare senza copiare il vettore {#banco-filtra}
sintassi: std::views::filter
cosa: Il filtro valuta il predicato durante l’iterazione.
cerca: cpp cplusplus magazzino std views filter filtra algoritmi e intervalli
livello: medio
prova: esegui

Conserva la raccolta finché utilizzi la vista.

```cpp
string caso_filtra() {
    auto r = campione();
    auto filtro = views::filter(r, [](auto& p){ return p.pezzi > 0; });
    return to_string(ranges::distance(filtro));
}
```

```uscita
2
```

## Proiettare i nomi in una nuova lista {#banco-trasforma}
sintassi: std::ranges::transform
cosa: back_inserter aggiunge gli elementi in coda.
cerca: cpp cplusplus magazzino std ranges transform trasforma algoritmi e intervalli
livello: medio
prova: esegui

Non occorre preparare stringhe vuote.

```cpp
string caso_trasforma() {
    vector<string> nomi;
    ranges::transform(campione(), back_inserter(nomi), &Prodotto::nome);
    return nomi.back();
}
```

```uscita
Gomma
```

## Eliminare i prodotti esauriti {#banco-rimuovi}
sintassi: std::erase_if
cosa: Il predicato seleziona le righe da eliminare.
cerca: cpp cplusplus magazzino std erase_if rimuovi algoritmi e intervalli
livello: medio
prova: esegui

La funzione restituisce il numero di elementi rimossi.

```cpp
string caso_rimuovi() {
    auto r = campione();
    auto n = erase_if(r, [](auto& p){ return !p.pezzi; });
    return to_string(n);
}
```

```uscita
1
```

## Accumulare i valori in centesimi {#banco-somma}
sintassi: std::accumulate
cosa: Il valore iniziale determina il tipo dell’accumulatore.
cerca: cpp cplusplus magazzino std accumulate somma algoritmi e intervalli
livello: medio
prova: esegui

Usa 64 bit per sommare importi elevati.

```cpp
string caso_somma() {
    auto r = campione();
    auto c = accumulate(r.begin(), r.end(), Intero{0},
        [](Intero s, const auto& p){ return s + p.valore(); });
    return euro(c);
}
```

```uscita
12,40
```

## Trovare il prezzo massimo {#banco-massimo}
sintassi: std::ranges::max_element
cosa: La proiezione usa il prezzo unitario.
cerca: cpp cplusplus magazzino std ranges max_element massimo algoritmi e intervalli
livello: medio
prova: esegui

In una raccolta vuota il risultato coincide con la fine.

```cpp
string caso_massimo() {
    auto r = campione();
    auto it = ranges::max_element(r, {}, &Prodotto::centesimi);
    return it == r.end() ? "nessuno" : it->nome;
}
```

```uscita
Quaderno
```
