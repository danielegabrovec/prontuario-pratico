---
argomento: avvio
titolo: Controller REST
intro: Stato.java nel package dell’applicazione con Spring Web. Conserva la dichiarazione package.
---

## Creare un endpoint GET {#esempio}
sintassi: @GetMapping("/stato")
cosa: Esponi una risposta JSON con un controller rilevato dalla scansione del progetto.
cerca: Spring Boot Creare un endpoint GET Controller REST
livello: base
prova: doc

Avvia l’app e invia GET /stato. Con il convertitore JSON attivo la proprietà pronto vale true.

```java
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Stato {
    @GetMapping("/stato")
    public Map<String, Boolean> leggi() {
        return Map.of("pronto", true);
    }
}
```
