---
argomento: greedy
titolo: Algoritmi greedy
intro: A ogni passo si sceglie la mossa che sembra migliore e non si torna indietro: veloci, ma giusti solo se il problema lo permette.
---

## Dare il resto con l’algoritmo greedy {#greedy-resto-monete}
tipo: algoritmo
cosa: Con tagli «canonici» (50, 20, 10, 5, 2, 1) prendi sempre la moneta più grande che entra nel resto: il risultato è il minimo.
tempo: O(n + m)
spazio: O(m)
cerca: resto cambio monete coin change greedy avido canonico tagli
livello: base
vedi: algoritmi.greedy-controesempio-resto, algoritmi.dinamica-monete

Con n tagli e m monete date. I tagli devono essere ordinati dal più grande al più piccolo; con tagli strani il metodo può sbagliare.

### Passi

1. Metti i tagli in ordine decrescente.
2. Per ogni taglio, finché il resto è almeno quel valore, prendi la moneta.
3. Sottrai il valore dal resto e aggiungi la moneta all’elenco.
4. Quando il resto vale zero hai finito.

```js
const tagli = [50, 20, 10, 5, 2, 1]
let resto = 87
const date = []
for (const taglio of tagli) {
  while (resto >= taglio) {
    date.push(taglio)
    resto -= taglio
  }
}
console.log(date.join(' '))
console.log(`${date.length} monete`)
```

```python
tagli = [50, 20, 10, 5, 2, 1]
resto = 87
date = []
for taglio in tagli:
    while resto >= taglio:
        date.append(taglio)
        resto -= taglio
print(*date)
print(f'{len(date)} monete')
```

```c
#include <stdio.h>

int main(void) {
    int tagli[] = {50, 20, 10, 5, 2, 1};
    int resto = 87, usate = 0;
    for (int i = 0; i < 6; i++) {
        while (resto >= tagli[i]) {
            printf("%s%d", usate ? " " : "", tagli[i]);
            resto -= tagli[i];
            usate++;
        }
    }
    printf("\n%d monete\n", usate);
    return 0;
}
```

```uscita
50 20 10 5 2
5 monete
```

## Scegliere più attività senza sovrapposizioni {#greedy-attivita-compatibili}
tipo: algoritmo
cosa: Ordina le attività per ora di fine e prendi ogni attività che inizia quando l’ultima scelta è finita: ottieni il massimo numero di attività compatibili.
tempo: O(n log n)
spazio: O(1)
cerca: activity selection interval scheduling riunioni sovrapposte intervalli compatibili
livello: medio
vedi: algoritmi.greedy-aule-riunioni, algoritmi.greedy-unisci-intervalli

Conta la fine, non l’inizio: ordinare per inizio o per durata dà risultati sbagliati.

### Passi

1. Ordina le attività per ora di fine crescente.
2. Tieni l’ora di fine dell’ultima attività scelta, all’inizio zero.
3. Scorri l’elenco: se l’attività inizia a quell’ora o dopo, scegli quella.
4. Aggiorna l’ora di fine con quella dell’attività scelta.

```js
const riunioni = [[9, 10], [9, 12], [10, 11], [11, 13], [12, 14], [13, 15], [14, 16]]
riunioni.sort((a, b) => a[1] - b[1])
let fine = 0
const scelte = []
for (const [inizio, termine] of riunioni) {
  if (inizio >= fine) {
    scelte.push(`${inizio}-${termine}`)
    fine = termine
  }
}
console.log(scelte.join(' '))
console.log(scelte.length)
```

