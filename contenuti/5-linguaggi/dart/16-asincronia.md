---
argomento: asincronia
titolo: Future, async/await e Stream
intro: Operazioni asincrone con Future, attese multiple, tempo massimo, Stream e isolate.
---

## Scrivere una funzione asincrona {#async-await}
sintassi: Future<Tipo> nome() async { await altro(); }
cosa: Una funzione `async` restituisce sempre un `Future`; `await` aspetta il risultato di un altro `Future` senza bloccare il resto del programma.
cerca: async await future promessa asincrono attendere
concetto: asincrono.async-await
livello: base
vedi: dart.future-wait

`async` non crea un thread: il codice gira sullo stesso isolate e `await` cede il controllo agli altri eventi.

```dart
Future<String> caricaNome() async {
  await Future.delayed(const Duration(milliseconds: 100));
  return 'Anna';
}

Future<void> main() async {
  final nome = await caricaNome();
  print('Ciao, $nome');
}
```

```uscita
Ciao, Anna
```

## Eseguire dopo un ritardo {#ritardo}
sintassi: Future.delayed(durata, funzione)
cosa: `Future.delayed` completa dopo il tempo indicato, eseguendo se vuoi una funzione. Con `await` fa da pausa che non blocca gli altri eventi.
cerca: delay sleep pausa attesa timer ritardo durata
concetto: asincrono.ritardo
livello: base

Per ripetere un’azione a intervalli usa `Timer.periodic` di `dart:async`.

```dart
Future<void> main() async {
  print('inizio');
  await Future.delayed(
    const Duration(seconds: 1),
    () => print('dopo un secondo'),
  );
  print('fine');
}
```

```uscita
inizio
dopo un secondo
fine
```

## Aspettare più operazioni insieme {#future-wait}
sintassi: await Future.wait([f1, f2, …])
cosa: `Future.wait` aspetta più `Future` insieme e restituisce la lista dei risultati nell’ordine di partenza. Se uno fallisce, fallisce anche il risultato.
cerca: wait parallelo promise all più future insieme risultati
concetto: asincrono.attendi-tutte
livello: medio
vedi: dart.async-await

Le operazioni partono tutte subito: il tempo totale è quello della più lenta, non la somma.

```dart
Future<int> calcola(int n) async {
  await Future.delayed(const Duration(milliseconds: 50));
  return n * n;
}

Future<void> main() async {
  final risultati = await Future.wait([calcola(2), calcola(3), calcola(4)]);
  print(risultati);
}
```

```uscita
[4, 9, 16]
```

## Dare un tempo massimo a un Future {#timeout}
sintassi: future.timeout(durata)
cosa: `timeout` lancia una `TimeoutException` se il `Future` non finisce entro la durata indicata. Con `onTimeout` puoi restituire invece un valore di riserva.
cerca: timeout scadenza tempo massimo TimeoutException limite attesa
concetto: asincrono.timeout
livello: medio

`timeout` smette soltanto di aspettare: l’operazione sotto continua, a meno che sia annullabile.

```dart
import 'dart:async';

Future<void> main() async {
  try {
    await Future.delayed(const Duration(seconds: 5))
        .timeout(const Duration(milliseconds: 200));
  } on TimeoutException {
    print('troppo lento');
  }
}
```

```uscita
troppo lento
```

## Consumare uno Stream {#stream}
sintassi: await for (final x in stream) { … } · async* con yield
cosa: Uno `Stream` produce molti valori nel tempo. `await for` li legge uno alla volta; una funzione `async*` li genera con `yield`.
cerca: stream flusso eventi await for yield async generatore listen
concetto: asincrono.stream
livello: medio

`listen` è l’alternativa a `await for` quando non sei dentro una funzione `async`. Uno `Stream` normale si può ascoltare una sola volta.

```dart
Stream<int> conto(int fino) async* {
  for (var i = 1; i <= fino; i++) {
    await Future.delayed(const Duration(milliseconds: 50));
    yield i;
  }
}

Future<void> main() async {
  await for (final n in conto(3)) {
    print(n);
  }
}
```

```uscita
1
2
3
```

## Eseguire un calcolo in un altro isolate {#isolate}
sintassi: await Isolate.run(() => calcolo)
cosa: `Isolate.run` esegue una funzione in un isolate separato e restituisce il risultato: serve per calcoli pesanti che non devono fermare il programma principale.
cerca: isolate thread parallelo concorrenza calcolo pesante cpu
concetto: asincrono.thread
livello: avanzato

Gli isolate non condividono memoria: funzione e dati passano per copia. Sul web non è disponibile come thread generico.

```dart
import 'dart:isolate';

int somma(int fino) {
  var totale = 0;
  for (var i = 1; i <= fino; i++) {
    totale += i;
  }
  return totale;
}

Future<void> main() async {
  final risultato = await Isolate.run(() => somma(1000000));
  print(risultato);
}
```

```uscita
500000500000
```
