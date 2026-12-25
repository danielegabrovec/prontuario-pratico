import {DatabaseSync} from 'node:sqlite'
import {campione} from '../dominio/inventario.mjs'

export class Problema extends Error {
  constructor(stato,messaggio) {
    super(messaggio)
    this.stato = stato
  }
}

// Connessione dedicata al piccolo archivio del laboratorio. Nessun await in una transazione.
export function apri(file) {
  const db = new DatabaseSync(file)
  db.exec('PRAGMA busy_timeout=3000')
  function transazione(azione) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const risultato = azione()
      db.exec('COMMIT')
      return risultato
    } catch (errore) {
      db.exec('ROLLBACK')
      throw errore
    }
  }

  function inserisci(p) {
    db.prepare('INSERT INTO prodotti (id,nome,pezzi,centesimi) VALUES(?,?,?,?)')
      .run(p.id,p.nome,p.pezzi,p.centesimi)
  }

  transazione(() => {
    if (db.prepare("SELECT 1 FROM sqlite_schema WHERE name='prodotti'").get()) return
    db.exec('CREATE TABLE prodotti(id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE,' +
      'pezzi INTEGER NOT NULL CHECK(pezzi >= 0), centesimi INTEGER NOT NULL CHECK(centesimi >= 0)) STRICT')
    campione().forEach(inserisci)
  })

  function cerca(id) {
    const p = db.prepare('SELECT * FROM prodotti WHERE id=?').get(id)
    if (!p) throw new Problema(404,'Prodotto assente')
    return p
  }

  function preleva(id,pezzi) {
    return transazione(() => {
      const r = db.prepare('UPDATE prodotti SET pezzi=pezzi-? WHERE id=? AND pezzi>=?')
        .run(pezzi,id,pezzi)
      const prodotto = cerca(id)
      if (!r.changes) throw new Problema(409,'Scorta insufficiente')
      return prodotto
    })
  }

  function elenco(minimo=0) {
    return db.prepare('SELECT * FROM prodotti WHERE pezzi>=? ORDER BY id').all(minimo)
  }

  function aggiorna(p) {
    const esito = db.prepare('UPDATE prodotti SET nome=?, pezzi=?, centesimi=? WHERE id=?')
      .run(p.nome,p.pezzi,p.centesimi,p.id)
    if (!esito.changes) throw new Problema(404,'Prodotto assente')
  }

  function elimina(id) {
    if (!db.prepare('DELETE FROM prodotti WHERE id=?').run(id).changes)
      throw new Problema(404,'Prodotto assente')
  }

  return {elenco,cerca,preleva,inserisci,aggiorna,elimina,
    importa: righe => transazione(() => righe.forEach(inserisci)),
    chiudi: () => db.close()}
}
