---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Interi e decimali, arrotondamenti, math, Decimal, statistica, numeri casuali e il modulo datetime.
---

## Usare numeri interi senza limiti {#num-interi-grandi}
sintassi: 10 ** 30 · 1_000_000
cosa: Gli `int` di Python non hanno un limite di grandezza, crescono quanto serve; il carattere `_` rende leggibili i numeri lunghi.
cerca: int grandi overflow big integer bignum underscore separatore cifre illimitato
livello: base

```python
print(2 ** 100)
print(10 ** 20 + 1)
print(1_000_000 * 3)
```

```uscita
1267650600228229401496703205376
100000000000000000001
3000000
```

## Capire gli errori dei numeri decimali {#num-float-precisione}
sintassi: math.isclose(a, b)
cosa: I `float` sono approssimazioni in binario: `0.1 + 0.2` non è esattamente `0.3`. Per confrontarli usa `math.isclose`.
cerca: float precisione errore decimale 0.1+0.2 isclose epsilon virgola mobile confronto
livello: base
vedi: py.num-decimal

```python
import math

print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))
```

```uscita
0.30000000000000004
False True
```

## Arrotondare al numero intero più vicino {#num-round}
sintassi: round(numero)
cosa: Arrotonda all’intero più vicino; a metà strada sceglie il numero pari (`round(2.5)` dà `2`).
cerca: round arrotondare intero più vicino metà pari banker arrotondamento
concetto: numero.arrotonda
livello: base

L’arrotondamento al pari riduce l’errore sulle somme. Per portare sempre la metà verso l’alto usa `Decimal` con `ROUND_HALF_UP`.

```python
print(round(3.7), round(2.5), round(3.5), round(-2.5))
```

```uscita
4 2 4 -2
```

## Arrotondare a un numero di decimali {#num-decimali}
sintassi: round(numero, cifre)
cosa: Con il secondo argomento arrotonda alle cifre decimali indicate; con un valore negativo arrotonda a decine, centinaia…
cerca: round decimali cifre arrotondare virgola due decimali precisione
concetto: numero.decimali
livello: base

Il risultato è un `float` e può avere un valore binario diverso da quello atteso: `round(2.675, 2)` dà `2.67`. Per soldi usa `Decimal`.

```python
print(round(3.14159, 2))
print(round(1234.5678, -2))
print(round(2.675, 2))
```

```uscita
3.14
1200.0
2.67
```

## Arrotondare per difetto {#num-floor}
sintassi: math.floor(numero)
cosa: Restituisce il più grande intero minore o uguale al numero; con i negativi va verso l’infinito negativo.
cerca: floor arrotondare per difetto giù intero troncare math
concetto: numero.arrotonda-giu
livello: base

Per tagliare i decimali verso lo zero usa `math.trunc()` o `int()`.

```python
import math

print(math.floor(3.7), math.floor(-3.2))
print(int(-3.2), math.trunc(-3.2))
```

```uscita
3 -4
-3 -3
```

## Arrotondare per eccesso {#num-ceil}
sintassi: math.ceil(numero)
cosa: Restituisce il più piccolo intero maggiore o uguale al numero: utile per contare pagine o scatole necessarie.
cerca: ceil arrotondare per eccesso su soffitto pagine math intero
concetto: numero.arrotonda-su
livello: base

```python
import math

print(math.ceil(3.2), math.ceil(-3.7))
print(math.ceil(25 / 10))
```

```uscita
4 -3
3
```

## Valore assoluto di un numero {#num-abs}
sintassi: abs(numero)
cosa: Toglie il segno: restituisce la distanza dallo zero, per interi e decimali.
cerca: abs valore assoluto modulo segno negativo positivo distanza
concetto: numero.assoluto
livello: base

```python
print(abs(-5), abs(-2.5), abs(7))
```

```uscita
5 2.5 7
```

## Trovare il numero più grande o più piccolo {#num-minmax}
sintassi: max(a, b, …) · min(iterabile, default=valore)
cosa: Restituisce il maggiore o il minore tra più valori o tra gli elementi di una lista; `default` evita l’errore con liste vuote.
cerca: max min massimo minimo maggiore minore lista valori default vuota
concetto: numero.massimo
livello: base
vedi: py.lista-max, py.ricetta-max-campo

```python
print(max(3, 9, 4), min(3, 9, 4))
print(max([2, 8, 5]), max([], default=0))
```

```uscita
9 3
8 0
```

