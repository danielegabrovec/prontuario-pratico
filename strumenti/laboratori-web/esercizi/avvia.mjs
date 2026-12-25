import * as js from './casi.js'
import * as ts from './casi.ts'
import {campione} from '../dominio/inventario.mjs'

const selezione = process.argv[2]
if (selezione && !Object.hasOwn(js,'caso_'+selezione)) throw new Error('Esercizio non trovato')
for (const nome of Object.keys(js)) {
  const id = nome.slice(5)
  if (selezione && selezione !== id) continue
  for (const [tipo,modulo] of [['js',js],['ts',ts]]) {
    console.log([tipo,id,await modulo[nome](campione())].join('\t'))
  }
}
