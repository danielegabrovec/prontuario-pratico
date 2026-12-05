---
argomento: asincronia
titolo: Asincronia e concorrenza
intro: async/await, Task, async let e actor: la concorrenza strutturata di Swift 6.
---

## Scrivere una funzione asincrona {#funzione-async}
sintassi: func nome() async -> Tipo · await nome()
cosa: Una funzione `async` può sospendersi senza bloccare il thread. Si chiama con `await`, che segna il punto dove l’esecuzione può fermarsi.
cerca: async await asincrona sospendere task sleep concorrenza funzione
concetto: asincrono.async-await
livello: base
vedi: swift.task-avvia, kotlin.suspend-funzione

In `main.swift` puoi usare `await` direttamente; in un tipo `@main` scrivi `static func main() async` per poterlo usare. `async` da solo non avvia nessun thread.

```swift
func caricaNome() async -> String {
    try? await Task.sleep(for: .milliseconds(100))
    return "Anna"
}

let nome = await caricaNome()
print(nome)
```

```uscita
Anna
```

## Avviare un’attività con Task {#task-avvia}
sintassi: Task { … } · await task.value
cosa: `Task { … }` avvia un’attività che lavora in parallelo al codice che segue. Il suo risultato si legge con `await task.value`.
cerca: task avviare attività concorrente background thread value non strutturato
concetto: asincrono.thread
livello: medio
vedi: swift.funzione-async, kotlin.launch-runblocking

Un `Task` creato così è non strutturato: ricordare di aspettarlo o annullarlo.

```swift
let lavoro = Task {
    try? await Task.sleep(for: .milliseconds(100))
    return 42
}

print("avviato")
print(await lavoro.value)
```

```uscita
avviato
42
```

## Eseguire più compiti insieme con async let {#async-let}
sintassi: async let nome = funzione() · await nome
cosa: `async let` avvia un compito figlio subito, senza aspettarlo. Il risultato si legge con `await`: due compiti avviati insieme finiscono in circa il tempo del più lento.
cerca: async let parallelo compiti figli concorrenza strutturata taskgroup attendere tutti
concetto: asincrono.attendi-tutte
livello: avanzato
vedi: swift.funzione-async, kotlin.async-await

`async let` si usa dentro una funzione, non a livello globale.

```swift
func quadrato(_ n: Int) async -> Int {
    try? await Task.sleep(for: .milliseconds(100))
    return n * n
}

func somma() async -> Int {
    async let a = quadrato(3)
    async let b = quadrato(4)
    return await a + b
}

print(await somma())
```

```uscita
25
```

## Proteggere dati condivisi con un actor {#actor-tipo}
sintassi: actor Nome { … }
cosa: Un `actor` isola il proprio stato: un solo compito alla volta lo tocca. Dall’esterno i suoi metodi si chiamano con `await`.
cerca: actor isolamento stato condiviso data race mutex lock thread safe sendable
concetto: asincrono.mutex
livello: avanzato
vedi: swift.funzione-async

Dopo un `await` dentro un metodo dell’actor, lo stato può essere cambiato da un altro compito.

```swift
actor Contatore {
    private var valore = 0

    func incrementa() -> Int {
        valore += 1
        return valore
    }
}

let contatore = Contatore()
print(await contatore.incrementa())
print(await contatore.incrementa())
```

```uscita
1
2
```
