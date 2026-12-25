---
argomento: crud-driver
titolo: Dati · Adattatori SQL e NoSQL
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Passare da segnaposto generici a PostgreSQL {#crud-pg}
sintassi: pg.Client
cosa: Numerare i marcatori è sicuro qui perché le query sono costanti prive di punti interrogativi letterali.
cerca: dbcodice js crud client pg driver
livello: medio
prova: esegui

Non applicare questa sostituzione a SQL libero.

```js
if (motore === 'pg') {
  const db = new pg.Client({...config,connectionTimeoutMillis:5000})
  await db.connect()
  try {
    let n=0
    const r = await db.query(query.replace(/\?/g,()=>'$'+(++n)),valori)
    return op==='lista' ? r.rows : r.rowCount===1
  } finally { await db.end() }
}
```

## Controllare le righe modificate in MySQL {#crud-mysql}
sintassi: mysql2.execute
cosa: Usa la funzione execute con valori separati e verifica affectedRows.
cerca: dbcodice js crud client mysql mysql2 execute driver
livello: medio
prova: esegui

Ogni aggiornamento riuscito cambia anche la versione.

```js
if (motore === 'mysql') {
  const db = await mysql.createConnection({...config,connectTimeout:5000})
  try {
    const [r] = await db.execute(query,valori)
    return op==='lista' ? r : r.affectedRows===1
  } finally { await db.end() }
}
```

## Leggere il conteggio SQL Server da Node {#crud-sqlserver}
sintassi: @@ROWCOUNT
cosa: Ottieni il conteggio subito dopo l’istruzione nello stesso batch.
cerca: dbcodice js crud client sqlserver rowcount driver
livello: medio
prova: esegui

Il campione usa LocalDB e autenticazione integrata.

```js
  if (motore!=='sqlserver'|| !/^\w+$/.test(env.ATLANTE_ISTANZA??'')) throw Error('Motore non previsto')
  const dsn='Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\'+env.ATLANTE_ISTANZA+';Database=tempdb;Trusted_Connection=yes;'
  const db = await odbc.promises.open(dsn)
  try {
    const testo=op==='lista'?query:'SET NOCOUNT ON; '+query+'; SELECT @@ROWCOUNT AS n'
    const r=await db.promises.query(testo,valori)
    return op==='lista'?r.first:r.first[0].n===1
  } finally { await db.promises.close() }
}
```

## Leggere testo Unicode tramite ODBC in Rust {#crud-rustriga}
sintassi: get_wide_text
cosa: Recupera il nome nella codifica estesa del driver.
cerca: dbcodice rust crud client rustriga get_wide_text driver
livello: medio
prova: esegui

La versione contiene solo caratteri ASCII.

```rust
while let Some(mut r)=c.next_row()? {
    let mut p=Articolo::default();
    r.get_data(1,&mut p.id)?;
    let mut nome=Vec::new();
    r.get_wide_text(2,&mut nome)?;
    p.nome=String::from_utf16(&nome)?;
    r.get_data(3,&mut p.pezzi)?;
    r.get_data(4,&mut p.centesimi)?;
    let mut v=Vec::new();
    r.get_text(5,&mut v)?;
    p.versione=String::from_utf8(v)?;
    righe.push(p);
}
```

## Legare valori ODBC in Rust {#crud-rustcomando}
sintassi: row_count
cosa: Legare valori ODBC in Rust.
cerca: dbcodice rust crud client rustcomando row_count driver
livello: medio
prova: esegui

Associa i parametri come tupla e libera il risultato prima di leggere il numero di righe interessate.

```rust
let env=Environment::new()?;
let db=env.connect_with_connection_string(&dsn()?,ConnectionOptions::default())?;
let mut stmt=db.preallocate()?;
let risultato=match op {
    Op::Crea=>stmt.execute("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)",
        (&p.id,&p.nome.into_parameter(),&p.pezzi,&p.centesimi,&p.versione.into_parameter())),
    Op::Modifica=>stmt.execute("UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?",
        (&p.nome.into_parameter(),&p.pezzi,&p.centesimi,&p.versione.into_parameter(),&p.id,&v.into_parameter())),
    Op::Elimina=>stmt.execute("DELETE FROM articoli WHERE id=? AND versione=?",(&p.id,&v.into_parameter()))
}.map(drop);
if let Err(e)=risultato {
    if op==Op::Crea && e.to_string().contains("23000"){return Ok(false);}
    return Err(e.into())
}
Ok(stmt.row_count()?==Some(1))
```

## Creare i parametri con DbCommand {#crud-csparametri}
sintassi: CreateParameter
cosa: Il provider produce il proprio oggetto parametro.
cerca: dbcodice csharp crud client csparametri createparameter driver
livello: medio
prova: esegui

Associa al comando soltanto i valori previsti per quella operazione.

```csharp
void Lega(string nome, object dato)
{
    var parametro = cmd.CreateParameter();
    parametro.ParameterName = "@"+nome;
    parametro.Value = dato;
    cmd.Parameters.Add(parametro);
}
Lega("id",p.Id);
if (op!="crea") Lega("attesa",attesa);
if (op!="elimina")
{
    Lega("nome",p.Nome);
    Lega("pezzi",p.Pezzi);
    Lega("centesimi",p.Centesimi);
    Lega("versione",p.Versione);
```

## Chiudere le risorse condivise con ASP.NET {#crud-cschiusura}
sintassi: Dispose
cosa: Rilascia client HTTP, Redis e MongoDB allo spegnimento del processo.
cerca: dbcodice csharp crud client cschiusura dispose driver
livello: medio
prova: esegui

Verifica prima che siano stati creati.

```csharp
public static void Chiudi()
{
    if (Rete.IsValueCreated) Rete.Value.Dispose();
    if (Http.IsValueCreated) Http.Value.Dispose();
    if (Client.IsValueCreated) Client.Value.Dispose();
}
```
