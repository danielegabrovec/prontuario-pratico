---
argomento: trie
titolo: Trie (albero dei prefissi)
intro: Un albero in cui ogni livello è una lettera: cercare una parola o un prefisso costa O(lunghezza), non O(numero di parole).
---

## Cercare parole per prefisso con filter {#sd-prefisso-js}
sintassi: parole.filter((p) => p.startsWith(prefisso))
cosa: Il modo diretto: controlla ogni parola. Costa O(n·m) per n parole lunghe m: va bene per elenchi piccoli, poi serve un trie.
cerca: startsWith filter prefisso autocompletamento ricerca lineare parole
livello: base
vedi: strutture.sd-trie-impl

```js
const parole = ['casa', 'caso', 'cane', 'ciao', 'dado']
console.log(parole.filter((p) => p.startsWith('ca')))
```

```uscita
[ 'casa', 'caso', 'cane' ]
```

## Cercare parole per prefisso in Python con bisect {#sd-prefisso-python}
sintassi: bisect.bisect_left(parole_ordinate, prefisso) · bisect.bisect_left(parole_ordinate, prefisso_successivo)
cosa: In una lista ordinata le parole con lo stesso prefisso sono vicine: due ricerche binarie (da `ca` a `cb`) ne trovano l’intervallo in O(log n).
cerca: bisect prefisso intervallo lista ordinata autocompletamento ricerca binaria
livello: medio
vedi: py.bisect-ordinata, strutture.sd-trie-impl

Il secondo estremo è il prefisso con l’ultima lettera aumentata di uno (`ca` diventa `cb`).

```python
import bisect

parole = sorted(['casa', 'caso', 'cane', 'ciao', 'dado'])
inizio = bisect.bisect_left(parole, 'ca')
fine = bisect.bisect_left(parole, 'cb')
print(parole[inizio:fine])
```

```uscita
['cane', 'casa', 'caso']
```

## Costruire un trie {#sd-trie-impl}
tipo: algoritmo
cosa: Un albero con un nodo per ogni lettera: `inserisci` scrive una parola, `cerca` verifica una parola intera, `haPrefisso` un prefisso.
tempo: inserisci, cerca e prefisso O(m), con m lunghezza della parola
spazio: O(somma delle lunghezze)
cerca: trie prefix tree albero prefissi inserisci cerca startsWith lettere nodi
livello: medio
vedi: strutture.sd-trie-completa, strutture.sd-prefisso-js

### Passi

1. Ogni nodo ha i figli (uno per lettera) e un segno `fine` che dice se lì finisce una parola.
2. Inserisci: per ogni lettera scendi nel figlio corrispondente, creandolo se manca; alla fine segna `fine`.
3. Trova: scendi lettera per lettera; se un figlio manca, il percorso non esiste.
4. Cerca una parola: il percorso esiste e il nodo finale ha `fine`.
5. Cerca un prefisso: il percorso deve esistere, il segno `fine` non conta.

```js
class Nodo {
  constructor() {
    this.figli = new Map()
    this.fine = false
  }
}

class Trie {
  constructor() {
    this.radice = new Nodo()
  }

  inserisci(parola) {
    let nodo = this.radice
    for (const lettera of parola) {
      if (!nodo.figli.has(lettera)) nodo.figli.set(lettera, new Nodo())
      nodo = nodo.figli.get(lettera)
    }
    nodo.fine = true
  }

  trova(prefisso) {
    let nodo = this.radice
    for (const lettera of prefisso) {
      nodo = nodo.figli.get(lettera)
      if (!nodo) return null
    }
    return nodo
  }

  cerca(parola) {
    return this.trova(parola)?.fine === true
  }

  haPrefisso(prefisso) {
    return this.trova(prefisso) !== null
  }
}

const trie = new Trie()
for (const parola of ['casa', 'caso', 'cane', 'ciao', 'cielo']) trie.inserisci(parola)
const esito = (b) => (b ? 'vero' : 'falso')
console.log(esito(trie.cerca('casa')), esito(trie.cerca('cas')))
console.log(esito(trie.haPrefisso('cas')), esito(trie.haPrefisso('do')))
```

```python
class Trie:
    def __init__(self):
        self.figli = {}
        self.fine = False

    def inserisci(self, parola):
        nodo = self
        for lettera in parola:
            nodo = nodo.figli.setdefault(lettera, Trie())
        nodo.fine = True

    def trova(self, prefisso):
        nodo = self
        for lettera in prefisso:
            nodo = nodo.figli.get(lettera)
            if nodo is None:
                return None
        return nodo

    def cerca(self, parola):
        nodo = self.trova(parola)
        return nodo is not None and nodo.fine

    def ha_prefisso(self, prefisso):
        return self.trova(prefisso) is not None


def esito(b):
    return 'vero' if b else 'falso'


trie = Trie()
for parola in ['casa', 'caso', 'cane', 'ciao', 'cielo']:
    trie.inserisci(parola)
print(esito(trie.cerca('casa')), esito(trie.cerca('cas')))
print(esito(trie.ha_prefisso('cas')), esito(trie.ha_prefisso('do')))
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct Nodo {
    struct Nodo *figli[26];
    int fine;
} Nodo;

void inserisci(Nodo *radice, const char *parola) {
    Nodo *nodo = radice;
    for (; *parola; parola++) {
        int i = *parola - 'a';
        if (!nodo->figli[i]) nodo->figli[i] = calloc(1, sizeof(Nodo));
        nodo = nodo->figli[i];
    }
    nodo->fine = 1;
}

const Nodo *trova(const Nodo *nodo, const char *prefisso) {
    for (; *prefisso && nodo; prefisso++) nodo = nodo->figli[*prefisso - 'a'];
    return nodo;
}

void libera(Nodo *nodo) {
    if (!nodo) return;
    for (int i = 0; i < 26; i++) libera(nodo->figli[i]);
    free(nodo);
}

int main(void) {
    Nodo *radice = calloc(1, sizeof(Nodo));
    const char *parole[] = { "casa", "caso", "cane", "ciao", "cielo" };
    for (int i = 0; i < 5; i++) inserisci(radice, parole[i]);
    const Nodo *a = trova(radice, "casa");
    const Nodo *b = trova(radice, "cas");
    printf("%s %s\n", a && a->fine ? "vero" : "falso", b && b->fine ? "vero" : "falso");
    printf("%s %s\n", trova(radice, "cas") ? "vero" : "falso", trova(radice, "do") ? "vero" : "falso");
    libera(radice);
    return 0;
}
```

