---
argomento: go-gorm
titolo: Go con GORM
intro: GORM è l’ORM più diffuso in Go: una struct per tabella e metodi concatenabili (Where, Order, Find) al posto dell’SQL. Gli esempi usano il driver SQLite in puro Go (e una voce PostgreSQL) con le tabelle della rubrica, con TableName per i nomi italiani.
---

## Descrivere una tabella con una struct {#go-gorm-modello}
sintassi: type T struct{ ID uint `gorm:"primaryKey"` … } · func (T) TableName() string
cosa: Una `struct` descrive la tabella: i campi sono le colonne e il tag `gorm:"…"` ne regola le proprietà. GORM mette al plurale il nome della struct: `TableName` indica quello vero.
cerca: gorm tag primaryKey not null size TableName struct tabella colonna Migrator HasTable
concetto: dbcodice.modello
livello: base
vedi: dbcodice.cs-ef-modello, dbcodice.java-jpa-entita

`ID` è la chiave primaria per convenzione; un campo puntatore (`*string`) corrisponde a una colonna che può essere `NULL`.

```go prepara
func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

type Contatto struct {
	ID    uint   `gorm:"primaryKey"`
	Nome  string `gorm:"not null;size:60"`
	Citta *string
}
func (Contatto) TableName() string { return "contatti" }
db := apri()
fmt.Println(db.Migrator().HasTable(&Contatto{}), db.Migrator().HasColumn(&Contatto{}, "Citta"))
```

```uscita
true true
```

## Inserire una riga con Create {#go-gorm-crea}
sintassi: risultato := db.Create(&oggetto) · risultato.Error · risultato.RowsAffected
cosa: `Create` inserisce l’oggetto e riempie i campi generati, come `ID`. Passa sempre un puntatore. Gli errori non sono restituiti: stanno in `risultato.Error`.
cerca: Create insert inserisci RowsAffected Error id generato puntatore scrivere oggetto nuovo
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.go-inserisci, dbcodice.cs-ef-inserisci

Controlla sempre `risultato.Error`: GORM non lancia panic e non ritorna un `error` da solo.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
irene := Contatto{Nome: "Irene"}
risultato := db.Create(&irene)
fmt.Println(irene.ID, risultato.RowsAffected, risultato.Error)
```

```uscita
9 1 <nil>
```

## Leggere righe con First, Find e Where {#go-gorm-leggi}
sintassi: db.First(&oggetto, id) · db.Where("colonna = ?", valore).Order("campo").Find(&elenco)
cosa: `First` legge una riga per chiave primaria; `Find` riempie una slice con tutte le righe che soddisfano `Where`. I valori passano come parametri `?`, mai incollati nel testo.
cerca: First Find Where Order Take Last query leggere righe slice condizione parametri
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.go-tutte, dbcodice.cs-ef-tutte

`Find` con nessun risultato restituisce una slice vuota e nessun errore; `First` invece dà `gorm.ErrRecordNotFound`.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
var anna Contatto
db.First(&anna, 1)
var milano []Contatto
db.Where("citta = ?", "Milano").Order("nome").Find(&milano)
fmt.Println(anna.Nome, len(milano), milano[0].Nome)
```

```uscita
Anna 2 Luca
```

## Riconoscere una riga non trovata {#go-gorm-non-trovato}
sintassi: errors.Is(db.First(&oggetto, id).Error, gorm.ErrRecordNotFound)
cosa: `First`, `Last` e `Take` restituiscono `gorm.ErrRecordNotFound` se non c’è nessuna riga: si confronta con `errors.Is`. Per sapere se esiste senza errori si usa `Limit(1).Find` e `RowsAffected`.
cerca: ErrRecordNotFound errors.Is First Take non trovato errore riga mancante RowsAffected
concetto: dbcodice.errore
livello: base
vedi: dbcodice.go-errore, dbcodice.go-gorm-leggi

