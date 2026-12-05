---
argomento: prestazioni
titolo: Prestazioni
intro: Debounce, throttle, cache, misure, parallelismo controllato, caricamento pigro e paginazione: andare più veloci senza complicarsi la vita.
---

## JavaScript: debounce e throttle {#prestazioni-debounce-throttle}
tipo: ricetta
cosa: Due funzioni per limitare le chiamate frequenti: il debounce aspetta che l’utente smetta, il throttle lascia passare al massimo una chiamata ogni intervallo. La prova usa un tempo finto.
cerca: debounce throttle setTimeout limitare chiamate ricerca scroll resize eventi mock timers ritardo
livello: medio
vedi: js.debounce, js.set-timeout, js.mock-timers, dom.ricetta-debounce

### 1. Debounce: ripartire a ogni chiamata
cosa: Ogni nuova chiamata annulla il timer precedente. La funzione parte solo dopo un’attesa senza chiamate: ideale per la ricerca mentre si scrive.

```js
clearTimeout(timer)
timer = setTimeout(() => funzione(...argomenti), attesa)
```

### 2. Annullare ed eseguire subito
cosa: Due metodi in più servono quando si chiude la schermata (annulla) o si invia il modulo (esegui subito l’ultima chiamata).

```js
ritardata.annulla = () => clearTimeout(timer)
```

### 3. Throttle: una chiamata ogni intervallo
cosa: Se è passato abbastanza tempo la funzione parte subito; altrimenti si ricorda l’ultima chiamata e la si esegue alla fine dell’intervallo.

```js
const restante = intervallo - (Date.now() - ultimaEsecuzione)
if (restante <= 0) esegui(argomenti)
else argomentiInAttesa = argomenti
```

### 4. Quale scegliere
cosa: Il debounce serve quando conta solo il risultato finale (ricerca, salvataggio). Il throttle quando serve un aggiornamento regolare (scroll, ridimensionamento, avanzamento).

```js
window.addEventListener('scroll', throttle(aggiornaBarra, 100))
```

### 5. Provare senza aspettare
cosa: `mock.timers` di `node:test` fa scorrere `setTimeout` e `Date` a comando: la prova è istantanea e non dipende dalla velocità del computer.

```js
mock.timers.enable({ apis: ['setTimeout', 'Date'] })
mock.timers.tick(100)
```

### Completo

```js
import { mock } from 'node:test'

function debounce(funzione, attesa) {
  let timer = null
  let ultimiArgomenti = []
  function ritardata(...argomenti) {
    ultimiArgomenti = argomenti
    clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      funzione(...ultimiArgomenti)
    }, attesa)
  }
  ritardata.annulla = () => {
    clearTimeout(timer)
    timer = null
  }
  ritardata.esegui = () => {
    if (timer === null) return
    ritardata.annulla()
    funzione(...ultimiArgomenti)
  }
  return ritardata
}

function throttle(funzione, intervallo) {
  let ultimaEsecuzione = -Infinity
  let timer = null
  let inAttesa = []
  return function limitata(...argomenti) {
    const restante = intervallo - (Date.now() - ultimaEsecuzione)
    if (restante <= 0) {
      ultimaEsecuzione = Date.now()
      funzione(...argomenti)
      return
    }
    inAttesa = argomenti
    timer ??= setTimeout(() => {
      timer = null
      ultimaEsecuzione = Date.now()
      funzione(...inAttesa)
    }, restante)
  }
}

mock.timers.enable({ apis: ['setTimeout', 'Date'] })
let origine = Date.now()
const t = () => `t=${Date.now() - origine}`
const avanza = (ms) => {
  for (let passato = 0; passato < ms; passato += 10) mock.timers.tick(10)
}

const cerca = debounce((testo) => console.log(t(), 'cerco', testo), 300)
for (const testo of ['a', 'an', 'ann', 'anna']) {
  cerca(testo)
  avanza(100)
}
console.log(t(), 'dopo la digitazione, ancora niente')
avanza(250)

origine = Date.now()
const aggiorna = throttle((evento) => console.log(t(), evento), 400)
for (let i = 0; i < 10; i++) {
  aggiorna(`evento ${i}`)
  avanza(100)
}
avanza(400)
mock.timers.reset()
```

