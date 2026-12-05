---
argomento: trappole
titolo: Trappole e limiti
intro: Gli errori che funzionano nei test e si rompono in produzione.
---

## Backtracking catastrofico {#backtracking}
sintassi: (a+)+  (a|a)*  (.*)*
cosa: Un quantificatore dentro un altro quantificatore, su un testo che non corrisponde, fa provare un numero esponenziale di combinazioni e blocca il programma.
cerca: redos catastrophic backtracking esponenziale blocco cpu attacco denial of service nidificati
livello: avanzato
vedi: regex.lookaround-supporto

Una regex che si blocca su input dell’utente è una falla di sicurezza (ReDoS): evita ripetizioni annidate e limita la lunghezza del testo. Go e Rust garantiscono tempo lineare e non hanno questo problema.

```js
const pericolosa = /^(a+)+$/
const sicura = /^a+$/
const testo = 'a'.repeat(22) + '!'

console.log(sicura.test(testo))
console.log(pericolosa.test(testo))
```

```uscita
false
false
```

## Il punto non prende l’a capo {#punto-a-capo}
sintassi: .  [\s\S]  /./s
cosa: Il punto si ferma a fine riga: per un modello che attraversa più righe usa il flag `s`, oppure la classe `[\s\S]` che contiene ogni carattere.
cerca: newline multilinea punto non corrisponde a capo righe dotall attraversare
livello: medio
vedi: regex.flag-s, regex.pigro-o-negato

```js
const testo = 'riga uno\nriga due'

console.log(testo.match(/uno.*due/))
console.log(JSON.stringify(testo.match(/uno[\s\S]*due/)[0]))
console.log(JSON.stringify(testo.match(/uno.*due/s)[0]))
```

```uscita
null
"uno\nriga due"
"uno\nriga due"
```

## Le barre rovesciate nelle stringhe del linguaggio {#escape-stringhe}
sintassi: new RegExp('\\d+')  r'\d+'  "\\d+"
cosa: In una stringa normale la barra rovesciata è già un simbolo di escape: `'\d'` diventa `d`. Raddoppiala (JavaScript, Java, C#) o usa una stringa raw (Python, C# `@""`, Go con gli apici inversi).
cerca: backslash doppia stringa raw verbatim escape errore new RegExp barre rovesciate raddoppiare
livello: base
vedi: regex.regexp-crea, regex.py-search-match

Il letterale `/\d+/` non ha il problema, ma `new RegExp('\d+')` sì: cerca una `d`, non una cifra.

```js
console.log(new RegExp('\d+').test('123'))
console.log(new RegExp('\\d+').test('123'))
console.log('\d' === 'd')
```

```uscita
false
true
true
```

## ^ e $ con il flag m non validano il testo intero {#ancore-multiriga}
sintassi: /^…$/m
cosa: Con il flag `m` le ancore valgono per ogni riga: se una sola riga è giusta `test` risponde `true`, anche se le altre sono sbagliate.
cerca: multiline validazione input righe ancore inizio fine falso positivo flag m
livello: medio
vedi: regex.multiriga-m, regex.intera-stringa

Non usare `m` per validare un campo. In Python `$` accetta anche un a capo finale (`'123\n'`): per validare usa `re.fullmatch`.

```js
console.log(/^\d+$/m.test('12\nabc'))
console.log(/^\d+$/.test('12\nabc'))
```

```uscita
true
false
```

## La regex perfetta per le email non esiste {#email-perfetta}
sintassi: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
cosa: Le regole degli indirizzi sono troppo ampie e troppo diverse da quelle reali: ogni regex rifiuta qualche indirizzo valido o accetta qualcuno falso.
cerca: email rfc 5322 validazione indirizzo falsi positivi limiti conferma regex perfetta
livello: medio
vedi: regex.email-semplice

Usa una regex semplice per rifiutare gli errori di battitura, poi invia un’email di conferma: è l’unico controllo sicuro.

```js
const semplice = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const indirizzi = ['anna@example.com', 'anna@localhost', '"anna b"@example.com', 'a@b.c']

for (const indirizzo of indirizzi) {
  console.log(indirizzo, semplice.test(indirizzo))
}
```

```uscita
anna@example.com true
anna@localhost false
"anna b"@example.com false
a@b.c true
```

## L’HTML non si analizza con le regex {#html-regex}
sintassi: /<[^>]+>/g
cosa: L’HTML ha annidamenti, commenti e attributi che contengono `>`: una regex sbaglia sui casi che non hai previsto. Usa un parser HTML.
cerca: html tag togliere parsing parser estrarre dom commenti attributi cheerio beautifulsoup
livello: medio

Per togliere i tag servono un parser (DOM nel browser, un modulo apposito in Node o Python) e non una sequenza di sostituzioni.

```js
const html = '<p title="a>b">Ciao <b>mondo</b></p> <!-- <i>nota</i> -->'

console.log(html.replace(/<[^>]+>/g, ''))
```

```uscita
b">Ciao mondo nota -->
```
