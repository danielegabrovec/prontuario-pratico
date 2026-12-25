// Dichiarazioni pubbliche selezionate dei componenti effettivamente usati.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {estrai,dichiarazioni} from '../web/dichiarazioni.mjs'
const root=fileURLToPath(new URL('../dati-avanzati/',import.meta.url))
const base=join(root,'node_modules')
const leggi=p=>readFileSync(join(root,p),'utf8')
const versione=JSON.parse(leggi('node_modules/@prisma/client/package.json')).version
const righe=[]
for(const nome of ['Articolo','Reparto']){
  const testo=leggi('orm/prisma/generato/models/'+nome+'.ts')
  for(const el of dichiarazioni(testo).program.body){
    const d=el.declaration
    if(!d?.id?.name?.endsWith('Delegate'))continue
    for(const membro of d.body.body){
      const k=membro.key?.name
      if(!k)continue
      const firma=testo.slice(membro.start,membro.end).replace(/\s+/g,' ')
      righe.push([nome+'.'+k,'metodo',firma.length<640?firma:''])
    }
  }
}
const prisma=['prisma','Prisma Client · modello del laboratorio',versione,'TypeScript',
  'https://www.prisma.io/docs/orm/reference/prisma-client-reference',righe]
const risultati=[]
for(const file of ['db','table','indexes','query-builders/select','query-builders/insert',
  'query-builders/update','query-builders/delete','session','columns/integer','columns/text']){
  risultati.push(estrai('drizzle','drizzle-orm','Drizzle · SQLite','https://orm.drizzle.team/docs/overview',
    'sqlite-core/'+file+'.d.ts',base))
}
const drizzle=risultati[0].slice(0,5)
drizzle.push([...new Map(risultati.flatMap(x=>x[5]).map(r=>[JSON.stringify(r),r])).values()])
process.stdout.write(JSON.stringify([prisma,drizzle]))