```uscita
t=400 dopo la digitazione, ancora niente
t=600 cerco anna
t=0 evento 0
t=400 evento 3
t=800 evento 7
t=1200 evento 9
```

## JavaScript: memoizzare una funzione {#prestazioni-memoizzazione}
tipo: ricetta
cosa: Una funzione che ricorda i risultati già calcolati, con chiave personalizzabile, limite di dimensione e versione asincrona che condivide le richieste uguali ancora in corso.
cerca: memoize cache Map fibonacci risultati ricordare promessa chiave JSON funzione pura
livello: medio
vedi: js.memoizza, js.map-crea, js.closure, algoritmi.ricorsione-fibonacci-memo, algoritmi.dinamica-fibonacci

### 1. Una Map come cache
cosa: La chiave deve identificare gli argomenti: per default si usa il loro JSON.

```js
const chiave = (...argomenti) => JSON.stringify(argomenti)
if (cache.has(k)) return cache.get(k)
```

### 2. Contare successi e mancati
cosa: Due contatori dicono se la cache serve davvero: se i successi sono pochi, non conviene.

```js
memoizzata.successi++
```

### 3. Limitare la memoria
cosa: Una `Map` ricorda l’ordine di inserimento: oltre il massimo si elimina la prima chiave. Per eliminare la meno usata serve una cache LRU.

```js
if (cache.size > massimo) cache.delete(cache.keys().next().value)
```

### 4. Memoizzare le richieste asincrone
cosa: Si salva la promessa, non il risultato: tre chiamate insieme fanno una sola richiesta. Se fallisce, si toglie dalla cache per poter riprovare.

```js
cache.set(k, promessa)
promessa.catch(() => cache.delete(k))
```

### 5. Quando non usarla
cosa: Solo per funzioni pure, cioè con lo stesso risultato per gli stessi argomenti. Date, numeri casuali e dati che cambiano non vanno memoizzati senza scadenza.

```js
const adesso = memoizza(() => Date.now())   // sbagliato: resta fermo
```

### Completo

```js
import { setTimeout as pausa } from 'node:timers/promises'

function memoizza(funzione, { chiave = (...argomenti) => JSON.stringify(argomenti), massimo = Infinity } = {}) {
  const cache = new Map()
  function memoizzata(...argomenti) {
    const k = chiave(...argomenti)
    if (cache.has(k)) {
      memoizzata.successi++
      return cache.get(k)
    }
    memoizzata.mancati++
    const valore = funzione(...argomenti)
    cache.set(k, valore)
    if (cache.size > massimo) cache.delete(cache.keys().next().value)
    return valore
  }
  memoizzata.successi = 0
  memoizzata.mancati = 0
  memoizzata.svuota = () => cache.clear()
  return memoizzata
}

function memoizzaAsincrona(funzione, chiave = (...argomenti) => JSON.stringify(argomenti)) {
  const cache = new Map()
  return (...argomenti) => {
    const k = chiave(...argomenti)
    if (!cache.has(k)) {
      const promessa = funzione(...argomenti)
      cache.set(k, promessa)
      promessa.catch(() => cache.delete(k))
    }
    return cache.get(k)
  }
}

const fib = memoizza((n) => (n < 2 ? n : fib(n - 1) + fib(n - 2)))
console.log('fib(50) =', fib(50))
console.log('mancati:', fib.mancati, 'successi:', fib.successi)

const area = memoizza((a, b) => a * b, { chiave: (a, b) => `${Math.min(a, b)}x${Math.max(a, b)}`, massimo: 2 })
area(3, 4)
area(4, 3)
area(5, 6)
area(7, 8)
area(3, 4)
console.log('area: mancati', area.mancati, 'successi', area.successi)

let richieste = 0
const carica = memoizzaAsincrona(async (id) => {
  richieste++
  await pausa(10)
  return { id, nome: 'Anna Bianchi' }
})
const risposte = await Promise.all([carica(1), carica(1), carica(1)])
console.log('richieste fatte:', richieste, '- risposte uguali:', risposte[0] === risposte[2])
```

```uscita
fib(50) = 12586269025
mancati: 51 successi: 48
area: mancati 4 successi 1
richieste fatte: 1 - risposte uguali: true
```

