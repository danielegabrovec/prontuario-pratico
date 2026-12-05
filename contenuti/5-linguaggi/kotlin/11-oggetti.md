---
argomento: oggetti
titolo: Oggetti, classi e strutture
intro: Classi, data class, ereditarietà, enum e funzioni di estensione.
---

## Definire una classe {#classe-base}
sintassi: class Nome(val campo: Tipo, var altro: Tipo) { … }
cosa: I parametri del costruttore primario, scritti con `val` o `var`, diventano subito proprietà della classe. Gli oggetti si creano senza `new`.
cerca: class classe costruttore primario proprietà val var istanza oggetto new
concetto: oggetto.classe
livello: base
vedi: kotlin.data-class, java.classe-crea

```kotlin
class Contatto(val nome: String, var telefono: String) {
    fun scheda() = "$nome: $telefono"
}

fun main() {
    val c = Contatto("Anna Bianchi", "333 000 0101")
    c.telefono = "333 000 0199"
    println(c.scheda())
}
```

```uscita
Anna Bianchi: 333 000 0199
```

## Definire una struttura dati con data class {#data-class}
sintassi: data class Nome(val campo: Tipo)
cosa: Una `data class` genera da sola `toString`, `equals`, `hashCode` e `copy`. Due oggetti con gli stessi dati sono uguali.
cerca: data class record struttura dati copy equals tostring dto immutabile
concetto: oggetto.struttura-dati
livello: medio
vedi: kotlin.classe-base, java.record-base

`copy` fa una copia superficiale: gli oggetti annidati restano condivisi.

```kotlin
data class Persona(val nome: String, val eta: Int)

fun main() {
    val p = Persona("Marco Conti", 28)
    println(p)
    println(p.copy(eta = 29))
    println(p == Persona("Marco Conti", 28))
}
```

```uscita
Persona(nome=Marco Conti, eta=28)
Persona(nome=Marco Conti, eta=29)
true
```

## Estendere una classe {#classe-eredita}
sintassi: open class Base { open fun f() } · class Figlia : Base() { override fun f() }
cosa: Le classi e i metodi sono `final` per impostazione predefinita: per estenderli servono `open`, e nella figlia `override`.
cerca: ereditarietà extends open override super classe base figlia final polimorfismo
concetto: oggetto.eredita
livello: medio
vedi: kotlin.classe-base, java.oggetto-extends

```kotlin
open class Animale(val nome: String) {
    open fun verso() = "..."
}

class Cane(nome: String) : Animale(nome) {
    override fun verso() = "Bau"
}

fun main() {
    val a: Animale = Cane("Rex")
    println("${a.nome}: ${a.verso()}")
}
```

```uscita
Rex: Bau
```

## Definire un elenco di valori fissi con enum {#enum-class}
sintassi: enum class Nome { VALORE, ALTRO }
cosa: Un `enum class` elenca i valori ammessi. `entries` li restituisce tutti, `valueOf` cerca per nome, `ordinal` dà la posizione.
cerca: enum enumerazione costanti valori fissi entries valueof ordinal values
concetto: variabile.enumerazione
livello: base
da: Kotlin 1.9
vedi: java.enum-campi

```kotlin
enum class Gruppo { FAMIGLIA, AMICI, LAVORO }

fun main() {
    val g = Gruppo.AMICI
    println(g)
    println(Gruppo.entries.size)
    println(Gruppo.valueOf("LAVORO").ordinal)
}
```

```uscita
AMICI
3
2
```

## Aggiungere un metodo a un tipo esistente {#funzione-estensione}
sintassi: fun Tipo.nome(): Risultato { … }
cosa: Una funzione di estensione si scrive come un metodo del tipo, anche di una classe di libreria, senza modificarla. Dentro, `this` è il valore.
cerca: extension function estensione metodo aggiungere tipo esistente receiver this
concetto: oggetto.estensione
livello: avanzato
vedi: kotlin.classe-base

L’estensione non accede ai membri `private` del tipo.

```kotlin
fun String.iniziali() = split(" ").map { it.first() }.joinToString("")

fun main() {
    println("Anna Bianchi".iniziali())
}
```

```uscita
AB
```
