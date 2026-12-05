---
argomento: domini-consegna
titolo: Dominio e consegna
intro: Verificare il dominio di invio con SPF, DKIM e DMARC e fare in modo che le email arrivino in posta in arrivo e non nello spam.
---

## Aggiungere un dominio da codice {#crea-dominio}
sintassi: resend.domains.create({ name, region })
cosa: Registra il dominio di invio e restituisce i record DNS da inserire presso chi gestisce il tuo dominio.
cerca: domains.create dominio aggiungere registrare record dns region invio sottodominio
livello: base
vedi: resend.verifica-dominio, resend.sottodominio-invio

Puoi fare lo stesso a mano dalla Dashboard di Resend. Ogni record ha `record` (SPF, DKIM…), `type`, `name` e `value`.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data, error } = await resend.domains.create({ name: 'send.example.com', region: 'eu-west-1' })
if (error) console.error(error.message)
else for (const record of data.records) console.log(record.record, record.type, record.name)
```

## Verificare il dominio {#verifica-dominio}
sintassi: resend.domains.verify(id) · resend.domains.get(id)
cosa: Dopo aver inserito i record DNS chiedi a Resend di controllarli, poi leggi `status`: `verified` significa che puoi inviare.
cerca: domains.verify domains.get status verified pending failed dns propagazione controllo
livello: base
vedi: resend.crea-dominio, resend.spf

La propagazione del DNS richiede di solito pochi minuti, ma può arrivare a 72 ore: se lo stato è `pending`, riprova più tardi.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.domains.verify('dominio_Abc123')
const { data } = await resend.domains.get('dominio_Abc123')
console.log(data?.status)
```

## Usare un sottodominio per gli invii {#sottodominio-invio}
sintassi: from: 'Nome <ciao@send.example.com>'
cosa: Spedire da un sottodominio (`send.example.com`) tiene separata la reputazione delle email automatiche da quella della posta normale del dominio principale.
cerca: sottodominio subdomain reputazione dominio principale mail transazionali separare send mail
livello: medio
vedi: resend.crea-dominio, resend.mittente

Se un invio finisce nello spam, il danno resta sul sottodominio: la posta di lavoro su `example.com` non ne risente.

```ts
const DOMINIO_INVIO = 'send.example.com'

function mittente(nome: string, utente: string): string {
  return `${nome} <${utente}@${DOMINIO_INVIO}>`
}

console.log(mittente('Rubrica', 'ciao'))
```

## Il record SPF {#spf}
sintassi: TXT send  v=spf1 include:… ~all
cosa: SPF elenca i server autorizzati a spedire per il tuo dominio: Resend ti dà il record da aggiungere, di tipo TXT sul sottodominio di invio.
cerca: spf sender policy framework txt record dns autorizzati server mittente include
livello: medio
prova: doc
vedi: resend.dkim, resend.dmarc

I valori esatti li mostra la Dashboard dopo aver aggiunto il dominio: copiali senza modificarli, compreso il record MX con lo stesso nome (`send`). Un nome può avere un solo record SPF.

```text
Tipo   Nome   Valore
TXT    send   v=spf1 include:amazonses.com ~all
```

## Il record DKIM {#dkim}
sintassi: TXT resend._domainkey  p=chiave-pubblica
cosa: DKIM firma ogni email con una chiave privata di Resend: il record DNS contiene la chiave pubblica con cui il destinatario controlla la firma.
cerca: dkim domainkey firma chiave pubblica txt record dns autenticazione integrità
livello: medio
prova: doc
vedi: resend.spf, resend.dmarc

La chiave pubblica è una stringa lunga: alcuni pannelli DNS la tagliano. Controlla che il valore salvato sia identico a quello di Resend.

```text
Tipo   Nome                Valore
TXT    resend._domainkey   p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQ…
```

## Il record DMARC {#dmarc}
sintassi: TXT _dmarc  v=DMARC1; p=none; rua=mailto:…
cosa: DMARC dice ai provider che cosa fare con le email che non superano SPF e DKIM, e dove mandarti i rapporti.
cerca: dmarc policy p=none quarantine reject rua rapporti txt record dns allineamento
livello: medio
prova: doc
vedi: resend.spf, resend.dkim

Parti con `p=none` per solo osservare i rapporti; passa a `quarantine` o `reject` quando sei certo che tutte le tue email legittime siano firmate.

```text
Tipo   Nome     Valore
TXT    _dmarc   v=DMARC1; p=none; rua=mailto:dmarc@example.com
```

## Controllare le buone pratiche di consegna {#buone-pratiche}
sintassi: controllaConsegna({ from, html, text, headers })
cosa: Una piccola funzione che segnala i difetti più comuni di un’email prima dell’invio: manca il testo, il mittente è fuori dominio, manca la disiscrizione.
cerca: deliverability consegna spam posta indesiderata reputazione checklist text unsubscribe
livello: avanzato
prova: esegui
vedi: resend.invia-testo, resend.intestazioni

Nessun controllo garantisce l’arrivo in posta in arrivo, ma queste sono le cause più frequenti di finire nello spam.

```ts
type Bozza = { from: string; subject: string; html?: string; text?: string; headers?: Record<string, string> }

function controllaConsegna(email: Bozza, dominio: string): string[] {
  const problemi: string[] = []
  if (!email.text) problemi.push('manca la versione in testo')
  if (!email.from.endsWith(`@${dominio}>`)) problemi.push('il mittente non è del dominio verificato')
  if (email.subject === email.subject.toUpperCase()) problemi.push('oggetto tutto maiuscolo')
  if (!email.headers?.['List-Unsubscribe']) problemi.push('manca List-Unsubscribe')
  return problemi
}

console.log(controllaConsegna({ from: 'Rubrica <ciao@gmail.com>', subject: 'OFFERTA', html: '<p>Ciao</p>' }, 'send.example.com'))
```

```uscita
[
  'manca la versione in testo',
  'il mittente non è del dominio verificato',
  'oggetto tutto maiuscolo',
  'manca List-Unsubscribe'
]
```
