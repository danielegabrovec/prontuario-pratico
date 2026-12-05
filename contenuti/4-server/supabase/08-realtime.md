---
argomento: realtime
titolo: Tempo reale
intro: Ricevere subito le modifiche del database e scambiare messaggi tra utenti collegati con i canali.
---

## Ricevere le modifiche di una tabella {#rt-postgres-changes}
sintassi: supabase.channel('nome').on('postgres_changes', { event, schema, table }, funzione).subscribe()
cosa: Chiama la funzione a ogni inserimento, modifica o cancellazione; `payload.new` contiene la riga nuova e `payload.old` quella precedente.
cerca: realtime postgres_changes ascoltare modifiche live websocket channel subscribe insert update delete payload
concetto: servizio.tempo-reale
livello: medio
vedi: supabase.rt-pubblicazione, supabase.rt-filtro, supabase.rt-rimuovi

Prima devi attivare Realtime sulla tabella. `old` contiene solo la chiave primaria, salvo `REPLICA IDENTITY FULL`. Le policy RLS valgono: ricevi solo le righe che potresti leggere, tranne per le cancellazioni.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const canale = supabase
  .channel('rubrica')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'contatti' }, (payload) => {
    console.log(payload.eventType, payload.new)
  })
  .subscribe()
console.log(canale.topic)
```

## Attivare Realtime su una tabella {#rt-pubblicazione}
sintassi: ALTER PUBLICATION supabase_realtime ADD TABLE tabella
cosa: Le modifiche vengono inviate solo per le tabelle aggiunte alla pubblicazione `supabase_realtime`; si può fare anche dalla dashboard.
cerca: publication supabase_realtime attivare abilitare realtime tabella replica identity replication
livello: medio
prova: doc
vedi: supabase.rt-postgres-changes

Per ricevere anche i valori precedenti alle modifiche aggiungi `ALTER TABLE contatti REPLICA IDENTITY FULL`.

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE contatti;
```

## Ascoltare solo certe righe {#rt-filtro}
sintassi: { event: 'INSERT', schema: 'public', table: 'contatti', filter: 'colonna=eq.valore' }
cosa: L’opzione `filter` limita gli eventi alle righe che rispettano una condizione, con operatori come `eq`, `neq`, `lt`, `gt` e `in`.
cerca: filter filtro realtime eventi condizione colonna riga specifica insert solo
livello: medio
vedi: supabase.rt-postgres-changes

Più condizioni si separano con la virgola e valgono insieme (AND): l’OR non c’è. Le cancellazioni si filtrano solo con `REPLICA IDENTITY FULL`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

supabase
  .channel('nuovi-romani')
  .on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'contatti', filter: 'citta=eq.Roma' },
    (payload) => console.log('Nuovo contatto a Roma:', payload.new),
  )
  .subscribe()
```

## Mandare messaggi agli altri con broadcast {#rt-broadcast}
sintassi: canale.send({ type: 'broadcast', event: 'nome', payload })
cosa: Manda un messaggio a tutti i client iscritti allo stesso canale, senza passare dal database: adatto a cursori e «sta scrivendo…».
cerca: broadcast messaggi canale send chat cursore sta scrivendo effimero pubsub websocket
livello: medio
vedi: supabase.rt-presenza, supabase.rt-postgres-changes

Chi invia non riceve il proprio messaggio, a meno di `config: { broadcast: { self: true } }`. I messaggi non vengono salvati.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const canale = supabase.channel('stanza-1')
canale
  .on('broadcast', { event: 'scrive' }, ({ payload }) => console.log(`${payload.nome} sta scrivendo`))
  .subscribe((stato) => {
    if (stato === 'SUBSCRIBED') {
      canale.send({ type: 'broadcast', event: 'scrive', payload: { nome: 'Anna' } })
    }
  })
```

## Sapere chi è collegato con presence {#rt-presenza}
sintassi: canale.track({ … })   canale.presenceState()
cosa: `track` annuncia il tuo stato agli altri; `presenceState` restituisce chi è collegato adesso, e sparisce da solo alla disconnessione.
cerca: presence presenza online utenti collegati track presenceState sync join leave
livello: avanzato
vedi: supabase.rt-broadcast, supabase.rt-rimuovi

L’evento `sync` scatta a ogni cambiamento dell’elenco. Lo stato è per client: lo stesso utente da due schede conta due volte.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const canale = supabase.channel('stanza-1', { config: { presence: { key: 'anna' } } })
canale
  .on('presence', { event: 'sync' }, () => console.log(Object.keys(canale.presenceState())))
  .subscribe(async (stato) => {
    if (stato === 'SUBSCRIBED') await canale.track({ online_dalle: new Date().toISOString() })
  })
```

## Chiudere un canale {#rt-rimuovi}
sintassi: await supabase.removeChannel(canale)
cosa: Chiude la connessione del canale e lo toglie dal client: da fare quando il componente sparisce, altrimenti gli ascolti si accumulano.
cerca: removeChannel unsubscribe chiudere canale cleanup useEffect pulizia disconnettere memory leak
livello: base
vedi: supabase.rt-postgres-changes

In React si chiama nella funzione di pulizia di `useEffect`. Con `removeAllChannels()` chiudi tutti i canali.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const canale = supabase.channel('rubrica').subscribe()
const esito = await supabase.removeChannel(canale)
console.log(esito)
```
