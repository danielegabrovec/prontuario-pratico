---
argomento: optional
titolo: Optional
intro: Rappresentare un valore che può mancare: creare, leggere con una riserva, trasformare e quando evitarlo.
---

## Creare un Optional con un valore {#optional-of}
sintassi: Optional.of(valore)
cosa: `Optional.of` avvolge un valore che sai non essere `null`; se è `null` lancia subito `NullPointerException`.
cerca: Optional.of creare contenitore valore presente java.util.Optional Java 8 get
livello: base
vedi: java.optional-ofnullable, java.optional-empty

```java
import java.util.Optional;

Optional<String> nome = Optional.of("Anna");
System.out.println(nome);
System.out.println(nome.get());
try {
    Optional.of(null);
} catch (NullPointerException e) {
    System.out.println("of non accetta null");
}
```

```uscita
Optional[Anna]
Anna
of non accetta null
```

## Creare un Optional da un valore che può mancare {#optional-ofnullable}
sintassi: Optional.ofNullable(valore)
cosa: `ofNullable` dà un `Optional` pieno se il valore c’è e vuoto se è `null`: è il ponte tra il codice che restituisce `null` e quello con `Optional`.
cerca: ofNullable null valore mancante convertire Optional vuoto avvolgere risultato nullo
livello: base
vedi: java.optional-of, java.optional-map

```java
import java.util.Optional;

String citta = null;
Optional<String> sconosciuta = Optional.ofNullable(citta);
System.out.println(sconosciuta.isPresent());
System.out.println(Optional.ofNullable("Roma"));
```

```uscita
false
Optional[Roma]
```

## Rappresentare l’assenza di un valore {#optional-empty}
sintassi: Optional.empty() · opt.isPresent() · opt.isEmpty()
cosa: `Optional.empty()` è il risultato «niente»: usalo come tipo di ritorno al posto di `null`; `isPresent` e `isEmpty` dicono se c’è un valore.
cerca: Optional.empty vuoto isPresent isEmpty assenza valore niente nullo controllare
concetto: variabile.nullo
livello: base
vedi: java.optional-or-else, java.optional-get-vuoto

`isEmpty()` esiste da Java 11.

```java
import java.util.Optional;

Optional<String> niente = Optional.empty();
System.out.println(niente);
System.out.println(niente.isEmpty());
System.out.println(Optional.of("Anna").isPresent());
```

```uscita
Optional.empty
true
true
```

## Usare un valore di riserva con orElse {#optional-or-else}
sintassi: opt.orElse(riserva)
cosa: `orElse` restituisce il valore se c’è, altrimenti quello di riserva. L’argomento è sempre calcolato, anche quando non serve.
cerca: orElse valore di riserva default predefinito Optional vuoto fallback
concetto: variabile.valore-riserva
livello: base
vedi: java.optional-or-else-get, java.optional-or-else-throw

Se la riserva è costosa da calcolare usa `orElseGet`.

```java
import java.util.Optional;

Optional<String> telefono = Optional.empty();
System.out.println(telefono.orElse("non disponibile"));
System.out.println(Optional.of("333 000 0101").orElse("non disponibile"));
```

```uscita
non disponibile
333 000 0101
```

## Calcolare la riserva solo se serve con orElseGet {#optional-or-else-get}
sintassi: opt.orElseGet(() -> riserva)
cosa: `orElseGet` riceve un `Supplier` che viene eseguito solo quando l’`Optional` è vuoto: perfetto per riserve costose, come una query.
cerca: orElseGet Supplier lazy pigro riserva costosa calcolare solo se serve Optional
concetto: variabile.valore-riserva
livello: medio
vedi: java.optional-or-else, java.lambda-supplier

```java
import java.util.Optional;
import java.util.function.Supplier;

Supplier<String> costosa = () -> {
    System.out.println("calcolo la riserva");
    return "riserva";
};
System.out.println(Optional.of("valore").orElseGet(costosa));
System.out.println(Optional.<String>empty().orElseGet(costosa));
```

```uscita
valore
calcolo la riserva
riserva
```

## Lanciare un’eccezione se il valore manca {#optional-or-else-throw}
sintassi: opt.orElseThrow(() -> new Eccezione("messaggio"))
cosa: `orElseThrow` restituisce il valore o lancia l’eccezione che scegli; senza argomenti lancia `NoSuchElementException` ed è il modo corretto di dire «deve esserci».
cerca: orElseThrow eccezione se assente valore obbligatorio get alternativa NoSuchElementException
concetto: variabile.forza-non-nullo
livello: base
vedi: java.optional-get-vuoto

`orElseThrow()` senza argomenti esiste da Java 10 ed è il sostituto di `get()`.

```java
import java.util.Optional;

Optional<String> email = Optional.empty();
try {
    email.orElseThrow(() -> new IllegalStateException("email mancante"));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
System.out.println(Optional.of("anna@example.com").orElseThrow());
```

```uscita
email mancante
anna@example.com
```

## Trasformare il valore con map {#optional-map}
sintassi: opt.map(funzione)
cosa: `map` applica la funzione solo se il valore c’è e restituisce un nuovo `Optional`; se è vuoto resta vuoto, senza controlli `if`.
cerca: Optional map trasformare valore presente catena accesso sicuro null safe navigazione
concetto: variabile.accesso-sicuro
livello: medio
vedi: java.optional-flatmap, java.optional-filter

