---
argomento: operatori
titolo: Operatori
intro: Calcoli, confronti, logica, bit, ternario e instanceof con pattern.
---

## Fare calcoli con gli operatori aritmetici {#op-aritmetici}
sintassi: + - * / %
cosa: Somma, sottrazione, moltiplicazione, divisione e resto. Il risultato ha il tipo più largo tra i due operandi: `int` con `int`, `double` appena uno è decimale.
cerca: somma sottrazione moltiplicazione divisione calcoli aritmetica operatori matematici
concetto: operatore.aritmetici
livello: base

```java
int a = 7, b = 2;
System.out.println(a + b);
System.out.println(a * b);
System.out.println(a / (double) b);
System.out.println(a - b * 3);
```

```uscita
9
14
3.5
1
```

## Dividere due interi {#op-divisione-intera}
sintassi: intero / intero
cosa: Se entrambi gli operandi sono interi, il risultato è intero e la parte decimale si perde: `7 / 2` fa `3`. Converti uno dei due in `double` per ottenere `3.5`.
cerca: divisione intera troncamento decimali perde risultato sbagliato double cast
livello: base
vedi: java.op-divisione-zero, java.cast-numerici

```java
int totale = 7;
int persone = 2;
System.out.println(totale / persone);
System.out.println(totale / 2.0);
System.out.println((double) totale / persone);
```

```uscita
3
3.5
3.5
```

## Dividere per zero {#op-divisione-zero}
sintassi: intero / 0 · decimale / 0
cosa: La divisione intera per zero lancia `ArithmeticException`. Con i decimali non c’è errore: il risultato è `Infinity` oppure `NaN`.
cerca: zero divisione arithmeticexception infinity nan by zero errore
livello: base
vedi: java.op-divisione-intera

```java
int zero = 0;
System.out.println(5.0 / zero);
System.out.println(0.0 / zero);
try {
    System.out.println(5 / zero);
} catch (ArithmeticException e) {
    System.out.println(e.getMessage());
}
```

```uscita
Infinity
NaN
/ by zero
```

## Calcolare il resto di una divisione {#op-resto}
sintassi: a % b
cosa: Restituisce il resto della divisione. Con un dividendo negativo anche il resto è negativo: `-7 % 3` vale `-1`. Per un risultato sempre positivo usa `Math.floorMod`.
cerca: modulo resto percentuale remainder floormod negativo
concetto: operatore.resto
livello: base
vedi: java.op-pari

```java
System.out.println(17 % 5);
System.out.println(-7 % 3);
System.out.println(Math.floorMod(-7, 3));
```

```uscita
2
-1
2
```

## Verificare se un numero è pari {#op-pari}
sintassi: numero % 2 == 0
cosa: Un numero è pari se il resto della divisione per 2 è zero. Per i dispari confronta con `!= 0`: con i negativi `% 2 == 1` darebbe un risultato sbagliato.
cerca: pari dispari even odd resto due controllo
concetto: numero.pari-dispari
livello: base
vedi: java.op-resto

```java
int numero = 12;
System.out.println(numero % 2 == 0);
System.out.println(-3 % 2 != 0);
```

```uscita
true
true
```

## Aumentare o modificare una variabile {#op-incrementa}
sintassi: i++ · i-- · a += b
cosa: `++` e `--` aumentano o diminuiscono di uno. Le assegnazioni composte (`+=`, `-=`, `*=`, `/=`) applicano l’operazione e salvano il risultato.
cerca: incremento decremento ++ -- += assegnazione composta contatore
concetto: operatore.incrementa
livello: base

Scritto prima della variabile (`++i`) incrementa e poi restituisce il valore; dopo (`i++`) restituisce il vecchio valore.

```java
int i = 5;
i++;
i += 10;
int prima = i++;
System.out.println(prima + " " + i);
```

```uscita
16 17
```

