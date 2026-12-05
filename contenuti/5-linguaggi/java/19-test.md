---
argomento: test
titolo: Test con JUnit 5 e assert
intro: JUnit 5 non fa parte del JDK: gli esempi con JUnit non vengono eseguiti. L’istruzione assert del linguaggio invece sì.
---

## Scrivere un test con JUnit {#test-junit}
sintassi: @Test void nome() { … }
cosa: Un metodo con `@Test` è un test: JUnit lo esegue e lo considera riuscito se non lancia eccezioni. Classe e metodi possono essere senza `public`.
cerca: JUnit 5 Jupiter @Test org.junit.jupiter test unitario classe di test assertEquals
concetto: test.crea
livello: base
vedi: java.test-assert-equals, java.test-esegui
prova: fermo

Per convenzione la classe si chiama come quella provata più `Test`: `RubricaTest`.

```java
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

class NomeTest {
    @Test
    void mettePrimaLetteraMaiuscola() {
        String nome = "anna".substring(0, 1).toUpperCase() + "anna".substring(1);
        assertEquals("Anna", nome);
    }
}
```

## Verificare che due valori siano uguali {#test-assert-equals}
sintassi: assertEquals(atteso, ottenuto)
cosa: `assertEquals` confronta il valore atteso con quello ottenuto, in questo ordine; per i decimali accetta una tolleranza come terzo argomento.
cerca: assertEquals assertNotEquals assertArrayEquals confronto valori atteso ottenuto delta double
concetto: test.uguale
livello: base
vedi: java.test-junit, java.test-assert-vero
prova: fermo

Se scambi atteso e ottenuto il test funziona, ma il messaggio d’errore diventa fuorviante.

```java
import static org.junit.jupiter.api.Assertions.assertEquals;
import java.util.List;
import org.junit.jupiter.api.Test;

class PrezzoTest {
    @Test
    void calcolaIva() {
        assertEquals(122.0, 100 * 1.22, 0.001);
        assertEquals(List.of(1, 2), List.of(1, 2), "liste diverse");
    }
}
```

## Verificare che una condizione sia vera {#test-assert-vero}
sintassi: assertTrue(condizione)
cosa: `assertTrue`, `assertFalse`, `assertNull` e `assertNotNull` controllano una condizione; il messaggio opzionale spiega il fallimento.
cerca: assertTrue assertFalse assertNull assertNotNull condizione booleana verifica messaggio
concetto: test.vero
livello: base
vedi: java.test-assert-equals
prova: fermo

```java
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class ContattoTest {
    @Test
    void emailValida() {
        String email = "anna@example.com";
        assertTrue(email.contains("@"), "manca la chiocciola");
        assertFalse(email.isBlank());
        assertNotNull(email);
    }
}
```

## Verificare che venga lanciata un’eccezione {#test-assert-throws}
sintassi: assertThrows(Tipo.class, () -> codice)
cosa: `assertThrows` passa se il codice lancia l’eccezione del tipo indicato, e la restituisce così puoi controllarne il messaggio.
cerca: assertThrows eccezione attesa test errore assertDoesNotThrow messaggio exception
concetto: test.errore
livello: base
vedi: java.test-junit, java.eccezione-lancia
prova: fermo

```java
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class EtaTest {
    @Test
    void rifiutaTestoNonNumerico() {
        NumberFormatException e = assertThrows(NumberFormatException.class,
            () -> Integer.parseInt("abc"));
        assertTrue(e.getMessage().contains("abc"));
    }
}
```

## Preparare e pulire prima di ogni test {#test-before-each}
sintassi: @BeforeEach void prepara() { … }
cosa: `@BeforeEach` gira prima di ogni test, `@AfterEach` dopo; `@BeforeAll` e `@AfterAll` girano una volta sola e sono `static`.
cerca: BeforeEach AfterEach BeforeAll AfterAll setup teardown preparare pulire fixture
concetto: test.prima-dopo
livello: base
vedi: java.test-junit
prova: fermo

JUnit crea una nuova istanza della classe per ogni test: i campi non si «sporcano» tra un test e l’altro.

```java
import static org.junit.jupiter.api.Assertions.assertEquals;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.*;

class ListaTest {
    private List<String> nomi;

    @BeforeEach
    void prepara() { nomi = new ArrayList<>(List.of("Anna", "Marco")); }

    @Test
    void aggiunge() { nomi.add("Giulia"); assertEquals(3, nomi.size()); }
}
```