Un `Find` su una slice non segnala mai «non trovato»: controlla `len` o `RowsAffected`. GORM scrive comunque l’errore nel suo log: qui il log è spento con `logger.Discard`.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{Logger: logger.Discard})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"errors"
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

db := apri()
var c Contatto
err := db.First(&c, 99).Error
fmt.Println(errors.Is(err, gorm.ErrRecordNotFound))
```

```uscita
true
```

## Aggiornare con Update e Updates {#go-gorm-aggiorna}
sintassi: db.Model(&oggetto).Update("colonna", valore) · db.Model(&oggetto).Updates(map[string]any{…})
cosa: `Update` cambia una colonna, `Updates` più colonne. Con una `struct` GORM salta i campi con valore zero (`""`, `0`, `false`): per scriverli davvero usa una `map` o `Select`.
cerca: Update Updates Save Model Select valore zero map struct aggiornare modificare righe
concetto: dbcodice.aggiorna
livello: medio
vedi: dbcodice.go-aggiorna, dbcodice.cs-ef-aggiorna

Un `Update` senza `Where` né chiave primaria viene rifiutato con `ErrMissingWhereClause`: GORM protegge dall’aggiornare tutta la tabella.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
db.Model(&Contatto{}).Where("id = ?", 1).Update("citta", "Firenze")
risultato := db.Model(&Contatto{ID: 2}).Updates(map[string]any{"nome": "Marco Rossi", "citta": nil})
var anna, marco Contatto
db.First(&anna, 1)
db.First(&marco, 2)
fmt.Println(risultato.RowsAffected, *anna.Citta, marco.Nome, marco.Citta == nil)
```

```uscita
1 Firenze Marco Rossi true
```

## Eliminare righe con Delete {#go-gorm-elimina}
sintassi: db.Delete(&Tipo{}, id) · db.Where("…", valore).Delete(&Tipo{})
cosa: `Delete` elimina per chiave primaria o per condizione e restituisce quante righe ha tolto. Se la struct ha un campo `gorm.DeletedAt` l’eliminazione diventa «morbida»: la riga resta, con la data.
cerca: Delete DeletedAt soft delete eliminare cancellare righe Unscoped RowsAffected ErrMissingWhereClause
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.go-elimina, dbcodice.cs-ef-elimina

Senza condizioni `Delete` rifiuta di partire (`ErrMissingWhereClause`); `Unscoped()` salta il soft delete ed elimina davvero.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
risultato := db.Delete(&Contatto{}, 8)
fmt.Println("eliminate:", risultato.RowsAffected)
fmt.Println("eliminate di nuovo:", db.Delete(&Contatto{}, 8).RowsAffected)
```

```uscita
eliminate: 1
eliminate di nuovo: 0
```

## Caricare le righe collegate con Preload {#go-gorm-relazioni}
sintassi: type Gruppo struct{ Contatti []Contatto } · db.Preload("Contatti").Find(&gruppi)
cosa: Un campo slice di `struct` descrive la relazione uno-a-molti (GORM cerca la chiave `GruppoID` nell’altra struct). `Preload` carica le righe collegate con una query in più, senza `JOIN`.
cerca: Preload Joins has many belongs to uno a molti GruppoID figli
concetto: dbcodice.relazione
livello: medio
vedi: dbcodice.go-join, dbcodice.cs-ef-include

`Joins("Gruppo")` fa invece un solo `JOIN` ed è adatta alle relazioni verso uno (`belongs to`).

```go prepara
type Gruppo struct {
	ID       uint
	Nome     string
	Contatti []Contatto
}

func (Gruppo) TableName() string { return "gruppi" }