```uscita
vero falso
vero falso
```

## Completare un prefisso con un trie {#sd-trie-completa}
tipo: algoritmo
cosa: Scende fino al nodo del prefisso e raccoglie tutte le parole sotto di lui, in ordine alfabetico.
tempo: O(m + k), con m lunghezza del prefisso e k dimensione del sottoalbero
spazio: O(k)
cerca: autocompletamento autocomplete trie prefisso suggerimenti parole visita
livello: avanzato
vedi: strutture.sd-trie-impl, strutture.sd-prefisso-python

### Passi

1. Scendi nel trie lungo le lettere del prefisso; se il percorso manca, non ci sono suggerimenti.
2. Parti dal nodo raggiunto con il testo uguale al prefisso.
3. Se il nodo ha `fine`, aggiungi il testo ai risultati.
4. Visita i figli in ordine alfabetico, aggiungendo la lettera al testo.
5. Le parole escono già ordinate.

```js
class Nodo {
  constructor() {
    this.figli = new Map()
    this.fine = false
  }
}

function inserisci(radice, parola) {
  let nodo = radice
  for (const lettera of parola) {
    if (!nodo.figli.has(lettera)) nodo.figli.set(lettera, new Nodo())
    nodo = nodo.figli.get(lettera)
  }
  nodo.fine = true
}

function completa(radice, prefisso) {
  let nodo = radice
  for (const lettera of prefisso) {
    nodo = nodo.figli.get(lettera)
    if (!nodo) return []
  }
  const risultato = []
  const raccogli = (corrente, testo) => {
    if (corrente.fine) risultato.push(testo)
    for (const lettera of [...corrente.figli.keys()].sort()) {
      raccogli(corrente.figli.get(lettera), testo + lettera)
    }
  }
  raccogli(nodo, prefisso)
  return risultato
}

const radice = new Nodo()
for (const parola of ['casa', 'caso', 'cane', 'ciao', 'cielo']) inserisci(radice, parola)
console.log(completa(radice, 'ca').join(' '))
console.log(completa(radice, 'ci').join(' '))
```

```python
class Nodo:
    def __init__(self):
        self.figli = {}
        self.fine = False


def inserisci(radice, parola):
    nodo = radice
    for lettera in parola:
        nodo = nodo.figli.setdefault(lettera, Nodo())
    nodo.fine = True


def completa(radice, prefisso):
    nodo = radice
    for lettera in prefisso:
        nodo = nodo.figli.get(lettera)
        if nodo is None:
            return []
    risultato = []

    def raccogli(corrente, testo):
        if corrente.fine:
            risultato.append(testo)
        for lettera in sorted(corrente.figli):
            raccogli(corrente.figli[lettera], testo + lettera)

    raccogli(nodo, prefisso)
    return risultato


radice = Nodo()
for parola in ['casa', 'caso', 'cane', 'ciao', 'cielo']:
    inserisci(radice, parola)
print(' '.join(completa(radice, 'ca')))
print(' '.join(completa(radice, 'ci')))
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct Nodo {
    struct Nodo *figli[26];
    int fine;
} Nodo;

void inserisci(Nodo *radice, const char *parola) {
    Nodo *nodo = radice;
    for (; *parola; parola++) {
        int i = *parola - 'a';
        if (!nodo->figli[i]) nodo->figli[i] = calloc(1, sizeof(Nodo));
        nodo = nodo->figli[i];
    }
    nodo->fine = 1;
}

static void raccogli(const Nodo *nodo, char *testo, int lunghezza, int *primo) {
    if (nodo->fine) {
        testo[lunghezza] = '\0';
        printf(*primo ? "%s" : " %s", testo);
        *primo = 0;
    }
    for (int i = 0; i < 26; i++) {
        if (nodo->figli[i]) {
            testo[lunghezza] = (char)('a' + i);
            raccogli(nodo->figli[i], testo, lunghezza + 1, primo);
        }
    }
}

void completa(const Nodo *radice, const char *prefisso) {
    char testo[32];
    int lunghezza = 0;
    const Nodo *nodo = radice;
    for (; prefisso[lunghezza] && nodo; lunghezza++) {
        testo[lunghezza] = prefisso[lunghezza];
        nodo = nodo->figli[prefisso[lunghezza] - 'a'];
    }
    int primo = 1;
    if (nodo) raccogli(nodo, testo, lunghezza, &primo);
    printf("\n");
}

void libera(Nodo *nodo) {
    if (!nodo) return;
    for (int i = 0; i < 26; i++) libera(nodo->figli[i]);
    free(nodo);
}

int main(void) {
    Nodo *radice = calloc(1, sizeof(Nodo));
    const char *parole[] = { "casa", "caso", "cane", "ciao", "cielo" };
    for (int i = 0; i < 5; i++) inserisci(radice, parole[i]);
    completa(radice, "ca");
    completa(radice, "ci");
    libera(radice);
    return 0;
}
```

```uscita
cane casa caso
ciao cielo
```