## Provare più casi con @ParameterizedTest {#test-parametrico}
sintassi: @ParameterizedTest @CsvSource({"a,1", "b,2"})
cosa: Lo stesso test gira una volta per ogni riga di dati; `@ValueSource` per un valore, `@CsvSource` per più argomenti.
cerca: ParameterizedTest CsvSource ValueSource MethodSource più casi dati parametri test tabella
concetto: test.parametrici
livello: medio
vedi: java.test-junit
prova: fermo

Serve la dipendenza `junit-jupiter-params`, separata da quella base.

```java
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class LunghezzaTest {
    @ParameterizedTest
    @CsvSource({"Anna,4", "Marco,5", "Giulia,6"})
    void contaLettere(String nome, int attese) {
        assertEquals(attese, nome.length());
    }
}
```

## Raggruppare i test con @Nested {#test-nested}
sintassi: @Nested class Gruppo { … }
cosa: Le classi `@Nested` raggruppano i test per situazione; `@DisplayName` dà ai test un nome leggibile nei rapporti.
cerca: Nested DisplayName gruppo test classe annidata descrizione raggruppare organizzare
concetto: test.raggruppa
livello: medio
vedi: java.test-before-each
prova: fermo

```java
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.*;

@DisplayName("Rubrica")
class RubricaTest {
    @Nested
    @DisplayName("quando è vuota")
    class Vuota {
        @Test
        void nonHaContatti() { assertTrue(new java.util.ArrayList<String>().isEmpty()); }
    }
}
```

## Sostituire una dipendenza con un finto {#test-mock}
sintassi: Mockito.mock(Classe.class)
cosa: Con Mockito crei un oggetto finto e con `when(…).thenReturn(…)` decidi cosa risponde: il test non tocca database o rete.
cerca: Mockito mock when thenReturn verify finto dipendenza stub spia
concetto: test.finto
livello: avanzato
vedi: java.test-junit
prova: fermo

Mockito è una libreria esterna: serve come dipendenza di test.

```java
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.Test;

class SaluteTest {
    interface Rubrica { String telefono(String nome); }

    @Test
    void usaLaRubricaFinta() {
        Rubrica finta = mock(Rubrica.class);
        when(finta.telefono("Anna")).thenReturn("333 000 0101");
        assertEquals("333 000 0101", finta.telefono("Anna"));
        verify(finta).telefono("Anna");
    }
}
```

## Eseguire i test del progetto {#test-esegui}
sintassi: mvn test · gradle test
cosa: Maven e Gradle compilano il progetto, trovano le classi di test ed eseguono JUnit, poi riassumono i risultati.
cerca: mvn test gradle test eseguire test progetto surefire console launcher risultati
concetto: test.esegui
livello: base
vedi: java.test-junit, java.test-esegui-uno
prova: fermo

Senza un gestore di progetto puoi usare `junit-platform-console-standalone.jar`: `java -jar junit-platform-console-standalone.jar execute -cp out --select-class NomeTest`.

```bash
mvn test
./gradlew test
```

## Eseguire un solo test {#test-esegui-uno}
sintassi: mvn test -Dtest=Classe#metodo
cosa: Con `-Dtest` Maven esegue una classe o un metodo; Gradle usa `--tests`.
cerca: mvn -Dtest gradle --tests singolo test metodo classe filtrare eseguire uno
concetto: test.esegui-uno
livello: base
vedi: java.test-esegui
prova: fermo

```bash
mvn test -Dtest=NomeTest#mettePrimaLetteraMaiuscola
./gradlew test --tests NomeTest.mettePrimaLetteraMaiuscola
```

## Controllare una condizione con assert {#test-assert-linguaggio}
sintassi: assert condizione : "messaggio";
cosa: L’istruzione `assert` del linguaggio lancia `AssertionError` se la condizione è falsa, ma solo se la JVM parte con `-ea`: di default è spenta.
cerca: assert AssertionError -ea enableassertions asserzioni controllo interno invariante
livello: medio
vedi: java.test-assert-ea

Non usare `assert` per validare i dati in ingresso: sparisce quando le asserzioni sono spente.

```java
int eta = -5;
assert eta >= 0 : "età negativa";
System.out.println("passato: le asserzioni sono spente");
```

```uscita
passato: le asserzioni sono spente
```

## Attivare le asserzioni con -ea {#test-assert-ea}
sintassi: java -ea Programma.java
cosa: L’opzione `-ea` (enable assertions) accende le istruzioni `assert`; `-da` le spegne; si può limitare a un pacchetto con `-ea:com.example`.
cerca: java -ea -da enableassertions AssertionError attivare asserzioni jvm opzione
livello: medio
vedi: java.test-assert-linguaggio
prova: fermo

Con `-ea` l’esempio precedente termina con `AssertionError: età negativa`.

```bash
java -ea Programma.java
java -ea:com.example... -jar app.jar
```