## JavaScript: cache LRU riusabile {#prestazioni-cache-lru-js}
tipo: ricetta
cosa: Una classe con `get`, `set`, `has` e `delete` che tiene al massimo N elementi e scarta quello usato meno di recente. Si appoggia all’ordine di inserimento di `Map`.
cerca: lru cache least recently used Map classe evict capacità scarta meno usato
livello: medio
vedi: js.classe-crea, js.classe-privato, js.map-crea, strutture.sd-lru-js, strutture.sd-lru-impl, ricette.dati-cache-scadenza

### 1. L’idea
cosa: Una `Map` ricorda l’ordine di inserimento. Se a ogni uso si sposta la chiave in fondo, la prima è sempre la meno usata di recente.

```js
const valore = this.#mappa.get(chiave)
this.#mappa.delete(chiave)
this.#mappa.set(chiave, valore)
```

### 2. Il costruttore e la capacità
cosa: La capacità deve essere un intero positivo: meglio rifiutare subito un valore assurdo.

```js
if (!Number.isInteger(massimo) || massimo < 1) throw new RangeError('massimo deve essere un intero positivo')
```

### 3. Scrivere e scartare
cosa: Dopo ogni `set` si controlla la dimensione: se è oltre il massimo si elimina la prima chiave della Map.

```js
if (this.#mappa.size > this.#massimo) this.#mappa.delete(this.#mappa.keys().next().value)
```

### 4. Calcolare solo se manca
cosa: `trovaOCalcola` evita di ripetere il pattern «leggi, se manca calcola, salva» in ogni punto del programma.

```js
cache.trovaOCalcola(id, () => leggiDalDatabase(id))
```

### Completo

```js
class CacheLRU {
  #massimo
  #mappa = new Map()
  successi = 0
  mancati = 0

  constructor(massimo) {
    if (!Number.isInteger(massimo) || massimo < 1) throw new RangeError('massimo deve essere un intero positivo')
    this.#massimo = massimo
  }

  get size() {
    return this.#mappa.size
  }

  has(chiave) {
    return this.#mappa.has(chiave)
  }

  get(chiave) {
    if (!this.#mappa.has(chiave)) {
      this.mancati++
      return undefined
    }
    const valore = this.#mappa.get(chiave)
    this.#mappa.delete(chiave)
    this.#mappa.set(chiave, valore)
    this.successi++
    return valore
  }

  set(chiave, valore) {
    this.#mappa.delete(chiave)
    this.#mappa.set(chiave, valore)
    if (this.#mappa.size > this.#massimo) this.#mappa.delete(this.#mappa.keys().next().value)
    return this
  }

  delete(chiave) {
    return this.#mappa.delete(chiave)
  }

  trovaOCalcola(chiave, calcola) {
    if (this.has(chiave)) return this.get(chiave)
    this.mancati++
    const valore = calcola()
    this.set(chiave, valore)
    return valore
  }

  chiavi() {
    return [...this.#mappa.keys()]
  }
}

const cache = new CacheLRU(3)
cache.set('a', 1).set('b', 2).set('c', 3)
cache.get('a')
cache.set('d', 4)
console.log('dal meno al più recente:', cache.chiavi().join(' '))
console.log('b presente:', cache.has('b'), '- a presente:', cache.has('a'))

let calcoli = 0
const lenta = (id) => cache.trovaOCalcola(id, () => ++calcoli * 100 + id)
console.log(lenta(7), lenta(7), lenta(8), lenta(7))
console.log('calcoli:', calcoli, '- successi:', cache.successi, '- mancati:', cache.mancati)

try {
  new CacheLRU(0)
} catch (errore) {
  console.log(errore.name + ':', errore.message)
}
```

```uscita
dal meno al più recente: c a d
b presente: false - a presente: true
107 107 208 107
calcoli: 2 - successi: 3 - mancati: 2
RangeError: massimo deve essere un intero positivo
```

## Python: cache LRU con scadenza {#prestazioni-cache-lru-python}
tipo: ricetta
cosa: Una cache con `OrderedDict` che scarta l’elemento meno usato e fa scadere i valori dopo un tempo; più il confronto con il decoratore `functools.lru_cache`.
cerca: lru cache OrderedDict move_to_end ttl scadenza functools lru_cache cache_info monotonic evict
livello: medio
vedi: py.ricetta-misura-tempo, strutture.sd-lru-ordereddict, strutture.sd-lru-cache-python

