import {account,chiudi,verifica} from './prova.mjs'
const a = await account()
try {
  const b = await account()
  try {await verifica(a,b)}
  finally {await chiudi(b)}
} finally {await chiudi(a)}
