---
argomento: servizi-regole
titolo: API · Regole e filtri
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs spring e apri il collegamento locale mostrato nella console.
---

## Controllare i parametri HTTP in Java {#servizi-filtri-java}
sintassi: Filtro.da
cosa: Accetta solo i quattro modi documentati.
cerca: spring boot java api backend filtro da filtri sqlite crud database scorte
livello: medio
prova: esegui

Limita la dimensione della pagina e rifiuta il minimo maggiore del massimo prima di aprire lo stream.

```java
static Filtro da(Map<String,String> p) {
    int min = numero(p,"minimo",0,1000000), max = numero(p,"massimo",1000000,1000000);
    int limite = numero(p,"limite",20,100);
    var modo = p.getOrDefault("modo","prefisso");
    var q = p.getOrDefault("q","");
    if (min > max || limite == 0 || q.codePointCount(0,q.length()) > 80 ||
        !Set.of("prefisso","contiene","parole","simile").contains(modo)) throw new Rifiuto(422);
    return new Filtro(chiave(q.strip()),modo,min,max,numero(p,"dopo",0,Integer.MAX_VALUE),limite);
}
```

## Cercare per prefisso, testo o parole in Java {#servizi-chiave-java}
sintassi: Normalizer.normalize
cosa: Scomponi i caratteri accentati prima di confrontare le stringhe.
cerca: spring boot java api backend normalizer normalize chiave sqlite crud database scorte
livello: medio
prova: esegui

Con il criterio contiene i simboli % e _ restano letterali.

```java
private static String chiave(String s) {
    return Normalizer.normalize(s.toLowerCase(Locale.ROOT),Normalizer.Form.NFD).replaceAll("\\p{M}","");
}

boolean accetta(Articolo p) {
    var nome = chiave(p.nome());
    return switch (modo) {
        case "contiene" -> nome.contains(q);
        case "simile" -> distanza(nome,q) <= 1;
        case "parole" -> q.isEmpty() || Arrays.asList(nome.split("\\s+")).containsAll(Arrays.asList(q.split("\\s+")));
        default -> nome.startsWith(q);
    };
}
```

## Calcolare la distanza di Levenshtein in Java {#servizi-distanza-java}
sintassi: codePoints
cosa: Calcola le distanze con due righe di memoria e confronta punti di codice.
cerca: spring boot java api backend codepoints distanza sqlite crud database scorte
livello: medio
prova: esegui

Il laboratorio accetta al massimo una modifica per la ricerca simile.

```java
static int distanza(String a,String b) {
    int[] x = a.codePoints().toArray(), y = b.codePoints().toArray();
    int[] prima = new int[y.length+1];
    Arrays.setAll(prima,i -> i);
    for (int i=0; i<x.length; i++) {
        int[] riga = new int[y.length+1];
        riga[0] = i+1;
        for (int j=0; j<y.length; j++)
            riga[j+1] = Math.min(Math.min(riga[j],prima[j+1])+1,prima[j]+(x[i]==y[j]?0:1));
        prima = riga;
    }
    return prima[y.length];
}
```

## Validare una richiesta JSON con un record {#servizi-dati-java}
sintassi: Articolo.da
cosa: Accetta le quattro chiavi previste e controlla i limiti prima di creare il record.
cerca: spring boot java api backend articolo da dati sqlite crud database scorte
livello: medio
prova: esegui

La versione viene generata a ogni creazione e modifica.

```java
static Articolo da(Map<String, Object> input) {
    if (!input.keySet().equals(Set.of("id","nome","pezzi","centesimi")))
        throw new Rifiuto(422);
    if (!(input.get("nome") instanceof String testo)) throw new Rifiuto(422);
    var nome = testo.strip();
    if (nome.isEmpty() || nome.codePointCount(0, nome.length()) > 80 ||
            nome.codePoints().anyMatch(Character::isISOControl)) throw new Rifiuto(422);
    return new Articolo(intero(input.get("id"),1,Integer.MAX_VALUE), nome,
        intero(input.get("pezzi"),0,1000000), intero(input.get("centesimi"),0,100000000),
        UUID.randomUUID().toString().replace("-",""));
}
```

## Verificare il formato dell’ETag in Java {#servizi-versione-java}
sintassi: String.matches
cosa: Il laboratorio accetta un solo token forte di 32 cifre esadecimali.
cerca: spring boot java api backend string matches versione sqlite crud database scorte
livello: medio
prova: esegui

Mantieni le virgolette durante il trasporto ed eliminale solo dopo la verifica.

```java
static String attesa(String valore) {
    if (valore == null) throw new Rifiuto(428);
    if (!valore.matches("\"[a-f0-9]{32}\"")) throw new Rifiuto(400);
    return valore.substring(1,33);
}
```

## Collegare richiesta PUT e transazione Spring {#servizi-put-java}
sintassi: @PutMapping
cosa: Il controller legge corpo, ID e If-Match da tre origini distinte.
cerca: spring boot java api backend putmapping put sqlite crud database scorte
livello: medio
prova: esegui

Solo il deposito esegue la scrittura e soltanto dopo viene costruita la risposta.

```java
@PutMapping("/{id}")
ResponseEntity<Articolo> modifica(@PathVariable int id,@RequestBody Map<String,Object> input,
        @RequestHeader(value="If-Match",required=false) String versione) {
    var p=Articolo.da(input);
    if (p.id()!=id) throw new Rifiuto(400);
    db.modifica(p,Articolo.attesa(versione));
    return risposta(200,p);
}
```

## Tradurre un rifiuto in risposta HTTP Spring {#servizi-errore-java}
sintassi: @ExceptionHandler
cosa: Mappa l’eccezione applicativa sullo stato previsto dal contratto.
cerca: spring boot java api backend exceptionhandler errore sqlite crud database scorte
livello: medio
prova: esegui

Il client può distinguere un conflitto da un errore di validazione.

```java
@ExceptionHandler
ResponseEntity<?> rifiuto(Rifiuto errore) {
    return ResponseEntity.status(errore.stato).body(Map.of("errore",errore.stato));
}
```
