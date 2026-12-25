---
argomento: crud-ricerca
titolo: Dati · Filtri e archivi
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Combinare filtri e paginazione {#crud-filtri}
sintassi: minimo massimo dopo limite
cosa: Filtra per quantità e riprendi dal codice precedente.
cerca: node ts crud api filtri minimo massimo dopo limite ricerca
livello: medio
prova: esegui

URLSearchParams restituisce stringhe. Verifica i caratteri prima della conversione per rifiutare quantità frazionarie.

```ts
export function filtra(righe:Articolo[],parametri:URLSearchParams) {
  const numero=(k:string,base:number,max:number)=>{
    const testo=parametri.get(k)??String(base)
    if(!/^\d+$/.test(testo)||Number(testo)>max)throw new Errore(422)
    return Number(testo)
  }
  const q=normalizza((parametri.get('q')??'').trim()), modo=parametri.get('modo')??'prefisso'
  const minimo=numero('minimo',0,1000000), massimo=numero('massimo',1000000,1000000)
  const dopo=numero('dopo',0,2147483647), limite=numero('limite',20,100)
  if(minimo>massimo||!limite||[...q].length>80||
    !['prefisso','contiene','simile','parole'].includes(modo))throw new Errore(422)
```

## Cercare anche senza accenti {#crud-normalizza}
sintassi: Unicode NFD
cosa: Cerca CAFFE nel nome Caffè.
cerca: node ts crud api normalizza unicode nfd ricerca
livello: medio
prova: esegui

La proprietà Unicode M individua i segni combinanti. La ricerca normalizza una copia e conserva la grafia originale nei risultati.

```ts
function normalizza(s:string) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
}
```

## Calcolare la distanza di Levenshtein {#crud-distanza}
sintassi: Levenshtein
cosa: Confronta pena con penna.
cerca: node ts crud api distanza levenshtein ricerca
livello: medio
prova: esegui

Array.from e for of iterano sui punti di codice. Il risultato è l’ultima cella della riga finale.

```ts
export function distanza(a:string,b:string) {
  const y=Array.from(b)
  let riga=Array.from({length:y.length+1},(_,i)=>i)
  for(const ca of a){
    const nuova=[riga[0]+1]
    y.forEach((cb,i)=>nuova.push(Math.min(nuova[i]+1,riga[i+1]+1,riga[i]+Number(ca!==cb))))
    riga=nuova
  }
  return riga[y.length]
}
```

## Selezionare la modalità di ricerca {#crud-cerca}
sintassi: prefisso contiene simile parole
cosa: Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.
cerca: node ts crud api cerca prefisso contiene simile parole ricerca
livello: medio
prova: esegui

Il filtro precede ordinamento e paginazione. Il cursore dopo indica l’ultimo ID della pagina precedente.

```ts
  return righe.filter(p=>{
    if(p.id<=dopo||p.pezzi<minimo||p.pezzi>massimo)return false
    const nome=normalizza(p.nome)
    if(modo==='simile')return distanza(nome,q)<=1
    if(modo==='contiene')return nome.includes(q)
    if(modo==='parole')return !q||q.split(/\s+/).every(t=>nome.split(/\s+/).includes(t))
    return nome.startsWith(q)
  }).sort((a,b)=>a.id-b.id).slice(0,limite)
}
```

## Legare i parametri della scrittura {#crud-sql}
sintassi: UPDATE WHERE versione
cosa: Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.
cerca: node js crud api sql update where versione ricerca
livello: medio
prova: esegui

Restituisci testo e parametri separati. Il ramo PostgreSQL adatta i marcatori al formato numerato di pg.

```js
function comando(op,p,attesa) {
  switch (op) {
    case 'lista': return ['SELECT '+campi+' FROM articoli ORDER BY id',[]]
    case 'crea': return ['INSERT INTO articoli ('+campi+') VALUES (?,?,?,?,?)',
      [p.id,p.nome,p.pezzi,p.centesimi,p.versione]]
    case 'modifica': return ['UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?',
      [p.nome,p.pezzi,p.centesimi,p.versione,p.id,attesa]]
    case 'elimina': return ['DELETE FROM articoli WHERE id=? AND versione=?',[p.id,attesa]]
    default: throw Error('Comando non previsto')
  }
}
```

## Sostituire un documento MongoDB {#crud-mongo}
sintassi: replaceOne
cosa: Usa la versione nel filtro di sostituzione del singolo documento.
cerca: node js crud api mongo replaceone ricerca
livello: medio
prova: esegui

Il filtro unisce chiave e versione. Il blocco finally chiude il client anche quando il documento non corrisponde.

```js
async function documenti(op,p,attesa) {
  const cli=new MongoClient('mongodb://'+host+':'+port,{serverSelectionTimeoutMS:5000})
  try {
    const c=cli.db(env.ATLANTE_DB).collection('articoli')
    if(op==='lista')return await c.find({},{projection:{_id:0}}).toArray()
    if(op==='crea')return (await c.insertOne({...p,_id:p.id})).acknowledged
    const filtro={_id:p.id,versione:attesa}
    if(op==='modifica')return (await c.replaceOne(filtro,p)).matchedCount===1
    return (await c.deleteOne(filtro)).deletedCount===1
  } finally {await cli.close()}
}
```

## Confrontare e scrivere in Redis {#crud-redis}
sintassi: HSETNX EVAL
cosa: Crea il campo solo se assente e modifica con uno script Lua.
cerca: node js crud api redis hsetnx eval ricerca
livello: medio
prova: esegui

Passa il nome dell’hash come chiave Lua e i dati come argomenti distinti. Attendi la risposta prima di chiudere.

```js
  cli.on('error',()=>console.error('Connessione Redis interrotta'))
  await cli.connect()
  const chiave='inventario:v2'
  try {
    if(op==='lista')return (await cli.hVals(chiave)).map(x=>JSON.parse(x))
    const id=String(p.id), json=JSON.stringify(p)
    if(op==='crea')return Boolean(await cli.hSetNX(chiave,id,json))
    const script=`local r=redis.call('HGET',KEYS[1],ARGV[1])
      if not r or cjson.decode(r).versione~=ARGV[2] then return 0 end
      if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
      redis.call('HSET',KEYS[1],ARGV[1],ARGV[4]); return 1`
    return await cli.eval(script,{keys:[chiave],arguments:[id,attesa,op,json]})===1
  } finally {await cli.close()}
}
```

## Scrivere con la Data API di Supabase {#crud-supabase}
sintassi: PostgREST Prefer
cosa: Applica il filtro per ID e versione alla richiesta.
cerca: node js crud api supabase postgrest prefer ricerca
livello: medio
prova: esegui

Le condizioni sulla versione e sul codice sono parametri della URL. Prefer richiede al server di restituire la riga.

```js
  if(op==='modifica'||op==='elimina'){
    url.searchParams.set('id','eq.'+p.id)
    url.searchParams.set('versione','eq.'+attesa)
  }
  const r=await fetch(url,{
    method:{lista:'GET',crea:'POST',modifica:'PATCH',elimina:'DELETE'}[op],
    headers:{Authorization:'Bearer '+env.ATLANTE_SESSIONE,Prefer:'return=representation','Content-Type':'application/json'},
    body:op==='crea'||op==='modifica'?JSON.stringify(p):undefined,
    redirect:'error',signal:AbortSignal.timeout(5000)
  })
  if(r.status===409&&op==='crea')return false
  if(!r.ok)throw Error('Richiesta Data API rifiutata')
  const righe=await r.json()
  return op==='lista'?righe:righe.length===1
}
```
