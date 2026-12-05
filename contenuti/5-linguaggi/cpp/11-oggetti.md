---
argomento: oggetti
titolo: Oggetti, classi e strutture
intro: struct e class, costruttori, membri privati, ereditarietà, metodi virtuali, distruttori e stampa degli oggetti.
---

## Definire una struttura dati semplice {#struct-crea}
sintassi: struct Nome { tipo campo; … };
cosa: Una `struct` raggruppa dati in un tipo nuovo. I membri sono pubblici di default e si inizializzano con le graffe nell’ordine di dichiarazione.
cerca: struct struttura record dati aggregato campi membri inizializzare graffe
concetto: oggetto.struttura-dati
livello: base
vedi: cpp.struct-designati, cpp.classe-definisci

```cpp
#include <print>
#include <string>

struct Contatto {
    std::string nome;
    int eta;
};

int main() {
    Contatto c{"Anna", 34};
    c.eta += 1;
    std::println("{} {}", c.nome, c.eta);
}
```

```uscita
Anna 35
```

## Inizializzare una struct per nome {#struct-designati}
sintassi: Tipo oggetto{.campo = valore, .altro = valore}
cosa: Gli inizializzatori designati scrivono il nome di ogni campo: il codice si legge da solo. I campi vanno nell’ordine di dichiarazione e quelli omessi valgono zero o il predefinito.
cerca: designated initializers designati struct nome campo inizializzazione aggregato c++20
livello: medio
da: C++20

```cpp
#include <print>
#include <string>

struct Contatto {
    std::string nome;
    std::string citta = "Roma";
    int eta = 0;
};

int main() {
    Contatto c{.nome = "Marco", .eta = 41};
    std::println("{} {} {}", c.nome, c.citta, c.eta);
}
```

```uscita
Marco Roma 41
```

## Definire una classe {#classe-definisci}
sintassi: class Nome { public: … private: … };
cosa: In una `class` i membri sono privati di default: l’interfaccia pubblica si dichiara con `public:`. La differenza dalla `struct` è solo questo accesso predefinito.
cerca: class classe definire oggetto public private metodi membri incapsulamento
concetto: oggetto.classe
livello: base
vedi: cpp.classe-costruttore, cpp.classe-privati

Usa `struct` per semplici raggruppamenti di dati, `class` quando ci sono regole da proteggere.

```cpp
#include <print>

class Contatore {
public:
    void incrementa() { ++valore_; }
    int valore() const { return valore_; }
private:
    int valore_ = 0;
};

int main() {
    Contatore c;
    c.incrementa();
    std::println("{}", c.valore());
}
```

```uscita
1
```

## Scrivere un costruttore {#classe-costruttore}
sintassi: Nome(parametri) { … }
cosa: Il costruttore ha il nome della classe, nessun tipo di ritorno e gira alla creazione dell’oggetto. Serve per portare l’oggetto in uno stato valido.
cerca: costruttore constructor creare oggetto inizializzare classe parametri overload
concetto: oggetto.costruttore
livello: base
vedi: cpp.classe-lista-init

```cpp
#include <print>
#include <string>
class Contatto {
public:
    Contatto(std::string nome, int eta) : nome_(nome), eta_(eta) {}
    void presenta() const { std::println("{}, {} anni", nome_, eta_); }
private:
    std::string nome_;
    int eta_;
};

int main() {
    Contatto c{"Anna", 34};
    c.presenta();
}
```

```uscita
Anna, 34 anni
```

## Inizializzare i membri nel costruttore {#classe-lista-init}
sintassi: Nome(parametri) : membro(valore), altro(valore) { }
cosa: Dopo i due punti si inizializzano i membri prima del corpo del costruttore. È obbligatoria per membri `const` e riferimenti, ed evita assegnazioni inutili.
cerca: lista di inizializzazione member initializer list costruttore membri const riferimento ordine
livello: medio

I membri si inizializzano nell’ordine in cui sono dichiarati nella classe, non in quello della lista.

