---
argomento: avvio
titolo: Installare, chiave e mittente
intro: Installare l’SDK, tenere la chiave fuori dal codice, creare il client e scegliere un mittente verificato.
---

## Installare l’SDK di Resend {#installa}
sintassi: npm install resend
cosa: Aggiunge il pacchetto ufficiale per inviare email da Node e TypeScript; i tipi sono già inclusi.
cerca: npm pacchetto sdk dipendenza node setup resend-node
livello: base
prova: fermo
vedi: resend.chiave-ambiente, resend.crea-client

Si importa con `import { Resend } from 'resend'`. Per scrivere i modelli con React serve in più `@react-email/components`.

```bash
npm install resend
```

## Mettere la chiave API nell’ambiente {#chiave-ambiente}
sintassi: RESEND_API_KEY=re_…
cosa: La chiave API vive in una variabile d’ambiente del server, in un file `.env.local` fuori da Git: l’SDK la legge da solo.
cerca: api key chiave re_ env dotenv sicurezza gitignore variabile ambiente
concetto: servizio.chiave-api
livello: base
prova: fermo
vedi: resend.crea-client, resend.client-condiviso, node.env-leggi

La chiave si crea nella Dashboard di Resend, sezione API Keys: scegli «Sending access» se deve solo inviare. Senza prefisso `NEXT_PUBLIC_` Next.js non la manda al browser.

```bash
# .env.local
RESEND_API_KEY=re_la_tua_chiave
```

## Creare il client Resend {#crea-client}
sintassi: new Resend(chiave)
cosa: Crea l’oggetto con cui invii le email; senza argomenti legge `RESEND_API_KEY` e lancia un errore se non la trova.
cerca: client istanza costruttore inizializzare new Resend apiKey missing api key
livello: base
vedi: resend.chiave-ambiente, resend.client-condiviso

Passare la chiave a mano serve solo se la leggi da un altro posto (un gestore di segreti).

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
console.log(typeof resend.emails.send)
```

## Scegliere il mittente {#mittente}
sintassi: from: 'Nome <indirizzo@tuo-dominio.it>'
cosa: Il campo `from` accetta un indirizzo del dominio che hai verificato, con un nome visibile davanti; per le prove c’è `onboarding@resend.dev`.
cerca: from mittente sender dominio verificato onboarding resend.dev nome visualizzato
livello: base
vedi: resend.verifica-dominio, resend.invia-html

Con `onboarding@resend.dev` puoi scrivere solo all’indirizzo con cui ti sei registrato: serve a provare il codice, non a spedire ai clienti.

```ts
const MITTENTE_PROVA = 'Rubrica <onboarding@resend.dev>'
const MITTENTE = 'Rubrica <ciao@example.com>'

const mittente = process.env.NODE_ENV === 'production' ? MITTENTE : MITTENTE_PROVA
console.log(mittente)
```

## Un solo client condiviso {#client-condiviso}
sintassi: export const resend = new Resend(chiave)
cosa: Un file `lib/resend.ts` crea il client una volta e lo esporta con il mittente: tutte le route importano da lì.
cerca: singleton lib modulo condiviso import riuso mittente costante configurazione
livello: base
vedi: resend.crea-client, resend.mittente

Importa questo file solo da codice server (route handler, azioni del server): in un componente client la chiave finirebbe nel bundle.

```ts
// lib/resend.ts
import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) throw new Error('Manca RESEND_API_KEY nell’ambiente')

export const resend = new Resend(process.env.RESEND_API_KEY)
export const MITTENTE = 'Rubrica <ciao@example.com>'
```