## Calcolare la radice quadrata {#num-radice}
sintassi: math.sqrt(numero) · math.isqrt(intero)
cosa: `sqrt` restituisce un decimale; `isqrt` la radice intera per difetto, esatta anche per numeri enormi.
cerca: sqrt radice quadrata isqrt math potenza 0.5
concetto: numero.radice
livello: base

```python
import math

print(math.sqrt(16), math.isqrt(17))
print(25 ** 0.5)
```

```uscita
4.0 4
5.0
```

## Limitare un numero a un intervallo {#num-limita}
sintassi: max(minimo, min(valore, massimo))
cosa: Mantiene il valore tra un minimo e un massimo: se esce, viene riportato al limite più vicino.
cerca: clamp limitare intervallo contenere tra minimo massimo saturare restringere
concetto: numero.limita
livello: base

```python
def limita(valore, minimo, massimo):
    return max(minimo, min(valore, massimo))

print(limita(15, 0, 10), limita(-3, 0, 10), limita(5, 0, 10))
```

```uscita
10 0 5
```

## Verificare se un numero è pari {#num-pari}
sintassi: n % 2 == 0
cosa: Un intero è pari se il resto della divisione per 2 è zero; dispari se è 1.
cerca: pari dispari even odd modulo resto divisibile controllo
concetto: numero.pari-dispari
livello: base

```python
for n in [4, 7]:
    print(n, 'pari' if n % 2 == 0 else 'dispari')
```

```uscita
4 pari
7 dispari
```

## Usare Decimal per i soldi {#num-decimal}
sintassi: Decimal('0.10')
cosa: `Decimal` calcola in base 10 senza gli errori dei `float`: crealo da un testo, non da un numero decimale, e arrotonda con `quantize`.
cerca: decimal soldi denaro prezzi precisione quantize ROUND_HALF_UP contabilità valuta
livello: medio
vedi: py.decimal-iva, py.decimal-precisione

`Decimal(0.1)` conserva già l’errore del `float`: scrivi `Decimal('0.1')`.

```python
from decimal import Decimal, ROUND_HALF_UP

totale = Decimal('0.10') + Decimal('0.20')
print(totale, totale == Decimal('0.30'))
prezzo = Decimal('1.235').quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
print(prezzo)
```

```uscita
0.30 True
1.24
```

## Calcolare con le frazioni {#num-fraction}
sintassi: Fraction(numeratore, denominatore)
cosa: `Fraction` tiene numeratore e denominatore interi: le operazioni sono esatte e il risultato è già semplificato.
cerca: fraction frazioni razionali numeratore denominatore esatto semplificare fractions
livello: medio

```python
from fractions import Fraction

somma = Fraction(1, 3) + Fraction(1, 6)
print(somma, float(somma))
print(Fraction('0.75'))
```

```uscita
1/2 0.5
3/4
```

## Usare le funzioni del modulo math {#num-math}
sintassi: math.pi · math.hypot(x, y) · math.log10(x) · math.gcd(a, b)
cosa: Il modulo `math` offre costanti, logaritmi, trigonometria, `gcd` e `factorial`.
cerca: math pi seno coseno logaritmo gcd factorial hypot trigonometria costanti libreria
livello: base

```python
import math

print(round(math.pi, 4), math.hypot(3, 4))
print(math.log10(1000), math.gcd(12, 18), math.factorial(5))
```

```uscita
3.1416 5.0
3.0 6 120
```

## Scrivere un numero in binario o esadecimale {#num-basi}
sintassi: bin(n) · oct(n) · hex(n) · f'{n:x}' · f'{n:08b}'
cosa: `bin`, `oct` e `hex` danno il testo con prefisso; il formato `x`, `b` e `o` nelle f-string lo dà senza prefisso e con zeri.
cerca: binario esadecimale ottale base conversione hex bin oct bit rappresentazione
livello: medio

```python
print(bin(10), oct(8), hex(255))
print(f'{255:x} {255:X} {5:08b}')
```

```uscita
0b1010 0o10 0xff
ff FF 00000101
```

## Calcolare media, mediana e deviazione standard {#num-statistics}
sintassi: statistics.mean(dati) · median(dati) · mode(dati) · stdev(dati)
cosa: Il modulo `statistics` calcola le misure statistiche di base su una lista di numeri.
cerca: statistics media mediana moda deviazione standard stdev varianza average statistica
concetto: numero.media
livello: medio

```python
import statistics

voti = [6, 7, 8, 8, 10]
print(statistics.mean(voti), statistics.median(voti), statistics.mode(voti))
print(round(statistics.stdev(voti), 3))
```

