-- Schema normalizzato. Solo per un file SQLite nuovo.
PRAGMA foreign_keys=ON;
BEGIN IMMEDIATE;
CREATE TABLE reparti(
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE articoli(
  id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 2147483647),
  nome TEXT NOT NULL CHECK(length(trim(nome)) BETWEEN 1 AND 80),
  pezzi INTEGER NOT NULL CHECK(pezzi BETWEEN 0 AND 1000000),
  centesimi INTEGER NOT NULL CHECK(centesimi BETWEEN 0 AND 100000000),
  reparto_id INTEGER NOT NULL DEFAULT 1 REFERENCES reparti(id)
) STRICT;
INSERT INTO reparti VALUES (1,'Varie'),(2,'Carta'),(3,'Scrittura');
INSERT INTO articoli VALUES (1,'Quaderno',4,250,2),(2,'Penna',2,120,3),(3,'Gomma',0,80,3);
PRAGMA user_version=1;
COMMIT;
