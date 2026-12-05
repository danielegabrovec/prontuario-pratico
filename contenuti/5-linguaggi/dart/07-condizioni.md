---
argomento: condizioni
titolo: Condizioni
intro: if/else, switch come espressione, ternario e pattern.
---

## Scegliere tra più condizioni {#if-else}
sintassi: if (…) { … } else if (…) { … } else { … }
cosa: Valuta le condizioni in ordine ed esegue il primo blocco vero. La condizione deve essere un `bool`.
cerca: if else condizione ramo alternativa controllo flusso
concetto: condizione.catena
livello: base

In Dart `0`, `''` e `null` non valgono come falso: confronta sempre in modo esplicito.

```dart
void main() {
  final voto = 24;
  if (voto >= 28) {
    print('ottimo');
  } else if (voto >= 18) {
    print('sufficiente');
  } else {
    print('insufficiente');
  }
}
```

```uscita
sufficiente
```

## Scegliere in base a un valore con switch {#switch-espressione}
sintassi: switch (valore) { caso => risultato, _ => riserva }
cosa: Lo `switch` come espressione restituisce un valore. Ogni caso termina con `=>`, non serve `break`, e `_` copre tutto il resto.
cerca: switch espressione casi match default pattern esaustivo
concetto: condizione.switch
livello: medio
da: Dart 3.0

Con enum e classi `sealed` il compilatore verifica che ogni caso sia coperto.

```dart
void main() {
  final stato = 404;
  final messaggio = switch (stato) {
    200 || 201 => 'riuscito',
    404 => 'non trovato',
    _ => 'altro',
  };
  print(messaggio);
}
```

```uscita
non trovato
```

## Scegliere un valore in una riga {#ternario}
sintassi: condizione ? seVero : seFalso
cosa: L’operatore ternario sceglie tra due valori in base a una condizione, dentro un’espressione.
cerca: ternario operatore condizionale inline if espressione
concetto: operatore.ternario
livello: base
vedi: dart.valore-riserva

Per un valore che può essere `null` usa `??`; per più di due scelte lo `switch` come espressione.

```dart
void main() {
  final eta = 20;
  print(eta >= 18 ? 'maggiorenne' : 'minorenne');
}
```

```uscita
maggiorenne
```

## Scegliere in base alla forma del valore {#pattern}
sintassi: if (valore case pattern) { … }
cosa: Un pattern controlla la forma di un valore ed estrae i pezzi in nuove variabili: liste, record e oggetti si scompongono direttamente.
cerca: pattern matching destrutturazione case record lista
concetto: condizione.pattern-matching
livello: avanzato
da: Dart 3.0

Il pattern `[final a, final b]` richiede una lista di esattamente due elementi.

```dart
void main() {
  final dati = [1, 2];
  if (dati case [final a, final b]) {
    print(a + b);
  }
  final (nome, eta) = ('Anna', 31);
  print('$nome $eta');
}
```

```uscita
3
Anna 31
```
