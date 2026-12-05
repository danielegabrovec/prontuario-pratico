// L’impronta è il contratto tra prova.mjs (che la scrive) e controlla/costruisci (che la ricalcolano).
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { describe, it } from 'node:test'
import { statoProva } from '../controlla.mjs'
import { impronta } from '../schede.mjs'

const elemento = {
  chiave: 'py.prova', lingua: 'python', testo: "print('ciao')", prova: 'esegui',
  prepara: [{ lingua: 'bash', testo: 'touch a.txt' }, { lingua: 'sql', testo: 'SELECT 1;' }],
  uscita: 'ciao', uscitaVaria: false, attesoErrore: false,
}

describe('impronta', () => {
  it('segue la formula documentata in testa a schede.mjs', () => {
    const atteso = createHash('sha256')
      .update(['python', 'esegui', 'bash\x01touch a.txt\x02sql\x01SELECT 1;', "print('ciao')", 'ciao', 'Python 3.13.9/1'].join('\0'), 'utf8')
      .digest('hex')
    assert.equal(impronta(elemento, 'Python 3.13.9/1'), atteso)
  })

  it('è stabile nel tempo (valore fissato)', () => {
    assert.equal(impronta(elemento, '1'), '38be78a3bf4197395721984187b50746a661195f42a86c98b3734cb5e9997125')
  })

  it('cambia se cambia uno qualsiasi dei pezzi', () => {
    const base = impronta(elemento, '1')
    const varianti = [
      { lingua: 'js' }, { testo: "print('ciao!')" }, { prova: 'compila' }, { uscita: null },
      { prepara: [] }, { prepara: [...elemento.prepara].reverse() }, { uscitaVaria: true }, { attesoErrore: true },
    ]
    const viste = new Set([base])
    for (const v of varianti) {
      const h = impronta({ ...elemento, ...v }, '1')
      assert.ok(!viste.has(h), `impronta uguale con ${JSON.stringify(v)}`)
      viste.add(h)
    }
    assert.notEqual(impronta(elemento, '2'), base)
    assert.equal(impronta({ ...elemento, chiave: 'altro' }, '1'), base) // la chiave non conta
    assert.equal(impronta({ ...elemento, uscita: undefined }, '1'), impronta({ ...elemento, uscita: null }, '1'))
    assert.equal(impronta(elemento), impronta(elemento, ''))
  })

  it('statoProva: doc, mancante, scaduto, esito valido, fallito', () => {
    const esito = (stato, adattatore = 'v1') => ({ impronta: impronta(elemento, adattatore), stato, adattatore })
    assert.equal(statoProva({ ...elemento, prova: 'doc' }, undefined), 'doc')
    assert.equal(statoProva({ ...elemento, prova: 'fermo' }, esito('eseguito')), 'doc')
    assert.equal(statoProva(elemento, undefined), 'mancante')
    assert.equal(statoProva(elemento, esito('eseguito')), 'eseguito')
    assert.equal(statoProva(elemento, esito('compilato', 'tsc 7')), 'compilato')
    assert.equal(statoProva(elemento, esito('fallito')), 'fallito')
    assert.equal(statoProva({ ...elemento, testo: 'print(2)' }, esito('eseguito')), 'scaduto')
    assert.equal(statoProva(elemento, { ...esito('eseguito'), adattatore: 'v2' }), 'scaduto')
  })
})