```java
import java.util.Optional;

Optional<String> nome = Optional.of("  anna ");
System.out.println(nome.map(String::strip).map(String::toUpperCase).orElse("?"));
Optional<String> niente = Optional.empty();
System.out.println(niente.map(String::strip).orElse("?"));
```

```uscita
ANNA
?
```

## Tenere il valore solo se rispetta una condizione {#optional-filter}
sintassi: opt.filter(condizione)
cosa: `filter` restituisce lo stesso `Optional` se la condizione è vera e un `Optional` vuoto se è falsa o se era già vuoto.
cerca: Optional filter condizione predicato scartare valore vuoto controllare
livello: medio
vedi: java.optional-map

```java
import java.util.Optional;

Optional<Integer> eta = Optional.of(17);
System.out.println(eta.filter(e -> e >= 18).isPresent());
System.out.println(eta.filter(e -> e < 18).orElse(0));
```

```uscita
false
17
```

## Evitare Optional annidati con flatMap {#optional-flatmap}
sintassi: opt.flatMap(funzioneCheRestituisceOptional)
cosa: Se la funzione restituisce già un `Optional`, `map` darebbe `Optional<Optional<T>>`: `flatMap` toglie il livello in più.
cerca: Optional flatMap annidato Optional<Optional> appiattire catena metodi che restituiscono Optional
livello: avanzato
vedi: java.optional-map

```java
import java.util.Optional;

record Contatto(String nome, String email) {
    Optional<String> emailOpzionale() { return Optional.ofNullable(email); }
}

Optional<Contatto> contatto = Optional.of(new Contatto("Davide", null));
System.out.println(contatto.flatMap(Contatto::emailOpzionale).orElse("nessuna email"));
```

```uscita
nessuna email
```

## Eseguire codice solo se c’è un valore {#optional-if-present}
sintassi: opt.ifPresent(valore -> …)
cosa: `ifPresent` esegue l’azione solo quando il valore c’è e non fa niente quando manca: sostituisce `if (x != null)`.
cerca: ifPresent azione se presente null check consumer Optional controllare valore
concetto: variabile.controlla-nullo
livello: base
vedi: java.optional-if-present-or-else

```java
import java.util.Optional;

Optional<String> citta = Optional.of("Roma");
citta.ifPresent(c -> System.out.println("Città: " + c));
Optional.<String>empty().ifPresent(c -> System.out.println("mai stampato"));
System.out.println("fine");
```

```uscita
Città: Roma
fine
```

## Gestire sia il caso presente sia quello vuoto {#optional-if-present-or-else}
sintassi: opt.ifPresentOrElse(azione, altrimenti)
cosa: `ifPresentOrElse` prende due azioni: la prima se il valore c’è, la seconda se manca.
cerca: ifPresentOrElse presente altrimenti else Optional due rami Java 9 azione
livello: medio
vedi: java.optional-if-present
da: Java 9

```java
import java.util.Optional;

Optional<String> telefono = Optional.empty();
telefono.ifPresentOrElse(
    t -> System.out.println("telefono " + t),
    () -> System.out.println("nessun telefono"));
```

```uscita
nessun telefono
```

## Scartare gli Optional vuoti in uno stream {#optional-stream}
sintassi: stream.flatMap(Optional::stream)
cosa: `Optional.stream()` dà uno stream di zero o un elemento: con `flatMap` ottieni solo i valori presenti, senza `filter` e `get`.
cerca: Optional stream flatMap Optional::stream filtrare vuoti lista di Optional Java 9
livello: avanzato
vedi: java.stream-flatmap
da: Java 9

```java
import java.util.List;
import java.util.Optional;

List<Optional<String>> valori = List.of(Optional.of("Anna"), Optional.empty(), Optional.of("Luca"));
System.out.println(valori.stream().flatMap(Optional::stream).toList());
```

```uscita
[Anna, Luca]
```

## Perché get() senza controllo è un errore {#optional-get-vuoto}
sintassi: opt.get()
cosa: `get()` su un `Optional` vuoto lancia `NoSuchElementException`: è lo stesso rischio del `null`, solo con un altro nome.
cerca: get Optional vuoto NoSuchElementException No value present errore isPresent get antipattern
livello: medio
vedi: java.optional-or-else-throw, java.optional-if-present

Preferisci `orElse`, `orElseThrow`, `map` o `ifPresent`: esprimono l’intenzione e non nascondono il caso vuoto.

```java
import java.util.NoSuchElementException;
import java.util.Optional;

Optional<String> vuoto = Optional.empty();
try {
    vuoto.get();
} catch (NoSuchElementException e) {
    System.out.println(e.getMessage());
}
```

```uscita
No value present
```

## Quando non usare Optional {#optional-quando-evitarlo}
sintassi: List<T> al posto di Optional<List<T>>
cosa: `Optional` serve come tipo di ritorno di un metodo che può non trovare nulla; non usarlo per campi, parametri o collezioni: una lista vuota dice già «niente».
cerca: Optional quando non usare campo parametro collezione lista vuota antipattern null Optional<List>
livello: medio
vedi: java.optional-empty

Per i parametri facoltativi scrivi due metodi con lo stesso nome (sovraccarico) invece di passare un `Optional`.

```java
import java.util.List;

List<String> trovati = List.of("Anna", "Marco").stream()
    .filter(n -> n.startsWith("Z"))
    .toList();
System.out.println(trovati.isEmpty());
System.out.println(trovati);
```

```uscita
true
[]
```