```python
riunioni = [(9, 10), (9, 12), (10, 11), (11, 13), (12, 14), (13, 15), (14, 16)]
riunioni.sort(key=lambda r: r[1])
fine = 0
scelte = []
for inizio, termine in riunioni:
    if inizio >= fine:
        scelte.append(f'{inizio}-{termine}')
        fine = termine
print(*scelte)
print(len(scelte))
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { int inizio, fine; } Riunione;

static int per_fine(const void *a, const void *b) {
    return ((const Riunione *)a)->fine - ((const Riunione *)b)->fine;
}

int main(void) {
    Riunione r[] = {{9, 10}, {9, 12}, {10, 11}, {11, 13}, {12, 14}, {13, 15}, {14, 16}};
    int n = 7, fine = 0, scelte = 0;
    qsort(r, n, sizeof r[0], per_fine);
    for (int i = 0; i < n; i++) {
        if (r[i].inizio >= fine) {
            printf("%s%d-%d", scelte ? " " : "", r[i].inizio, r[i].fine);
            fine = r[i].fine;
            scelte++;
        }
    }
    printf("\n%d\n", scelte);
    return 0;
}
```

```uscita
9-10 10-11 11-13 13-15
4
```

## Unire intervalli sovrapposti {#greedy-unisci-intervalli}
tipo: algoritmo
cosa: Ordina gli intervalli per inizio e fondi ogni intervallo con il precedente se si toccano o si sovrappongono.
tempo: O(n log n)
spazio: O(n)
cerca: merge intervals fondere sovrapposti prenotazioni calendario range
livello: medio
vedi: algoritmi.greedy-attivita-compatibili, algoritmi.greedy-aule-riunioni

### Passi

1. Ordina gli intervalli per inizio crescente.
2. Metti il primo intervallo nel risultato.
3. Per ogni intervallo successivo, confronta il suo inizio con la fine dell’ultimo del risultato.
4. Se inizia prima o alla fine dell’ultimo, allunga la fine dell’ultimo al massimo delle due.
5. Altrimenti aggiungilo come intervallo nuovo.

```js
const intervalli = [[1, 3], [8, 10], [2, 6], [15, 18], [17, 20]]
intervalli.sort((a, b) => a[0] - b[0])
const uniti = [intervalli[0]]
for (const [inizio, fine] of intervalli.slice(1)) {
  const ultimo = uniti[uniti.length - 1]
  if (inizio <= ultimo[1]) ultimo[1] = Math.max(ultimo[1], fine)
  else uniti.push([inizio, fine])
}
console.log(uniti.map(([a, b]) => `${a}-${b}`).join(' '))
```

```python
intervalli = [(1, 3), (8, 10), (2, 6), (15, 18), (17, 20)]
intervalli.sort()
uniti = [list(intervalli[0])]
for inizio, fine in intervalli[1:]:
    ultimo = uniti[-1]
    if inizio <= ultimo[1]:
        ultimo[1] = max(ultimo[1], fine)
    else:
        uniti.append([inizio, fine])
print(*(f'{a}-{b}' for a, b in uniti))
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { int inizio, fine; } Intervallo;

static int per_inizio(const void *a, const void *b) {
    return ((const Intervallo *)a)->inizio - ((const Intervallo *)b)->inizio;
}

int main(void) {
    Intervallo v[] = {{1, 3}, {8, 10}, {2, 6}, {15, 18}, {17, 20}};
    int n = 5, ultimo = 0;
    qsort(v, n, sizeof v[0], per_inizio);
    for (int i = 1; i < n; i++) {
        if (v[i].inizio <= v[ultimo].fine) {
            if (v[i].fine > v[ultimo].fine) v[ultimo].fine = v[i].fine;
        } else {
            v[++ultimo] = v[i];
        }
    }
    for (int i = 0; i <= ultimo; i++) printf("%s%d-%d", i ? " " : "", v[i].inizio, v[i].fine);
    printf("\n");
    return 0;
}
```

```uscita
1-6 8-10 15-20
```

## Riempire lo zaino con parti di oggetti {#greedy-zaino-frazionario}
tipo: algoritmo
cosa: Se gli oggetti si possono spezzare, prendi prima quelli con il miglior rapporto valore/peso e l’ultimo solo in parte: il valore è il massimo possibile.
tempo: O(n log n)
spazio: O(1)
cerca: fractional knapsack zaino valore peso rapporto frazionario
livello: medio
vedi: algoritmi.dinamica-zaino