### 1. OrderedDict per l’ordine d’uso
cosa: `move_to_end` sposta una chiave in fondo; `popitem(last=False)` toglie la prima, cioè la meno usata.

```python
self._dati.move_to_end(chiave)
self._dati.popitem(last=False)
```

### 2. Salvare la scadenza accanto al valore
cosa: Si memorizza la coppia `(valore, scade)`; un orologio iniettabile rende la classe facile da provare.

```python
self._dati[chiave] = (valore, self._orologio() + self._durata)
```

### 3. Controllare la scadenza in lettura
cosa: Un valore scaduto si elimina e si comporta come se mancasse.

```python
if scade is not None and self._orologio() >= scade:
    del self._dati[chiave]
```

### 4. Il caso semplice: functools
cosa: Per le funzioni pure, `@lru_cache(maxsize=…)` fa tutto da solo e offre `cache_info()`. Non gestisce la scadenza.

```python
@lru_cache(maxsize=2)
def quadrato(n): ...
```

### Completo

```python
from collections import OrderedDict
from functools import lru_cache
import time


class CacheLRU:
    def __init__(self, massimo, durata=None, orologio=time.monotonic):
        if massimo < 1:
            raise ValueError("massimo deve essere almeno 1")
        self._massimo = massimo
        self._durata = durata
        self._orologio = orologio
        self._dati = OrderedDict()

    def __len__(self):
        return len(self._dati)

    def __contains__(self, chiave):
        return self.get(chiave, _MANCA) is not _MANCA

    def get(self, chiave, predefinito=None):
        if chiave not in self._dati:
            return predefinito
        valore, scade = self._dati[chiave]
        if scade is not None and self._orologio() >= scade:
            del self._dati[chiave]
            return predefinito
        self._dati.move_to_end(chiave)
        return valore

    def set(self, chiave, valore):
        scade = None if self._durata is None else self._orologio() + self._durata
        self._dati[chiave] = (valore, scade)
        self._dati.move_to_end(chiave)
        if len(self._dati) > self._massimo:
            self._dati.popitem(last=False)

    def chiavi(self):
        return list(self._dati)


_MANCA = object()

adesso = [0.0]
cache = CacheLRU(2, durata=10, orologio=lambda: adesso[0])
cache.set("anna", "Roma")
cache.set("marco", "Milano")
cache.get("anna")
cache.set("giulia", "Torino")
print("chiavi:", cache.chiavi())
print("marco presente:", "marco" in cache, "- anna presente:", "anna" in cache)

adesso[0] = 11.0
print("dopo 11 secondi:", cache.get("anna", "scaduto"), len(cache))


@lru_cache(maxsize=2)
def quadrato(n):
    return n * n


for n in [1, 2, 1, 3, 1, 2]:
    quadrato(n)
print(quadrato.cache_info())
```

```uscita
chiavi: ['anna', 'giulia']
marco presente: False - anna presente: True
dopo 11 secondi: scaduto 1
CacheInfo(hits=2, misses=4, maxsize=2, currsize=2)
```

## JavaScript: misurare il tempo con performance.now {#prestazioni-misura-js}
tipo: ricetta
cosa: Un piccolo banco di prova: scalda il codice, ripete la misura molte volte e riporta la mediana, più stabile della media, per confrontare due soluzioni.
cerca: performance.now benchmark misurare tempo mediana riscaldamento confronto Set includes ripetizioni cronometro
livello: medio
vedi: js.misura-tempo, js.performance-measure, js.console-time, algoritmi.complessita-quando-conta
uscita: varia

### 1. Un orologio preciso
cosa: `performance.now()` dà millisecondi con decimali ed è monotono: non salta se cambia l’ora del sistema.

```js
const inizio = performance.now()
funzione()
const durata = performance.now() - inizio
```

### 2. Scaldare il codice
cosa: Le prime esecuzioni sono più lente (compilazione, cache). Si scartano prima di misurare.

```js
for (let i = 0; i < riscaldamento; i++) funzione()
```

### 3. Ripetere e usare la mediana
cosa: Una misura sola è inutile. La mediana ignora i picchi dovuti ad altri programmi.

```js
tempi.sort((a, b) => a - b)
const mediana = tempi[Math.floor(tempi.length / 2)]
```

