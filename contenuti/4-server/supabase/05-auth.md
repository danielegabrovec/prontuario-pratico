---
argomento: auth
titolo: Autenticazione
intro: Registrare, far accedere e far uscire gli utenti, e sapere sempre chi è collegato.
---

## Registrare un utente con email e password {#sign-up}
sintassi: await supabase.auth.signUp({ email, password })
cosa: Crea l’utente e, se il progetto richiede la conferma dell’email, gli manda il messaggio con il link.
cerca: signUp registrazione registrare iscriversi nuovo utente account email password conferma
livello: base
vedi: supabase.sign-in-password, supabase.sign-up-dati

Con la conferma attiva la risposta contiene l’utente ma `data.session` è `null` fino al clic sul link. Se l’indirizzo esiste già, per non rivelarlo la risposta sembra un successo.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.auth.signUp({
  email: 'anna@example.com',
  password: 'una-password-lunga-e-sicura',
})
console.log(error?.message ?? data.user?.email)
```

## Salvare dati extra alla registrazione {#sign-up-dati}
sintassi: signUp({ email, password, options: { data: { … } } })
cosa: I campi di `options.data` finiscono nei metadati dell’utente, per esempio il nome da mostrare.
cerca: metadata user_metadata raw_user_meta_data dati profilo nome extra opzioni redirect emailRedirectTo
livello: medio
vedi: supabase.sign-up, supabase.get-user

I metadati sono modificabili dall’utente: non metterci ruoli o permessi. Per dati affidabili usa una tabella `profili` con RLS.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.auth.signUp({
  email: 'marco@example.com',
  password: 'una-password-lunga-e-sicura',
  options: { data: { nome: 'Marco Conti' }, emailRedirectTo: 'https://rubrica.example.com/benvenuto' },
})
console.log(error?.message ?? data.user?.user_metadata)
```

## Accedere con email e password {#sign-in-password}
sintassi: await supabase.auth.signInWithPassword({ email, password })
cosa: Verifica le credenziali e, se sono giuste, restituisce utente e sessione; il client salva la sessione e la rinnova da solo.
cerca: login accedere signIn password credenziali entrare autenticazione sessione token
concetto: servizio.accesso
livello: base
vedi: supabase.sign-up, supabase.sign-out, supabase.get-user

Dopo l’accesso ogni richiesta del client porta il token dell’utente, ed è il token che RLS usa per decidere cosa vede.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.auth.signInWithPassword({
  email: 'anna@example.com',
  password: 'una-password-lunga-e-sicura',
})
console.log(error?.message ?? `Ciao ${data.user?.email}`)
```

## Accedere con Google, GitHub e altri {#sign-in-oauth}
sintassi: await supabase.auth.signInWithOAuth({ provider: 'google' })
cosa: Porta l’utente alla pagina del provider; al ritorno la sessione è già pronta. Il provider va attivato nella dashboard, sotto Authentication.
cerca: oauth google github apple social login provider redirectTo accesso esterno discord
concetto: servizio.accesso-esterno
livello: medio
vedi: supabase.on-auth-state-change, supabase.sign-in-otp

In `redirectTo` metti l’indirizzo a cui tornare: deve essere nell’elenco degli indirizzi consentiti del progetto.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { error } = await supabase.auth.signInWithOAuth({
  provider: 'github',
  options: { redirectTo: 'https://rubrica.example.com/accesso/ritorno' },
})
if (error) console.log(error.message)
```

## Accedere con un link nell’email {#sign-in-otp}
sintassi: await supabase.auth.signInWithOtp({ email })
cosa: Manda un’email con un link magico (o un codice) senza password; chi non ha ancora un account ne riceve uno.
cerca: magic link otp passwordless senza password codice email shouldCreateUser verifyOtp
livello: medio
vedi: supabase.sign-in-password, supabase.sign-in-oauth

