---
argomento: operatori
titolo: Operatori
intro: Aritmetica, confronti, operatori logici, bit, ternario e un cenno al sovraccarico.
---

## Fare calcoli con gli operatori aritmetici {#op-aritmetici}
sintassi: a + b · a - b · a * b · a / b
cosa: Somma, sottrazione, moltiplicazione e divisione. Con due interi `/` fa la divisione intera e scarta i decimali.
cerca: somma sottrazione moltiplicazione divisione calcoli matematica aritmetica
concetto: operatore.aritmetici
livello: base
vedi: cpp.op-divisione-intera

```cpp
#include <print>

int a = 7;
int b = 2;
std::println("{} {} {} {}", a + b, a - b, a * b, a / b);
```

```uscita
9 5 14 3
```

## Evitare la divisione intera per sbaglio {#op-divisione-intera}
sintassi: static_cast<double>(a) / b
cosa: Se entrambi gli operandi sono interi, `7 / 2` vale `3`. Per ottenere `3.5` uno dei due deve essere `double`.
cerca: divisione intera decimali troncamento double cast risultato sbagliato
livello: base

Dividere per zero tra interi è comportamento indefinito; tra `double` dà infinito.

```cpp
#include <print>

int tot = 7;
int n = 2;
std::println("{}", tot / n);
std::println("{}", static_cast<double>(tot) / n);
std::println("{}", tot / 2.0);
```

```uscita
3
3.5
3.5
```

## Calcolare il resto di una divisione {#op-resto}
sintassi: a % b
cosa: L’operatore `%` restituisce il resto della divisione tra interi. Con un dividendo negativo il resto è negativo.
cerca: modulo resto percentuale pari dispari divisibile modulus
concetto: operatore.resto
livello: base
vedi: cpp.op-pari-dispari

```cpp
#include <print>

std::println("{}", 17 % 5);
std::println("{}", -17 % 5);
```

```uscita
2
-2
```

## Verificare se un numero è pari {#op-pari-dispari}
sintassi: n % 2 == 0
cosa: Un intero è pari quando il resto della divisione per 2 è zero. Confronta con `== 0`, non con `== 1`, perché i negativi dispari danno `-1`.
cerca: pari dispari even odd resto divisibile
concetto: numero.pari-dispari
livello: base

```cpp
#include <print>

for (int n : {4, 7, -3}) {
    std::println("{} pari: {}", n, n % 2 == 0);
}
```

```uscita
4 pari: true
7 pari: false
-3 pari: false
```

## Aumentare o diminuire una variabile {#op-incrementa}
sintassi: ++i · i++ · i += n · i -= n
cosa: `++` e `--` aumentano e diminuiscono di uno; `+=`, `-=`, `*=`, `/=` modificano la variabile con un’operazione. Il prefisso `++i` restituisce il valore nuovo, il suffisso `i++` quello vecchio.
cerca: incremento decremento ++ -- += assegnazione composta prefisso suffisso
concetto: operatore.incrementa
livello: base

Nei cicli preferisci `++i`: per gli iteratori evita una copia.

```cpp
#include <print>

int i = 5;
int vecchio = i++;
std::println("{} {}", vecchio, i);
i += 10;
std::println("{}", i);
```

```uscita
5 6
16
```

## Confrontare due valori {#op-confronto}
sintassi: a == b · a != b · a < b · a <= b · a > b · a >= b
cosa: Gli operatori di confronto restituiscono un `bool`. L’uguaglianza è `==`: un solo `=` assegna e non confronta.
cerca: uguale diverso maggiore minore confronto == != comparison
concetto: operatore.confronto
livello: base

`std::string` si confronta con `==` come un numero. Un `char*` invece confronterebbe gli indirizzi.

```cpp
#include <print>
#include <string>

std::string a = "Anna";
std::println("{}", a == "Anna");
std::println("{}", 3 != 4);
std::println("{}", 5 >= 6);
```

```uscita
true
true
false
```