### 4. Evitare che il codice venga eliminato
cosa: Se il risultato non viene usato, il motore può saltare il lavoro. Si accumula in una variabile e la si stampa.

```js
risultato += funzione()
```

### Completo

```js
function misura(funzione, { ripetizioni = 30, riscaldamento = 5 } = {}) {
  let risultato = 0
  for (let i = 0; i < riscaldamento; i++) risultato += funzione()
  const tempi = []
  for (let i = 0; i < ripetizioni; i++) {
    const inizio = performance.now()
    risultato += funzione()
    tempi.push(performance.now() - inizio)
  }
  tempi.sort((a, b) => a - b)
  return { mediana: tempi[Math.floor(tempi.length / 2)], minimo: tempi[0], risultato }
}

const numeri = Array.from({ length: 5000 }, (_, i) => i * 2)
const insieme = new Set(numeri)
const cercati = Array.from({ length: 2000 }, (_, i) => i * 3)

const conArray = () => cercati.filter((n) => numeri.includes(n)).length
const conSet = () => cercati.filter((n) => insieme.has(n)).length

const a = misura(conArray)
const b = misura(conSet)

console.log(`array.includes: mediana ${a.mediana.toFixed(3)} ms, trovati ${conArray()}`)
console.log(`set.has:        mediana ${b.mediana.toFixed(3)} ms, trovati ${conSet()}`)
console.log(`il Set è più veloce: ${b.mediana < a.mediana}`)
```

## Python: misurare con timeit {#prestazioni-misura-python}
tipo: ricetta
cosa: Confronta due soluzioni con `timeit.repeat`, che disattiva il garbage collector, ripete la misura e permette di prendere il valore migliore, il meno disturbato dal sistema.
cerca: timeit repeat benchmark misurare tempo prestazioni confronto join concatenazione number min microsecondi
livello: medio
uscita: varia
vedi: py.ricetta-misura-tempo

### 1. Misurare un’espressione
cosa: `timeit.timeit` esegue il codice `number` volte e restituisce il tempo totale in secondi.

```python
timeit.timeit("sum(range(1000))", number=10_000)
```

### 2. Ripetere e prendere il minimo
cosa: Il tempo minimo è il più vicino al costo reale: gli altri valori includono i disturbi del sistema.

```python
tempi = timeit.repeat(codice, number=500, repeat=5, globals=globals())
migliore = min(tempi) / 500
```

### 3. Preparare i dati fuori dalla misura
cosa: Ciò che non va misurato si prepara prima: nelle espressioni si usa `setup` o `globals`.

```python
timeit.repeat("x in insieme", globals={"x": 9999, "insieme": insieme}, number=1000)
```

### 4. Convertire in unità comode
cosa: Si divide per il numero di esecuzioni e si moltiplica per un milione per avere microsecondi.

```python
f"{min(tempi) / numero * 1e6:.2f} µs"
```

### Completo

```python
import timeit

parole = [f"parola{i}" for i in range(1000)]


def con_piu():
    testo = ""
    for p in parole:
        testo += p + " "
    return testo


def con_join():
    return " ".join(parole) + " "


def migliore(funzione, numero=300, ripetizioni=5):
    tempi = timeit.repeat(funzione, number=numero, repeat=ripetizioni)
    return min(tempi) / numero


assert con_piu() == con_join()
a = migliore(con_piu)
b = migliore(con_join)
print(f"concatenazione con +=:  {a * 1e6:.1f} µs")
print(f"join:                   {b * 1e6:.1f} µs")

lista = list(range(5000))
insieme = set(lista)
c = min(timeit.repeat("4999 in lista", globals={"lista": lista}, number=1000, repeat=5))
d = min(timeit.repeat("4999 in insieme", globals={"insieme": insieme}, number=1000, repeat=5))
print(f"in lista: {c * 1e3:.3f} µs, in set: {d * 1e3:.3f} µs, il set è più veloce: {d < c}")
```

## JavaScript: parallelismo con concorrenza limitata {#prestazioni-concorrenza-limitata-js}
tipo: ricetta
cosa: Esegue una funzione asincrona su molti elementi, al massimo N alla volta, mantiene l’ordine dei risultati e si ferma al primo errore. Evita il caos di un `Promise.all` su mille richieste.
cerca: Promise.all concorrenza limite pool parallelo asincrono code throttle richieste worker coda attivi
livello: avanzato
vedi: js.concorrenza-limitata, js.promise-all, js.worker-thread

