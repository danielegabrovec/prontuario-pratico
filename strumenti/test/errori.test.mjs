// Errori attesi: ogni difetto diventa un problema con file, riga e messaggio chiaro.
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { controlla } from '../controlla.mjs'
import { leggiContenuti } from '../schede.mjs'
import { argomento, CATALOGO_PY, creaContenuti, fixture, soloErrori } from './aiuto.mjs'

const F = '```'
const registro = join(fixture, 'registro')

// Legge un libro con il catalogo py e i file dati; restituisce i problemi di schede + controlla.
async function problemiDi(files) {
  const libro = creaContenuti({ '5-linguaggi/py/_catalogo.md': CATALOGO_PY, ...files })
  try {
    const dati = await leggiContenuti({ radice: libro.radice, registro })
    return { dati, problemi: controlla(dati) }
  } finally {
    libro.pulisci()
  }
}

const voce = (ancora, extra = '', codice = `${F}python\nprint(1)\n${F}`) =>
  `## Una voce di prova {#${ancora}}\ncosa: Stampa un numero.\ncerca: stampa numero print${extra}\n\n${codice}\n`

const trova = (problemi, re) => problemi.filter((p) => re.test(p.messaggio))

describe('errori attesi', () => {
  it('chiave sconosciuta, con la riga giusta', async () => {
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(voce('a', '\ncolore: rosso'), 'ricette') })
    const [p] = trova(problemi, /Chiave sconosciuta «colore»/)
    assert.equal(p.livello, 'errore')
    assert.equal(p.file, 'contenuti/5-linguaggi/py/01-ricette.md')
    assert.equal(p.riga, 9)
    assert.equal(p.id, 'py.a')
  })

  it('cosa mancante', async () => {
    const testo = argomento(`## Senza cosa {#senza-cosa}\ncerca: uno due tre\n\n${F}python\nprint(1)\n${F}\n`, 'ricette')
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': testo })
    const [p] = trova(problemi, /Manca la riga «cosa:»/)
    assert.equal(p.livello, 'errore')
    assert.equal(p.id, 'py.senza-cosa')
    assert.equal(p.riga, 6)
  })

  it('id doppio tra due file', async () => {
    const { problemi } = await problemiDi({
      '5-linguaggi/py/01-ricette.md': argomento(voce('doppio'), 'ricette'),
      '5-linguaggi/py/02-avvio.md': argomento(voce('doppio'), 'avvio'),
    })
    const [p] = trova(problemi, /Id doppio «py\.doppio»/)
    assert.equal(p.livello, 'errore')
    assert.equal(p.file, 'contenuti/5-linguaggi/py/02-avvio.md')
    assert.match(p.messaggio, /01-ricette\.md:6/)
  })

  it('blocco senza lingua', async () => {
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(voce('a', '', `${F}\nprint(1)\n${F}`), 'ricette') })
    const [p] = trova(problemi, /Blocco di codice senza lingua/)
    assert.equal(p.livello, 'errore')
    assert.equal(p.riga, 10)
    assert.equal(trova(problemi, /Manca l’esempio/).length, 1)
  })

  it('blocco non chiuso, con il numero di riga dell’apertura', async () => {
    const corpo = `${voce('prima')}\n${voce('seconda', '', `${F}python\nprint(2)\n`)}`
    const { problemi, dati } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(corpo, 'ricette') })
    const [p] = trova(problemi, /mai chiuso/)
    assert.equal(p.livello, 'errore')
    assert.equal(p.riga, 18)
    assert.match(p.messaggio, /riga 18/)
    assert.deepEqual(dati.voci.map((v) => v.id), ['py.prima', 'py.seconda'])
  })

  it('apertura dentro un blocco ``` (chiusura dimenticata)', async () => {
    const codice = `${F}python\nprint(1)\n\n${F}uscita\n1\n${F}`
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(voce('a', '', codice), 'ricette') })
    const [p] = trova(problemi, /un’altra apertura/)
    assert.equal(p.riga, 13)
  })

  it('un file rotto non blocca gli altri', async () => {
    const { dati } = await problemiDi({
      '5-linguaggi/py/01-ricette.md': 'senza intestazione\n',
      '5-linguaggi/py/02-avvio.md': argomento(voce('buona'), 'avvio'),
    })
    assert.ok(dati.problemi.some((p) => /intestazione/.test(p.messaggio) && p.file.endsWith('01-ricette.md')))
    assert.ok(dati.voci.some((v) => v.id === 'py.buona'))
  })

  it('struttura della voce: ancora, nota, testo dopo il codice, esempi doppi', async () => {
    const corpo = [
      '## Senza ancora\ncosa: x\ncerca: a b c\n',
      voce('NonValida'),
      `## Nota sbagliata {#nota}\ncosa: x\ncerca: a b c\n\n- un elenco\n\n${F}python\nprint(1)\n${F}\n\nTesto dopo.\n`,
      `## Due esempi {#due}\ncosa: x\ncerca: a b c\n\n${F}python\nprint(1)\n${F}\n\n${F}python\nprint(2)\n${F}\n`,
      `## Uscita prima {#uscita-prima}\ncosa: x\ncerca: a b c\n\n${F}uscita\n1\n${F}\n\n${F}python\nprint(1)\n${F}\n`,
      `## Lingua strana {#lingua}\ncosa: x\ncerca: a b c\n\n${F}cobol\nDISPLAY 1\n${F}\n`,
      `## Chiavi staccate {#staccate}\n\ncosa: x\ncerca: a b c\n\n${F}python\nprint(1)\n${F}\n`,
    ].join('\n')
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(corpo, 'ricette') })
    for (const re of [/Manca l’ancora/, /Ancora non valida «NonValida»/, /Nella nota non vanno elenchi/, /Testo dopo il codice/,
      /un solo esempio/, /«uscita» va dopo l’esempio/, /Lingua del blocco non ammessa «cobol»/, /subito sotto il titolo/])
      assert.equal(trova(soloErrori(problemi), re).length, 1, `manca un errore ${re}`)
  })

  it('limiti: titolo, cosa, righe di codice, nota', async () => {
    const lungo = 'x'.repeat(201)
    const codice = `${F}python\n${Array.from({ length: 16 }, (_, i) => `print(${i})`).join('\n')}\n${F}`
    const corpo = `## ${'T'.repeat(51)} {#lunga}\ncosa: ${lungo}\ncerca: a b c\n\n${'n'.repeat(401)}\n\n${codice}\n`
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(corpo, 'ricette') })
    for (const re of [/Titolo troppo lungo/, /«cosa» troppo lunga/, /Esempio troppo lungo \(16 righe/, /Nota troppo lunga/])
      assert.equal(trova(soloErrori(problemi), re).length, 1, `manca un errore ${re}`)
  })

  it('vedi: id inesistente è errore, catalogo vuoto è avviso', async () => {
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(voce('a', '\nvedi: py.non-esiste, js.qualcosa, zz.x'), 'ricette') })
    assert.equal(trova(problemi, /voce che non esiste: py\.non-esiste/)[0].livello, 'errore')
    assert.equal(trova(problemi, /«js» non ha ancora contenuti/)[0].livello, 'avviso')
    assert.equal(trova(problemi, /catalogo che non esiste «zz»/)[0].livello, 'errore')
  })

  it('catalogo: _catalogo.md mancante, fonti non https, numeri e argomenti ripetuti', async () => {
    const libro = creaContenuti({
      '5-linguaggi/go/01-ricette.md': argomento(voce('a'), 'ricette'),
      '5-linguaggi/py/_catalogo.md': CATALOGO_PY.replace('https://docs.python.org/3/', 'http://docs.python.org/3/'),
      '5-linguaggi/py/01-ricette.md': argomento(voce('a'), 'ricette'),
      '5-linguaggi/py/01-avvio.md': argomento(voce('b'), 'ricette'),
      '5-linguaggi/py/nome-sbagliato.md': argomento(voce('c'), 'altro'),
    })
    try {
      const problemi = controlla(await leggiContenuti({ radice: libro.radice, registro }))
      for (const re of [/Manca _catalogo\.md/, /Fonte non valida «http:/, /Numero 01 ripetuto/, /Argomento «ricette» ripetuto/, /Nome del file non valido/])
        assert.equal(trova(soloErrori(problemi), re).length, 1, `manca un errore ${re}`)
    } finally {
      libro.pulisci()
    }
  })

  it('ricette e algoritmi incompleti', async () => {
    const corpo = [
      '## Ricetta vuota {#ricetta}\ntipo: ricetta\ncosa: x\ncerca: a b c\n\n### 2. Passo\n\n### Altro\n',
      '## Algoritmo vuoto {#algoritmo}\ntipo: algoritmo\ncosa: x\ncerca: a b c\n\n### Passi\n\nnon numerato\n',
      voce('tempo-fuori', '\ntempo: O(n)'),
    ].join('\n')
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(corpo, 'ricette') })
    for (const re of [/Manca «### Completo»/, /Numero del passo sbagliato: 2/, /Il passo «Passo» non ha la riga «cosa:»/,/Sottotitolo non ammesso in una ricetta/,
      /Manca «tempo:»/, /Manca «spazio:»/, /Manca «### Passi»/, /almeno una variante/, /elenco numerato «1\. …»/, /«tempo» è ammessa solo con «tipo: algoritmo»/])
      assert.ok(trova(soloErrori(problemi), re).length >= 1, `manca un errore ${re}`)
  })

  it('avvisi di stile e concetti non registrati', async () => {
    const { problemi } = await problemiDi({ '5-linguaggi/py/01-ricette.md': argomento(voce('a', '\nconcetto: lista.inventato').replace('Stampa un numero.', 'Ecco, semplicemente stampa l\'ora.'), 'ricette') })
    assert.equal(soloErrori(problemi).length, 0)
    for (const re of [/parola da evitare «Ecco»/, /apostrofo tipografico/, /Concetto non registrato «lista\.inventato»/])
      assert.equal(trova(problemi, re)[0]?.livello, 'avviso', `manca un avviso ${re}`)
  })

  it('senza registro dei concetti gli avvisi sui concetti non scattano', async () => {
    const libro = creaContenuti({ '5-linguaggi/py/_catalogo.md': CATALOGO_PY, '5-linguaggi/py/01-ricette.md': argomento(voce('a', '\nconcetto: lista.inventato'), 'ricette') })
    try {
      const dati = await leggiContenuti({ radice: libro.radice, registro: join(fixture, '..', '..', '..', 'registro') })
      const problemi = controlla(dati)
      if (!dati.registro.concetti) assert.equal(trova(problemi, /Concetto non registrato/).length, 0)
      assert.equal(soloErrori(problemi).length, 0)
    } finally {
      libro.pulisci()
    }
  })
})