```uscita
7.8 8 8
1.483
```

## Generare un numero casuale decimale {#random-decimale}
sintassi: random.random() · random.uniform(a, b)
cosa: `random()` restituisce un decimale tra 0 incluso e 1 escluso; `uniform(a, b)` uno tra due estremi.
cerca: random numero casuale decimale float uniform probabilità generare
concetto: numero.casuale
livello: base
uscita: varia

I numeri di `random` non sono adatti alla sicurezza: per password e token usa il modulo `secrets`.

```python
import random

print(random.random())
print(random.uniform(1, 10))
```

## Generare un intero casuale in un intervallo {#random-intero}
sintassi: random.randint(a, b)
cosa: Restituisce un intero tra `a` e `b`, estremi inclusi; per un intervallo con passo e fine esclusa c’è `randrange`.
cerca: randint randrange dado intero casuale intervallo random numero tra
concetto: numero.casuale-intervallo
livello: base
uscita: varia

```python
import random

print(random.randint(1, 6))
print(random.randrange(0, 100, 10))
```

## Scegliere uno o più elementi a caso {#random-choice}
sintassi: random.choice(lista) · random.sample(lista, k)
cosa: `choice` ne prende uno; `sample` ne estrae `k` diversi, senza ripetizioni; `choices` li estrae con ripetizione.
cerca: random choice sample choices estrarre sorteggio elemento casuale lista scegliere
concetto: lista.elemento-casuale
livello: base
uscita: varia
vedi: py.secrets-password

```python
import random

nomi = ['Anna', 'Marco', 'Giulia', 'Luca']
print(random.choice(nomi))
print(random.sample(nomi, 2))
```

## Mescolare una lista {#random-shuffle}
sintassi: random.shuffle(lista)
cosa: Mette in ordine casuale gli elementi della lista sul posto e restituisce `None`; per non toccare l’originale usa `random.sample(lista, len(lista))`.
cerca: shuffle mescolare rimescolare ordine casuale lista random mazzo
concetto: lista.mescola
livello: base
uscita: varia

```python
import random

nomi = ['Anna', 'Marco', 'Giulia', 'Luca']
random.shuffle(nomi)
print(nomi)
```

## Rendere ripetibili i numeri casuali {#random-seed}
sintassi: random.seed(valore)
cosa: Con lo stesso seme la sequenza casuale è identica a ogni esecuzione: utile per test e simulazioni da riprodurre.
cerca: seed seme riproducibile deterministico test random ripetibile sequenza
livello: medio

```python
import random

random.seed(7)
a = [random.randint(1, 100) for _ in range(3)]
random.seed(7)
b = [random.randint(1, 100) for _ in range(3)]
print(a == b)
```

```uscita
True
```

## Ottenere la data e l’ora attuali {#data-adesso}
sintassi: datetime.now()
cosa: Restituisce un oggetto `datetime` con data e ora locali del computer.
cerca: now adesso ora attuale corrente datetime timestamp orologio
concetto: data.adesso
livello: base
uscita: varia

Per un’ora indipendente dal fuso usa `datetime.now(timezone.utc)`.

```python
from datetime import datetime

adesso = datetime.now()
print(adesso)
print(adesso.hour, adesso.minute)
```

## Ottenere la data di oggi {#data-oggi}
sintassi: date.today()
cosa: Restituisce solo la data di oggi, senza ora; `isoformat()` la scrive come AAAA-MM-GG.
cerca: today oggi data odierna date giorno corrente iso
concetto: data.oggi
livello: base
uscita: varia

```python
from datetime import date

oggi = date.today()
print(oggi.isoformat())
```

## Creare una data {#data-crea}
sintassi: date(anno, mese, giorno) · datetime(anno, mese, giorno, ora, minuto)
cosa: Costruisce una data o un’ora precisa; i mesi vanno da 1 a 12, non da 0 a 11, e una data impossibile solleva `ValueError`.
cerca: date datetime costruire creare data specifica anno mese giorno ora
concetto: data.crea
livello: base

```python
from datetime import date, datetime

d = date(2027, 5, 3)
dt = datetime(2027, 5, 3, 14, 30)
print(d, dt)
print(d.year, d.month, d.day)
```

```uscita
2027-05-03 2027-05-03 14:30:00
2027 5 3
```

