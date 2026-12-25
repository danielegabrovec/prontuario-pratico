// Rifà le prove dai sorgenti consegnati, non dalla cartella usata per generare lo ZIP.
import { createRequire } from 'node:module'
import { join,resolve } from 'node:path'
import { readFileSync,writeFileSync,mkdirSync,mkdtempSync } from 'node:fs'
import assert from 'node:assert/strict'
import { leggiContenuti, libro } from '../schede.mjs'
import { esempi } from './laboratori.mjs'
import { collauda } from '../adattatori/interfacce.mjs'
import { ambienteFigli, esegui, normalizza } from '../adattatori/comune.mjs'
const JSZip=createRequire(new URL('../prova-ambiente/package.json',import.meta.url))('jszip')
const nome='laboratori-maui-blazor.zip'
const originale=readFileSync(join(libro,'moduli',nome))
const base=resolve(process.argv[2]||libro)
const pacchetto=readFileSync(join(base,'moduli',nome))
assert.ok(originale.equals(pacchetto),'Archivio diverso dalla build')
const zip=await JSZip.loadAsync(pacchetto,{checkCRC32:true})
mkdirSync(join(libro,'tmp'),{recursive:true})
const dir=mkdtempSync(join(libro,'tmp','Prove11-'))
for(const f of Object.values(zip.files)){
  if(f.dir)continue
  assert.match(f.name,/^[a-zA-Z0-9._/-]+$/)
  assert.ok(!f.name.startsWith('/')&&!f.name.includes('..'))
  const parti=f.name.split('/')
  const file=parti.pop()
  mkdirSync(join(dir,...parti),{recursive:true})
  writeFileSync(join(dir,...parti,file),await f.async('nodebuffer'))
}
const dati=await leggiContenuti()
for(const cat of ['maui','blazor']){
  const elenco=esempi(dati,cat)
  const esiti=await collauda(join(dir,cat),cat,elenco)
  assert.equal(esiti.length,40)
  for(const [i,el] of elenco.entries()){
    const r=esiti[i]
    assert.ok(r.ok,r.errore)
    assert.equal(normalizza(r.uscita),normalizza(el.uscita),el.id)
  }
  console.log(cat,esiti.length,'casi corretti')
}
if(process.argv.includes('--android')){
  const env=ambienteFigli({DOTNET_CLI_HOME:dir,DOTNET_ADD_GLOBAL_TOOLS_TO_PATH:'false',
    NUGET_PACKAGES:join(libro,'.cache','pacchetti-maui'),ANDROID_USER_HOME:join(dir,'android-home'),
    DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE:'true'})
  const r=await esegui('dotnet',['build','Android/Android.csproj','--disable-build-servers','-p:UseSharedCompilation=false','-p:NuGetAudit=false','-m:1','-v:minimal'],
    {cwd:join(dir,'maui'),env,timeout:240000})
  assert.equal(r.codice,0,(r.stdout+r.stderr).slice(-1800))
  console.log(r.stdout.trim())
}