Se gli oggetti non si possono spezzare (zaino 0/1) il greedy non funziona e serve la programmazione dinamica.

### Passi

1. Per ogni oggetto calcola il rapporto valore/peso.
2. Ordina gli oggetti dal rapporto più alto al più basso.
3. Prendi l’oggetto intero finché entra nella capacità rimasta.
4. Del primo che non entra prendi solo la parte che avanza e fermati.

```js
const oggetti = [[30, 5], [80, 16], [40, 10], [90, 30]] // [valore, peso]
oggetti.sort((a, b) => b[0] / b[1] - a[0] / a[1])
let capacita = 40
let totale = 0
for (const [valore, peso] of oggetti) {
  const preso = Math.min(peso, capacita)
  totale += valore * preso / peso
  capacita -= preso
}
console.log(totale.toFixed(2))
```

```python
oggetti = [(30, 5), (80, 16), (40, 10), (90, 30)]  # (valore, peso)
oggetti.sort(key=lambda o: o[0] / o[1], reverse=True)
capacita = 40
totale = 0.0
for valore, peso in oggetti:
    preso = min(peso, capacita)
    totale += valore * preso / peso
    capacita -= preso
print(f'{totale:.2f}')
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { int valore, peso; } Oggetto;

static int per_rapporto(const void *a, const void *b) {
    const Oggetto *x = a, *y = b;
    return y->valore * x->peso - x->valore * y->peso;
}

int main(void) {
    Oggetto o[] = {{30, 5}, {80, 16}, {40, 10}, {90, 30}};
    int capacita = 40;
    double totale = 0;
    qsort(o, 4, sizeof o[0], per_rapporto);
    for (int i = 0; i < 4; i++) {
        int preso = o[i].peso < capacita ? o[i].peso : capacita;
        totale += (double)o[i].valore * preso / o[i].peso;
        capacita -= preso;
    }
    printf("%.2f\n", totale);
    return 0;
}
```

```uscita
177.00
```

## Quando il greedy sbaglia: controesempio sul resto {#greedy-controesempio-resto}
tipo: algoritmo
cosa: Con tagli 4, 3 e 1 il resto di 6 viene dato dal greedy con 3 monete (4+1+1) ma il minimo è 2 (3+3): confronta i due risultati.
tempo: O(importo · tagli)
spazio: O(importo)
cerca: counterexample greedy fails dynamic programming coin change tagli non canonici
livello: medio
vedi: algoritmi.greedy-resto-monete, algoritmi.dinamica-monete

Per dimostrare che un greedy è giusto serve una prova; per mostrare che è sbagliato ne serve uno solo, come questo.

### Passi

1. Calcola il resto con il greedy: prendi sempre il taglio più grande che entra.
2. Calcola il minimo vero con la programmazione dinamica: `minimo[v]` è il minimo di monete per il valore `v`.
3. Per ogni valore prova ogni taglio e tieni la scelta con meno monete.
4. Se i due numeri sono diversi, il greedy non è corretto per quei tagli.

```js
const tagli = [4, 3, 1]
const resto = 6
let rimasto = resto
let greedy = 0
for (const taglio of tagli) {
  greedy += Math.floor(rimasto / taglio)
  rimasto %= taglio
}
const minimo = [0]
for (let v = 1; v <= resto; v++) {
  minimo[v] = Math.min(...tagli.filter((t) => t <= v).map((t) => minimo[v - t] + 1))
}
console.log(`greedy: ${greedy} monete`)
console.log(`ottimo: ${minimo[resto]} monete`)
```

```python
tagli = [4, 3, 1]
resto = 6
rimasto = resto
greedy = 0
for taglio in tagli:
    greedy += rimasto // taglio
    rimasto %= taglio
minimo = [0] * (resto + 1)
for v in range(1, resto + 1):
    minimo[v] = min(minimo[v - t] + 1 for t in tagli if t <= v)
print(f'greedy: {greedy} monete')
print(f'ottimo: {minimo[resto]} monete')
```