## Leggere una data da un testo {#data-leggi}
sintassi: datetime.strptime(testo, formato)
cosa: Interpreta un testo secondo un formato con codici come `%d`, `%m`, `%Y`, `%H`, `%M`; se non combacia solleva `ValueError`.
cerca: strptime parse data testo stringa formato convertire leggere interpretare
concetto: data.leggi
livello: base

Per il formato standard AAAA-MM-GG è più semplice `date.fromisoformat('2027-05-03')`.

```python
from datetime import datetime

d = datetime.strptime('03/05/2027 14:30', '%d/%m/%Y %H:%M')
print(d)
print(d.date())
```

```uscita
2027-05-03 14:30:00
2027-05-03
```

## Scrivere una data in un testo {#data-formatta}
sintassi: data.strftime(formato) · f'{data:%d/%m/%Y}'
cosa: Trasforma la data in testo secondo un formato; `%d` giorno, `%m` mese, `%Y` anno a 4 cifre, `%H:%M:%S` ora.
cerca: strftime formattare data stringa formato italiano giorno mese anno isoformat
concetto: data.formatta
livello: base
vedi: py.ricetta-data-mesi, py.data-iso

I codici `%A` e `%B` danno nomi di giorni e mesi nella lingua del sistema; per l’italiano sicuro usa una lista scritta a mano.

```python
from datetime import datetime

d = datetime(2027, 5, 3, 14, 30)
print(d.strftime('%d/%m/%Y %H:%M'))
print(f'{d:%d-%m-%y}')
print(d.isoformat())
```

```uscita
03/05/2027 14:30
03-05-27
2027-05-03T14:30:00
```

## Scrivere e leggere le date in formato ISO {#data-iso}
sintassi: data.isoformat() · date.fromisoformat(testo)
cosa: Il formato AAAA-MM-GG è ordinabile come testo e senza ambiguità; `fromisoformat` lo rilegge in una data.
cerca: iso 8601 isoformat fromisoformat data standard AAAA-MM-GG scambio dati
livello: base

```python
from datetime import date, datetime

d = date.fromisoformat('2027-05-03')
print(d.isoformat(), d.year)
print(datetime.fromisoformat('2027-05-03T14:30:00'))
```

```uscita
2027-05-03 2027
2027-05-03 14:30:00
```

## Aggiungere giorni a una data {#data-aggiungi}
sintassi: data + timedelta(days=n)
cosa: `timedelta` rappresenta una durata (giorni, ore, minuti, settimane); sommandola o sottraendola sposti la data.
cerca: timedelta aggiungere sottrarre giorni settimane ore durata scadenza addizione data
concetto: data.aggiungi
livello: base

```python
from datetime import date, timedelta

d = date(2027, 5, 3)
print(d + timedelta(days=30))
print(d - timedelta(weeks=1))
```

```uscita
2027-06-02
2027-04-26
```

## Contare i giorni tra due date {#data-differenza}
sintassi: data2 - data1
cosa: La sottrazione di due date dà un `timedelta`: `.days` sono i giorni interi, `.total_seconds()` la durata in secondi.
cerca: differenza giorni tra date sottrazione timedelta intervallo età quanti giorni
concetto: data.differenza
livello: base

```python
from datetime import date

a = date(2027, 5, 3)
b = date(2027, 7, 1)
differenza = b - a
print(differenza.days)
print(differenza)
```

```uscita
59
59 days, 0:00:00
```

## Confrontare due date {#data-confronta}
sintassi: data1 < data2 · data1 == data2
cosa: Le date si confrontano con gli operatori normali e si ordinano con `sorted`, `min` e `max`.
cerca: confronto date prima dopo uguale ordinare maggiore minore precedente successiva
concetto: data.confronta
livello: base

```python
from datetime import date

a = date(2027, 5, 3)
b = date(2027, 7, 1)
print(a < b, a == date(2027, 5, 3))
print(max(a, b))
```

```uscita
True True
2027-07-01
```

## Sapere che giorno della settimana è {#data-giorno-settimana}
sintassi: data.weekday() · data.isoweekday()
cosa: `weekday()` restituisce 0 per lunedì fino a 6 per domenica; `isoweekday()` da 1 a 7. I nomi si prendono da una lista.
cerca: weekday giorno settimana lunedì domenica isoweekday nome giorno calendario
concetto: data.giorno-settimana
livello: base

```python
from datetime import date

GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì',
          'venerdì', 'sabato', 'domenica']
d = date(2027, 5, 3)
print(d.weekday(), GIORNI[d.weekday()])
```

```uscita
0 lunedì
```

