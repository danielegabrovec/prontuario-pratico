// Crea icons/icon.png (32×32 RGBA) e icons/icon.ico (lo stesso PNG dentro un ICO):
// tauri-build e generate_context!() le pretendono per compilare su Windows.
// Uso: node crea-icone.mjs   (una volta sola; le icone restano nella cartella)
import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const lato = 32
const crc = (buf) => {
  let c = ~0
  for (const b of buf) {
    c ^= b
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1
  }
  return ~c >>> 0
}
const blocco = (tipo, dati) => {
  const lun = Buffer.alloc(4)
  lun.writeUInt32BE(dati.length)
  const td = Buffer.concat([Buffer.from(tipo, 'ascii'), dati])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([lun, td, c])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(lato, 0)
ihdr.writeUInt32BE(lato, 4)
ihdr[8] = 8 // bit per canale
ihdr[9] = 6 // RGBA
const righe = []
for (let y = 0; y < lato; y++) {
  righe.push(0) // filtro: nessuno
  for (let x = 0; x < lato; x++) righe.push(0x2a, 0x6f, 0xdb, 0xff)
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  blocco('IHDR', ihdr),
  blocco('IDAT', deflateSync(Buffer.from(righe))),
  blocco('IEND', Buffer.alloc(0)),
])
const testa = Buffer.alloc(22)
testa.writeUInt16LE(0, 0) // riservato
testa.writeUInt16LE(1, 2) // tipo: icona
testa.writeUInt16LE(1, 4) // una immagine
testa[6] = lato
testa[7] = lato
testa[8] = 0 // colori in tavolozza
testa[9] = 0
testa.writeUInt16LE(1, 10) // piani
testa.writeUInt16LE(32, 12) // bit per pixel
testa.writeUInt32LE(png.length, 14)
testa.writeUInt32LE(22, 18)
const cartella = new URL('./icons/', import.meta.url)
mkdirSync(cartella, { recursive: true })
writeFileSync(new URL('icon.png', cartella), png)
writeFileSync(new URL('icon.ico', cartella), Buffer.concat([testa, png]))
console.log('Icone scritte in', cartella.pathname)