```c
#include <stdio.h>

int main(void) {
    int tagli[] = {4, 3, 1};
    int resto = 6, rimasto = resto, greedy = 0, minimo[7] = {0};
    for (int i = 0; i < 3; i++) {
        greedy += rimasto / tagli[i];
        rimasto %= tagli[i];
    }
    for (int v = 1; v <= resto; v++) {
        minimo[v] = v;
        for (int i = 0; i < 3; i++)
            if (tagli[i] <= v && minimo[v - tagli[i]] + 1 < minimo[v])
                minimo[v] = minimo[v - tagli[i]] + 1;
    }
    printf("greedy: %d monete\n", greedy);
    printf("ottimo: %d monete\n", minimo[resto]);
    return 0;
}
```

```uscita
greedy: 3 monete
ottimo: 2 monete
```

## Controllare se si arriva all’ultima casella {#greedy-salto-ultima-casella}
tipo: algoritmo
cosa: Ogni casella dice quanto lontano puoi saltare: tieni la distanza massima raggiungibile e controlla che non resti mai indietro.
tempo: O(n)
spazio: O(1)
cerca: jump game salti raggiungibile casella array portata massima
livello: medio

### Passi

1. Parti con la distanza massima raggiungibile uguale a zero.
2. Scorri le caselle con il loro indice `i`.
3. Se `i` supera la distanza massima, sei bloccato: rispondi no.
4. Altrimenti aggiorna la distanza massima con `i` più il salto della casella.
5. Se finisci il giro, rispondi sì.

```js
function arriva(salti) {
  let lontano = 0
  for (let i = 0; i < salti.length; i++) {
    if (i > lontano) return false
    lontano = Math.max(lontano, i + salti[i])
  }
  return true
}
console.log(arriva([2, 3, 1, 1, 4]) ? 'si' : 'no')
console.log(arriva([3, 2, 1, 0, 4]) ? 'si' : 'no')
```

```python
def arriva(salti):
    lontano = 0
    for i, salto in enumerate(salti):
        if i > lontano:
            return False
        lontano = max(lontano, i + salto)
    return True


print('si' if arriva([2, 3, 1, 1, 4]) else 'no')
print('si' if arriva([3, 2, 1, 0, 4]) else 'no')
```

```c
#include <stdbool.h>
#include <stdio.h>

static bool arriva(const int *salti, int n) {
    int lontano = 0;
    for (int i = 0; i < n; i++) {
        if (i > lontano) return false;
        if (i + salti[i] > lontano) lontano = i + salti[i];
    }
    return true;
}

int main(void) {
    int a[] = {2, 3, 1, 1, 4}, b[] = {3, 2, 1, 0, 4};
    puts(arriva(a, 5) ? "si" : "no");
    puts(arriva(b, 5) ? "si" : "no");
    return 0;
}
```

```uscita
si
no
```

## Contare quante aule servono per le riunioni {#greedy-aule-riunioni}
tipo: algoritmo
cosa: Ordina separatamente inizi e fini: ogni riunione che inizia prima che ne finisca una aggiunge un’aula, altrimenti riusa quella appena liberata.
tempo: O(n log n)
spazio: O(n)
cerca: meeting rooms aule sale sovrapposizioni massimo contemporanee intervalli
livello: medio
vedi: algoritmi.greedy-attivita-compatibili, algoritmi.greedy-unisci-intervalli

### Passi

1. Metti tutti gli inizi in un elenco ordinato e tutte le fini in un altro.
2. Tieni un indice sulle fini, la prima che si libera, e un contatore di aule.
3. Per ogni inizio: se è prima della fine puntata, serve un’aula in più.
4. Altrimenti una riunione è finita: sposta l’indice alla fine successiva.
5. Alla fine il contatore è il numero minimo di aule.

```js
const riunioni = [[9, 11], [9, 10], [10, 12], [11, 13], [12, 14]]
const inizi = riunioni.map((r) => r[0]).sort((a, b) => a - b)
const fini = riunioni.map((r) => r[1]).sort((a, b) => a - b)
let aule = 0
let j = 0
for (const inizio of inizi) {
  if (inizio < fini[j]) aule++
  else j++
}
console.log(aule)
```

