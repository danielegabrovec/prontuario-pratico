-- @crea
CREATE TABLE atlante_prodotti (
  id INTEGER PRIMARY KEY CHECK (id > 0),
  nome VARCHAR(80) NOT NULL UNIQUE,
  pezzi INTEGER NOT NULL CHECK (pezzi BETWEEN 0 AND 1000000),
  centesimi INTEGER NOT NULL CHECK (centesimi BETWEEN 0 AND 100000000),
  reparto VARCHAR(80) NOT NULL,
  extra JSONB NOT NULL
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
SELECT id, nome FROM atlante_prodotti
WHERE id > 1 ORDER BY id LIMIT 2;

-- @totale
SELECT COUNT(*) AS articoli, SUM(pezzi) AS quantita,
       SUM(CAST(pezzi AS BIGINT) * centesimi) AS valore
FROM atlante_prodotti;

-- @gruppi
SELECT reparto, COUNT(*) AS articoli, SUM(pezzi) AS quantita
FROM atlante_prodotti GROUP BY reparto ORDER BY reparto;

-- @json
SELECT id, nome FROM atlante_prodotti
WHERE extra ->> 'colore' = 'blu'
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

-- @gin
CREATE INDEX ix_atlante_extra ON atlante_prodotti USING gin (extra jsonb_path_ops);

-- @contiene
SELECT id, nome FROM atlante_prodotti
WHERE extra @> '{"colore":"blu"}'::jsonb ORDER BY id;

-- @testo
SELECT id, nome FROM atlante_prodotti
WHERE to_tsvector('simple', nome) @@ to_tsquery('simple', 'pen:*')
ORDER BY id;

-- @funzione
CREATE FUNCTION scorte_minime(soglia integer)
RETURNS TABLE(codice integer, descrizione varchar)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  SELECT id, nome FROM public.atlante_prodotti WHERE pezzi <= soglia ORDER BY id
$$;

-- @richiama
SELECT * FROM scorte_minime(0);

-- @piano
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM atlante_prodotti
WHERE reparto = 'Scrittura' AND pezzi > 0;
