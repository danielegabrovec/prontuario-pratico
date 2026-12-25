---
argomento: banco-memoria
titolo: Magazzino · Memoria e riferimenti
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Copiare un prodotto {#banco-copia}
sintassi: Prodotto
cosa: La copia ha campi indipendenti.
cerca: cpp cplusplus magazzino Prodotto copia memoria e riferimenti
livello: medio
prova: esegui

Cambia la giacenza della copia e confrontala con l’originale.

```cpp
string caso_copia() {
    auto r = campione();
    auto copia = r.front();
    copia.pezzi = 9;
    return to_string(r.front().pezzi);
}
```

```uscita
4
```

## Modificare mediante un riferimento {#banco-alias}
sintassi: auto&
cosa: Un riferimento identifica l’oggetto originale.
cerca: cpp cplusplus magazzino auto alias memoria e riferimenti
livello: medio
prova: esegui

Evita di conservarlo se il vettore può riallocare la memoria.

```cpp
string caso_alias() {
    auto r = campione();
    auto& p = r.front();
    p.pezzi -= 1;
    return euro(valore(r));
}
```

```uscita
9,90
```

## Leggere senza copiare {#banco-costante}
sintassi: const
cosa: Il riferimento costante impedisce a questa funzione di cambiare l’oggetto.
cerca: cpp cplusplus magazzino const costante memoria e riferimenti
livello: medio
prova: esegui

La stringa restituita resta valida dopo la chiamata.

```cpp
string caso_costante() {
    auto leggi = [](const Prodotto& p){ return p.nome; };
    auto r = campione();
    return leggi(r.at(1));
}
```

```uscita
Penna
```

## Controllare un puntatore {#banco-puntatore}
sintassi: nullptr
cosa: Un puntatore può essere nullo.
cerca: cpp cplusplus magazzino nullptr puntatore memoria e riferimenti
livello: medio
prova: esegui

Controlla la presenza della riga prima di usare la freccia.

```cpp
string caso_puntatore() {
    auto r = campione();
    const Prodotto* p = r.empty() ? nullptr : &r.front();
    return p ? p->nome : "assente";
}
```

```uscita
Quaderno
```

## Passare un intervallo contiguo {#banco-vista}
sintassi: std::span
cosa: La vista conserva indirizzo e lunghezza.
cerca: cpp cplusplus magazzino std span vista memoria e riferimenti
livello: medio
prova: esegui

Mantieni vivo il vettore e non ridimensionarlo durante la lettura.

```cpp
string caso_vista() {
    auto r = campione();
    span<const Prodotto> vista(r);
    return vista.subspan(1, 2).front().nome;
}
```

```uscita
Penna
```

## Trasferire la proprietà di un oggetto {#banco-esclusivo}
sintassi: std::unique_ptr
cosa: make_unique alloca il prodotto e lo lega a un proprietario.
cerca: cpp cplusplus magazzino std unique_ptr esclusivo memoria e riferimenti
livello: medio
prova: esegui

Dopo lo spostamento il primo puntatore è vuoto.

```cpp
string caso_esclusivo() {
    auto p = make_unique<Prodotto>(campione().front());
    auto q = std::move(p);
    return p ? "errore" : q->nome;
}
```

```uscita
Quaderno
```

## Condividere con un secondo proprietario {#banco-condiviso}
sintassi: std::shared_ptr
cosa: La copia del puntatore mantiene vivo il prodotto anche dopo il rilascio del primo proprietario..
cerca: cpp cplusplus magazzino std shared_ptr condiviso memoria e riferimenti
livello: medio
prova: esegui

a copia del puntatore mantiene vivo il prodotto anche dopo il rilascio del primo proprietario.

```cpp
string caso_condiviso() {
    auto p = make_shared<Prodotto>(campione().front());
    auto q = p;
    p.reset();
    return euro(q->valore());
}
```

```uscita
10,00
```

## Rilevare una risorsa scaduta {#banco-debole}
sintassi: std::weak_ptr
cosa: Una relazione debole evita di trattenere la risorsa.
cerca: cpp cplusplus magazzino std weak_ptr debole memoria e riferimenti
livello: medio
prova: esegui

lock restituisce un puntatore vuoto se manca l’ultimo proprietario.

```cpp
string caso_debole() {
    auto p = make_shared<Righe>(campione());
    weak_ptr<Righe> osservatore = p;
    p.reset();
    return osservatore.lock() ? "presente" : "scaduta";
}
```

```uscita
scaduta
```