```cpp
#include <print>

class Rettangolo {
public:
    Rettangolo(int l, int a) : larghezza_(l), altezza_(a) {}
    int area() const { return larghezza_ * altezza_; }
private:
    const int larghezza_;
    const int altezza_;
};

int main() {
    std::println("{}", Rettangolo{3, 4}.area());
}
```

```uscita
12
```

## Creare un oggetto {#classe-crea-oggetto}
sintassi: Tipo nome{argomenti}; · Tipo nome(argomenti); · Tipo nome;
cosa: Un oggetto locale vive nello stack e viene distrutto a fine blocco. Le graffe sono la forma consigliata; senza argomenti serve un costruttore predefinito.
cerca: creare oggetto istanziare new istanza stack costruttore graffe parentesi
concetto: oggetto.crea
livello: base

Attenzione a `Tipo c();`: dichiara una funzione, non un oggetto (most vexing parse). Con `Tipo c;` o `Tipo c{};` sei al sicuro.

```cpp
#include <print>
#include <string>

struct Punto {
    int x = 0;
    int y = 0;
};

int main() {
    Punto a;
    Punto b{3, 4};
    Punto c{};
    std::println("{} {} {}", a.x, b.y, c.x);
}
```

```uscita
0 4 0
```

## Nascondere i dati e leggerli con un getter {#classe-privati}
sintassi: private: tipo campo_; public: tipo campo() const { return campo_; }
cosa: Un membro privato si legge solo dalla classe. Il getter espone il valore in sola lettura, il setter lo cambia dopo aver controllato che sia valido.
cerca: getter setter incapsulamento privato accessor proprietà membro nascosto validazione
concetto: oggetto.proprieta
livello: base
vedi: cpp.classe-const-metodi

In C++ non c’è la sintassi delle proprietà: convenzione comune è un campo `campo_` e metodi `campo()` e `setCampo()`.

```cpp
#include <print>
class Conto {
public:
    int saldo() const { return saldo_; }
    void versa(int euro) { if (euro > 0) saldo_ += euro; }
private:
    int saldo_ = 0;
};

int main() {
    Conto c;
    c.versa(50);
    c.versa(-10);
    std::println("{}", c.saldo());
}
```

```uscita
50
```

## Dichiarare un metodo const {#classe-const-metodi}
sintassi: tipo metodo() const { … }
cosa: Un metodo `const` promette di non modificare l’oggetto. Solo i metodi `const` si possono chiamare su un oggetto `const` o tramite `const&`.
cerca: metodo const costante sola lettura const correctness oggetto non modifica const&
concetto: oggetto.metodo
livello: base

Se un metodo non cambia i dati, dichiaralo sempre `const`: altrimenti non potrai usarlo su `const T&`.

```cpp
#include <print>

class Cerchio {
public:
    explicit Cerchio(double r) : raggio_(r) {}
    double area() const { return 3.14 * raggio_ * raggio_; }
private:
    double raggio_;
};

int main() {
    const Cerchio c{2.0};
    std::println("{}", c.area());
}
```

```uscita
12.56
```

## Definire un membro statico {#classe-statico}
sintassi: static tipo membro; · static tipo metodo(…)
cosa: Un membro `static` appartiene alla classe, non al singolo oggetto: è unico e condiviso. Si raggiunge con `Classe::membro`. Con `inline` si inizializza dentro la classe.
cerca: static membro statico classe condiviso contatore metodo statico inline variabile di classe
concetto: oggetto.metodo-statico
livello: medio

```cpp
#include <print>

class Ticket {
public:
    Ticket() { ++creati_; }
    static int creati() { return creati_; }
private:
    inline static int creati_ = 0;
};

int main() {
    Ticket a, b, c;
    std::println("{}", Ticket::creati());
}
```

```uscita
3
```

## Estendere una classe {#classe-eredita}
sintassi: class Derivata : public Base { … };
cosa: La classe derivata eredita membri e metodi pubblici e protetti della base. L’ereditarietà `public` esprime la relazione «è un».
cerca: ereditarietà eredita derivata base extends sottoclasse public protected classe figlia
concetto: oggetto.eredita
livello: medio
vedi: cpp.classe-virtual

Un membro `protected` si vede dalle classi derivate ma non dall’esterno.

