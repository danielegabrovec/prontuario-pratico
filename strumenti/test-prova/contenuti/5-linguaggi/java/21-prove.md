---
argomento: prove
titolo: Prove dell’adattatore Java
---

## Frammento con un record {#t-frammento-ok}
cosa: Deve passare: import in cima, record annidato dopo main.
cerca: prova collaudo java record frammento

```java
import java.util.List;

record Contatto(String nome, String citta) {}

var contatti = List.of(new Contatto("Anna", "Roma"), new Contatto("Marco", "Milano"));
contatti.forEach(c -> System.out.println(c.nome() + " è a " + c.citta()));
```

```uscita
Anna è a Roma
Marco è a Milano
```

## Tipi incompatibili {#t-errore-ko}
cosa: Deve fallire la compilazione.
cerca: prova collaudo java errore

```java
int eta = 35;
String testo = eta;
System.out.println(testo);
```
