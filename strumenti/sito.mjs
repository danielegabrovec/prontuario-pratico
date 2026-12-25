// Prepara il sito statico per Vercel, già «costruito» in locale (Build Output API v3):
//   sito/.vercel/output/config.json        intestazioni HTTP
//   sito/.vercel/output/static/index.html  copia di manuale.html
//   sito/.vercel/output/static/favicon.ico, apple-touch-icon.png, robots.txt
// Poi, dentro sito/:  vercel deploy --prebuilt --prod
// Con --prebuilt Vercel non esegue nessun build e non crea funzioni: carica solo i file.
// REGOLA DI DANIELE: niente servizi a pagamento oltre il piano Pro (vedi _lavoro/STATO.md).
// Non tocca sito/.vercel/project.json (il collegamento al progetto creato da `vercel link`).
import { copyFileSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import pacchetti from '../registro/api.json' with { type: 'json' }
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = join(dirname(fileURLToPath(import.meta.url)), '..')
const manuale = join(radice, 'manuale.html')
const prova = process.argv.includes('--prova')
const uscita = prova ? join(radice, 'tmp', 'sito-prova') : join(radice, 'sito', '.vercel', 'output')
const statici = join(uscita, 'static')

if (!existsSync(manuale)) {
  console.error('Manca manuale.html: esegui prima node strumenti/costruisci.mjs --severo')
  process.exit(1)
}

if (!prova) rmSync(uscita, { recursive: true, force: true })
mkdirSync(statici, { recursive: true })

copyFileSync(manuale, join(statici, 'index.html'))
mkdirSync(join(statici,'moduli'),{recursive:true})
for(const zip of ['laboratori-desktop.zip','laboratori-maui-blazor.zip','laboratori-python.zip','laboratori-servizi.zip','laboratori-rust.zip','laboratori-qt.zip','laboratori-net.zip','laboratori-web.zip','laboratori-dati.zip','dati-avanzati.zip','laboratori-gui.zip','laboratori-backend.zip','laboratori-frontend.zip']){
  copyFileSync(join(radice,'moduli',zip),join(statici,'moduli',zip))
}
for (const p of pacchetti) {
  if (!/^[\w.-]+$/.test(p.id)) throw Error('Nome modulo non valido')
  const file = p.id+'.js'
  copyFileSync(join(radice,'moduli',file),join(statici,'moduli',file))
}
copyFileSync(join(radice, 'assets', 'icona.ico'), join(statici, 'favicon.ico'))
copyFileSync(join(radice, 'assets', 'icona.png'), join(statici, 'apple-touch-icon.png'))
// Sito personale: niente indicizzazione nei motori di ricerca (si toglie qui se Daniele la vuole).
writeFileSync(join(statici, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

const intestazioni = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  // X-Frame-Options e non CSP frame-ancestors: la CSP passerebbe alle iframe srcdoc di «Prova».
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}
const config = {
  version: 3,
  routes: [{ src: '/(.*)', headers: intestazioni, continue: true }, { handle: 'filesystem' }],
}
writeFileSync(join(uscita, 'config.json'), `${JSON.stringify(config, null, 2)}\n`)

const mb = (statSync(join(statici, 'index.html')).size / 1024 / 1024).toFixed(2)
if (prova) console.log('Copia isolata pronta in tmp/sito-prova/static')
else console.log(`Sito pronto in sito/.vercel/output (index.html ${mb} MB).`)
if (!prova) console.log('Per pubblicare: cd sito; vercel deploy --prebuilt --prod')
