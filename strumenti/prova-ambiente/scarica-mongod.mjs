// Scarica il binario ufficiale di mongod (fastdl.mongodb.org, tramite mongodb-memory-server) in
// mongo-bin/: serve agli esempi che leggono MONGODB_URI (adattatori/mongod.mjs).
//   node scarica-mongod.mjs
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MongoBinary } from 'mongodb-memory-server-core'

const cartella = join(fileURLToPath(new URL('.', import.meta.url)), 'mongo-bin')
console.log(await MongoBinary.getPath({ downloadDir: cartella }))
