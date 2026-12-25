---
argomento: arch-account
titolo: Atlante dati · Auth, Storage e Realtime
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Aprire il client Supabase locale {#arch-client}
sintassi: createClient
cosa: Usa la chiave pubblicabile del progetto dedicato.
cerca: supabase database client createclient account
livello: medio
prova: esegui

Il laboratorio non persiste la sessione. Non usare una chiave segreta nel client o nel lettore.

```js
const url = 'http://127.0.0.1:58421'
export function apri() {
  const chiave = process.env.ATLANTE_PUBBLICA
  if (!chiave?.startsWith('sb_publishable_')) throw Error('Serve la chiave pubblicabile locale')
  return createClient(url,chiave,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
}
```

## Creare e riautenticare un utente di prova {#arch-sessione}
sintassi: signInWithPassword
cosa: Registra un account sintetico ed esegui una nuova autenticazione.
cerca: supabase database sessione signinwithpassword account
livello: medio
prova: esegui

Il laboratorio locale ha la conferma email disattivata. Il token è assegnato anche a Realtime e non viene stampato.

```js
export async function account() {
  const client = apri()
  const email = 'prova-'+randomUUID()+'@example.com'
  const password = randomUUID()+'Aa7!'
  const {user} = dati(await client.auth.signUp({email,password}))
  await client.auth.signOut()
  const {session} = dati(await client.auth.signInWithPassword({email,password}))
  assert.equal(session.user.id,user.id)
  await client.realtime.setAuth(session.access_token)
  return {client,utente:user.id,token:session.access_token}
}
```

## Leggere i prodotti con il client JS {#arch-cerca}
sintassi: ilike
cosa: Inserisci il campione e filtra i nomi per prefisso.
cerca: supabase database cerca ilike account
livello: medio
prova: esegui

La proprietà select elenca solo i campi necessari. Nel test pen è un termine fisso.

```js
export async function verifica(a,b) {
  const primo = a.client.from(tabella)
  const secondo = b.client.from(tabella)
  dati(await primo.insert(esempio))
  const righe = dati(await primo.select('id,nome,pezzi').ilike('nome','pen%').order('id'))
  assert.deepEqual(righe,[{id:2,nome:'Penna',pezzi:2}])
```

## Verificare i permessi di due account {#arch-isolamento}
sintassi: RLS
cosa: Controlla la lettura e modifica incrociata con due sessioni distinte.
cerca: supabase database isolamento rls account
livello: medio
prova: esegui

Una modifica invisibile può restituire zero righe. Il controllo verifica anche inserimento per conto altrui e cambio del proprietario.

```js
assert.deepEqual(dati(await secondo.select('id')),[])
assert.deepEqual(dati(await secondo.update({pezzi:90}).eq('id',2).select()),[])
assert.ok((await secondo.insert({...esempio[0],proprietario:a.utente})).error)
assert.ok((await primo.update({proprietario:b.utente}).eq('id',1)).error)
assert.ok((await apri().from(tabella).select()).error)
```

## Ricevere variazioni in tempo reale {#arch-realtime}
sintassi: postgres_changes
cosa: Sottoscrivi le modifiche della tabella pubblicata.
cerca: supabase database realtime postgres_changes account
livello: medio
prova: esegui

Il canale ascolta gli aggiornamenti. L’attivazione della sottoscrizione può precedere la disponibilità effettiva del flusso Postgres.

```js
function osserva(client,ricevi) {
  return new Promise((ok,no)=>{
    const timer = setTimeout(()=>no(Error('Attesa Realtime scaduta')),12000)
    client.channel('scorte-'+randomUUID())
      .on('postgres_changes',{event:'UPDATE',schema:'public',table:tabella},ricevi)
      .subscribe(stato=>{
        if (stato==='SUBSCRIBED') {clearTimeout(timer);ok()}
        if (stato==='CHANNEL_ERROR') {clearTimeout(timer);no(Error('Canale non disponibile'))}
      })
  })
}
```

## Controllare la consegna degli eventi {#arch-eventi}
sintassi: Promise.all
cosa: Invia due prelievi concorrenti e osserva le due sessioni.
cerca: supabase database eventi promise all account
livello: medio
prova: esegui

Il test aspetta il flusso iniziale e verifica le notifiche nel suo intervallo di osservazione. Il ritardo non è una garanzia per ambienti ospitati.

```js
await Promise.all([osserva(a.client,x=>{if(Number(x.new.id)===1)eventi++}),
  osserva(b.client,()=>estranei++)])
// La sottoscrizione del canale può precedere la partenza del flusso Postgres.
await pausa(2000)
const ritira = () => a.client.rpc('preleva_atlante',{codice:1,quantita:3}).then(dati)
const esiti = await Promise.all([ritira(),ritira()])
assert.deepEqual(esiti.map(r=>r.length).sort(),[0,1])
for(let i=0;i<60&&!eventi;i++)await pausa(100)
await pausa(500)
assert.equal(eventi,1)
assert.equal(estranei,0)
assert.deepEqual(dati(await a.client.rpc('totali_atlante')),{articoli:3,pezzi:3,centesimi:490})
```

## Salvare e rimuovere un allegato privato {#arch-storage}
sintassi: storage.from
cosa: Prova caricamento, download, rifiuto e cancellazione.
cerca: supabase database storage from account
livello: medio
prova: esegui

Il file di testo ha un nome nel percorso del proprietario. La prova verifica il contenuto effettivamente scaricato.

```js
const percorso = a.utente+'/nota.txt'
const cartella = a.client.storage.from('inventario-atlante')
dati(await cartella.upload(percorso,'Quaderno',{contentType:'text/plain'}))
assert.equal(await dati(await cartella.download(percorso)).text(),'Quaderno')
assert.ok((await b.client.storage.from('inventario-atlante').download(percorso)).error)
dati(await cartella.remove([percorso]))
```

## Autenticare il chiamante della Edge Function {#arch-funzione}
sintassi: Deno.serve
cosa: Accetta solo POST e convalida la sessione tramite Auth.
cerca: supabase database funzione deno serve account
livello: medio
prova: esegui

La richiesta alla Data API conserva il token dell’utente. L’endpoint del container è fornito dal runtime Supabase.

```ts
Deno.serve(async (req:Request) => {
  const risposta = (codice:number, dati:unknown) =>
    Response.json(dati, {status:codice, headers:{"Cache-Control":"no-store"}})
  if (req.method !== "POST") return risposta(405,{errore:"Usare POST"})
  const authorization = req.headers.get("authorization")
  if (!authorization?.startsWith("Bearer ")) return risposta(401,{errore:"Accesso richiesto"})
  const base = Deno.env.get("SUPABASE_URL")!
  const headers = {authorization, apikey:Deno.env.get("SUPABASE_ANON_KEY")!}
  try {
    const utente = await fetch(base+"/auth/v1/user",{headers,signal:AbortSignal.timeout(4000)})
    if (!utente.ok || !(await utente.json()).id) return risposta(401,{errore:"Sessione non valida"})
```

## Chiamare una RPC dalla funzione Edge {#arch-rpc}
sintassi: fetch
cosa: Richiedi l’aggregazione con i permessi della sessione.
cerca: supabase database rpc fetch account
livello: medio
prova: esegui

Un errore della lettura viene distinto da un servizio irraggiungibile. I dettagli interni non vengono inviati al chiamante.

```ts
  const r = await fetch(base+"/rest/v1/rpc/totali_atlante",{
    method:"POST", headers,signal:AbortSignal.timeout(4000)
  })
  if (!r.ok) return risposta(502,{errore:"Lettura non riuscita"})
  return risposta(200,await r.json())
} catch {
  return risposta(503,{errore:"Servizio non disponibile"})
}
```

## Invocare la funzione con la sessione {#arch-invoca}
sintassi: functions.invoke
cosa: Verifica la risposta autenticata e la chiamata senza utente.
cerca: supabase database invoca functions invoke account
livello: medio
prova: esegui

La somma è espressa in centesimi. Il campione ha già subito il prelievo concorrente.

```js
const totali = dati(await a.client.functions.invoke('riepilogo',{body:{}}))
assert.deepEqual(totali,{articoli:3,pezzi:3,centesimi:490})
assert.ok((await apri().functions.invoke('riepilogo',{body:{}})).error)
console.log('Edge Function · totale 4,90 e chiamata anonima rifiutata')
```

## Rilasciare canali e sessioni {#arch-chiudi}
sintassi: removeAllChannels
cosa: Chiudi le sottoscrizioni prima di uscire dalla sessione.
cerca: supabase database chiudi removeallchannels account
livello: medio
prova: esegui

La disconnessione non elimina gli account sintetici. Usa uno stack dedicato ed effimero.

```js
export async function chiudi(a) {
  await a.client.removeAllChannels()
  await a.client.auth.signOut()
}
```
