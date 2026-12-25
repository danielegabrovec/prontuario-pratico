-- La migrazione e i dati iniziali entrano nello stesso commit.
BEGIN IMMEDIATE;
ALTER TABLE articoli ADD COLUMN versione TEXT NOT NULL DEFAULT '';
UPDATE articoli SET versione=lower(hex(randomblob(16)));
CREATE INDEX ix_articoli_reparto ON articoli(reparto_id,pezzi,id);
CREATE TABLE movimenti(
  id INTEGER PRIMARY KEY,
  articolo_id INTEGER NOT NULL REFERENCES articoli(id) ON DELETE RESTRICT,
  delta INTEGER NOT NULL CHECK(delta<>0),
  causale TEXT NOT NULL
) STRICT;
CREATE INDEX ix_movimenti_articolo ON movimenti(articolo_id,id);
CREATE VIRTUAL TABLE nomi_fts USING fts5(nome,content='articoli',content_rowid='id',
  tokenize='unicode61 remove_diacritics 2');
INSERT INTO nomi_fts(nomi_fts) VALUES('rebuild');

CREATE TRIGGER nomi_inseriti AFTER INSERT ON articoli BEGIN
  INSERT INTO nomi_fts(rowid,nome) VALUES(new.id,new.nome);
END;
CREATE TRIGGER nomi_eliminati AFTER DELETE ON articoli BEGIN
  INSERT INTO nomi_fts(nomi_fts,rowid,nome) VALUES('delete',old.id,old.nome);
END;
CREATE TRIGGER nomi_modificati AFTER UPDATE OF nome ON articoli BEGIN
  INSERT INTO nomi_fts(nomi_fts,rowid,nome) VALUES('delete',old.id,old.nome);
  INSERT INTO nomi_fts(rowid,nome) VALUES(new.id,new.nome);
END;
PRAGMA user_version=2;
COMMIT;
