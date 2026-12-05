---
catalogo: kotlin
titolo: Kotlin
descrizione: Linguaggio moderno e conciso per la JVM, con tipi nullable controllati dal compilatore, funzioni di estensione e coroutine.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipizzazione | statica e forte, con inferenza dei tipi e tipi nullable (`String?`) |
| Esecuzione | compilato in bytecode per la JVM (esistono anche i target JavaScript e nativo) |
| Estensione dei file | `.kt` |
| Compilare ed eseguire | `kotlinc Main.kt -include-runtime -d main.jar` e poi `java -jar main.jar` |
| Gestore dei pacchetti | Gradle (o Maven) |
| Coroutine | libreria `kotlinx.coroutines`, da aggiungere come dipendenza |
| Versione di riferimento | Kotlin 2.x |
| Prova degli esempi | controllati sulla documentazione: il compilatore non è installato sui computer del libro |

## Fonti

- [Documentazione di Kotlin](https://kotlinlang.org/docs/home.html)
- [Sintassi di base](https://kotlinlang.org/docs/basic-syntax.html)
- [Libreria standard (API)](https://kotlinlang.org/api/core/kotlin-stdlib/)
- [Guida alle coroutine](https://kotlinlang.org/docs/coroutines-guide.html)
- [Documentazione di kotlinx.coroutines](https://kotlinlang.org/api/kotlinx.coroutines/)