```cpp
#include <print>

struct Animale {
    void respira() const { std::println("respiro"); }
};
struct Cane : Animale {
    void abbaia() const { std::println("bau"); }
};

int main() {
    Cane c;
    c.respira();
    c.abbaia();
}
```

```uscita
respiro
bau
```

## Ridefinire un metodo con virtual e override {#classe-virtual}
sintassi: virtual tipo metodo() const; · tipo metodo() const override;
cosa: Un metodo `virtual` si risolve a runtime in base al tipo reale dell’oggetto. `override` nella derivata fa verificare al compilatore che stai davvero ridefinendo un metodo della base.
cerca: virtual override polimorfismo ridefinire metodo ereditato late binding sovrascrivere
concetto: oggetto.sovrascrivi
livello: medio
vedi: cpp.classe-astratta, cpp.classe-distruttore

Una classe con metodi virtuali ha bisogno di un distruttore `virtual`.

```cpp
#include <print>

struct Animale {
    virtual ~Animale() = default;
    virtual void verso() const { std::println("..."); }
};
struct Cane : Animale {
    void verso() const override { std::println("bau"); }
};

int main() {
    Cane c;
    const Animale& a = c;
    a.verso();
}
```

```uscita
bau
```

## Definire un’interfaccia con una classe astratta {#classe-astratta}
sintassi: virtual tipo metodo() const = 0;
cosa: Un metodo virtuale puro (`= 0`) non ha corpo: la classe diventa astratta, non si può istanziare e le derivate devono implementarlo.
cerca: classe astratta interfaccia virtuale pura = 0 pure virtual contratto interface
concetto: interfaccia.definisci
livello: medio

```cpp
#include <print>
struct Forma {
    virtual ~Forma() = default;
    virtual double area() const = 0;
};
struct Quadrato : Forma {
    double lato;
    explicit Quadrato(double l) : lato(l) {}
    double area() const override { return lato * lato; }
};

int main() {
    Quadrato q{3};
    std::println("{}", q.area());
}
```

```uscita
9
```

## Eseguire codice alla distruzione di un oggetto {#classe-distruttore}
sintassi: ~Nome() { … }
cosa: Il distruttore gira in automatico quando l’oggetto esce di scope, anche per un’eccezione. Gli oggetti locali si distruggono nell’ordine inverso a quello di creazione.
cerca: distruttore destructor ~ ordine distruzione liberare risorse fine scope cleanup chiudere
livello: medio
vedi: cpp.memoria-raii

Per legare una risorsa alla vita di un oggetto (RAII) il distruttore è il punto dove rilasciarla.

```cpp
#include <print>

struct Etichetta {
    const char* nome;
    explicit Etichetta(const char* n) : nome{n} {}
    ~Etichetta() { std::println("distrutto {}", nome); }
};

int main() {
    Etichetta a{"a"};
    Etichetta b{"b"};
    std::println("fine main");
}
```

```uscita
fine main
distrutto b
distrutto a
```

## Stampare un oggetto con operator<< {#oggetto-operator-stampa}
sintassi: std::ostream& operator<<(std::ostream& out, const Tipo& t)
cosa: Definendo `operator<<` un oggetto si stampa con `std::cout << oggetto`. L’operatore scrive sul flusso e lo restituisce, così si può concatenare.
cerca: operator<< stampare oggetto cout ostream toString flusso output personalizzato friend
concetto: oggetto.testo
livello: medio
vedi: cpp.oggetto-formatter

```cpp
#include <iostream>
#include <string>

struct Contatto { std::string nome; int eta; };

std::ostream& operator<<(std::ostream& out, const Contatto& c) {
    return out << c.nome << " (" << c.eta << ")";
}

int main() {
    Contatto c{"Anna", 34};
    std::cout << c << '\n';
}
```

```uscita
Anna (34)
```

## Stampare un oggetto con std::println {#oggetto-formatter}
sintassi: template <> struct std::formatter<Tipo> { … }
cosa: Per usare un tipo tuo in `std::format` e `std::println` si specializza `std::formatter`. Il metodo `format` scrive il testo sull’iteratore di uscita.
cerca: formatter std::format oggetto personalizzato println specializzazione stampare tipo mio c++20
concetto: oggetto.testo
livello: avanzato
da: C++20