Per accettare solo utenti già registrati aggiungi `options: { shouldCreateUser: false }`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { error } = await supabase.auth.signInWithOtp({
  email: 'giulia@example.com',
  options: { emailRedirectTo: 'https://rubrica.example.com/', shouldCreateUser: false },
})
console.log(error?.message ?? 'Controlla la posta')
```

## Sapere chi è collegato con getUser {#get-user}
sintassi: await supabase.auth.getUser()
cosa: Chiede al server di accesso e restituisce l’utente collegato, dopo averne verificato il token: è la strada sicura per decidere se lasciar passare qualcuno.
cerca: getUser utente corrente chi è collegato verifica token autenticato user current
livello: base
vedi: supabase.get-session, supabase.pagina-protetta

Se nessuno è collegato la risposta ha `data.user` a `null` e un errore. Costa una richiesta di rete; `getClaims()` verifica invece il token in locale se il progetto usa chiavi di firma asimmetriche.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data: { user } } = await supabase.auth.getUser()
console.log(user ? user.email : 'nessun utente collegato')
```

## Leggere la sessione con getSession {#get-session}
sintassi: await supabase.auth.getSession()
cosa: Restituisce la sessione salvata (token e utente) senza interrogare il server: è veloce, ma i dati non sono verificati.
cerca: getSession sessione access_token refresh_token locale storage cookie scaduta
livello: medio
vedi: supabase.get-user, supabase.on-auth-state-change

Nel codice sul server non fidarti di `getSession`: la sessione arriva da cookie che l’utente può falsificare. Per sapere chi è, usa `getUser`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data: { session } } = await supabase.auth.getSession()
console.log(session ? `scade alle ${session.expires_at}` : 'nessuna sessione')
```

## Uscire {#sign-out}
sintassi: await supabase.auth.signOut()
cosa: Chiude la sessione e cancella i token dal browser; da quel momento le richieste tornano anonime.
cerca: logout signOut uscire disconnettere chiudere sessione esci scope global local
livello: base
vedi: supabase.sign-in-password, supabase.on-auth-state-change

Di serie lo `scope` è `'global'`: l’utente esce da tutti i dispositivi. Con `{ scope: 'local' }` esce solo da questo.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { error } = await supabase.auth.signOut()
console.log(error?.message ?? 'uscito')
```

## Ascoltare i cambi di accesso {#on-auth-state-change}
sintassi: supabase.auth.onAuthStateChange((evento, sessione) => { … })
cosa: Chiama la tua funzione a ogni accesso, uscita o rinnovo del token, e subito all’inizio con lo stato attuale.
cerca: onAuthStateChange evento SIGNED_IN SIGNED_OUT TOKEN_REFRESHED listener subscribe stato sessione unsubscribe
livello: medio
vedi: supabase.get-session, supabase.sign-out

La chiamata restituisce una sottoscrizione: in un componente React chiama `unsubscribe()` nella pulizia dell’effetto. Dentro la funzione non fare altre chiamate a Supabase con `await`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = supabase.auth.onAuthStateChange((evento, sessione) => {
  console.log(evento, sessione?.user.email ?? 'nessuno')
})
data.subscription.unsubscribe()
```

## Reimpostare la password {#reset-password}
sintassi: resetPasswordForEmail(email, { redirectTo })   poi   updateUser({ password })
cosa: Manda l’email di recupero; al ritorno l’utente è collegato e `updateUser` imposta la nuova password.
cerca: password dimenticata recupero reset resetPasswordForEmail updateUser cambiare password PASSWORD_RECOVERY
livello: medio
vedi: supabase.sign-in-password, supabase.on-auth-state-change

Nella pagina di ritorno ascolta l’evento `PASSWORD_RECOVERY` per mostrare il modulo della nuova password.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

await supabase.auth.resetPasswordForEmail('anna@example.com', {
  redirectTo: 'https://rubrica.example.com/nuova-password',
})
const { error } = await supabase.auth.updateUser({ password: 'una-nuova-password-lunga' })
console.log(error?.message ?? 'password cambiata')
```
