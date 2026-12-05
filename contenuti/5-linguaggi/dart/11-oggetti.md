---
argomento: oggetti
titolo: Classi, enum e record
intro: Classi con costruttore, getter, ereditarietà, enumerazioni e record.
---

## Definire una classe con un costruttore {#classe}
sintassi: class Nome { final Tipo campo; Nome(this.campo); }
cosa: Una classe raggruppa dati e metodi. Il costruttore con `this.campo` assegna il parametro direttamente al campo; per creare un oggetto non serve `new`.
cerca: class costruttore this campo metodo oggetto istanza
concetto: oggetto.classe
livello: base
vedi: dart.getter

Un campo `final` si assegna una sola volta: rende l’oggetto immutabile se lo sono tutti i suoi campi.

```dart
class Contatto {
  final String nome;
  final String email;

  Contatto(this.nome, this.email);

  String descrizione() => '$nome <$email>';
}

void main() {
  final c = Contatto('Anna Bianchi', 'anna@example.com');
  print(c.descrizione());
}
```

```uscita
Anna Bianchi <anna@example.com>
```

## Calcolare un valore con un getter {#getter}
sintassi: Tipo get nome => espressione; · set nome(Tipo v) { … }
cosa: Un getter si legge come un campo ma esegue codice a ogni lettura. Per scrivere esiste il `set` corrispondente.
cerca: getter setter proprietà calcolata accessori privato underscore
concetto: oggetto.proprieta
livello: medio

In Dart la privacy è per file: un nome che inizia con `_` non è visibile fuori dalla libreria.

```dart
class Rettangolo {
  final double base;
  final double altezza;

  Rettangolo(this.base, this.altezza);

  double get area => base * altezza;
}

void main() {
  final r = Rettangolo(4, 3);
  print(r.area);
}
```

```uscita
12.0
```

## Estendere una classe {#eredita}
sintassi: class Figlia extends Madre { @override … }
cosa: `extends` eredita campi e metodi da una sola madre; `@override` marca il metodo ridefinito. `super.metodo()` richiama la versione della madre.
cerca: ereditarietà extends override super sottoclasse implements mixin
concetto: oggetto.eredita
livello: medio

Ogni classe definisce anche un’interfaccia implicita: con `implements` la rispetti senza ereditare codice.

```dart
class Animale {
  String verso() => '...';
}

class Cane extends Animale {
  @override
  String verso() => 'bau';
}

void main() {
  print(Cane().verso());
}
```

```uscita
bau
```

## Definire un’enumerazione {#enum}
sintassi: enum Nome { valore1, valore2 }
cosa: Un’enum definisce un elenco chiuso di valori. Ogni valore ha `name` e `index`; `values` li elenca tutti.
cerca: enum enumerazione valori fissi costanti name index values
concetto: variabile.enumerazione
livello: medio
vedi: dart.switch-espressione

Le enum possono avere campi, costruttori `const` e metodi. Con `switch` il compilatore verifica che ogni caso sia coperto.

```dart
enum Gruppo { famiglia, amici, lavoro }

void main() {
  final g = Gruppo.amici;
  print(g.name);
  print(g.index);
  print(Gruppo.values.length);
}
```

```uscita
amici
1
3
```

## Raggruppare valori con un record {#record}
sintassi: (valore1, valore2) · (nome: valore, altro: valore)
cosa: Un record raggruppa più valori senza definire una classe, con campi posizionali o nominati. Si scompone con un pattern.
cerca: record tupla struttura dati destrutturazione restituire più valori
concetto: oggetto.struttura-dati
livello: medio
da: Dart 3.0

I record sono immutabili e si confrontano per valore. Servono spesso per restituire più valori da una funzione.

```dart
(String, int) cercaContatto() => ('Anna', 31);

void main() {
  final persona = (nome: 'Anna', eta: 31);
  print(persona.nome);
  final (nome, eta) = cercaContatto();
  print('$nome $eta');
}
```

```uscita
Anna
Anna 31
```
