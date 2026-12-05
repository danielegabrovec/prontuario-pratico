---
argomento: variabili
titolo: Variabili, costanti e null safety
intro: Dichiarare, convertire e gestire i valori che possono mancare.
---

## Dichiarare una variabile {#variabile}
sintassi: var nome = valore; · Tipo nome = valore;
cosa: Con `var` il tipo viene dedotto dal valore iniziale e da quel momento resta fisso; con il tipo esplicito lo scrivi tu.
cerca: var int double string bool inferenza tipo dedotto dichiarare
concetto: variabile.dichiara
livello: base

`var` non è `dynamic`: assegnare un numero a una variabile dedotta come `String` è un errore di compilazione.

```dart
void main() {
  var nome = 'Anna';
  int eta = 31;
  double altezza = 1.68;
  bool attiva = true;
  print('$nome $eta $altezza $attiva');
}
```

```uscita
Anna 31 1.68 true
```

## Dichiarare una costante {#costante}
sintassi: final nome = valore; · const nome = valore;
cosa: `final` si assegna una sola volta, anche a runtime; `const` richiede un valore noto alla compilazione. Una lista `const` è immutabile, una `final` si può ancora modificare.
cerca: final const immutabile costante compilazione valore fisso
concetto: variabile.costante
livello: base

Chiamare `add` su una lista `const` lancia un errore in esecuzione.

```dart
void main() {
  const iva = 0.22;
  final adesso = DateTime.now();
  final nomi = <String>['Anna'];
  nomi.add('Marco');
  print('$iva ${nomi.length} ${adesso.year > 2000}');
}
```

```uscita
0.22 2 true
```

## Convertire un testo in numero {#testo-in-numero}
sintassi: int.tryParse(testo) · int.parse(testo) · double.parse(testo)
cosa: `tryParse` restituisce `null` se il testo non è valido; `parse` lancia una `FormatException`. Con `radix` leggi altre basi.
cerca: parse tryParse convertire stringa numero formatexception radix
concetto: variabile.testo-in-numero
livello: medio
vedi: dart.nullable

Con `tryParse` il risultato è `int?`: controllalo o dagli un valore di riserva con `??`.

```dart
void main() {
  print(int.tryParse('42'));
  print(int.tryParse('abc'));
  print(double.parse('3.5') + 1);
  print(int.parse('ff', radix: 16));
}
```

```uscita
42
null
4.5
255
```

## Rappresentare un valore che manca {#nullable}
sintassi: Tipo? nome; · nome?.metodo()
cosa: Con la null safety un tipo non ammette `null`, a meno che termini con `?`. L’operatore `?.` accede al membro solo se il valore non è `null`.
cerca: null safety nullable opzionale null operatore punto interrogativo
concetto: variabile.nullo
livello: base
vedi: dart.valore-riserva

L’operatore `!` forza il valore non nullo e lancia un errore se invece è `null`: usalo solo quando ne sei certo.

```dart
int? lunghezza(String? testo) => testo?.length;

void main() {
  String? soprannome;
  print(soprannome);
  print(lunghezza(soprannome));
  soprannome = 'Annina';
  print(lunghezza(soprannome));
}
```

```uscita
null
null
6
```

## Usare un valore di riserva {#valore-riserva}
sintassi: valore ?? riserva · variabile ??= valore
cosa: `??` restituisce il primo operando se non è `null`, altrimenti il secondo. `??=` assegna alla variabile solo quando vale `null`.
cerca: default predefinito coalescenza null fallback assegnazione condizionale
concetto: variabile.valore-riserva
livello: base
vedi: dart.nullable

Non genera errori né avvisi: è il modo normale di dare un default a un tipo con `?`.

```dart
void main() {
  String? citta;
  print(citta ?? 'sconosciuta');
  citta ??= 'Roma';
  print(citta);
}
```

```uscita
sconosciuta
Roma
```
