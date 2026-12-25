import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {python} from './avvio.mjs'
import {DatabaseSync} from 'node:sqlite'

const win=process.platform==='win32'
const rust=(dir,nome)=>join(process.env.CARGO_TARGET_DIR||dir,'debug',nome+(win?'.exe':''))
const programmi={
  SQLAlchemy:[python,'orm/sqlalchemy_demo.py'],
  JavaScript:[process.execPath,'orm/javascript.mjs'],
  TypeScript:[process.execPath,'node/crud.ts'],
  Drizzle:[process.execPath,'--import','tsx','orm/drizzle.ts'],
  Prisma:[process.execPath,'--import','tsx','orm/prisma.ts'],
  'EF Core':['dotnet','csharp/bin/Release/net10.0/Deposito.dll','--ef'],
  SQLx:[rust('rust/target','atlante-avanzato'),'--sqlx'],
  Diesel:[rust('orm/diesel/target','atlante-diesel')],
  'C++':[join('build',win?'scrivi.exe':'scrivi')]
}

for(const [nome,[exe,...args]] of Object.entries(programmi)){
  if(process.argv[2]&&nome!==process.argv[2])continue
  const dir=mkdtempSync(join(tmpdir(),'crud-orm-'))
  const file=join(dir,'inventario.sqlite')
  const env={...process.env,ATLANTE_FILE:file,ATLANTE_MOTORE:'sqlite',PYTHONOPTIMIZE:'0'}
  const opzioni={env,windowsHide:true,timeout:60000,encoding:'utf8'}
  try{
    execFileSync(python,['python/manutenzione.py','crea',file],opzioni)
    const risultato=execFileSync(exe,args,opzioni).trim()
    assert.equal(risultato,nome+' OK')
    execFileSync(python,['python/manutenzione.py','verifica',file],opzioni)
    const db=new DatabaseSync(file,{readOnly:true})
    try{
      const esito=db.prepare('SELECT count(*) AS n,sum(pezzi*centesimi) AS totale FROM articoli').get()
      assert.deepEqual({...esito},{n:3,totale:1240})
    } finally {db.close()}
    console.log(risultato)
  }finally{rmSync(dir,{recursive:true,force:true})}
}
