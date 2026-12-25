import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {libro} from '../schede.mjs'

export const base=join(libro,'strumenti','laboratori-backend')
const inclusi=[
  ".gitignore",
  "avvia.mjs",
  "laravel/app/Accesso.php",
  "laravel/app/Articolo.php",
  "laravel/app/Regole.php",
  "laravel/app/Risorsa.php",
  "laravel/bootstrap/providers.php",
  "laravel/composer.json",
  "laravel/composer.lock",
  "laravel/config/database.php",
  "laravel/public/index.php",
  "prove.mjs",
  "python/avvia.py",
  "python/lts.in",
  "python/lts.txt",
  "python/regole.py",
  "python/servizio_django.py",
  "python/servizio_flask.py",
  "python/stabile.in",
  "python/stabile.txt",
  "spring/pom.xml",
  "spring/src/main/java/it/prontuario/Accesso.java",
  "spring/src/main/java/it/prontuario/Articolo.java",
  "spring/src/main/java/it/prontuario/Deposito.java",
  "spring/src/main/java/it/prontuario/Filtro.java",
  "spring/src/main/java/it/prontuario/Inventario.java",
  "spring/src/main/java/it/prontuario/Risorsa.java",
  "strumenti.mjs",
  "web/app.js",
  "web/index.html",
  "web/ponte.mjs",
  "web/stile.css",
  "LEGGIMI.md",
  "AVVIO.md"
]
export function sorgenti(dir=base){
  const leggi=(radice,n)=>readFileSync(join(radice,n),'utf8').replaceAll('\r\n','\n')
  const files=new Map(inclusi.map(n=>[n,leggi(dir,n)]))
  for(const n of ['python/manutenzione.py','python/ricerche.py','prove/contratto.mjs','schema/01-base.sql','schema/02-versioni.sql']){
    files.set('comune/'+n,leggi(join(dir,'../dati-avanzati'),n))
  }
  return files
}
export function firma(dir=base){
  const hash=createHash('sha256')
  for(const [nome,testo] of sorgenti(dir))if(!nome.endsWith('.md'))hash.update(nome).update(testo)
  return hash.digest('hex')
}
