---
argomento: memoria
titolo: Memoria e puntatori intelligenti
intro: RAII, unique_ptr, shared_ptr e weak_ptr, e perché new e delete si evitano.
---

## Legare una risorsa alla vita di un oggetto (RAII) {#memoria-raii}
sintassi: struct Risorsa { Risorsa() { acquisisci(); } ~Risorsa() { rilascia(); } };
cosa: RAII significa acquisire la risorsa nel costruttore e rilasciarla nel distruttore. Il distruttore parte da solo alla fine dello scope, anche se esci con un’eccezione.
cerca: raii risorsa distruttore costruttore scope vita oggetto acquisizione rilascio
concetto: oggetto.distruttore
livello: base
vedi: cpp.uptr-crea, cpp.eccezione-raii

```cpp
#include <print>

struct Risorsa {
    int id;
    explicit Risorsa(int i) : id{i} { std::println("acquisita {}", id); }
    ~Risorsa() { std::println("rilasciata {}", id); }
};

int main() {
    Risorsa a{1};
    { Risorsa b{2}; }
    std::println("fine main");
}
```

```uscita
acquisita 1
acquisita 2
rilasciata 2
fine main
rilasciata 1
```

## Creare un oggetto con unique_ptr {#uptr-crea}
sintassi: auto p = std::make_unique<Tipo>(argomenti…);
cosa: `std::unique_ptr` possiede l’oggetto in modo esclusivo e lo distrugge quando esce dallo scope. `make_unique` lo crea senza scrivere `new`. Si usa come un puntatore: `p->campo`, `*p`.
cerca: unique_ptr make_unique puntatore intelligente smart pointer heap proprietà esclusiva memory
concetto: oggetto.puntatore-proprietario
livello: base
vedi: cpp.uptr-sposta, cpp.sptr-crea

```cpp
#include <memory>
#include <print>
#include <string>

struct Contatto { std::string nome; int eta; };

int main() {
    auto c = std::make_unique<Contatto>("Anna Bianchi", 34);
    std::println("{} {}", c->nome, c->eta);
}
```

```uscita
Anna Bianchi 34
```

## Cedere la proprietà con std::move {#uptr-sposta}
sintassi: auto b = std::move(a);
cosa: Un `unique_ptr` non si copia, si sposta: dopo `std::move` il vecchio puntatore è nullo e il nuovo possiede l’oggetto. Un solo proprietario alla volta.
cerca: unique_ptr move spostare trasferire proprietà non copiabile nullptr ownership trasferimento
livello: base
vedi: cpp.uptr-passa, cpp.move-std

```cpp
#include <memory>
#include <print>
#include <utility>

auto a = std::make_unique<int>(42);
auto b = std::move(a);
std::println("{}", a == nullptr);
std::println("{}", *b);
```

```uscita
true
42
```

## Passare un unique_ptr a una funzione {#uptr-passa}
sintassi: void osserva(const T& x) · void consuma(std::unique_ptr<T> p)
cosa: Se la funzione deve solo usare l’oggetto, passa un riferimento (`*p`). Se deve prenderne il possesso, accetta `unique_ptr` per valore e chiamala con `std::move`.
cerca: unique_ptr parametro funzione sink osservare ownership riferimento passare move argomento
livello: medio
vedi: cpp.uptr-sposta

```cpp
#include <memory>
#include <print>
#include <utility>

void osserva(const int& valore) { std::println("osservo {}", valore); }
void consuma(std::unique_ptr<int> p) { std::println("consumo {}", *p); }

int main() {
    auto p = std::make_unique<int>(7);
    osserva(*p);
    consuma(std::move(p));
    std::println("{}", p == nullptr);
}
```

```uscita
osservo 7
consumo 7
true
```

## Usare get, reset e release {#uptr-metodi}
sintassi: p.get() · p.reset(nuovo) · p.reset() · p.release()
cosa: `get()` dà il puntatore grezzo senza cedere la proprietà. `reset()` distrugge l’oggetto (e può prenderne un altro). `release()` rinuncia alla proprietà senza distruggere: poi il `delete` tocca a te.
cerca: unique_ptr get reset release puntatore grezzo distruggere rinunciare nullptr
livello: medio
vedi: cpp.uptr-crea

```cpp
#include <memory>
#include <print>

auto p = std::make_unique<int>(1);
int* grezzo = p.get();
std::println("{}", *grezzo);
p.reset(new int{2});
std::println("{}", *p);
p.reset();
std::println("{}", p == nullptr);
```

```uscita
1
2
true
```

## Allocare un array con unique_ptr {#uptr-array}
sintassi: auto v = std::make_unique<T[]>(n);
cosa: La specializzazione `unique_ptr<T[]>` usa `delete[]` e offre `v[i]`. Gli elementi partono a zero. Quasi sempre `std::vector` è la scelta migliore.
cerca: unique_ptr array make_unique int[] delete[] buffer dinamico dimensione runtime vector
livello: medio
vedi: cpp.new-delete

```cpp
#include <memory>
#include <print>

auto v = std::make_unique<int[]>(4);
for (int i = 0; i < 4; ++i) v[i] = i * 10;
std::println("{} {}", v[1], v[3]);
```

```uscita
10 30
```

