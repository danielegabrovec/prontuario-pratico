---
argomento: avvio
titolo: Widget Material
intro: In lib/main.dart di un progetto Flutter, con material.dart importato.
---

## Creare un pulsante attivo {#esempio}
sintassi: ElevatedButton(onPressed: azione, child: testo)
cosa: Usa una callback per reagire alla pressione di un pulsante Material.
cerca: Flutter Creare un pulsante attivo Widget Material
livello: base
concetto: gui.pulsante

Con flutter run compare un pulsante al centro. Premi e controlla la console. Con onPressed impostato a null il controllo è disattivato.

```dart
import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(home: Scaffold(
  body: Center(child: ElevatedButton(
    onPressed: () => debugPrint('Premuto'),
    child: const Text('Conferma'),
  )),
)));
```
