---
argomento: errori
titolo: Errori ed eccezioni
intro: throws e throw, do-catch, try?, defer e Result.
---

## Lanciare un errore {#throw-errore}
sintassi: func nome() throws { throw MioErrore.caso }
cosa: Un errore è un valore di un tipo che adotta `Error`, di solito un `enum`. Una funzione che può lanciare è marcata `throws`; si chiama con `try`.
cerca: throw throws error lanciare errore enum try optional try? lanciare
concetto: errore.lancia
livello: medio
vedi: swift.do-catch, kotlin.throw-require

Con `try?` l’errore diventa `nil` e il risultato è un optional.

```swift
enum ErroreEta: Error { case negativa(Int) }

func controllaEta(_ eta: Int) throws -> Int {
    if eta < 0 { throw ErroreEta.negativa(eta) }
    return eta
}

let valida = try controllaEta(30)
let assente = try? controllaEta(-5)
print(valida, assente as Any)
```

```uscita
30 nil
```

## Gestire un errore con do e catch {#do-catch}
sintassi: do { try … } catch Caso { … } catch { … }
cosa: Il codice in `do` viene eseguito; se una chiamata con `try` lancia, passa al `catch` che corrisponde. L’ultimo `catch` senza pattern prende tutto, con `error` implicito.
cerca: do catch try gestire errore eccezione pattern error implicito
concetto: errore.cattura
livello: base
vedi: swift.throw-errore, kotlin.try-catch

```swift
enum ErrorePrelievo: Error { case saldoInsufficiente }

func prelievo(_ saldo: Int, _ importo: Int) throws -> Int {
    if importo > saldo { throw ErrorePrelievo.saldoInsufficiente }
    return saldo - importo
}

do {
    print(try prelievo(50, 80))
} catch ErrorePrelievo.saldoInsufficiente {
    print("saldo insufficiente")
} catch {
    print("errore: \(error)")
}
```

```uscita
saldo insufficiente
```

## Eseguire sempre una pulizia con defer {#defer-pulizia}
sintassi: defer { … }
cosa: Il blocco `defer` gira all’uscita dall’ambito corrente, in qualsiasi modo si esca: fine normale, `return` o errore lanciato.
cerca: defer pulizia cleanup finally chiusura rilascio uscita scope
concetto: errore.finalmente
livello: medio
vedi: swift.do-catch, kotlin.finally

Più `defer` nello stesso ambito girano in ordine inverso.

```swift
enum Problema: Error { case guasto }

func lavora() throws {
    defer { print("pulizia") }
    print("lavoro")
    throw Problema.guasto
}

do { try lavora() } catch { print("errore: \(error)") }
```

```uscita
lavoro
pulizia
errore: guasto
```

## Restituire un risultato o un errore con Result {#result-tipo}
sintassi: Result<Successo, Fallimento>
cosa: `Result` è un `enum` con due casi, `.success` e `.failure`. Rappresenta l’esito come valore, da passare o da conservare, invece di lanciarlo.
cerca: result success failure esito errore valore enum get switch
concetto: errore.risultato
livello: medio
vedi: swift.throw-errore

```swift
enum ErroreDivisione: Error { case perZero }

func dividi(_ a: Int, _ b: Int) -> Result<Int, ErroreDivisione> {
    b == 0 ? .failure(.perZero) : .success(a / b)
}

switch dividi(10, 0) {
case .success(let valore): print("risultato \(valore)")
case .failure(let errore): print("errore \(errore)")
}
```

```uscita
errore perZero
```
