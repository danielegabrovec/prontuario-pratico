---
argomento: rls
titolo: Sicurezza a livello di riga (RLS)
intro: Le policy che decidono nel database chi può leggere e scrivere ogni riga. Sono SQL e si scrivono nell’editor SQL della dashboard o in una migrazione.
---

## Abilitare RLS su una tabella {#rls-abilita}
sintassi: ALTER TABLE tabella ENABLE ROW LEVEL SECURITY
cosa: Da quando è attiva, le richieste del client non vedono e non scrivono nessuna riga finché una policy non lo permette.
cerca: rls row level security abilitare attivare tabella sicurezza enable policy default deny
concetto: sql.sicurezza-righe
livello: base
prova: doc
vedi: supabase.rls-policy-select, supabase.rls-chiave-sicura, pg.rls-righe-utente

Le tabelle create dall’editor della dashboard hanno RLS attiva; quelle create con SQL no: ricordati di attivarla. La chiave secret e il proprietario della tabella la ignorano.

```sql
CREATE TABLE contatti (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utente_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id),
  nome text NOT NULL,
  telefono text
);
ALTER TABLE contatti ENABLE ROW LEVEL SECURITY;
```

## Policy di lettura: ognuno vede le sue righe {#rls-policy-select}
sintassi: CREATE POLICY nome ON tabella FOR SELECT USING (condizione)
cosa: `USING` è la condizione che ogni riga deve rispettare per essere visibile; `auth.uid()` è l’id dell’utente che fa la richiesta.
cerca: policy select leggere using auth.uid utente proprie righe create policy for select
livello: base
prova: doc
vedi: supabase.rls-abilita, supabase.rls-policy-insert, supabase.select

Con più policy sulla stessa operazione è sufficiente che una sia vera. Senza accesso `auth.uid()` vale `null` e la condizione non è mai vera.

```sql
CREATE POLICY "leggi i tuoi contatti"
  ON contatti
  FOR SELECT
  TO authenticated
  USING (utente_id = auth.uid());
```

## Policy di inserimento {#rls-policy-insert}
sintassi: CREATE POLICY nome ON tabella FOR INSERT WITH CHECK (condizione)
cosa: Per gli inserimenti la condizione si scrive in `WITH CHECK` e controlla la riga nuova: qui impedisce di creare righe a nome di un altro utente.
cerca: policy insert inserire with check scrivere create policy for insert nuova riga
livello: base
prova: doc
vedi: supabase.rls-policy-select, supabase.insert

`INSERT` non ha `USING`: non c’è nessuna riga esistente da controllare.

```sql
CREATE POLICY "inserisci i tuoi contatti"
  ON contatti
  FOR INSERT
  TO authenticated
  WITH CHECK (utente_id = auth.uid());
```

## Policy di modifica {#rls-policy-update}
sintassi: CREATE POLICY nome ON tabella FOR UPDATE USING (…) WITH CHECK (…)
cosa: `USING` sceglie le righe che si possono modificare, `WITH CHECK` controlla come restano dopo la modifica.
cerca: policy update modificare using with check aggiornare create policy for update
livello: medio
prova: doc
vedi: supabase.rls-policy-select, supabase.update

Per modificare una riga serve anche una policy `SELECT` che la renda visibile, altrimenti `update` non trova nulla e non dà errore.

```sql
CREATE POLICY "modifica i tuoi contatti"
  ON contatti
  FOR UPDATE
  TO authenticated
  USING (utente_id = auth.uid())
  WITH CHECK (utente_id = auth.uid());
```

## Policy di cancellazione {#rls-policy-delete}
sintassi: CREATE POLICY nome ON tabella FOR DELETE USING (condizione)
cosa: Decide quali righe si possono cancellare; senza una policy `DELETE` nessuno cancella niente.
cerca: policy delete cancellare eliminare using create policy for delete rimuovere
livello: base
prova: doc
vedi: supabase.rls-policy-select, supabase.delete

Ogni operazione ha la sua policy: prima di aprire un permesso chiediti se serve davvero.

```sql
CREATE POLICY "elimina i tuoi contatti"
  ON contatti
  FOR DELETE
  TO authenticated
  USING (utente_id = auth.uid());
```

## Lettura pubblica e scrittura riservata {#rls-lettura-pubblica}
sintassi: CREATE POLICY nome ON tabella FOR SELECT TO anon, authenticated USING (true)
cosa: `TO` indica per quali ruoli vale la policy: `anon` per chi non è collegato, `authenticated` per chi lo è.
cerca: ruoli anon authenticated pubblico lettura pubblica to role visitatori using true
livello: medio
prova: doc
vedi: supabase.rls-policy-insert, supabase.rls-ruolo-token

