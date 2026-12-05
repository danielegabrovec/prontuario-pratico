---
argomento: avvio
titolo: Avvio e struttura del programma
intro: La funzione main, stampare, eseguire, argomenti e input.
---

## Struttura minima di un programma {#main}
sintassi: void main() { … }
cosa: Ogni programma Dart parte dalla funzione `main`. Le altre funzioni stanno al primo livello del file e si possono dichiarare in qualunque ordine.
cerca: main punto ingresso struttura programma funzione primo livello
concetto: avvio.punto-ingresso
livello: base
vedi: dart.print

`main` può anche essere `Future<void> main() async` se deve aspettare operazioni asincrone.

```dart
void main() {
  print(raddoppia(21));
}

int raddoppia(int n) => n * 2;
```

```uscita
42
```

## Stampare un messaggio {#print}
sintassi: print(valore) · stdout.write(testo)
cosa: `print` scrive il valore e va a capo. Con `stdout` di `dart:io` scrivi senza andare a capo (`write`) o andando a capo (`writeln`).
cerca: stampare output console stdout write messaggio
concetto: avvio.ciao-mondo
livello: base

`print` converte ogni oggetto in testo chiamando `toString()`.

```dart
import 'dart:io';

void main() {
  print('Ciao, Anna!');
  stdout.write('Senza a capo, ');
  stdout.writeln('con a capo');
}
```

```uscita
Ciao, Anna!
Senza a capo, con a capo
```

## Eseguire un programma {#esegui}
sintassi: dart run file.dart · dart compile exe file.dart
cosa: `dart run` esegue un file o un progetto con la VM; `dart compile exe` produce un eseguibile nativo; `dart analyze` controlla gli errori senza eseguire.
cerca: terminale comando run compile analyze create progetto cli
concetto: avvio.eseguire
livello: base

In un progetto creato con `dart create nome`, `dart run` senza argomenti avvia il file principale in `bin/`.

```bash
dart run app.dart
dart compile exe app.dart -o app
dart analyze
```

## Leggere gli argomenti del programma {#argomenti}
sintassi: void main(List<String> argomenti)
cosa: Se `main` dichiara un parametro `List<String>`, riceve gli argomenti scritti dopo il nome del file.
cerca: args parametri riga comando argv cli
concetto: avvio.argomenti
livello: medio

`dart run app.dart Anna` passa la lista `['Anna']`. Per opzioni con nome usa il pacchetto `args`.

```dart
void main(List<String> argomenti) {
  if (argomenti.isEmpty) {
    print('Uso: dart run app.dart nome');
    return;
  }
  print('Ciao, ${argomenti.first}!');
}
```

## Leggere una riga dalla tastiera {#leggi-riga}
sintassi: stdin.readLineSync()
cosa: Legge una riga dal terminale e la restituisce senza l’a capo; è `null` se l’input è finito. Blocca il programma finché non arriva la riga.
cerca: input tastiera stdin readLineSync utente prompt
concetto: avvio.leggi-input
livello: medio

Il tipo di ritorno è `String?`: gestisci il caso `null` con `??`. `dart:io` non esiste sul web.

```dart
import 'dart:io';

void main() {
  stdout.write('Nome: ');
  final nome = stdin.readLineSync()?.trim() ?? 'sconosciuto';
  print('Ciao, $nome!');
}
```
