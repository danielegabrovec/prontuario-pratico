// Prepara il sito statico per Vercel, già «costruito» in locale (Build Output API v3):
//   sito/.vercel/output/config.json        intestazioni HTTP
//   sito/.vercel/output/static/index.html  copia di manuale.html
//   sito/.vercel/output/static/favicon.ico, apple-touch-icon.png, robots.txt
// Poi, dentro sito/:  vercel deploy --prebuilt --prod
// Con --prebuilt Vercel non esegue nessun build e non crea funzioni: carica solo i file.
// REGOLA DI DANIELE: niente servizi a pagamento oltre il piano Pro (vedi _lavoro/STATO.md).
// Non tocca sito/.vercel/project.json (il collegamento al progetto creato da `vercel link`).
import { copyFileSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = join(dirname(fileURLToPath(import.meta.url)), '..')
const manuale = join(radice, 'manuale.html')
const uscita = join(radice, 'sito', '.vercel', 'output')
const statici = join(uscita, 'static')

if (!existsSync(manuale)) {
  console.error('Manca manuale.html: esegui prima node strumenti/costruisci.mjs --severo')
  process.exit(1)
}

rmSync(uscita, { recursive: true, force: true })
mkdirSync(statici, { recursive: true })

copyFileSync(manuale, join(statici, 'index.html'))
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
console.log(`Sito pronto in sito/.vercel/output (index.html ${mb} MB).`)
console.log('Per pubblicare: cd sito; vercel deploy --prebuilt --prod')
