---
argomento: storage
titolo: File e immagini (Storage)
intro: Bucket, upload, indirizzi pubblici e firmati, elenco e cancellazione dei file, con le policy che li proteggono.
---

## Creare un bucket {#bucket-crea}
sintassi: await supabase.storage.createBucket('nome', { public: false })
cosa: Un bucket è una cartella di primo livello che raccoglie i file; si può creare dalla dashboard, in una migrazione o dal server con la chiave secret.
cerca: bucket storage creare cartella contenitore file createBucket public private limite dimensione mime
livello: base
vedi: supabase.storage-upload, supabase.storage-policy, supabase.chiave-secret

Un bucket pubblico espone i file a chiunque conosca l’indirizzo; uno privato richiede una policy o un indirizzo firmato. Con `fileSizeLimit` e `allowedMimeTypes` limiti dimensione e tipo.

```ts
import { createClient } from '@supabase/supabase-js'

const admin = createClient('https://tuo-progetto.supabase.co', process.env.SUPABASE_SECRET_KEY!)

const { error } = await admin.storage.createBucket('foto-profilo', {
  public: false,
  fileSizeLimit: '2MB',
  allowedMimeTypes: ['image/jpeg', 'image/png'],
})
console.log(error?.message ?? 'bucket creato')
```

## Caricare un file {#storage-upload}
sintassi: await supabase.storage.from('bucket').upload('cartella/file.jpg', file)
cosa: Carica un `File`, un `Blob` o un `ArrayBuffer` nel percorso indicato, che può contenere cartelle.
cerca: upload caricare file immagine foto storage blob file input contentType upsert sovrascrivere
concetto: servizio.carica-file
livello: base
vedi: supabase.storage-url-pubblico, supabase.storage-policy, supabase.foto-profilo

Se il percorso esiste già l’upload dà errore: con `{ upsert: true }` il file viene sostituito. Metti l’id dell’utente nel percorso, così una policy può controllarlo.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const file = new File(['contenuto'], 'anna.png', { type: 'image/png' })
const { data, error } = await supabase.storage
  .from('foto-profilo')
  .upload('utente-1/anna.png', file, { upsert: true, contentType: 'image/png' })
console.log(error?.message ?? data?.path)
```

## Ottenere l’indirizzo di un file pubblico {#storage-url-pubblico}
sintassi: supabase.storage.from('bucket').getPublicUrl('percorso')
cosa: Compone l’indirizzo di un file in un bucket pubblico; non fa richieste di rete e non controlla che il file esista.
cerca: getPublicUrl url pubblico indirizzo immagine src img bucket pubblico link
livello: base
vedi: supabase.storage-url-firmato, supabase.storage-upload

La funzione è sincrona: restituisce `{ data: { publicUrl } }`. Con `{ transform: { width: 200 } }` ottieni l’immagine ridimensionata, nei piani che lo prevedono.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = supabase.storage.from('logo').getPublicUrl('rubrica.png')
console.log(data.publicUrl)
```

## Creare un indirizzo temporaneo {#storage-url-firmato}
sintassi: await supabase.storage.from('bucket').createSignedUrl('percorso', secondi)
cosa: Per un bucket privato crea un indirizzo che funziona solo per il numero di secondi indicato.
cerca: createSignedUrl signed url firmato temporaneo scadenza privato link condividere download
livello: medio
vedi: supabase.storage-url-pubblico, supabase.storage-policy

Chi chiede l’indirizzo deve avere il permesso di leggere il file; chi lo riceve non ha più bisogno di accedere.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.storage
  .from('foto-profilo')
  .createSignedUrl('utente-1/anna.png', 60 * 60)
console.log(error?.message ?? data?.signedUrl)
```

## Elencare i file di una cartella {#storage-elenca}
sintassi: await supabase.storage.from('bucket').list('cartella', opzioni)
cosa: Restituisce nome, dimensione e date dei file direttamente dentro la cartella, senza scendere nelle sottocartelle.
cerca: list elencare file cartella storage sortBy limit offset search contenuto bucket
livello: medio
vedi: supabase.storage-upload, supabase.storage-rimuovi

Le cartelle compaiono come voci senza `id`. Per le liste lunghe usa `limit` e `offset`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.storage
  .from('foto-profilo')
  .list('utente-1', { limit: 20, sortBy: { column: 'name', order: 'asc' } })
console.log(error?.message ?? data?.map((file) => file.name))
```

## Eliminare i file {#storage-rimuovi}
sintassi: await supabase.storage.from('bucket').remove(['percorso1', 'percorso2'])
cosa: Cancella i file indicati, con il percorso completo; per svuotare una cartella elenca prima i file con `list`.
cerca: remove eliminare cancellare file storage rimuovere delete bucket percorsi
livello: base
vedi: supabase.storage-elenca, supabase.storage-policy

Se una policy vieta la cancellazione, la chiamata non dà errore ma `data` è una lista vuota.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.storage.from('foto-profilo').remove(['utente-1/anna.png'])
console.log(error?.message ?? `${data?.length} file eliminati`)
```

## Proteggere i file con le policy {#storage-policy}
sintassi: CREATE POLICY nome ON storage.objects FOR … USING (bucket_id = 'bucket' AND …)
cosa: I file sono righe della tabella `storage.objects`: le policy RLS decidono chi li legge e li scrive, come per ogni tabella.
cerca: storage policy rls storage.objects foldername bucket_id permessi file cartella utente
livello: avanzato
prova: doc
vedi: supabase.storage-upload, supabase.rls-policy-insert

`storage.foldername(name)` divide il percorso nelle cartelle: il confronto con `auth.uid()` limita ognuno alla propria. Senza policy un bucket privato non lascia caricare nulla.

```sql
CREATE POLICY "ognuno carica nella sua cartella"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'foto-profilo'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
```
