import Database from 'better-sqlite3'
import {drizzle} from 'drizzle-orm/better-sqlite3'
import {integer,sqliteTable,text} from 'drizzle-orm/sqlite-core'
import {and,eq} from 'drizzle-orm'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

const articoli=sqliteTable('articoli',{
  id:integer('id').primaryKey(),nome:text('nome').notNull(),
  pezzi:integer('pezzi').notNull(),centesimi:integer('centesimi').notNull(),
  reparto:integer('reparto_id').notNull(),versione:text('versione').notNull()
})
const file=new Database(process.env.ATLANTE_FILE!,{fileMustExist:true})
const db=drizzle(file)
const token=()=>randomUUID().replaceAll('-','')
const prima=token(),dopo=token()
try {
  file.pragma('foreign_keys=ON')
  const chiave=eq(articoli.id,20)
  db.insert(articoli).values({id:20,nome:'Agenda',pezzi:1,centesimi:125,reparto:2,versione:prima}).run()
  const leggi=()=>db.select().from(articoli).where(chiave).get()
  assert.equal(leggi()?.nome,'Agenda')
  const aggiorna=(v:string)=>db.update(articoli).set({pezzi:3,versione:dopo})
    .where(and(chiave,eq(articoli.versione,v))).run()
  assert.equal(aggiorna(prima).changes,1)
  assert.equal(aggiorna(prima).changes,0)
  assert.throws(()=>db.transaction(tx=>{
    tx.update(articoli).set({pezzi:99}).where(chiave).run()
    throw Error('annulla')
  }),/annulla/)
  assert.equal(leggi()?.pezzi,3)
  const r=db.delete(articoli).where(and(chiave,eq(articoli.versione,dopo))).run()
  assert.equal(r.changes,1)
  assert.equal(leggi(),undefined)
  console.log('Drizzle OK')
} finally { file.close() }
