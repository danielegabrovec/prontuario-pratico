---
argomento: crud-articoli
titolo: Dati · Operazioni con Drizzle
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Configurare Drizzle {#crud-apri}
sintassi: sqliteTable
cosa: Descrivi colonne e nomi fisici in TypeScript.
cerca: drizzle ts crud orm apri sqlitetable articoli
livello: medio
prova: esegui

La definizione tipizzata non crea lo schema sul disco.

```ts
const articoli=sqliteTable('articoli',{
  id:integer('id').primaryKey(),nome:text('nome').notNull(),
  pezzi:integer('pezzi').notNull(),centesimi:integer('centesimi').notNull(),
  reparto:integer('reparto_id').notNull(),versione:text('versione').notNull()
})
const file=new Database(process.env.ATLANTE_FILE!,{fileMustExist:true})
const db=drizzle(file)
const token=()=>randomUUID().replaceAll('-','')
const prima=token(),dopo=token()
```

## Inserire un prodotto con Drizzle {#crud-crea}
sintassi: insert
cosa: Fornisci i valori richiesti dal modello e una versione nuova.
cerca: drizzle ts crud orm crea insert articoli
livello: medio
prova: esegui

La relazione con il reparto usa il codice 2.

```ts
file.pragma('foreign_keys=ON')
const chiave=eq(articoli.id,20)
db.insert(articoli).values({id:20,nome:'Agenda',pezzi:1,centesimi:125,reparto:2,versione:prima}).run()
```

## Leggere un prodotto con Drizzle {#crud-leggi}
sintassi: select
cosa: La funzione contiene una SELECT per codice.
cerca: drizzle ts crud orm leggi select articoli
livello: medio
prova: esegui

Controlla il nome prima di eseguire la modifica.

```ts
const leggi=()=>db.select().from(articoli).where(chiave).get()
assert.equal(leggi()?.nome,'Agenda')
```

## Aggiornare un prodotto con Drizzle {#crud-modifica}
sintassi: update
cosa: Combina codice e versione con and.
cerca: drizzle ts crud orm modifica update articoli
livello: medio
prova: esegui

Il campo changes distingue il primo aggiornamento dal tentativo superato.

```ts
const aggiorna=(v:string)=>db.update(articoli).set({pezzi:3,versione:dopo})
  .where(and(chiave,eq(articoli.versione,v))).run()
assert.equal(aggiorna(prima).changes,1)
assert.equal(aggiorna(prima).changes,0)
```

## Eseguire il rollback con Drizzle {#crud-annulla}
sintassi: transaction
cosa: Con il driver sincrono il callback rimane sincrono.
cerca: drizzle ts crud orm annulla transaction articoli
livello: medio
prova: esegui

Interrompi il blocco e verifica il saldo.

```ts
assert.throws(()=>db.transaction(tx=>{
  tx.update(articoli).set({pezzi:99}).where(chiave).run()
  throw Error('annulla')
}),/annulla/)
assert.equal(leggi()?.pezzi,3)
```

## Eliminare un prodotto con Drizzle {#crud-elimina}
sintassi: delete
cosa: Eliminare con Drizzle.
cerca: drizzle ts crud orm elimina delete articoli
livello: medio
prova: esegui

Elimina con la versione corrente e accertati che il risultato successivo sia undefined.

```ts
  const r=db.delete(articoli).where(and(chiave,eq(articoli.versione,dopo))).run()
  assert.equal(r.changes,1)
  assert.equal(leggi(),undefined)
  console.log('Drizzle OK')
} finally { file.close() }
```