### 1. Il problema
cosa: `Promise.all(elementi.map(lavoro))` parte con tutti insieme: mille richieste possono saturare rete e database.

```js
await Promise.all(url.map(scarica))   // troppe insieme
```

### 2. Gli operai
cosa: Si avviano N funzioni «operaio». Ognuna prende il prossimo elemento libero finché ce ne sono: così non ne girano mai più di N.

```js
const i = prossimo++
if (i >= elementi.length) return
```

### 3. Tenere l’ordine
cosa: Il risultato dell’elemento `i` va nella posizione `i`, anche se finisce dopo gli altri.

```js
risultati[i] = await lavoro(elementi[i], i)
```

### 4. Fermarsi al primo errore
cosa: Un errore fa rifiutare `Promise.all`; un flag impedisce agli altri operai di cominciare nuovo lavoro.

```js
if (fermato) return
```

### Completo

```js
import { setTimeout as pausa } from 'node:timers/promises'

async function inParallelo(elementi, limite, lavoro) {
  const risultati = new Array(elementi.length)
  let prossimo = 0
  let fermato = false

  async function operaio() {
    while (!fermato) {
      const i = prossimo++
      if (i >= elementi.length) return
      try {
        risultati[i] = await lavoro(elementi[i], i)
      } catch (errore) {
        fermato = true
        throw errore
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limite, elementi.length) }, operaio))
  return risultati
}

let attivi = 0
let massimo = 0

async function scarica(numero) {
  attivi++
  massimo = Math.max(massimo, attivi)
  await pausa(10 + (numero % 3) * 5)
  attivi--
  return numero * numero
}

const risultati = await inParallelo(Array.from({ length: 12 }, (_, i) => i), 3, scarica)
console.log('risultati in ordine:', risultati.join(' '))
console.log('al massimo insieme:', massimo)

try {
  await inParallelo([1, 2, 3, 4, 5, 6], 2, async (n) => {
    await pausa(5)
    if (n === 4) throw new Error(`elemento ${n} non riuscito`)
    return n
  })
} catch (errore) {
  console.log('errore:', errore.message)
}
```

```uscita
risultati in ordine: 0 1 4 9 16 25 36 49 64 81 100 121
al massimo insieme: 3
errore: elemento 4 non riuscito
```

## Python: parallelismo con ThreadPoolExecutor {#prestazioni-parallelo-python}
tipo: ricetta
cosa: Esegue molte operazioni di attesa (rete, disco) con un numero massimo di thread, tiene l’ordine con `map`, raccoglie gli errori con `as_completed` e indica quando usare i processi.
cerca: ThreadPoolExecutor concurrent.futures max_workers as_completed map thread pool parallelo ProcessPoolExecutor Future
livello: avanzato
vedi: py.ricetta-misura-tempo

### 1. Un pool con limite
cosa: `max_workers` è il numero massimo di thread insieme; il blocco `with` li chiude quando il lavoro è finito.

```python
with ThreadPoolExecutor(max_workers=3) as pool:
    ...
```

### 2. Risultati in ordine con map
cosa: `pool.map` restituisce i risultati nell’ordine degli elementi, anche se i thread finiscono in disordine.

```python
risultati = list(pool.map(scarica, range(10)))
```

### 3. Gestire gli errori con submit
cosa: `submit` restituisce un `Future`; `result()` rilancia l’eccezione del thread, quindi si può gestire elemento per elemento.

```python
futuri = {pool.submit(scarica, n): n for n in elementi}
for futuro in as_completed(futuri):
    try: futuro.result()
    except ValueError as errore: ...
```

### 4. Thread o processi
cosa: I thread aiutano quando si aspetta (rete, file). Per calcoli pesanti in Python servono i processi: `ProcessPoolExecutor`, con il codice dentro `if __name__ == "__main__"`.

```python
from concurrent.futures import ProcessPoolExecutor
```

### Completo

