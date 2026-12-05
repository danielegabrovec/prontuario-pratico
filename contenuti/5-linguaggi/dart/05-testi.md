---
argomento: testi
titolo: Testi (stringhe)
intro: Interpolazione, lunghezza, ricerca, divisione e sostituzione.
---

## Inserire valori in un testo {#interpola}
sintassi: 'testo $variabile ${espressione}'
cosa: In un testo tra apici `$nome` inserisce una variabile e `${…}` qualunque espressione. Un testo con prefisso `r` non interpola.
cerca: interpolazione variabile template dollaro formattare concatenare
concetto: testo.interpola
livello: base

Dopo `$` serve un nome semplice: per proprietà e calcoli usa le graffe, come in `${punti * 2}`.

```dart
void main() {
  final nome = 'Anna';
  final punti = 12;
  print('Ciao $nome, hai $punti punti');
  print('Doppio: ${punti * 2}');
  print('Prezzo: ${(9.5).toStringAsFixed(2)} euro');
}
```

```uscita
Ciao Anna, hai 12 punti
Doppio: 24
Prezzo: 9.50 euro
```

## Contare i caratteri di un testo {#lunghezza}
sintassi: testo.length · testo.isEmpty
cosa: `length` restituisce il numero di unità del testo; `isEmpty` e `isNotEmpty` verificano se è vuoto.
cerca: lunghezza length vuoto isEmpty caratteri contare
concetto: testo.lunghezza
livello: medio

`length` conta unità UTF-16, non caratteri visibili: per emoji e lettere composte usa il pacchetto `characters`.

```dart
void main() {
  final saluto = 'Ciao, mondo';
  print(saluto.length);
  print(saluto.isEmpty);
  print(''.isNotEmpty);
}
```

```uscita
11
false
false
```

## Verificare se un testo ne contiene un altro {#contiene}
sintassi: testo.contains(cerca) · startsWith · endsWith
cosa: `contains` verifica che un testo compaia dentro un altro; `startsWith` e `endsWith` guardano solo l’inizio e la fine. Distinguono maiuscole e minuscole.
cerca: sottostringa includes inizia finisce indexOf cercare
concetto: testo.contiene
livello: base

`indexOf` restituisce la posizione, oppure `-1` se non trova nulla.

```dart
void main() {
  final email = 'anna@example.com';
  print(email.contains('@'));
  print(email.startsWith('anna'));
  print(email.endsWith('.org'));
}
```

```uscita
true
true
false
```

## Dividere un testo in parti {#dividi}
sintassi: testo.split(separatore)
cosa: Spezza il testo a ogni separatore e restituisce una lista di testi.
cerca: split separare tokenizzare csv spezzare lista
concetto: testo.dividi
livello: base
vedi: dart.unisci

Il separatore può essere anche un’espressione regolare: `riga.split(RegExp(r'\s+'))`.

```dart
void main() {
  final riga = 'Anna,Marco,Giulia';
  final nomi = riga.split(',');
  print(nomi.length);
  print(nomi[1]);
}
```

```uscita
3
Marco
```

## Unire gli elementi con un separatore {#unisci}
sintassi: elenco.join(separatore)
cosa: Concatena gli elementi di una lista o di un qualunque `Iterable` in un solo testo, con il separatore tra uno e l’altro.
cerca: join concatenare lista testo separatore unire
concetto: testo.unisci-lista
livello: base
vedi: dart.dividi

Senza argomento il separatore è il testo vuoto.

```dart
void main() {
  final nomi = ['Anna', 'Marco', 'Giulia'];
  print(nomi.join(' - '));
}
```

```uscita
Anna - Marco - Giulia
```

## Sostituire una parte di un testo {#sostituisci}
sintassi: testo.replaceAll(cerca, nuovo) · replaceFirst
cosa: `replaceAll` sostituisce tutte le occorrenze, `replaceFirst` solo la prima. I testi in Dart non si modificano: ottieni un testo nuovo.
cerca: replace cambiare rimpiazzare regexp immutabile
concetto: testo.sostituisci
livello: base

Il primo argomento può essere un `RegExp`; per sostituzioni calcolate usa `replaceAllMapped`.

```dart
void main() {
  final testo = 'rosso e rosso';
  print(testo.replaceAll('rosso', 'blu'));
  print(testo.replaceFirst('rosso', 'verde'));
}
```

```uscita
blu e blu
verde e rosso
```
