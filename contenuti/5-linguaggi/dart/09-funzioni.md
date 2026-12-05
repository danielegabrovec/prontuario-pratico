---
argomento: funzioni
titolo: Funzioni
intro: Tipi, parametri nominati e facoltativi, funzioni anonime e funzioni come argomenti.
---

## Definire una funzione {#funzione}
sintassi: Tipo nome(Tipo a, Tipo b) { return …; } · Tipo nome(…) => espressione;
cosa: Una funzione dichiara il tipo di ritorno e dei parametri. Con una sola espressione si abbrevia con `=>`.
cerca: function return parametri tipo ritorno freccia void
concetto: funzione.definisci
livello: base

Una funzione senza valore di ritorno dichiara `void`.

```dart
int somma(int a, int b) {
  return a + b;
}

double area(double base, double altezza) => base * altezza;

void main() {
  print(somma(2, 3));
  print(area(4, 3));
}
```

```uscita
5
12.0
```

## Passare gli argomenti per nome {#nominati}
sintassi: void f({required Tipo a, Tipo b = valore})
cosa: I parametri tra graffe si passano per nome, in qualunque ordine. Sono facoltativi se hanno un valore predefinito o un tipo con `?`; altrimenti vanno marcati `required`.
cerca: named parameters required argomenti nominati graffe
concetto: funzione.parametri-nominati
livello: base

È lo stile usato dai widget di Flutter: le chiamate restano leggibili anche con molti parametri.

```dart
String saluto({required String nome, String formula = 'Ciao'}) {
  return '$formula, $nome!';
}

void main() {
  print(saluto(nome: 'Anna'));
  print(saluto(formula: 'Buongiorno', nome: 'Marco'));
}
```

```uscita
Ciao, Anna!
Buongiorno, Marco!
```

## Dare un valore predefinito a un parametro {#facoltativi}
sintassi: void f(Tipo a, [Tipo b = valore])
cosa: I parametri posizionali tra quadre sono facoltativi e si passano per posizione. Se la chiamata li omette vale il valore predefinito.
cerca: default opzionale parametro facoltativo posizionale quadre
concetto: funzione.parametri-predefiniti
livello: medio
vedi: dart.nominati

I facoltativi stanno alla fine dell’elenco. Un parametro facoltativo senza predefinito deve avere un tipo con `?`.

```dart
int potenza(int base, [int esponente = 2]) {
  var risultato = 1;
  for (var i = 0; i < esponente; i++) {
    risultato *= base;
  }
  return risultato;
}

void main() {
  print(potenza(3));
  print(potenza(2, 10));
}
```

```uscita
9
1024
```

## Scrivere una funzione anonima {#anonima}
sintassi: (Tipo a) => espressione · (Tipo a) { … }
cosa: Una funzione senza nome si può assegnare a una variabile o passare a un’altra funzione. È un oggetto come gli altri e ricorda le variabili intorno a sé.
cerca: lambda closure funzione freccia anonima callback chiusura
concetto: funzione.anonima
livello: base
vedi: dart.passa-funzione

Il tipo di una funzione si scrive `int Function(int)`.

```dart
void main() {
  final raddoppia = (int n) => n * 2;
  print(raddoppia(21));
  [1, 2, 3].forEach((n) => print(n * n));
}
```

```uscita
42
1
4
9
```

## Passare una funzione come argomento {#passa-funzione}
sintassi: Tipo f(Tipo x, Tipo Function(Tipo) operazione)
cosa: Un parametro può avere un tipo funzione: la chiamata passa il comportamento da eseguire, come in `map`, `where` e `sort`.
cerca: callback higher order funzione parametro function tipo funzione
concetto: funzione.passa-funzione
livello: medio
vedi: dart.anonima

Puoi passare anche una funzione già definita, per nome e senza parentesi: `applica(5, quadrato)`.

```dart
int applica(int valore, int Function(int) operazione) {
  return operazione(valore);
}

void main() {
  print(applica(5, (n) => n + 1));
  print(applica(5, (n) => n * n));
}
```

```uscita
6
25
```
