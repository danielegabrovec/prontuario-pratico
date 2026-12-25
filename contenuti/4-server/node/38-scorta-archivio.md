---
argomento: scorta-archivio
titolo: Magazzino · SQLite e transazioni
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Aprire un archivio SQLite {#scorta-connessione}
sintassi: DatabaseSync
cosa: Crea una connessione dedicata al piccolo archivio.
cerca: node nodejs magazzino connessione DatabaseSync archivio
livello: medio
prova: compila

Il lavoro sincrono occupa il thread del server fino alla conclusione.

```js
// Connessione dedicata al piccolo archivio del laboratorio. Nessun await in una transazione.
export function apri(file) {
  const db = new DatabaseSync(file)
  db.exec('PRAGMA busy_timeout=3000')
```

## Annullare il lotto in caso di errore {#scorta-transazione}
sintassi: BEGIN IMMEDIATE
cosa: Esegui tutti i comandi sullo stesso collegamento.
cerca: node nodejs magazzino transazione BEGIN IMMEDIATE archivio
livello: medio
prova: compila

Il blocco catch esegue il rollback prima di rilanciare l’errore.

```js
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
```

## Creare la tabella e il campione {#scorta-schema}
sintassi: STRICT
cosa: Controlla prima se la tabella esiste.
cerca: node nodejs magazzino schema STRICT archivio
livello: medio
prova: compila

Avviare nuovamente il servizio non deve ricreare gli articoli cancellati.

```js
transazione(() => {
  if (db.prepare("SELECT 1 FROM sqlite_schema WHERE name='prodotti'").get()) return
  db.exec('CREATE TABLE prodotti(id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE,' +
    'pezzi INTEGER NOT NULL CHECK(pezzi >= 0), centesimi INTEGER NOT NULL CHECK(centesimi >= 0)) STRICT')
  campione().forEach(inserisci)
})
```

## Associare parametri a una INSERT {#scorta-inserisci}
sintassi: prepare
cosa: Passa i valori nello stesso ordine dei segnaposto.
cerca: node nodejs magazzino inserisci prepare archivio
livello: medio
prova: compila

Un apostrofo nel nome viene trattato come dato.

```js
function inserisci(p) {
  db.prepare('INSERT INTO prodotti (id,nome,pezzi,centesimi) VALUES(?,?,?,?)')
    .run(p.id,p.nome,p.pezzi,p.centesimi)
}
```

## Leggere una riga per chiave {#scorta-trova}
sintassi: get
cosa: Leggi la riga senza concatenare il codice al comando SQL.
cerca: node nodejs magazzino trova get archivio
livello: medio
prova: compila

Gestisci esplicitamente il caso assente.

```js
function cerca(id) {
  const p = db.prepare('SELECT * FROM prodotti WHERE id=?').get(id)
  if (!p) throw new Problema(404,'Prodotto assente')
  return p
}
```

## Prelevare con verifica del saldo {#scorta-saldo}
sintassi: UPDATE
cosa: Sottrai solo quando i pezzi sono sufficienti.
cerca: node nodejs magazzino saldo UPDATE archivio
livello: medio
prova: compila

Leggi nella stessa transazione il prodotto dopo il tentativo.

```js
function preleva(id,pezzi) {
  return transazione(() => {
    const r = db.prepare('UPDATE prodotti SET pezzi=pezzi-? WHERE id=? AND pezzi>=?')
      .run(pezzi,id,pezzi)
    const prodotto = cerca(id)
    if (!r.changes) throw new Problema(409,'Scorta insufficiente')
    return prodotto
  })
}
```

## Ordinare le scorte sopra una soglia {#scorta-soglia}
sintassi: all
cosa: Filtra nel database prima di restituire la lista.
cerca: node nodejs magazzino soglia all archivio
livello: medio
prova: compila

Il codice crescente rende ripetibile la sequenza.

```js
function elenco(minimo=0) {
  return db.prepare('SELECT * FROM prodotti WHERE pezzi>=? ORDER BY id').all(minimo)
}
```

## Modificare prezzo e quantità {#scorta-aggiorna}
sintassi: changes
cosa: Assegna i valori alla riga indicata dalla chiave.
cerca: node nodejs magazzino aggiorna changes archivio
livello: medio
prova: compila

Se nessuna riga viene aggiornata segnala 404.

```js
function aggiorna(p) {
  const esito = db.prepare('UPDATE prodotti SET nome=?, pezzi=?, centesimi=? WHERE id=?')
    .run(p.nome,p.pezzi,p.centesimi,p.id)
  if (!esito.changes) throw new Problema(404,'Prodotto assente')
}
```

## Rimuovere un prodotto {#scorta-cancella}
sintassi: DELETE
cosa: Elimina per codice e controlla il contatore restituito.
cerca: node nodejs magazzino cancella DELETE archivio
livello: medio
prova: compila

Una seconda richiesta sullo stesso prodotto deve segnalare l’assenza.

```js
function elimina(id) {
  if (!db.prepare('DELETE FROM prodotti WHERE id=?').run(id).changes)
    throw new Problema(404,'Prodotto assente')
}
```
