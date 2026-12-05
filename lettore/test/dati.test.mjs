// Il blob dei dati: base64 + gzip, con DecompressionStream e con il decompressore di ripiego.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { deflateRawSync, gzipSync, constants } from 'node:zlib'
import { apriBlob, byteDaBase64, gunzip, inflate, preparaDati } from '../dati.js'

const esempio = readFileSync(new URL('../prova/esempio.json', import.meta.url), 'utf8')

test('apre il blob con DecompressionStream e con il ripiego, con lo stesso risultato', async () => {
  const blob = gzipSync(Buffer.from(esempio), { level: 9 }).toString('base64')
  const a = await apriBlob(blob)
  const b = await apriBlob(blob, { senzaFlusso: true })
  assert.deepEqual(a, JSON.parse(esempio))
  assert.deepEqual(b, a)
  assert.deepEqual(await apriBlob(`  ${esempio}  `), a, 'dati in chiaro')
  assert.deepEqual(await apriBlob(blob.replace(/(.{76})/g, '$1\n')), a, 'base64 a capo')
})

test('il decompressore di ripiego regge blocchi fissi, dinamici, non compressi e file grandi', () => {
  const casi = [
    Buffer.from(''),
    Buffer.from('a'),
    Buffer.from('ciao ciao ciao ciao ciao ciao'),
    Buffer.from(Array.from({ length: 70000 }, (_, i) => String.fromCharCode(32 + ((i * 7919) % 90))).join('')),
    Buffer.from(esempio.repeat(30)),
    Buffer.from('àèìòù €𝄞 '.repeat(500)),
  ]
  for (const dati of casi) {
    for (const strategia of [constants.Z_DEFAULT_STRATEGY, constants.Z_FIXED, constants.Z_HUFFMAN_ONLY]) {
      assert.deepEqual(Buffer.from(gunzip(gzipSync(dati, { strategy: strategia }))), dati)
    }
    assert.deepEqual(Buffer.from(gunzip(gzipSync(dati, { level: 0 }))), dati, 'blocchi non compressi')
    assert.deepEqual(Buffer.from(inflate(deflateRawSync(dati))), dati, 'deflate senza dimensione nota')
  }
})

test('base64 senza Uint8Array.fromBase64', () => {
  const originale = Uint8Array.fromBase64
  try {
    Uint8Array.fromBase64 = undefined
    assert.deepEqual([...byteDaBase64('AAEC/w==')], [0, 1, 2, 255])
  } finally { Uint8Array.fromBase64 = originale }
})

test('preparaDati: mappe, aree dei cataloghi, concetti e domini', () => {
  const D = preparaDati(JSON.parse(esempio))
  assert.equal(D.perId.get('py.ordina-copia').t, 'Ordinare una copia')
  assert.equal(D.catPerId.get('py').area, 'linguaggi')
  assert.ok(D.perConcetto.get('file.leggi-righe').length >= 5)
  assert.ok(D.perDominio.get('lista').includes('lista.ordina'))
  assert.ok(D.conConcetti.includes('py') && D.conConcetti.includes('rust'))
  assert.ok(D.perConcetto.size >= 10, 'almeno 10 concetti condivisi fra linguaggi')
  for (const a of D.argomenti) for (const id of a.voci) assert.ok(D.perId.has(id), id)
  const vuoto = preparaDati({ aree: [{ id: 'x', cataloghi: ['manca'] }], cataloghi: [], argomenti: [], voci: [] })
  assert.deepEqual(vuoto.aree[0].cataloghi, [], 'cataloghi assenti dal blob: ignorati')
})
