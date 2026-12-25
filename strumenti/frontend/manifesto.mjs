import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {libro} from '../schede.mjs'

export const base=join(libro,'strumenti','laboratori-frontend')
const inclusi=[
  ".gitignore",
  "angular/main.ts",
  "angular/scorte.html",
  "angular/tsconfig.json",
  "avvia.mjs",
  "comune/api.ts",
  "comune/dominio.ts",
  "comune/sessione.ts",
  "index.html",
  "lts/package-lock.json",
  "lts/package.json",
  "package-lock.json",
  "package.json",
  "prepara.mjs",
  "prove/dominio.test.mjs",
  "prove/sessione.test.mjs",
  "svelte/Scorte.svelte",
  "svelte/main.js",
  "vista.css",
  "vue/Scorte.vue",
  "vue/main.js",
  "LEGGIMI.md",
  "AVVIO.md"
]
export function sorgenti(dir=base){
  return new Map(inclusi.map(n=>[n,readFileSync(join(dir,n),'utf8').replaceAll('\r\n','\n')]))
}
export function firma(dir=base){
  const hash=createHash('sha256')
  for(const [nome,testo] of sorgenti(dir))if(!nome.endsWith('.md'))hash.update(nome).update(testo)
  return hash.digest('hex')
}