```python
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

blocco = threading.Lock()
attivi = 0
massimo = 0


def scarica(numero):
    global attivi, massimo
    with blocco:
        attivi += 1
        massimo = max(massimo, attivi)
    time.sleep(0.05)
    with blocco:
        attivi -= 1
    if numero == 4:
        raise ValueError(f"elemento {numero} non riuscito")
    return numero * numero


with ThreadPoolExecutor(max_workers=3) as pool:
    risultati = list(pool.map(scarica, [0, 1, 2, 3, 5, 6]))
print("map in ordine:", risultati)

with ThreadPoolExecutor(max_workers=3) as pool:
    futuri = {pool.submit(scarica, n): n for n in range(10)}
    riusciti, errori = {}, {}
    for futuro in as_completed(futuri):
        n = futuri[futuro]
        try:
            riusciti[n] = futuro.result()
        except ValueError as errore:
            errori[n] = str(errore)

print("riusciti:", [riusciti[n] for n in sorted(riusciti)])
print("errori:", errori)
print("al massimo insieme:", massimo)
```

```uscita
map in ordine: [0, 1, 4, 9, 25, 36]
riusciti: [0, 1, 4, 9, 25, 36, 49, 64, 81]
errori: {4: 'elemento 4 non riuscito'}
al massimo insieme: 3
```

## JavaScript: caricare solo quando serve {#prestazioni-caricamento-pigro}
tipo: ricetta
cosa: Tre modi di rimandare il lavoro: un valore calcolato alla prima lettura, un modulo caricato con `import()` solo al momento dell’uso, una sequenza elaborata un elemento alla volta.
cerca: lazy loading pigro import dinamico getter iterator helpers generatore rimandare calcolo
livello: medio
vedi: js.import-dinamico, js.generatore-base, js.iteratore-helpers

### 1. Valore calcolato alla prima lettura
cosa: Una funzione che calcola una volta e poi restituisce sempre lo stesso valore: utile per configurazioni e risorse costose.

```js
const configurazione = pigro(() => leggiConfigurazione())
configurazione()
```

### 2. Proprietà pigra
cosa: Un getter si sostituisce con il valore calcolato: alla seconda lettura non c’è più nessun calcolo.

```js
Object.defineProperty(this, 'indice', { value: calcolaIndice() })
```

### 3. Caricare un modulo al bisogno
cosa: `import()` restituisce una promessa e carica il file solo quando viene eseguito: l’avvio resta veloce.

```js
const { esporta } = await import('./esporta-pdf.mjs')
```

### 4. Elaborare una sequenza un elemento alla volta
cosa: I generatori e gli iteratori calcolano il valore successivo solo quando viene richiesto: si può partire da una sequenza infinita e fermarsi dopo pochi elementi.

```js
naturali().filter((n) => n % 2).map((n) => n * n).take(3).toArray()
```

### Completo

```js
import { writeFileSync } from 'node:fs'

function pigro(calcola) {
  let pronto = false
  let valore
  return () => {
    if (!pronto) {
      valore = calcola()
      pronto = true
    }
    return valore
  }
}

let calcoli = 0
const configurazione = pigro(() => {
  calcoli++
  return { tema: 'scuro', lingua: 'it' }
})
console.log('calcoli prima dell’uso:', calcoli)
configurazione()
configurazione()
console.log('calcoli dopo due letture:', calcoli)

class Rubrica {
  constructor(contatti) {
    this.contatti = contatti
  }

  get indice() {
    calcoli++
    const indice = new Map(this.contatti.map((c) => [c.id, c]))
    Object.defineProperty(this, 'indice', { value: indice })
    return indice
  }
}

const rubrica = new Rubrica([{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }])
console.log(rubrica.indice.get(2).nome, rubrica.indice.get(1).nome, '- calcoli:', calcoli)

writeFileSync('esporta.mjs', 'console.log("modulo caricato")\nexport const esporta = (testo) => testo.toUpperCase()\n')
console.log('prima di import()')
const { esporta } = await import(new URL('./esporta.mjs', import.meta.url))
console.log(esporta('contatti'))

function* naturali() {
  let n = 0
  while (true) {
    yield n++
  }
}
console.log(naturali().filter((n) => n % 2 === 1).map((n) => n * n).take(4).toArray())
```

```uscita
calcoli prima dell’uso: 0
calcoli dopo due letture: 1
Marco Anna - calcoli: 2
prima di import()
modulo caricato
CONTATTI
[ 1, 9, 25, 49 ]
```

