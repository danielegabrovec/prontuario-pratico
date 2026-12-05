---
argomento: collezioni
titolo: Liste, mappe e insiemi
intro: List, Map e Set: creare, leggere, filtrare, trasformare e ordinare.
---

## Creare una lista e aggiungere elementi {#lista}
sintassi: [a, b, c] · lista.add(x) · lista.addAll(altra)
cosa: Una lista si crea con le quadre; `add` aggiunge in fondo, `addAll` aggiunge tutti gli elementi di un’altra raccolta. Il tipo si deduce dai valori.
cerca: list array aggiungere add addAll length elementi
concetto: lista.crea
livello: base

Con `final` il riferimento non cambia ma la lista sì. Una lista `const` non si può modificare.

```dart
void main() {
  final nomi = ['Anna', 'Marco'];
  nomi.add('Giulia');
  nomi.addAll(['Luca', 'Sara']);
  print(nomi);
  print(nomi.length);
}
```

```uscita
[Anna, Marco, Giulia, Luca, Sara]
5
```

## Leggere una mappa con un valore di riserva {#mappa}
sintassi: Map<K, V> mappa = {chiave: valore}; · mappa[chiave] ?? riserva
cosa: La lettura di una chiave assente restituisce `null`, quindi il tipo del risultato è `V?`. Con `??` fornisci il valore di riserva; `containsKey` verifica la chiave.
cerca: map dizionario chiave valore containsKey null riserva hash
concetto: mappa.leggi-riserva
livello: base
vedi: dart.valore-riserva

Per scorrere la mappa usa `for (final voce in mappa.entries)`, con `voce.key` e `voce.value`.

```dart
void main() {
  final punti = <String, int>{'Anna': 12, 'Marco': 9};
  punti['Giulia'] = 15;
  print(punti['Anna']);
  print(punti['Luca']);
  print(punti['Luca'] ?? 0);
  print(punti.containsKey('Marco'));
}
```

```uscita
12
null
0
true
```

## Creare un insieme {#insieme}
sintassi: <Tipo>{a, b} · insieme.add(x) · insieme.contains(x)
cosa: Un `Set` conserva elementi senza ripetizioni. `add` ignora un valore già presente; `union`, `intersection` e `difference` danno le operazioni tra insiemi.
cerca: set insieme unici union intersection difference contains
concetto: insieme.crea
livello: base

Le graffe vuote `{}` senza tipo sono una mappa: per un insieme vuoto scrivi `<int>{}`.

```dart
void main() {
  final codici = <int>{1, 2, 2, 3};
  codici.add(3);
  codici.add(4);
  print(codici);
  print(codici.contains(2));
  print(codici.union({9}).length);
}
```

```uscita
{1, 2, 3, 4}
true
5
```

## Filtrare gli elementi {#filtra}
sintassi: raccolta.where((x) => condizione).toList()
cosa: `where` tiene gli elementi per cui la condizione è vera e restituisce un `Iterable`; `toList()` lo trasforma in una lista.
cerca: filter selezionare where condizione iterable tenere
concetto: lista.filtra
livello: medio
vedi: dart.trasforma

`where` è pigro: senza `toList()` il filtro non viene calcolato finché non scorri il risultato.

```dart
void main() {
  final numeri = [1, 2, 3, 4, 5, 6];
  final pari = numeri.where((n) => n.isEven).toList();
  print(pari);
}
```

```uscita
[2, 4, 6]
```

## Trasformare ogni elemento {#trasforma}
sintassi: raccolta.map((x) => nuovoValore).toList()
cosa: `map` applica una funzione a ogni elemento e produce un nuovo `Iterable`; `toList()` lo materializza in una lista.
cerca: map trasformare applicare ogni elemento convertire iterable
concetto: lista.trasforma
livello: medio
vedi: dart.filtra

Non confondere il metodo `map` con il tipo `Map`: sono cose diverse.

```dart
void main() {
  final prezzi = [10, 20, 30];
  final scontati = prezzi.map((p) => p * 0.5).toList();
  print(scontati);
}
```

```uscita
[5.0, 10.0, 15.0]
```

## Ordinare una lista {#ordina}
sintassi: lista.sort() · lista.sort((a, b) => a.compareTo(b))
cosa: `sort` ordina la lista sul posto, con l’ordine naturale o con una funzione di confronto che restituisce un intero. Non restituisce niente: modifica la lista.
cerca: sort ordinare comparatore compareTo copia spread
concetto: lista.ordina
livello: medio

Per una copia ordinata duplica prima la lista con `[...nomi]`. L’ordinamento non è garantito stabile.

```dart
void main() {
  final nomi = ['Marco', 'Anna', 'Giulia'];
  final copia = [...nomi]..sort();
  print(copia);
  nomi.sort((a, b) => a.length.compareTo(b.length));
  print(nomi);
}
```

```uscita
[Anna, Giulia, Marco]
[Anna, Marco, Giulia]
```
