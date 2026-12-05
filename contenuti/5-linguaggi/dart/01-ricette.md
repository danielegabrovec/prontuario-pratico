---
argomento: ricette
titolo: Ricette pronte
intro: Le operazioni più cercate su liste e mappe, ognuna completa.
---

## Contare le parole di un testo {#conta-parole}
sintassi: mappa.update(chiave, (n) => n + 1, ifAbsent: () => 1)
cosa: `update` modifica il valore di una chiave; con `ifAbsent` la crea quando manca. È il modo più diretto di contare le occorrenze.
cerca: occorrenze frequenza parole contatore istogramma update
concetto: mappa.conta
livello: base
vedi: dart.dividi

La forma alternativa è `conteggio[p] = (conteggio[p] ?? 0) + 1`.

```dart
void main() {
  final parole = 'casa sole casa mare casa sole'.split(' ');
  final conteggio = <String, int>{};
  for (final parola in parole) {
    conteggio.update(parola, (n) => n + 1, ifAbsent: () => 1);
  }
  print(conteggio);
}
```

```uscita
{casa: 3, sole: 2, mare: 1}
```

## Togliere i doppioni da una lista {#togli-doppioni}
sintassi: lista.toSet().toList()
cosa: Un `Set` non ammette ripetizioni: passando da un insieme alla lista di nuovo i doppioni spariscono, e l’ordine di prima apparizione resta.
cerca: duplicati univoci deduplicare ripetuti distinct
concetto: lista.unici
livello: base
vedi: dart.insieme

Il `Set` predefinito conserva l’ordine di inserimento.

```dart
void main() {
  final citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano'];
  final uniche = citta.toSet().toList();
  print(uniche);
}
```

```uscita
[Roma, Milano, Torino]
```

## Raggruppare i contatti per gruppo {#raggruppa-contatti}
sintassi: mappa.putIfAbsent(chiave, () => []).add(valore)
cosa: `putIfAbsent` crea la lista della chiave solo se manca e la restituisce, e serve un solo ciclo per raggruppare.
cerca: group by gruppi categoria raccogliere mappa di liste record
concetto: lista.raggruppa
livello: medio
vedi: dart.mappa

I record `(nome, gruppo)` si scompongono direttamente nel `for`, da Dart 3.

```dart
void main() {
  final contatti = [
    ('Anna Bianchi', 'Famiglia'),
    ('Marco Conti', 'Lavoro'),
    ('Giulia Amato', 'Famiglia'),
  ];
  final perGruppo = <String, List<String>>{};
  for (final (nome, gruppo) in contatti) {
    perGruppo.putIfAbsent(gruppo, () => []).add(nome);
  }
  print(perGruppo);
}
```

```uscita
{Famiglia: [Anna Bianchi, Giulia Amato], Lavoro: [Marco Conti]}
```

## Ordinare per un campo {#ordina-per}
sintassi: lista.sort((a, b) => a.campo.compareTo(b.campo))
cosa: `sort` ordina la lista sul posto con una funzione di confronto; `compareTo` restituisce un intero negativo, zero o positivo.
cerca: sort comparatore compareTo criterio ordinare per campo
concetto: lista.ordina-per
livello: medio
vedi: dart.ordina

Per più criteri confronta il primo; se il risultato è `0`, restituisci il confronto del secondo.

```dart
void main() {
  final contatti = [
    (nome: 'Marco', eta: 41),
    (nome: 'Anna', eta: 29),
    (nome: 'Giulia', eta: 35),
  ];
  contatti.sort((a, b) => a.eta.compareTo(b.eta));
  for (final c in contatti) {
    print('${c.nome}: ${c.eta}');
  }
}
```

```uscita
Anna: 29
Giulia: 35
Marco: 41
```