Ogni richiesta del client usa uno dei due ruoli: `anon` senza accesso, `authenticated` con accesso.

```sql
CREATE POLICY "tutti leggono i gruppi"
  ON gruppi
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "solo chi è collegato crea gruppi"
  ON gruppi
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
```

## Policy in base a un ruolo nel token {#rls-ruolo-token}
sintassi: (auth.jwt() -> 'app_metadata' ->> 'ruolo') = 'admin'
cosa: `auth.jwt()` restituisce il contenuto del token dell’utente: puoi usare i campi di `app_metadata` per dare permessi diversi ad admin e utenti.
cerca: jwt claims app_metadata ruolo admin permessi custom claim role policy ruoli applicativi
livello: avanzato
prova: doc
vedi: supabase.rls-policy-select, supabase.sign-up-dati

Usa `app_metadata`, che si modifica solo dal server con la chiave secret: `user_metadata` può essere cambiato dall’utente stesso.

```sql
CREATE POLICY "gli admin vedono tutti i contatti"
  ON contatti
  FOR SELECT
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'ruolo') = 'admin');
```

## Policy con una tabella collegata {#rls-sottoquery}
sintassi: USING (colonna IN (SELECT … FROM altra_tabella WHERE …))
cosa: La condizione può leggere altre tabelle: qui vedi i contatti di un gruppo solo se sei tra i suoi membri.
cerca: policy sottoquery subquery membri team gruppo tabella collegata exists in condizione
livello: avanzato
prova: doc
vedi: supabase.rls-policy-select, supabase.rls-uid-sottoquery

Anche la tabella letta nella sottoquery è soggetta alle sue policy; su tabelle grandi serve un indice sulla colonna usata.

```sql
CREATE POLICY "i membri vedono i contatti del gruppo"
  ON contatti
  FOR SELECT
  TO authenticated
  USING (
    gruppo_id IN (
      SELECT gruppo_id FROM membri WHERE utente_id = (SELECT auth.uid())
    )
  );
```

## Scrivere auth.uid() come sottoquery {#rls-uid-sottoquery}
sintassi: (SELECT auth.uid())
cosa: Racchiusa in una `SELECT`, la funzione viene calcolata una volta per richiesta invece che per ogni riga: sulle tabelle grandi la differenza è netta.
cerca: prestazioni performance initplan select auth.uid ottimizzare policy lenta indice
livello: avanzato
prova: doc
vedi: supabase.rls-policy-select

Vale per `auth.uid()`, `auth.jwt()` e le altre funzioni dell’accesso usate nelle policy. Metti anche un indice sulla colonna confrontata.

```sql
CREATE INDEX contatti_utente_idx ON contatti (utente_id);

CREATE POLICY "leggi i tuoi contatti (veloce)"
  ON contatti
  FOR SELECT
  TO authenticated
  USING (utente_id = (SELECT auth.uid()));
```

## Perché la chiave publishable è sicura solo con RLS {#rls-chiave-sicura}
sintassi: SELECT tablename FROM pg_tables WHERE rowsecurity = false
cosa: La chiave publishable sta nel codice del browser e chiunque può copiarla: ogni tabella dello schema `public` senza RLS è quindi leggibile e modificabile da tutti.
cerca: sicurezza chiave anon pubblica esposta rls disattivata controllo tabelle senza advisor
concetto: servizio.chiave-api
livello: base
prova: doc
vedi: supabase.rls-abilita, supabase.chiave-secret, supabase.url-chiave

La query elenca le tabelle da sistemare. La dashboard segnala le stesse tabelle con un avviso, e l’Advisor di sicurezza le ricontrolla.

```sql
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = false;
```

## Vedere le policy esistenti {#rls-elenca}
sintassi: SELECT * FROM pg_policies WHERE tablename = 'tabella'
cosa: La vista `pg_policies` elenca policy, comando, ruoli e condizioni: serve per controllare cosa hai davvero impostato.
cerca: pg_policies elencare policy esistenti controllare audit visualizzare rls permessi
livello: medio
prova: doc
vedi: supabase.rls-abilita, pg.rls-righe-utente

Le colonne utili sono `policyname`, `cmd`, `roles`, `qual` (il `USING`) e `with_check`.

```sql
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'contatti';
```
