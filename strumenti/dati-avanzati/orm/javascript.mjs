import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

const db=new DatabaseSync(process.env.ATLANTE_FILE)
const token=()=>randomUUID().replaceAll('-','')
try {
  db.exec('PRAGMA foreign_keys=ON')
  const prima=token(),dopo=token()
  const crea=db.prepare('INSERT INTO articoli(id,nome,pezzi,centesimi,reparto_id,versione) VALUES(?,?,?,?,?,?)')
  crea.run(20,'Agenda',1,125,2,prima)
  const leggi=db.prepare('SELECT * FROM articoli WHERE id=?')
  assert.equal(leggi.get(20).nome,'Agenda')
  const cambia=db.prepare('UPDATE articoli SET pezzi=?,versione=? WHERE id=? AND versione=?')
  assert.equal(cambia.run(3,dopo,20,prima).changes,1)
  assert.equal(cambia.run(8,token(),20,prima).changes,0)

  db.exec('BEGIN IMMEDIATE')
  try {
    cambia.run(99,token(),20,dopo)
    crea.run(20,'Duplicato',1,100,1,token())
    db.exec('COMMIT')
    assert.fail('Duplicato non respinto')
  }catch(e){
    if(db.isTransaction)db.exec('ROLLBACK')
    assert.equal(e.errcode,1555)
  }
  assert.equal(leggi.get(20).pezzi,3)
  const elimina=db.prepare('DELETE FROM articoli WHERE id=? AND versione=?')
  assert.equal(elimina.run(20,dopo).changes,1)
  assert.equal(leggi.get(20),undefined)
  console.log('JavaScript OK')
} finally { db.close() }
