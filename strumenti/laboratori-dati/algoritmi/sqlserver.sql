-- @crea
CREATE TABLE atlante_prodotti (
  id INTEGER PRIMARY KEY CHECK (id > 0),
  nome NVARCHAR(80) NOT NULL UNIQUE,
  pezzi INTEGER NOT NULL CHECK (pezzi BETWEEN 0 AND 1000000),
  centesimi INTEGER NOT NULL CHECK (centesimi BETWEEN 0 AND 100000000),
  reparto NVARCHAR(80) NOT NULL,
  extra NVARCHAR(500) NOT NULL CHECK (ISJSON(extra) = 1)
);

-- @carica
INSERT INTO atlante_prodotti (id, nome, pezzi, centesimi, reparto, extra)
VALUES (1, 'Quaderno', 4, 250, 'Carta', '{"colore":"blu"}'),
       (2, 'Penna', 2, 120, 'Scrittura', '{"colore":"blu"}'),
       (3, 'Gomma', 0, 80, 'Scrittura', '{"colore":"bianco"}');

-- @indice
CREATE INDEX ix_atlante_scorte ON atlante_prodotti (reparto, pezzi, id);

-- @cerca
SELECT id, nome, pezzi, centesimi FROM atlante_prodotti WHERE id = 2;

-- @prefisso
SELECT id, nome FROM atlante_prodotti
WHERE LOWER(nome) LIKE 'pen%' ESCAPE '!'
ORDER BY id;

-- @intervallo
SELECT id, nome FROM atlante_prodotti
WHERE reparto = 'Scrittura' AND pezzi BETWEEN 1 AND 10
ORDER BY pezzi, id;

-- @esauriti
SELECT id, nome FROM atlante_prodotti WHERE pezzi = 0 ORDER BY id;

-- @pagina
SELECT TOP (2) id, nome FROM atlante_prodotti
WHERE id > 1 ORDER BY id;

-- @totale
SELECT COUNT(*) AS articoli, SUM(pezzi) AS quantita,
       SUM(CAST(pezzi AS BIGINT) * centesimi) AS valore
FROM atlante_prodotti;

-- @gruppi
SELECT reparto, COUNT(*) AS articoli, SUM(pezzi) AS quantita
FROM atlante_prodotti GROUP BY reparto ORDER BY reparto;

-- @json
SELECT id, nome FROM atlante_prodotti
WHERE JSON_VALUE(extra, '$.colore') = 'blu'
ORDER BY id;

-- @classifica
SELECT id, nome,
       ROW_NUMBER() OVER (PARTITION BY reparto ORDER BY pezzi DESC, id) AS posto
FROM atlante_prodotti ORDER BY id;

-- @vista
CREATE VIEW scorte_disponibili AS
SELECT id, nome, pezzi FROM atlante_prodotti WHERE pezzi > 0;

-- @preleva
UPDATE atlante_prodotti SET pezzi = pezzi - 3
WHERE id = 1 AND pezzi >= 3;

-- @ripristina
UPDATE atlante_prodotti SET pezzi = 4 WHERE id = 1 AND pezzi = 1;

-- @movimenti
CREATE TABLE movimenti_atlante (
  id INTEGER PRIMARY KEY, prodotto INTEGER NOT NULL,
  delta INTEGER NOT NULL CHECK (delta <> 0),
  FOREIGN KEY (prodotto) REFERENCES atlante_prodotti(id)
);

-- @registra
INSERT INTO movimenti_atlante (id, prodotto, delta)
VALUES (1, 1, 5), (2, 1, -1), (3, 2, 2);

-- @join
SELECT p.id, p.nome, COALESCE(SUM(m.delta), 0) AS saldo
FROM atlante_prodotti p
LEFT JOIN movimenti_atlante m ON p.id = m.prodotto
GROUP BY p.id, p.nome ORDER BY p.id;

-- @mancanti
SELECT p.id, p.nome FROM atlante_prodotti p
WHERE NOT EXISTS (
  SELECT 1 FROM movimenti_atlante m WHERE m.prodotto = p.id
) ORDER BY p.id;

-- @progressivo
SELECT prodotto, id,
       SUM(delta) OVER (PARTITION BY prodotto ORDER BY id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS saldo
FROM movimenti_atlante ORDER BY prodotto, id;

-- @filtrato
CREATE INDEX ix_atlante_esauriti ON atlante_prodotti (id) INCLUDE(nome) WHERE pezzi = 0;

-- @testo
SELECT id, nome FROM atlante_prodotti WHERE nome LIKE N'Pen%' ORDER BY id;

-- @procedura
CREATE PROCEDURE dbo.scorte_minime @soglia int AS
BEGIN
  SET NOCOUNT ON;
  SELECT id, nome FROM dbo.atlante_prodotti WHERE pezzi <= @soglia ORDER BY id;
END;

-- @richiama
EXEC dbo.scorte_minime @soglia = 0;

-- @output
UPDATE atlante_prodotti SET pezzi = pezzi + 1
OUTPUT deleted.pezzi, inserted.pezzi WHERE id = 3;

-- @paginaoffset
SELECT id, nome FROM atlante_prodotti ORDER BY nome, id
OFFSET 1 ROWS FETCH NEXT 2 ROWS ONLY;
