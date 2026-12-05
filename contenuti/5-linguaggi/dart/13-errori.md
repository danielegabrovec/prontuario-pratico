---
argomento: errori
titolo: Errori ed eccezioni
intro: try/on/catch, throw, finally ed eccezioni proprie.
---

## Gestire un’eccezione {#try-catch}
sintassi: try { … } on Tipo catch (e) { … }
cosa: Se il codice nel `try` lancia un oggetto del tipo indicato da `on`, l’esecuzione passa a quel blocco; dopo il blocco il programma continua.
cerca: try catch on exception errore gestire intercettare
concetto: errore.cattura
livello: base
vedi: dart.throw

Un `catch` senza `on` prende qualunque oggetto lanciato; `catch (e, stack)` dà anche lo stack delle chiamate.

```dart
void main() {
  try {
    print(int.parse('abc'));
  } on FormatException {
    print('Non è un numero');
  }
  print('il programma continua');
}
```

```uscita
Non è un numero
il programma continua
```

## Lanciare un’eccezione {#throw}
sintassi: throw Tipo(argomenti)
cosa: `throw` interrompe la funzione e passa l’errore al chiamante. Per i parametri sbagliati si usa `ArgumentError`, per uno stato non valido `StateError`.
cerca: throw lanciare sollevare ArgumentError StateError errore
concetto: errore.lancia
livello: base
vedi: dart.try-catch

Dart non ha eccezioni controllate: nessuna dichiarazione `throws`. Si lancia `Exception` per le condizioni gestibili e `Error` per i bug.

```dart
void verifica(int eta) {
  if (eta < 0) {
    throw ArgumentError('Età negativa');
  }
}

void main() {
  try {
    verifica(-1);
  } on ArgumentError catch (e) {
    print(e.message);
  }
}
```

```uscita
Età negativa
```

## Eseguire sempre una pulizia con finally {#finally}
sintassi: try { … } finally { … }
cosa: Il blocco `finally` si esegue sempre: dopo il `try` riuscito, dopo un `catch` e anche se l’errore non viene gestito.
cerca: finally pulizia chiudere risorsa cleanup sempre
concetto: errore.finalmente
livello: medio

Non esiste una chiusura automatica come il `with` di Python: file e connessioni si chiudono in `finally`.

```dart
void main() {
  final lista = [1, 2, 3];
  try {
    print(lista[5]);
  } on RangeError {
    print('posizione fuori dalla lista');
  } finally {
    print('operazione conclusa');
  }
}
```

```uscita
posizione fuori dalla lista
operazione conclusa
```

## Definire un’eccezione personalizzata {#eccezione-propria}
sintassi: class MioErrore implements Exception { … }
cosa: Una classe che implementa `Exception` dà all’errore un nome e dati propri, da catturare con `on`. Ridefinisci `toString` per il messaggio.
cerca: eccezione personalizzata custom exception implements toString
concetto: errore.personalizzato
livello: medio

Così `print(e)` mostra un messaggio chiaro invece di `Instance of`.

```dart
class ContattoNonTrovato implements Exception {
  final String nome;
  ContattoNonTrovato(this.nome);

  @override
  String toString() => 'Contatto non trovato: $nome';
}

void main() {
  try {
    throw ContattoNonTrovato('Luca Ferri');
  } on ContattoNonTrovato catch (e) {
    print(e);
  }
}
```

```uscita
Contatto non trovato: Luca Ferri
```