## Gestire con unique_ptr una risorsa del C {#uptr-deleter}
sintassi: std::unique_ptr<FILE, decltype(&fclose)> f(fopen(…), fclose);
cosa: Il secondo parametro di `unique_ptr` è il deleter: la funzione da chiamare alla fine. Così `FILE*`, handle e connessioni di librerie C si chiudono da soli.
cerca: unique_ptr deleter fclose FILE custom handle libreria c raii risorsa personalizzato
livello: avanzato
vedi: cpp.memoria-raii, cpp.sqlite-apri

```cpp
#include <cstdio>
#include <memory>
#include <print>

std::unique_ptr<FILE, decltype(&fclose)> f(fopen("nota.txt", "w"), fclose);
fputs("ciao", f.get());
std::println("scritto, il file si chiude da solo");
```

```uscita
scritto, il file si chiude da solo
```

## Tenere oggetti polimorfici in un vector {#uptr-polimorfismo}
sintassi: std::vector<std::unique_ptr<Base>> oggetti;
cosa: Per classi diverse con la stessa base serve un puntatore, altrimenti si perde il tipo derivato. `unique_ptr` distrugge ogni oggetto; la base deve avere il distruttore `virtual`.
cerca: polimorfismo vector unique_ptr classe base derivata virtual distruttore collezione eterogenea
livello: medio
vedi: cpp.uptr-crea

```cpp
#include <memory>
#include <print>
#include <vector>

struct Forma { virtual ~Forma() = default; virtual double area() const = 0; };
struct Quadrato : Forma {
    double lato = 3;
    double area() const override { return lato * lato; }
};

int main() {
    std::vector<std::unique_ptr<Forma>> forme;
    forme.push_back(std::make_unique<Quadrato>());
    for (const auto& f : forme) std::println("{}", f->area());
}
```

```uscita
9
```

## Condividere un oggetto con shared_ptr {#sptr-crea}
sintassi: auto p = std::make_shared<Tipo>(argomenti…); p.use_count()
cosa: Più `shared_ptr` possono possedere lo stesso oggetto: un contatore tiene il numero di proprietari e l’oggetto muore quando scende a zero. Usalo solo quando la proprietà è davvero condivisa.
cerca: shared_ptr make_shared use_count conteggio riferimenti condiviso proprietà ref count
concetto: oggetto.conteggio-riferimenti
livello: base
vedi: cpp.wptr-lock, cpp.uptr-crea

```cpp
#include <memory>
#include <print>
#include <string>

auto a = std::make_shared<std::string>("Anna");
auto b = a;
std::println("{}", a.use_count());
b.reset();
std::println("{}", a.use_count());
```

```uscita
2
1
```

## Osservare senza possedere con weak_ptr {#wptr-lock}
sintassi: std::weak_ptr<T> debole = forte; debole.lock() · debole.expired()
cosa: Un `weak_ptr` guarda un oggetto di uno `shared_ptr` senza tenerlo in vita. `lock()` dà uno `shared_ptr` valido se l’oggetto esiste ancora, altrimenti uno vuoto.
cerca: weak_ptr lock expired osservare cache non possessivo shared_ptr scaduto
livello: medio
vedi: cpp.sptr-crea, cpp.wptr-ciclo

```cpp
#include <memory>
#include <print>

auto forte = std::make_shared<int>(42);
std::weak_ptr<int> debole = forte;
if (auto p = debole.lock()) std::println("vivo: {}", *p);
forte.reset();
std::println("scaduto: {}", debole.expired());
```

```uscita
vivo: 42
scaduto: true
```

## Evitare i cicli di shared_ptr con weak_ptr {#wptr-ciclo}
sintassi: std::weak_ptr<Nodo> genitore;
cosa: Se due oggetti si possiedono a vicenda con `shared_ptr`, il contatore non arriva mai a zero e la memoria resta. Il collegamento «verso l’alto» (figlio verso genitore) va fatto con `weak_ptr`.
cerca: ciclo riferimenti circolari memory leak weak_ptr shared_ptr genitore figlio albero
livello: avanzato
vedi: cpp.wptr-lock

```cpp
#include <memory>
#include <print>

struct Nodo {
    std::weak_ptr<Nodo> genitore;
    std::shared_ptr<Nodo> figlio;
    ~Nodo() { std::println("nodo distrutto"); }
};

int main() {
    auto radice = std::make_shared<Nodo>();
    radice->figlio = std::make_shared<Nodo>();
    radice->figlio->genitore = radice;
    std::println("{}", radice.use_count());
}
```

```uscita
1
nodo distrutto
nodo distrutto
```

## Usare new e delete (e perché evitarli) {#new-delete}
sintassi: T* p = new T{…}; delete p; · new T[n]; delete[] p;
cosa: `new` alloca sull’heap e restituisce un puntatore grezzo da liberare con `delete` (`delete[]` per gli array). Dimenticarlo o farlo due volte causa perdite e crash: preferisci `make_unique`.
cerca: new delete delete[] heap allocazione manuale leak memoria dinamica grezzo double free
livello: base
vedi: cpp.uptr-crea, cpp.memoria-raii

Mai mescolare le forme: un oggetto creato con `new[]` si libera solo con `delete[]`.

```cpp
#include <print>

int* p = new int{42};
std::println("{}", *p);
delete p;
p = nullptr;
int* v = new int[3]{1, 2, 3};
std::println("{}", v[2]);
delete[] v;
```

```uscita
42
3
```