## Confrontare due numeri {#op-confronto}
sintassi: == != < <= > >=
cosa: Producono un `boolean`. Sui tipi primitivi `==` confronta i valori. Il confronto a catena `1 < x < 10` non esiste: scrivi `x > 1 && x < 10`.
cerca: confronto maggiore minore uguale diverso boolean catena intervallo
concetto: operatore.confronto
livello: base
vedi: java.op-equals

```java
int x = 5;
System.out.println(x == 5);
System.out.println(x != 5);
System.out.println(x >= 3 && x < 10);
```

```uscita
true
false
true
```

## Confrontare oggetti con equals {#op-equals}
sintassi: a.equals(b) · Objects.equals(a, b)
cosa: Sugli oggetti `==` confronta i riferimenti (se è lo stesso oggetto), `equals` il contenuto. Per i testi usa sempre `equals`; `Objects.equals` regge anche `null`.
cerca: equals == stringhe contenuto riferimento identità confronto string objects.equals
concetto: operatore.uguaglianza-profonda
livello: base
vedi: java.op-confronto, java.oggetto-equals-hashcode
ex: pl:java/java-flusso-funzioni#5

Anche con `Integer` grandi `==` può dare `false`: confronta con `equals`.

```java
import java.util.Objects;

String a = new String("Anna");
String b = new String("Anna");
System.out.println(a == b);
System.out.println(a.equals(b));
System.out.println(Objects.equals(a, null));
```

```uscita
false
true
false
```

## Combinare condizioni con && || ! {#op-logici}
sintassi: a && b · a || b · !a
cosa: `&&` è vero se lo sono entrambe, `||` se almeno una, `!` inverte. Si valutano da sinistra e si fermano appena il risultato è noto: il secondo operando può non essere calcolato.
cerca: and or not logici cortocircuito booleani combinare condizioni
concetto: operatore.logici
livello: base

Il cortocircuito permette di scrivere `testo != null && testo.length() > 0`.

```java
String testo = null;
boolean valido = testo != null && testo.length() > 0;
int eta = 20;
System.out.println(valido);
System.out.println(eta >= 18 || eta < 0);
System.out.println(!(eta > 30));
```

```uscita
false
true
true
```

## Lavorare sui bit {#op-bit}
sintassi: & | ^ ~ << >> >>>
cosa: `&`, `|`, `^` e `~` operano bit per bit su interi; `<<` e `>>` spostano i bit a sinistra e a destra, `>>>` sposta senza considerare il segno.
cerca: bit and or xor shift maschera flag binario operatori bitwise
concetto: operatore.bit
livello: medio

```java
int a = 0b1100;
int b = 0b1010;
System.out.println(a & b);
System.out.println(a | b);
System.out.println(a ^ b);
System.out.println(1 << 3);
System.out.println(Integer.toBinaryString(a >> 2));
```

```uscita
8
14
6
8
11
```

## Scegliere un valore in una riga {#op-ternario}
sintassi: condizione ? valoreSe : valoreAltrimenti
cosa: L’operatore ternario è un `if … else` che produce un valore. Va bene per scelte semplici; con più livelli annidati diventa illeggibile.
cerca: ternario condizione operatore if else una riga espressione condizionale
concetto: operatore.ternario
livello: base

```java
int eta = 17;
String stato = eta >= 18 ? "maggiorenne" : "minorenne";
System.out.println(stato);
```

```uscita
minorenne
```

## Controllare il tipo con instanceof {#op-instanceof}
sintassi: oggetto instanceof Tipo nome
cosa: Verifica se un oggetto è di un dato tipo. Con il pattern (`instanceof String testo`) la variabile `testo` è già pronta, senza cast, dentro l’`if`.
cerca: instanceof tipo pattern matching cast verificare classe istanza
concetto: oggetto.istanza-di
livello: medio
da: Java 16
vedi: java.switch-pattern

`instanceof` è `false` per `null`.

```java
Object valore = "Anna";
if (valore instanceof String testo && testo.length() > 2) {
    System.out.println(testo.toUpperCase());
}
Object numero = 42;
System.out.println(numero instanceof String);
```

```uscita
ANNA
false
```