```python
riunioni = [(9, 11), (9, 10), (10, 12), (11, 13), (12, 14)]
inizi = sorted(r[0] for r in riunioni)
fini = sorted(r[1] for r in riunioni)
aule = 0
j = 0
for inizio in inizi:
    if inizio < fini[j]:
        aule += 1
    else:
        j += 1
print(aule)
```

```c
#include <stdio.h>
#include <stdlib.h>

static int crescente(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int main(void) {
    int inizi[] = {9, 9, 10, 11, 12}, fini[] = {11, 10, 12, 13, 14};
    int n = 5, aule = 0, j = 0;
    qsort(inizi, n, sizeof(int), crescente);
    qsort(fini, n, sizeof(int), crescente);
    for (int i = 0; i < n; i++) {
        if (inizi[i] < fini[j]) aule++;
        else j++;
    }
    printf("%d\n", aule);
    return 0;
}
```

```uscita
2
```

## Scegliere i lavori con scadenza e profitto {#greedy-lavori-scadenza}
tipo: algoritmo
cosa: Ogni lavoro dura un’unità di tempo e ha una scadenza: prendi i più redditizi per primi e mettili nell’ultima casella libera prima della scadenza.
tempo: O(n²)
spazio: O(n)
cerca: job sequencing deadline profitto scadenze scheduling lavori slot
livello: avanzato

### Passi

1. Ordina i lavori per profitto decrescente.
2. Prepara una casella di tempo per ogni unità fino alla scadenza massima.
3. Per ogni lavoro cerca, dalla sua scadenza verso l’inizio, una casella libera.
4. Se la trovi, metti il lavoro lì; se non c’è, scartalo.
5. Somma i profitti dei lavori sistemati.

```js
const lavori = [['A', 20, 2], ['B', 15, 2], ['C', 10, 1], ['D', 5, 3], ['E', 25, 1]]
lavori.sort((a, b) => b[1] - a[1])
const caselle = new Array(3).fill(null)
let totale = 0
for (const [nome, profitto, scadenza] of lavori) {
  for (let t = scadenza - 1; t >= 0; t--) {
    if (caselle[t] === null) {
      caselle[t] = nome
      totale += profitto
      break
    }
  }
}
console.log(caselle.filter((c) => c !== null).join(' '))
console.log(totale)
```

```python
lavori = [('A', 20, 2), ('B', 15, 2), ('C', 10, 1), ('D', 5, 3), ('E', 25, 1)]
lavori.sort(key=lambda lavoro: lavoro[1], reverse=True)
caselle = [None] * 3
totale = 0
for nome, profitto, scadenza in lavori:
    for t in range(scadenza - 1, -1, -1):
        if caselle[t] is None:
            caselle[t] = nome
            totale += profitto
            break
print(*(c for c in caselle if c is not None))
print(totale)
```

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { char nome; int profitto, scadenza; } Lavoro;

static int per_profitto(const void *a, const void *b) {
    return ((const Lavoro *)b)->profitto - ((const Lavoro *)a)->profitto;
}

int main(void) {
    Lavoro l[] = {{'A', 20, 2}, {'B', 15, 2}, {'C', 10, 1}, {'D', 5, 3}, {'E', 25, 1}};
    char caselle[3] = {0};
    int totale = 0, scritti = 0;
    qsort(l, 5, sizeof l[0], per_profitto);
    for (int i = 0; i < 5; i++) {
        for (int t = l[i].scadenza - 1; t >= 0; t--) {
            if (!caselle[t]) {
                caselle[t] = l[i].nome;
                totale += l[i].profitto;
                break;
            }
        }
    }
    for (int t = 0; t < 3; t++)
        if (caselle[t]) printf("%s%c", scritti++ ? " " : "", caselle[t]);
    printf("\n%d\n", totale);
    return 0;
}
```

```uscita
E A D
50
```
