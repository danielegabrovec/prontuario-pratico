---
argomento: banco-tipi
titolo: Magazzino · Classi e template
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Proteggere la giacenza in una classe {#banco-classe}
sintassi: class
cosa: Un membro privato impedisce scritture dirette.
cerca: cpp cplusplus magazzino class classe classi e template
livello: medio
prova: esegui

Il metodo di lettura const non cambia lo stato.

```cpp
string caso_classe() {
    class Scorta {
        int pezzi = 2;
    public:
        void ritira() { if (pezzi > 0) --pezzi; }
        int conta() const { return pezzi; }
    };
    Scorta s;
    s.ritira();
    return to_string(s.conta());
}
```

```uscita
1
```

## Inizializzare un membro costante {#banco-costruttore}
sintassi: explicit
cosa: Il costruttore inizializza il codice prima di entrare nel corpo.
cerca: cpp cplusplus magazzino explicit costruttore classi e template
livello: medio
prova: esegui

explicit impedisce conversioni implicite.

```cpp
string caso_costruttore() {
    struct Etichetta {
        const int codice;
        explicit Etichetta(int n) : codice(n) {}
    };
    return to_string(Etichetta(42).codice);
}
```

```uscita
42
```

## Rilasciare una risorsa a fine blocco {#banco-raii}
sintassi: RAII
cosa: Il distruttore libera la prenotazione all’uscita dallo scope.
cerca: cpp cplusplus magazzino RAII raii classi e template
livello: medio
prova: esegui

La variabile esterna vive più a lungo della guardia.

```cpp
string caso_raii() {
    struct Guardia {
        bool& occupato;
        explicit Guardia(bool& b) : occupato(b) { b = true; }
        ~Guardia() { occupato = false; }
        Guardia(const Guardia&) = delete;
    };
    bool stato = false;
    { Guardia g(stato); }
    return stato ? "occupato" : "libero";
}
```

```uscita
libero
```

## Scegliere il calcolo a runtime {#banco-virtuale}
sintassi: override
cosa: Il riferimento alla base invoca il metodo ridefinito dalla classe concreta.
cerca: cpp cplusplus magazzino override virtuale classi e template
livello: medio
prova: esegui

Il distruttore virtuale consente la distruzione polimorfica.

```cpp
string caso_virtuale() {
    struct Tariffa {
        virtual int costo() const = 0;
        virtual ~Tariffa() = default;
    };
    struct Ridotta : Tariffa {
        int costo() const override { return 90; }
    };
    Ridotta concreta;
    const Tariffa& t = concreta;
    return euro(t.costo());
}
```

```uscita
0,90
```

## Vincolare una lambda generica {#banco-generica}
sintassi: std::integral
cosa: Il parametro template accetta soltanto tipi interi.
cerca: cpp cplusplus magazzino std integral generica classi e template
livello: medio
prova: esegui

I due argomenti devono dedurre lo stesso tipo.

```cpp
string caso_generica() {
    auto somma = []<integral T>(T a, T b) { return a + b; };
    return to_string(somma(2, 4));
}
```

```uscita
6
```

## Distinguere assenza e valore zero {#banco-opzione}
sintassi: std::optional
cosa: Un prezzo errato produce nullopt.
cerca: cpp cplusplus magazzino std optional opzione classi e template
livello: medio
prova: esegui

value_or fornisce un valore alternativo solo quando manca il prezzo.

```cpp
string caso_opzione() {
    auto c = prezzo("0,00");
    return to_string(c.value_or(-1));
}
```

```uscita
0
```

## Leggere una variante in sicurezza {#banco-variante}
sintassi: std::variant
cosa: get_if restituisce un puntatore nullo se la variante contiene un altro tipo..
cerca: cpp cplusplus magazzino std variant variante classi e template
livello: medio
prova: esegui

et_if restituisce un puntatore nullo se la variante contiene un altro tipo.

```cpp
string caso_variante() {
    variant<int, string> chiave = string("P02");
    auto p = get_if<string>(&chiave);
    return p ? *p : "numero";
}
```

```uscita
P02
```

## Scomporre una coppia {#banco-scomponi}
sintassi: structured
cosa: L’associazione strutturata assegna un nome a ogni parte del risultato.
cerca: cpp cplusplus magazzino structured scomponi classi e template
livello: medio
prova: esegui

Qui la coppia contiene codice e prodotto.

```cpp
string caso_scomponi() {
    pair<int, string> dato{2, "Penna"};
    const auto& [id, nome] = dato;
    return to_string(id) + " " + nome;
}
```

```uscita
2 Penna
```