## Calcolare l’età da una data di nascita {#data-eta}
sintassi: oggi.year - nato.year - ((oggi.month, oggi.day) < (nato.month, nato.day))
cosa: Sottrae gli anni e toglie uno se il compleanno di quest’anno non è ancora arrivato; il confronto fra tuple evita gli `if` annidati.
cerca: età anni compleanno data di nascita calcolare age differenza anni
concetto: data.eta
livello: medio

```python
from datetime import date

def calcola_eta(nato, oggi):
    anni = oggi.year - nato.year
    if (oggi.month, oggi.day) < (nato.month, nato.day):
        anni -= 1
    return anni

print(calcola_eta(date(1990, 5, 12), date(2027, 5, 11)))
print(calcola_eta(date(1990, 5, 12), date(2027, 5, 12)))
```

```uscita
36
37
```

## Ottenere un timestamp Unix {#data-timestamp}
sintassi: datetime.timestamp() · datetime.fromtimestamp(secondi, tz)
cosa: Il timestamp sono i secondi trascorsi dal 1° gennaio 1970 UTC. Indica sempre il fuso: senza, Python usa quello locale.
cerca: timestamp unix epoch secondi fromtimestamp time.time utc conversione
concetto: data.timestamp
livello: medio

```python
from datetime import datetime, timezone

d = datetime(2027, 5, 3, tzinfo=timezone.utc)
print(d.timestamp())
print(datetime.fromtimestamp(0, tz=timezone.utc))
```

```uscita
1809302400.0
1970-01-01 00:00:00+00:00
```

## Usare i fusi orari con zoneinfo {#data-zoneinfo}
sintassi: ZoneInfo('Europe/Rome')
cosa: Associa a una data un fuso con nome e gestisce da solo l’ora legale; `astimezone` converte tra fusi.
cerca: zoneinfo fuso orario timezone ora legale Europe Rome astimezone UTC conversione
concetto: data.fuso-orario
livello: medio
da: Python 3.9

Su Windows, se il fuso non si trova, installa il pacchetto `tzdata` con pip.

```python
from datetime import datetime
from zoneinfo import ZoneInfo

roma = datetime(2027, 7, 1, 12, 0, tzinfo=ZoneInfo('Europe/Rome'))
print(roma)
print(roma.astimezone(ZoneInfo('America/New_York')))
```

```uscita
2027-07-01 12:00:00+02:00
2027-07-01 06:00:00-04:00
```

## Usare il calendario: anni bisestili e mesi {#data-calendar}
sintassi: calendar.isleap(anno) · calendar.monthrange(anno, mese)
cosa: `isleap` dice se l’anno è bisestile; `monthrange` restituisce il giorno della settimana del primo del mese e quanti giorni ha.
cerca: calendar bisestile giorni del mese ultimo giorno monthrange isleap calendario
concetto: data.ultimo-giorno-mese
livello: medio

```python
import calendar

print(calendar.isleap(2028), calendar.isleap(2027))
primo, giorni = calendar.monthrange(2028, 2)
print(giorni, int(primo))
```

```uscita
True False
29 1
```

## Fermare il programma per un po’ {#data-pausa}
sintassi: time.sleep(secondi)
cosa: Sospende l’esecuzione per il numero di secondi indicato, anche decimale.
cerca: sleep pausa attendere aspettare ritardo delay time secondi sospendere
concetto: data.pausa
livello: base

Nei programmi asincroni usa `await asyncio.sleep()`: `time.sleep` blocca tutto.

```python
import time

print('Attendo...')
time.sleep(0.2)
print('Fatto')
```

```uscita
Attendo...
Fatto
```

## Sapere il numero della settimana {#data-settimana-iso}
sintassi: data.isocalendar()  ·  data.strftime('%W')
cosa: `isocalendar()` restituisce anno, numero della settimana ISO (da 1 a 53, la settimana inizia di lunedì) e giorno della settimana; `%W` e `%U` danno altri conteggi.
cerca: settimana numero isocalendar iso week weeknumber calendario anno settimane
livello: medio
vedi: py.data-giorno-settimana

L’anno ISO può differire da quello della data: il 1° gennaio può cadere nella settimana 52 o 53 dell’anno prima.

```python
from datetime import date

d = date(2027, 5, 3)
iso = d.isocalendar()
print(iso.week, iso.weekday, iso.year)
print(date(2027, 1, 1).isocalendar())
```

```uscita
18 1 2027
datetime.IsoCalendarDate(year=2026, week=53, weekday=5)
```