type Contatto struct {
	ID       uint
	Nome     string
	GruppoID *uint
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
var gruppi []Gruppo
db.Preload("Contatti").Order("id").Find(&gruppi)
for _, g := range gruppi {
	fmt.Println(g.Nome, len(g.Contatti))
}
```

```uscita
Famiglia 2
Amici 3
Lavoro 2
```

## Fare più scritture tutto o niente {#go-gorm-transazione}
sintassi: db.Transaction(func(tx *gorm.DB) error { … })
cosa: `Transaction` apre la transazione, esegue la funzione e fa `Commit` se restituisce `nil`, `Rollback` se restituisce un errore. Dentro la funzione si usa `tx`, non `db`.
cerca: Transaction Begin Commit Rollback transazione atomica tutto o niente tx SavePoint
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.go-transazione, dbcodice.cs-ef-transazione

Per i savepoint annidati usa `tx.SavePoint("nome")` e `tx.RollbackTo("nome")`.

```go prepara
type Gruppo struct {
	ID   uint
	Nome string
}

func (Gruppo) TableName() string { return "gruppi" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"errors"
	"fmt"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
err := db.Transaction(func(tx *gorm.DB) error {
	tx.Create(&Gruppo{Nome: "Sport"})
	return errors.New("annullo tutto")
})
var n int64
db.Model(&Gruppo{}).Count(&n)
fmt.Println(err, n)
```

```uscita
annullo tutto 3
```

## Leggere i risultati a pagine {#go-gorm-pagina}
sintassi: db.Order("campo").Limit(dimensione).Offset(salto).Find(&elenco)
cosa: `Limit` dice quante righe e `Offset` quante saltarne: il salto è `(pagina - 1) * dimensione`. Senza `Order` le pagine non sono stabili.
cerca: Limit Offset paginazione pagina dimensione Scopes Count totale righe elenco lungo
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.go-pagina, dbcodice.cs-ef-pagina

Per il totale delle pagine fai prima `db.Model(&Contatto{}).Count(&n)`.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

pagina, dimensione := 2, 3
db := apri()
var contatti []Contatto
db.Order("nome").Limit(dimensione).Offset((pagina - 1) * dimensione).Find(&contatti)
for _, c := range contatti {
	fmt.Println(c.Nome)
}
```

```uscita
Giulia
Luca
Marco
```

## Inserire molte righe in un colpo solo {#go-gorm-blocchi}
sintassi: db.CreateInBatches(slice, dimensioneBlocco)
cosa: `CreateInBatches` inserisce una slice a blocchi, con un solo `INSERT` per blocco e tutto dentro una transazione. Restituisce quante righe ha scritto.
cerca: CreateInBatches bulk insert batch inserimento massivo slice blocchi Create elenco migliaia
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.go-blocchi, dbcodice.cs-ef-blocchi

SQLite limita i parametri di un comando: con tante colonne scegli un blocco piccolo (100 righe sono una misura sicura).

```go prepara
type Gruppo struct {
	ID   uint
	Nome string
}

func (Gruppo) TableName() string { return "gruppi" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

db := apri()
elenco := make([]Gruppo, 1000)
for i := range elenco {
	elenco[i].Nome = fmt.Sprintf("Gruppo %d", i)
}
fmt.Println(db.CreateInBatches(elenco, 100).RowsAffected)
```

```uscita
1000
```

## Inserire oppure aggiornare {#go-gorm-upsert}
sintassi: db.Clauses(clause.OnConflict{Columns: …, DoUpdates: …}).Create(&oggetto)
cosa: La clausola `OnConflict` aggiunge `ON CONFLICT … DO UPDATE` all’inserimento: se la chiave esiste aggiorna le colonne indicate. Con `UpdateAll: true` le aggiorna tutte.
cerca: clause OnConflict DoUpdates AssignmentColumns UpdateAll upsert merge Clauses esiste già
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.go-upsert, dbcodice.node-sqlite-upsert

`DoNothing: true` ignora il conflitto senza errori.

```go prepara
type Contatto struct {
	ID    uint
	Nome  string
	Citta *string
}

func (Contatto) TableName() string { return "contatti" }

func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

db := apri()
upsert := clause.OnConflict{Columns: []clause.Column{{Name: "id"}}, DoUpdates: clause.AssignmentColumns([]string{"nome"})}
db.Clauses(upsert).Create(&Contatto{ID: 1, Nome: "Anna Maria"})
db.Clauses(upsert).Create(&Contatto{ID: 9, Nome: "Irene"})
var nomi []string
db.Model(&Contatto{}).Where("id IN ?", []int{1, 9}).Order("id").Pluck("nome", &nomi)
fmt.Println(nomi)
```

```uscita
[Anna Maria Irene]
```

## Creare e aggiornare le tabelle con AutoMigrate {#go-gorm-migrazione}
sintassi: db.AutoMigrate(&Tipo{}) · db.Migrator().HasTable("nome")
cosa: `AutoMigrate` crea la tabella se manca e aggiunge le colonne nuove della struct. Non toglie né cambia colonne esistenti: per quello servono migrazioni scritte a mano.
cerca: AutoMigrate Migrator HasTable CreateTable DropColumn migrazione schema struct tabella nuova
concetto: dbcodice.migrazione
livello: medio
vedi: dbcodice.sicurezza-migrazioni

In produzione molti team usano `AutoMigrate` solo in sviluppo e uno strumento di migrazioni (goose, golang-migrate, Atlas) sul resto.

```go prepara
func apri() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{})
	if err != nil {
		panic(err)
	}
	return db
}
```

```go
import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

type Nota struct { ID uint; Testo string }
func (Nota) TableName() string { return "note" }
db := apri()
fmt.Println(db.Migrator().HasTable("note"))
if err := db.AutoMigrate(&Nota{}); err != nil {
	panic(err)
}
fmt.Println(db.Migrator().HasTable("note"))
```

```uscita
false
true
```

## Riconoscere il vincolo violato {#go-gorm-vincolo}
sintassi: gorm.Open(driver, &gorm.Config{TranslateError: true}) · errors.Is(err, gorm.ErrDuplicatedKey)
cosa: Con `TranslateError: true` GORM traduce gli errori dei vincoli nei suoi: `ErrDuplicatedKey` per `UNIQUE` e `ErrForeignKeyViolated` per le chiavi esterne. Così il codice non dipende dal database.
cerca: TranslateError ErrDuplicatedKey ErrForeignKeyViolated UNIQUE constraint failed errors.Is errore vincolo
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.go-vincolo, dbcodice.go-errore

Senza `TranslateError` devi cercare il codice nel tipo di errore del driver, come con `database/sql`.

```go prepara
type Gruppo struct {
	ID   uint
	Nome string
}

func (Gruppo) TableName() string { return "gruppi" }
```

```go
import (
	"errors"
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

db, err := gorm.Open(sqlite.Open("rubrica.sqlite"), &gorm.Config{TranslateError: true, Logger: logger.Discard})
if err != nil {
	panic(err)
}
err = db.Create(&Gruppo{Nome: "Amici"}).Error
fmt.Println(errors.Is(err, gorm.ErrDuplicatedKey))
```

```uscita
true
```

## Collegare GORM a PostgreSQL {#go-gorm-apri}
sintassi: gorm.Open(postgres.Open(url), &gorm.Config{}) · db.DB() per il pool di database/sql
cosa: `gorm.Open` prende il driver del database (`postgres`, `sqlite`, `mysql`) e le opzioni. GORM costruisce sopra un normale `*sql.DB`: `db.DB()` lo restituisce, per regolare il pool o chiudere.
cerca: gorm.Open gorm.io/driver/postgres postgres sqlite mysql DSN connessione connettersi collegarsi gorm.Config DATABASE_URL
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.go-pgx-connetti, dbcodice.go-apri

Con SQLite al posto di `postgres.Open(url)` si usa `sqlite.Open("file.db")`. L’URL di PostgreSQL arriva da una variabile d’ambiente, come negli altri esempi.

```go
import (
	"fmt"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

db, err := gorm.Open(postgres.Open(os.Getenv("DATABASE_URL")), &gorm.Config{})
if err != nil {
	panic(err)
}
var n int64
db.Table("contatti").Count(&n)
fmt.Println("contatti:", n)
```
