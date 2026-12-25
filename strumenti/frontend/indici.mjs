// Legge la superficie esportata dai tipi di ciascuna installazione, inclusi i re-export.
import {createRequire} from 'node:module'
import {join,resolve} from 'node:path'
import {readFileSync} from 'node:fs'

const radice=resolve(import.meta.dirname,'../laboratori-frontend')
function pacchetto(id,titolo,moduli,fonte,base=radice){
  const require=createRequire(join(base,'package.json'))
  const ts=require('typescript')
  const meta=nome=>JSON.parse(readFileSync(join(base,'node_modules',nome,'package.json'),'utf8'))
  const file=moduli.map(nome=>join(base,'node_modules',nome,meta(nome).types??meta(nome).typings))
  const programma=ts.createProgram(file,{module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,
    target:ts.ScriptTarget.ES2022,skipLibCheck:true,types:[],strict:true})
  const checker=programma.getTypeChecker()
  const printer=ts.createPrinter({removeComments:true})
  const righe=new Map()
  function aggiungi(k,tipo,firma=''){
    const testo=firma.length>640||/node_modules|[a-z]:[\\/]|import\(/i.test(firma)?'':firma
    righe.set(k+'|'+tipo+'|'+testo,[k,tipo,testo])
  }
  function visita(s,ns='',livello=0){
    const nome=s.name
    if(!nome||/^[#_ɵ]|^default$|^prototype$/.test(nome))return
    const k=ns+nome
    if(s.flags&ts.SymbolFlags.Alias)s=checker.getAliasedSymbol(s)
    const nodo=s.valueDeclaration??s.declarations?.[0]
    if(!nodo||s.getJsDocTags().some(x=>x.name==='internal'))return
    if(ts.getCombinedModifierFlags(nodo)&(ts.ModifierFlags.Private|ts.ModifierFlags.Protected))return
    // Le firme dichiarate conservano gli alias. Espandere i generici ricorsivi del DOM
    // può occupare gigabyte anche per una sola dichiarazione.
    const classe=s.flags&ts.SymbolFlags.Class
    const tipo=s.flags&ts.SymbolFlags.Interface
    const dichiarazioni=s.declarations??[nodo]
    let scritto=false
    for(const d of dichiarazioni){
      const funzioni=d.parameters?[d]:d.type?.parameters?[d.type]:[]
      for(const f of funzioni){
        const stampa=x=>printer.printNode(ts.EmitHint.Unspecified,x,f.getSourceFile())
        const parametri=f.parameters.map(stampa).join(', ')
        const ritorno=f.type?' → '+stampa(f.type):''
        aggiungi(k,livello?'metodo':'funzione',('('+parametri+')'+ritorno).replace(/\\s+/g,' '))
        scritto=true
      }
    }
    if(!scritto)aggiungi(k,classe?'classe':tipo||s.flags&ts.SymbolFlags.TypeAlias?'tipo':livello?'proprietà':'valore')
    if(!livello&&(classe||tipo))for(const x of s.members?.values()??[])visita(x,k+'.',1)
  }
  for(const [i,f] of file.entries()){
    const src=programma.getSourceFile(f)
    const modulo=checker.getSymbolAtLocation(src)??checker.getAmbientModules().find(x=>x.name==='"'+moduli[i]+'"')
    if(!modulo)throw Error('Modulo non risolto '+f)
    for(const s of checker.getExportsOfModule(modulo))visita(s)
  }
  if(!righe.size)throw Error(id)
  return [id,titolo,meta(moduli[0]).version,'TypeScript',fonte,[...righe.values()]]
}
const angular=['@angular/core','@angular/platform-browser','@angular/common']
const fonte='https://angular.dev/api'
process.stdout.write(JSON.stringify([
  pacchetto('vue','Vue · runtime e reattività',['vue'],'https://vuejs.org/api/'),
  pacchetto('angular','Angular · Core, browser e Common',angular,fonte),
  pacchetto('angular','Angular LTS · Core, browser e Common',angular,fonte,join(radice,'lts')),
  pacchetto('svelte','Svelte · runtime',['svelte'],'https://svelte.dev/docs/svelte/svelte')
]))
