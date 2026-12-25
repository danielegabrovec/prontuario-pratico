---
argomento: crud-articoli
titolo: Dati · Operazioni con Prisma
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Configurare Prisma {#crud-apri}
sintassi: PrismaClient
cosa: Genera il client dallo schema e passa l’adattatore SQLite.
cerca: prisma ts crud orm apri prismaclient articoli
livello: medio
prova: esegui

Ogni esecuzione usa un file nuovo.

```ts
import {PrismaClient} from './prisma/generato/client.ts'
import {PrismaBetterSqlite3} from '@prisma/adapter-better-sqlite3'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

const adapter=new PrismaBetterSqlite3({url:'file:'+process.env.ATLANTE_FILE})
const db=new PrismaClient({adapter})
const prima=randomUUID().replaceAll('-',''),dopo=randomUUID().replaceAll('-','')
```

## Inserire un prodotto con Prisma {#crud-crea}
sintassi: create
cosa: Il modello mappa repartoId sulla colonna reparto_id.
cerca: prisma ts crud orm crea create articoli
livello: medio
prova: esegui

Il reparto 2 deve già esistere.

```ts
await db.articolo.create({data:{id:20,nome:'Agenda',pezzi:1,centesimi:125,repartoId:2,versione:prima}})
```

## Leggere un prodotto con Prisma {#crud-leggi}
sintassi: findUniqueOrThrow
cosa: Richiedi la relazione con il reparto nella stessa operazione.
cerca: prisma ts crud orm leggi finduniqueorthrow articoli
livello: medio
prova: esegui

Un codice mancante genera un errore.

```ts
const p=await db.articolo.findUniqueOrThrow({where:{id:20},include:{reparto:true}})
assert.equal(p.reparto.nome,'Carta')
```

## Aggiornare un prodotto con Prisma {#crud-modifica}
sintassi: updateMany
cosa: Controlla count dopo la scrittura condizionata.
cerca: prisma ts crud orm modifica updatemany articoli
livello: medio
prova: esegui

Anche aggiornando una sola riga puoi distinguere una versione obsoleta.

```ts
const aggiorna=()=>db.articolo.updateMany({
  where:{id:20,versione:prima},data:{pezzi:3,versione:dopo}
})
assert.equal((await aggiorna()).count,1)
assert.equal((await aggiorna()).count,0)
```

## Eseguire il rollback con Prisma {#crud-annulla}
sintassi: $transaction
cosa: L’eccezione nel blocco asincrono provoca il rollback.
cerca: prisma ts crud orm annulla transaction articoli
livello: medio
prova: esegui

La lettura successiva deve trovare tre pezzi.

```ts
await assert.rejects(db.$transaction(async tx=>{
  await tx.articolo.update({where:{id:20},data:{pezzi:99}})
  throw Error('annulla')
}),/annulla/)
assert.equal((await db.articolo.findUniqueOrThrow({where:{id:20}})).pezzi,3)
```

## Eliminare un prodotto con Prisma {#crud-elimina}
sintassi: deleteMany
cosa: Verifica il conteggio e poi l’assenza.
cerca: prisma ts crud orm elimina deletemany articoli
livello: medio
prova: esegui

Rilascia il client anche dopo un errore.

```ts
  assert.equal((await db.articolo.deleteMany({where:{id:20,versione:dopo}})).count,1)
  assert.equal(await db.articolo.findUnique({where:{id:20}}),null)
  console.log('Prisma OK')
}finally{await db.$disconnect()}
```