## Confrontare con l’operatore astronave {#op-spaceship}
sintassi: a <=> b
cosa: `<=>` confronta in un colpo solo e restituisce un valore negativo, zero o positivo. Il compilatore ricava da esso tutti gli altri confronti.
cerca: spaceship astronave three-way comparison <=> compare ordinamento strong_ordering
livello: avanzato
da: C++20

Un `auto operator<=>(const T&) const = default;` confronta tutti i membri in ordine di dichiarazione.

```cpp
#include <compare>
#include <print>

auto r = (3 <=> 5);
std::println("{} {} {}", std::is_lt(r), std::is_eq(r), std::is_gt(r));
std::println("{}", std::is_eq(2 <=> 2));
```

```uscita
true false false
true
```

## Confrontare il contenuto di due strutture {#op-uguaglianza-struct}
sintassi: bool operator==(const T&) const = default;
cosa: Dichiarando `operator==` con `= default`, il compilatore confronta tutti i membri uno per uno. Dà un confronto per valore, senza scrivere il codice.
cerca: uguaglianza struct operator== default confrontare oggetti membri equality
concetto: oggetto.uguaglianza
livello: medio
da: C++20

```cpp
#include <print>
#include <string>

struct Contatto {
    std::string nome;
    int eta;
    bool operator==(const Contatto&) const = default;
};

int main() {
    Contatto a{"Anna", 34};
    Contatto b{"Anna", 34};
    std::println("{}", a == b);
}
```

```uscita
true
```

## Combinare condizioni con && || ! {#op-logici}
sintassi: a && b · a || b · !a
cosa: `&&` è vero se lo sono entrambi, `||` se lo è almeno uno, `!` inverte. La valutazione è in cortocircuito: l’operando di destra si calcola solo se serve.
cerca: and or not logici booleani cortocircuito short circuit && || condizioni
concetto: operatore.logici
livello: base

Esistono anche le parole `and`, `or` e `not`, equivalenti ai simboli.

```cpp
#include <print>

int eta = 20;
bool socio = false;
std::println("{}", eta >= 18 && socio);
std::println("{}", eta >= 18 || socio);
std::println("{}", !socio);
```

```uscita
false
true
true
```

## Lavorare sui bit {#op-bit}
sintassi: a & b · a | b · a ^ b · ~a · a << n · a >> n
cosa: Operazioni bit a bit: AND, OR, XOR, NOT e scorrimenti. `1 << n` produce una maschera con il solo bit `n` acceso.
cerca: bit maschera shift and or xor flag bitwise binario bitset
concetto: operatore.bit
livello: medio

Con `std::bitset<8>` stampi un numero in binario.

```cpp
#include <bitset>
#include <print>

unsigned flag = 0b0101;
flag |= 1u << 1;
std::println("{}", std::bitset<4>(flag).to_string());
std::println("{}", (flag & (1u << 2)) != 0);
```

```uscita
0111
true
```

## Scegliere un valore in una riga {#op-ternario}
sintassi: condizione ? valoreSeVero : valoreSeFalso
cosa: L’operatore ternario è un `if` che produce un valore. I due rami devono avere un tipo compatibile.
cerca: ternario condizionale inline if else operatore ?: scelta
concetto: operatore.ternario
livello: base

Non annidare più di un ternario: diventa illeggibile.

```cpp
#include <print>
#include <string>

int eta = 17;
std::string stato = eta >= 18 ? "maggiorenne" : "minorenne";
std::println("{}", stato);
```

```uscita
minorenne
```

## Sovraccaricare un operatore {#op-sovraccarico}
sintassi: Tipo operator+(const Tipo& a, const Tipo& b)
cosa: Per un tipo tuo puoi definire il significato di `+`, `==`, `<<` e altri operatori scrivendo una funzione che si chiama `operator` seguito dal simbolo.
cerca: overload operator sovraccarico operatori personalizzati operator+ classe
livello: medio
vedi: cpp.oggetto-operator-stampa

```cpp
#include <print>

struct Punto { int x; int y; };

Punto operator+(const Punto& a, const Punto& b) {
    return {a.x + b.x, a.y + b.y};
}

int main() {
    Punto p = Punto{1, 2} + Punto{3, 4};
    std::println("{} {}", p.x, p.y);
}
```

```uscita
4 6
```
