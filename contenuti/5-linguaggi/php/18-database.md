---
argomento: database
titolo: Database con PDO
intro: Connessione e query preparate: l’essenziale per parlare con un database.
---

## Aprire una connessione con PDO {#pdo-connessione}
sintassi: new PDO($dsn, $utente, $password, $opzioni)
cosa: PDO è l’interfaccia comune ai database. Il primo argomento (DSN) indica il driver, per esempio `sqlite:file.db` o `mysql:host=localhost;dbname=rubrica;charset=utf8mb4`.
cerca: pdo connessione dsn sqlite mysql pgsql database aprire
concetto: dbcodice.connetti
livello: medio
vedi: php.pdo-prepare

Dal PHP 8.0 la modalità eccezioni è già quella predefinita: indicarla resta utile per chiarezza. Serve l’estensione del driver, per esempio `pdo_sqlite`.

```php
<?php
$pdo = new PDO('sqlite::memory:', options: [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
$pdo->exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT)');
echo 'Connesso' . PHP_EOL;
```

```uscita
Connesso
```

## Eseguire una query con parametri {#pdo-prepare}
sintassi: $stmt = $pdo->prepare($sql); $stmt->execute($valori)
cosa: Una query preparata separa il testo SQL dai valori: è la difesa contro l’SQL injection. Non concatenare mai l’input dell’utente dentro l’SQL.
cerca: prepared statement sql injection segnaposto bind execute fetch
concetto: dbcodice.parametri
livello: base
vedi: php.pdo-connessione

I segnaposto sostituiscono solo valori: non nomi di tabelle o colonne e non parole chiave SQL.

```php
<?php
$pdo = new PDO('sqlite::memory:');
$pdo->exec('CREATE TABLE contatti (nome TEXT, gruppo TEXT)');
$ins = $pdo->prepare('INSERT INTO contatti VALUES (:nome, :gruppo)');
$ins->execute(['nome' => 'Anna Bianchi', 'gruppo' => 'Famiglia']);
$sel = $pdo->prepare('SELECT nome FROM contatti WHERE gruppo = :gruppo');
$sel->execute(['gruppo' => 'Famiglia']);
foreach ($sel->fetchAll(PDO::FETCH_COLUMN) as $nome) {
    echo $nome . PHP_EOL;
}
```

```uscita
Anna Bianchi
```
