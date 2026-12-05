// La grammatica del CONTRATTO letta da schede.mjs.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, it, before } from 'node:test'
import { daProvare, leggiContenuti } from '../schede.mjs'
import { creaContenuti, fixture, soloErrori } from './aiuto.mjs'

const opzioni = { radice: join(fixture, 'contenuti'), registro: join(fixture, 'registro') }

describe('grammatica delle voci', () => {
  let dati
  const voce = (id) => dati.voci.find((v) => v.id === id)
  before(async () => { dati = await leggiContenuti(opzioni) })

  it('legge la fixture senza errori', () => {
    assert.deepEqual(soloErrori(dati.problemi), [])
    assert.deepEqual(dati.voci.map((v) => v.id), [
      'py.ordina-copia', 'py.blocco-markdown', 'py.leggi-file', 'py.scegli-caso', 'py.cancella-cartella',
      'algoritmi.ricerca-binaria', 'ricette.conta-contatti',
    ])
  })

  it('voce completa: tutte le chiavi, nota, esempio e uscita', () => {
    const v = voce('py.ordina-copia')
    assert.equal(v.catalogo, 'py')
    assert.equal(v.argomento, 'py.collezioni')
    assert.equal(v.file, 'contenuti/5-linguaggi/py/10-collezioni.md')
    assert.equal(v.riga, 7)
    assert.equal(v.titolo, 'Ordinare una copia')
    assert.equal(v.sintassi, 'sorted(iterabile, key=funzione, reverse=False)')
    assert.match(v.cosa, /^Restituisce una \*\*nuova\*\*/)
    assert.equal(v.cerca, 'sort ordine alfabetico ordinamento key lambda')
    assert.equal(v.concetto, 'lista.ordina')
    assert.equal(v.livello, 'medio')
    assert.deepEqual(v.vedi, ['py.leggi-file', 'js.ordina-copia'])
    assert.equal(v.da, 'Python 3.8')
    assert.equal(v.ex, 'Prontuario-Linguaggi/python.md#12')
    assert.equal(v.prova, 'esegui') // dal catalogo
    assert.equal(v.tipo, 'voce')
    assert.equal(v.nota, 'Con `key=str.casefold` ignora maiuscole e minuscole. La lista originale non cambia.')
    assert.deepEqual(v.codice, { lingua: 'python', testo: "nomi = ['Zoe', 'anna', 'Marco']\nprint(sorted(nomi, key=str.casefold))", riga: 20 })
    assert.equal(v.uscita, "['anna', 'Marco', 'Zoe']")
    assert.deepEqual(v.prepara, [])
    assert.equal(v.uscitaVaria, false)
    assert.equal(v.attesoErrore, false)
  })

  it('recinto ~~~~ con ``` dentro', () => {
    const v = voce('py.blocco-markdown')
    assert.equal(v.codice.lingua, 'text')
    assert.equal(v.codice.testo, "Esempio di blocco:\n```python\nprint('ciao')\n```")
    assert.equal(v.prova, 'doc')
    assert.equal(v.livello, 'base') // predefinito
  })

  it('blocco prepara prima dell’esempio, barre rovesciate intatte', () => {
    const v = voce('py.leggi-file')
    assert.deepEqual(v.prepara.map(({ lingua, testo }) => ({ lingua, testo })), [{ lingua: 'bash', testo: "printf 'Anna\\nMarco\\n' > contatti.txt" }])
    assert.equal(v.codice.lingua, 'python')
    assert.equal(v.codice.testo.split('\n').length, 2)
    assert.equal(v.uscita, "['Anna', 'Marco']")
  })

  it('uscita: varia, atteso: errore, prova: fermo', () => {
    const v = voce('py.scegli-caso')
    assert.equal(v.uscitaVaria, true)
    assert.equal(v.attesoErrore, true)
    assert.equal(v.livello, 'avanzato')
    assert.equal(v.uscita, null)
    assert.equal(voce('py.cancella-cartella').prova, 'fermo')
  })

  it('ricetta: passi con cosa e codice facoltativo, Completo con prepara e uscita', () => {
    const v = voce('ricette.conta-contatti')
    assert.equal(v.tipo, 'ricetta')
    assert.equal(v.codice, null)
    assert.deepEqual(v.passi.map((p) => [p.titolo, p.cosa, p.codice?.lingua ?? null]), [
      ['Leggere il file', '`readFileSync` restituisce tutto il testo; lo dividi in righe.', 'js'],
      ['Contare per gruppo', 'Un oggetto fa da contatore: la chiave è il gruppo.', 'js'],
      ['Stampare', 'Mostra il risultato con `console.log`.', null],
    ])
    assert.equal(v.completo.lingua, 'js')
    assert.equal(v.completo.testo.split('\n').length, 9)
    assert.equal(v.prepara.length, 1)
    assert.equal(v.uscita, '{ Famiglia: 2, Lavoro: 1 }')
    const el = daProvare(v)
    assert.equal(el.length, 1)
    assert.equal(el[0].chiave, 'ricette.conta-contatti')
    assert.equal(el[0].testo, v.completo.testo)
    assert.equal(el[0].prepara.length, 1)
  })

  it('algoritmo: tempo, spazio, passi numerati e una variante per lingua', () => {
    const v = voce('algoritmi.ricerca-binaria')
    assert.equal(v.tipo, 'algoritmo')
    assert.equal(v.tempo, 'O(log n)')
    assert.equal(v.spazio, 'O(1)')
    assert.equal(v.nota, 'Funziona solo se l’elenco è già ordinato.')
    assert.equal(v.passiAlgoritmo.length, 3)
    assert.equal(v.passiAlgoritmo[1], 'Se è quello cercato, hai **finito**.')
    assert.deepEqual(v.varianti.map((x) => x.lingua), ['js', 'python'])
    assert.equal(v.uscita, '2')
    assert.deepEqual(daProvare(v).map((e) => [e.chiave, e.lingua, e.uscita]), [
      ['algoritmi.ricerca-binaria@js', 'js', '2'],
      ['algoritmi.ricerca-binaria@python', 'python', '2'],
    ])
  })

  it('catalogo: scheda (con \\| nelle celle), fonti, argomenti', () => {
    const c = dati.cataloghi.find((x) => x.id === 'py')
    assert.equal(c.descrizione, 'Catalogo di prova per i test degli strumenti.')
    assert.equal(c.scheda.length, 4)
    assert.deepEqual(c.scheda[3], ['Concatenare comandi', '`python a.py | sort`'])
    assert.deepEqual(c.fonti.map(({ titolo, url }) => ({ titolo, url })), [
      { titolo: 'Documentazione ufficiale', url: 'https://docs.python.org/3/' },
      { titolo: 'Libreria standard', url: 'https://docs.python.org/3/library/index.html' },
    ])
    assert.deepEqual(c.argomenti, ['py.collezioni'])
    assert.equal(c.area, 'linguaggi')
    assert.equal(c.cartella, '5-linguaggi/py')
    const a = dati.argomenti.find((x) => x.id === 'py.collezioni')
    assert.equal(a.n, 10)
    assert.equal(a.slug, 'collezioni')
    assert.equal(a.intro, 'Voci che coprono tutta la grammatica del contratto.')
    assert.equal(a.voci.length, 5)
  })

  it('filtro per catalogo', async () => {
    const solo = await leggiContenuti({ ...opzioni, catalogo: 'algoritmi' })
    assert.deepEqual(solo.cataloghi.map((c) => c.id), ['algoritmi'])
    assert.deepEqual(solo.voci.map((v) => v.id), ['algoritmi.ricerca-binaria'])
  })

  it('registri facoltativi letti se presenti', () => {
    assert.equal(dati.registro.concetti['lista.ordina'], 'Ordinare una lista')
    assert.equal(dati.registro.domini.lista, 'Liste')
    assert.equal(dati.registro.sinonimi.length, 2)
    assert.equal(dati.registro.linguaggi.python.breve, 'Py')
  })

  it('CRLF e BOM danno lo stesso risultato', async () => {
    const files = {}
    const giro = (dir) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f)
        if (statSync(p).isDirectory()) giro(p)
        else files[relative(opzioni.radice, p).replace(/\\/g, '/')] = `﻿${readFileSync(p, 'utf8').replace(/\r?\n/g, '\r\n')}`
      }
    }
    giro(opzioni.radice)
    const libro = creaContenuti(files)
    try {
      const altro = await leggiContenuti({ radice: libro.radice, registro: opzioni.registro })
      assert.deepEqual(soloErrori(altro.problemi), [])
      assert.deepEqual(altro.voci, dati.voci)
      assert.deepEqual(altro.cataloghi, dati.cataloghi)
      assert.deepEqual(altro.argomenti, dati.argomenti)
    } finally {
      libro.pulisci()
    }
  })
})
