---
argomento: filtri
titolo: Filtri, ordine e pagine
intro: I metodi che si concatenano a select, update e delete per scegliere, ordinare e limitare le righe.
---

## Filtrare per uguaglianza {#eq}
sintassi: .eq('colonna', valore)
cosa: Tiene solo le righe in cui la colonna è uguale al valore; più filtri concatenati si sommano con AND.
cerca: eq equals uguale filtro where condizione match uguaglianza
concetto: sql.filtra
livello: base
vedi: supabase.neq, supabase.single, supabase.update

I filtri vanno dopo `select`, `update` o `delete` e prima di `order` e `limit` solo per leggibilità: l’ordine delle chiamate non cambia il risultato.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase.from('contatti').select('nome, citta').eq('citta', 'Milano').eq('preferito', false)
console.log(data)
```

## Escludere un valore {#neq}
sintassi: .neq('colonna', valore)
cosa: Tiene le righe in cui la colonna è diversa dal valore. Le righe con la colonna vuota (`null`) non vengono incluse.
cerca: neq not equal diverso escludere differente not
livello: base
vedi: supabase.eq, supabase.is-null

Per includere anche i `null` usa `.or('citta.neq.Roma,citta.is.null')`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase.from('contatti').select('nome, citta').neq('citta', 'Roma')
console.log(data?.length)
```

## Confrontare numeri e date {#confronto}
sintassi: .gt('colonna', v)   .gte   .lt   .lte
cosa: Maggiore, maggiore o uguale, minore, minore o uguale: funzionano con numeri, date e testi.
cerca: gt gte lt lte maggiore minore intervallo range confronto date numeri between
livello: base
vedi: supabase.eq, supabase.ordina

Per un intervallo concatena due filtri sulla stessa colonna: `gte` per l’inizio e `lt` per la fine.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase
  .from('chiamate')
  .select('contatto_id, minuti')
  .gte('giorno', '2027-06-01')
  .lt('giorno', '2027-07-01')
  .gt('minuti', 5)
console.log(data)
```

## Cercare un testo parziale {#ilike}
sintassi: .ilike('colonna', '%testo%')
cosa: Cerca un pezzo di testo senza distinguere maiuscole e minuscole; `%` sta per «qualsiasi sequenza» e `like` fa lo stesso distinguendole.
cerca: ilike like ricerca testo contiene parziale cerca wildcard percentuale search
concetto: sql.filtra-testo
livello: base
vedi: supabase.or, supabase.eq

Metti il testo dell’utente dentro il valore, mai dentro la stringa dei filtri di `or`, dove virgole e parentesi hanno un significato.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const cercato = 'bia'
const { data } = await supabase.from('contatti').select('nome, cognome').ilike('cognome', `%${cercato}%`)
console.log(data)
```

## Filtrare con un elenco di valori {#in}
sintassi: .in('colonna', [valore1, valore2])
cosa: Tiene le righe in cui la colonna vale uno qualsiasi dei valori della lista.
cerca: in lista valori elenco uno tra any multiplo includi
concetto: sql.filtra-lista
livello: base
vedi: supabase.eq, supabase.or

Con una lista vuota non torna nessuna riga.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const citta = ['Roma', 'Milano']
const { data } = await supabase.from('contatti').select('nome, citta').in('citta', citta)
console.log(data?.map((contatto) => contatto.nome))
```

## Cercare i valori mancanti {#is-null}
sintassi: .is('colonna', null)   .not('colonna', 'is', null)
cosa: `eq('colonna', null)` non funziona: per i valori vuoti serve `is`; per escluderli si nega con `not`.
cerca: null vuoto mancante is not null isnull valore assente booleano true false
concetto: sql.filtra-null
livello: base
vedi: supabase.neq, supabase.eq

`is` accetta anche `true` e `false` per le colonne booleane.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const senzaEmail = await supabase.from('contatti').select('nome').is('email', null)
const conEmail = await supabase.from('contatti').select('nome').not('email', 'is', null)
console.log(senzaEmail.data?.length, conEmail.data?.length)
```

## Combinare condizioni con OR {#or}
sintassi: .or('colonna.operatore.valore,altra.operatore.valore')
cosa: Tiene le righe che rispettano almeno una delle condizioni, scritte come testo separate da virgole.
cerca: or oppure condizioni alternative filtro composto logico disgiunzione and
livello: medio
vedi: supabase.eq, supabase.in

Gli operatori hanno i nomi dei metodi: `eq`, `neq`, `gt`, `ilike`, `is`. I filtri concatenati normali restano in AND.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase
  .from('contatti')
  .select('nome, citta, preferito')
  .or('citta.eq.Roma,preferito.is.true')
console.log(data)
```

## Ordinare il risultato {#ordina}
sintassi: .order('colonna', { ascending: false })
cosa: Ordina per una colonna, crescente per impostazione predefinita; concatena più `order` per ordinare su più colonne.
cerca: order sort ordinare ordinamento ascending descending nullsFirst decrescente
concetto: sql.ordina
livello: base
vedi: supabase.range, supabase.limit

Senza `order` l’ordine delle righe non è garantito, soprattutto dopo un aggiornamento.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase
  .from('contatti')
  .select('nome, cognome')
  .order('cognome', { ascending: true })
  .order('nome', { ascending: true })
console.log(data)
```

## Limitare le righe {#limit}
sintassi: .limit(numero)
cosa: Restituisce al massimo il numero di righe indicato: utile per «gli ultimi dieci» insieme a `order`.
cerca: limit top primi n massimo righe prime ultime
concetto: sql.limita
livello: base
vedi: supabase.ordina, supabase.range

Il progetto Supabase ha anche un tetto massimo di righe per risposta (1000 per impostazione predefinita): oltre quel numero serve la paginazione.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase
  .from('chiamate')
  .select('contatto_id, minuti, giorno')
  .order('giorno', { ascending: false })
  .limit(3)
console.log(data)
```

## Paginare con range {#range}
sintassi: .range(da, a)
cosa: Restituisce le righe dalla posizione `da` alla posizione `a`, estremi inclusi, contando da zero.
cerca: paginazione pagine offset page range impaginare scorrere infinite scroll
concetto: sql.impagina
livello: medio
vedi: supabase.ordina, supabase.conta

Per la pagina `n` di `dimensione` righe: da `n * dimensione` a `n * dimensione + dimensione - 1`. Ordina sempre, altrimenti le pagine possono sovrapporsi.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const pagina = 1
const dimensione = 3
const da = pagina * dimensione
const { data } = await supabase
  .from('contatti')
  .select('id, nome')
  .order('id')
  .range(da, da + dimensione - 1)
console.log(data)
```

## Contare le righe {#conta}
sintassi: .select('*', { count: 'exact', head: true })
cosa: Con `count` la risposta include il numero di righe che rispettano i filtri, anche oltre quelle restituite; con `head: true` non scarica le righe.
cerca: count conteggio totale numero righe exact estimated planned head
concetto: sql.conta
livello: medio
vedi: supabase.range, supabase.eq

Il conteggio arriva nel campo `count`, accanto a `data` ed `error`. `exact` è preciso ma più lento sulle tabelle molto grandi.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { count, error } = await supabase
  .from('contatti')
  .select('*', { count: 'exact', head: true })
  .eq('preferito', true)
console.log(error?.message ?? count)
```