## Python: paginazione a cursore {#prestazioni-paginazione-cursore}
tipo: ricetta
cosa: Pagina un elenco ordinato ricordando l’ultimo elemento visto invece di saltare righe con `OFFSET`: è più veloce e non duplica i risultati se i dati cambiano.
cerca: paginazione cursore keyset pagination offset limit sqlite ordinamento pagina successiva base64 cognome
livello: avanzato
vedi: html.ricetta-paginazione, react.ricetta-paginazione, dbcodice.py-sqlite-inserisci, ricette.db-paginazione-ricerca

### 1. Il difetto di OFFSET
cosa: Con `OFFSET` il database legge e scarta tutte le righe precedenti, e se un elemento si inserisce tra due richieste, una riga compare due volte.

```sql
SELECT * FROM contatti ORDER BY cognome, id LIMIT 3 OFFSET 3
```

### 2. Un ordine totale
cosa: Se l’ordinamento non è unico (due «Rossi») il cursore non funziona: si aggiunge `id` come secondo criterio.

```sql
ORDER BY cognome, id
```

### 3. Partire dopo l’ultimo visto
cosa: Il confronto tra coppie `(cognome, id) > (?, ?)` seleziona le righe che seguono l’ultima. Un indice su queste due colonne rende la ricerca immediata.

```sql
SELECT id, cognome FROM contatti
WHERE (cognome, id) > (?, ?)
ORDER BY cognome, id LIMIT ?
```

### 4. Chiedere una riga in più
cosa: Si leggono `dimensione + 1` righe: se ne arrivano di più, c’è una pagina successiva e non serve un secondo conteggio.

```python
righe = conn.execute(sql, (*partenza, dimensione + 1)).fetchall()
ha_altre = len(righe) > dimensione
```

### 5. Un cursore opaco
cosa: Il cursore è un testo in base64 che il cliente rimanda così com’è: potrai cambiare il suo contenuto senza rompere nulla.

```python
base64.urlsafe_b64encode(json.dumps([cognome, id]).encode()).decode()
```

### Completo

```python
import base64
import json
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, cognome TEXT)")
conn.execute("CREATE INDEX idx_ordine ON contatti (cognome, id)")
conn.executemany("INSERT INTO contatti VALUES (?, ?, ?)", [
    (1, "Anna", "Bianchi"), (2, "Marco", "Conti"), (3, "Giulia", "Amato"), (4, "Luca", "Ferri"),
    (5, "Sara", "Bruni"), (6, "Paolo", "Galli"), (7, "Elena", "Costa"), (8, "Davide", "Marini"),
])


def codifica(cognome, id_):
    return base64.urlsafe_b64encode(json.dumps([cognome, id_]).encode()).decode()


def decodifica(cursore):
    cognome, id_ = json.loads(base64.urlsafe_b64decode(cursore))
    return cognome, id_


def pagina(dimensione, cursore=None):
    partenza = decodifica(cursore) if cursore else ("", 0)
    righe = conn.execute(
        "SELECT id, cognome FROM contatti WHERE (cognome, id) > (?, ?) ORDER BY cognome, id LIMIT ?",
        (*partenza, dimensione + 1),
    ).fetchall()
    ha_altre = len(righe) > dimensione
    righe = righe[:dimensione]
    prossimo = codifica(righe[-1][1], righe[-1][0]) if ha_altre else None
    return [cognome for _, cognome in righe], prossimo


primi, cursore = pagina(3)
print("pagina 1:", primi, "- altre:", cursore is not None)

conn.execute("INSERT INTO contatti VALUES (9, 'Irene', 'Alberti')")

con_cursore, cursore2 = pagina(3, cursore)
con_offset = [r[0] for r in conn.execute("SELECT cognome FROM contatti ORDER BY cognome, id LIMIT 3 OFFSET 3")]
print("pagina 2 con cursore:", con_cursore)
print("pagina 2 con OFFSET: ", con_offset)

ultima, cursore3 = pagina(3, cursore2)
print("pagina 3:", ultima, "- altre:", cursore3 is not None)
```

```uscita
pagina 1: ['Amato', 'Bianchi', 'Bruni'] - altre: True
pagina 2 con cursore: ['Conti', 'Costa', 'Ferri']
pagina 2 con OFFSET:  ['Bruni', 'Conti', 'Costa']
pagina 3: ['Galli', 'Marini'] - altre: False
```