Le due funzioni `parse` e `format` sono obbligatorie; la `parse` minima accetta l’intervallo vuoto.

```cpp
#include <format>
#include <print>

struct Punto { int x; int y; };

template <>
struct std::formatter<Punto> {
    constexpr auto parse(auto& ctx) { return ctx.begin(); }
    auto format(const Punto& p, auto& ctx) const {
        return std::format_to(ctx.out(), "({}, {})", p.x, p.y);
    }
};

int main() { std::println("{}", Punto{1, 2}); }
```

```uscita
(1, 2)
```

## Vietare o ottenere i metodi predefiniti {#classe-default-delete}
sintassi: Nome() = default; · Nome(const Nome&) = delete;
cosa: `= default` chiede al compilatore di generare il metodo; `= delete` lo proibisce: chi prova a usarlo ottiene un errore di compilazione.
cerca: default delete copia vietare costruttore copy non copiabile deleted function noncopyable
livello: medio
vedi: cpp.move-vieta-copia, cpp.move-regola-zero

Una classe che possiede una risorsa unica spesso toglie la copia con `= delete`.

```cpp
#include <print>

class Sessione {
public:
    Sessione() = default;
    Sessione(const Sessione&) = delete;
    Sessione& operator=(const Sessione&) = delete;
    int id = 7;
};

int main() {
    Sessione a;
    // Sessione b = a;   errore: copia eliminata
    std::println("{}", a.id);
}
```

```uscita
7
```

## Copiare un oggetto {#oggetto-copia}
sintassi: Tipo copia = originale; · Tipo copia{originale};
cosa: Di default la copia duplica ogni membro: è una copia in profondità per `std::string` e `std::vector`, ma duplica solo l’indirizzo per un puntatore grezzo.
cerca: copia oggetto copy constructor clone duplicare assegnazione copia profonda shallow
concetto: oggetto.copia
livello: base

```cpp
#include <print>
#include <string>
#include <vector>

struct Contatto { std::string nome; std::vector<int> voti; };

int main() {
    Contatto a{"Anna", {28, 30}};
    Contatto b = a;
    b.voti.push_back(27);
    std::println("{} {}", a.voti.size(), b.voti.size());
}
```

```uscita
2 3
```

## Verificare di che classe è un oggetto {#classe-dynamic-cast}
sintassi: dynamic_cast<Derivata*>(puntatoreBase) · typeid(oggetto)
cosa: `dynamic_cast` converte un puntatore alla base in uno alla derivata e restituisce `nullptr` se il tipo reale è diverso. Richiede almeno un metodo virtuale.
cerca: dynamic_cast typeid instanceof tipo reale downcast verificare classe oggetto rtti
concetto: oggetto.istanza-di
livello: avanzato

Se ti serve spesso `dynamic_cast`, di solito il progetto cerca un metodo virtuale in più.

```cpp
#include <print>

struct Animale { virtual ~Animale() = default; };
struct Cane : Animale {};
struct Gatto : Animale {};

int main() {
    Cane c;
    Animale* a = &c;
    std::println("{}", dynamic_cast<Cane*>(a) != nullptr);
    std::println("{}", dynamic_cast<Gatto*>(a) != nullptr);
}
```

```uscita
true
false
```

## Impedire le conversioni implicite con explicit {#classe-explicit}
sintassi: explicit Nome(tipo parametro);
cosa: `explicit` su un costruttore vieta la conversione automatica da quel tipo: l’oggetto va creato in modo esplicito. Evita sorprese nelle chiamate a funzione.
cerca: explicit costruttore conversione implicita vietare conversione automatica parametro
livello: medio

Metti `explicit` su ogni costruttore con un solo parametro, salvo ci sia un buon motivo.

```cpp
#include <print>

struct Metri {
    double valore;
    explicit Metri(double v) : valore(v) {}
};

void stampa(Metri m) { std::println("{} m", m.valore); }

int main() {
    // stampa(5.0);   errore: conversione implicita vietata
    stampa(Metri{5.0});
}
```

```uscita
5 m
```
