import test from 'node:test'
import assert from 'node:assert/strict'
import * as js from '../esercizi/casi.js'
import * as ts from '../esercizi/casi.ts'
import {campione} from '../dominio/inventario.mjs'

const attesi = {
  "nome": "Quaderno, Penna, Gomma",
  "filtra": "2",
  "cerca": "assente",
  "somma": "6",
  "quale": "riordina",
  "tutti": "true",
  "ordina": "Gomma",
  "indice": "Penna",
  "insieme": "3",
  "copia": "8",
  "gruppi": "1",
  "massimo": "250",
  "ultimo": "Gomma",
  "pagina": "Penna, Gomma",
  "tabella": "Penna",
  "unisci": "Quaderno / Penna / Gomma",
  "promesse": "Penna",
  "esiti": "Quaderno, errore",
  "parametri": "q=penna+blu&minimo=2",
  "centesimi": "1240"
}
for (const [id,atteso] of Object.entries(attesi)) {
  test('Confronto '+id, async () => {
    for (const modulo of [js,ts]) {
      const dati = campione()
      assert.equal(await modulo['caso_'+id](dati),atteso)
      assert.deepEqual(dati,campione())
    }
  })
}
