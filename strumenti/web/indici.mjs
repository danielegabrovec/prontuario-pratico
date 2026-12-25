// Legge solo dichiarazioni e simboli. Non carica né esegue il codice dei pacchetti.
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {dichiarazioni,estrai} from './dichiarazioni.mjs'

const pacchetti=fileURLToPath(new URL('../laboratori-web/node_modules/',import.meta.url))
const tipi=join(pacchetti,'@typescript','typescript-'+process.platform+'-'+process.arch,'lib')
const leggi=f=>readFileSync(f,'utf8')
const versione=p=>JSON.parse(leggi(join(pacchetti,p,'package.json'))).version
const ts=versione('typescript')
const dati=[]
const mdn='https://developer.mozilla.org/en-US/docs/Web/'
function aggiungi(id,titolo,versione,lingua,fonte,righe){
  const distinti=[...new Map(righe.map(r=>[JSON.stringify(r),r])).values()]
  if(!distinti.length)throw Error(id)
  dati.push([id,titolo,versione,lingua,fonte,distinti])
}
const js=[],dom=[],html=[],utilità=[],css=[],next=[]
const nome=n=>n?.name||n?.value
function firma(s,n){
  const testo=s.slice(n.start,n.body?.start??n.end).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim()
  return testo.length>500?'':testo
}
for(const f of readdirSync(tipi).sort()){
  const browser=/^lib\.dom(?:\.asynciterable|\.iterable)?\.d\.ts$/.test(f)
  if(!browser&&!/^lib\.es(?:5|20\d\d|next)(?:\.[\w.]+)?\.d\.ts$/.test(f))continue
  const s=leggi(join(tipi,f)),elenco=browser?dom:js
  function esamina(n,prefisso=''){
    if(n.type==='VariableDeclaration'){
      for(const d of n.declarations){
        const tipo=d.id.typeAnnotation?.typeAnnotation
        if(tipo?.type==='TSTypeLiteral'){
          for(const x of tipo.members){
            const k=nome(x.key)
            if(!k||x.computed||k==='prototype')continue
            elenco.push([nome(d.id)+'.'+k,x.type==='TSMethodSignature'?'metodo':'proprietà',firma(s,x)])
          }
        }
      }
      return
    }
    const id=nome(n.id)
    if(!id)return
    if(n.type==='TSModuleDeclaration'){
      for(const x of n.body.body??[])esamina(x.declaration??x,id+'.')
    }else if(n.type==='TSInterfaceDeclaration'){
      const tipo=prefisso+id.replace(/Constructor$/,'')
      elenco.push([tipo,'tipo',''])
      for(const voce of n.body.body){
        const k=nome(voce.key)
        if(!k||voce.computed||k==='prototype')continue
        const descrizione=firma(s,voce)
        elenco.push([tipo+'.'+k,voce.type==='TSMethodSignature'?'metodo':'proprietà',descrizione])
        if(id==='HTMLElementTagNameMap')html.push([k,'elemento',descrizione])
        if(/^HTML.*Element$/.test(id))html.push([tipo+'.'+k,voce.type==='TSMethodSignature'?'metodo':'proprietà',descrizione])
      }
    }else if(n.type==='TSDeclareFunction')elenco.push([prefisso+id,'funzione',firma(s,n)])
    else if(n.type==='TSTypeAliasDeclaration'){
      const r=[prefisso+id,'tipo',firma(s,n)]
      if(!browser)utilità.push(r)
      else elenco.push(r)
    }
  }
  for(const n of dichiarazioni(s).program.body)esamina(n)
}
aggiungi('js','JavaScript · librerie ES in TypeScript',ts,'JavaScript',mdn+'JavaScript/Reference',js)
aggiungi('dom','DOM · dichiarazioni TypeScript',ts,'JavaScript',mdn+'API',dom)
aggiungi('html','HTML · elementi e interfacce TypeScript',ts,'HTML',mdn+'HTML/Reference/Elements',html)
aggiungi('ts','TypeScript · tipi delle librerie ES',ts,'TypeScript','https://www.typescriptlang.org/docs/handbook/utility-types.html',utilità)
const stile=leggi(join(pacchetti,'csstype/index.d.ts'))
for(const nodo of dichiarazioni(stile).program.body){
  const n=nodo.declaration,id=n?.id?.name
  if(/^Standard(?:Longhand|Shorthand)PropertiesHyphen$/.test(id)){
    for(const x of n.body.body)css.push([nome(x.key),'proprietà',firma(stile,x)])
  }
  if(['AtRules','AdvancedPseudos','SimplePseudos'].includes(id)){
    for(const x of n.typeAnnotation.types??[])if(x.literal?.value)
      css.push([x.literal.value,id==='AtRules'?'regola':'selettore',''])
  }
}
aggiungi('css','CSS · proprietà e selettori CSSType',versione('csstype'),'CSS',mdn+'CSS/Reference',css)

// Si seguono le riesportazioni pubbliche dei punti di ingresso Next selezionati.
const root=join(pacchetti,'next')
function leggiModulo(file,prefisso,visitati){
  if(visitati.has(file))return
  visitati.add(file)
  const s=leggi(file)
  for(const n of dichiarazioni(s).program.body){
    if(n.type==='ExportAllDeclaration'&&n.source.value.startsWith('.')){
      leggiModulo(join(file,'..',n.source.value+'.d.ts'),prefisso,visitati)
    }
    if(!['ExportNamedDeclaration','ExportDefaultDeclaration'].includes(n.type))continue
    for(const x of n.specifiers??[]){
      const id=nome(x.exported)
      if(id&&id!=='default')next.push([prefisso+'.'+id,'simbolo',''])
    }
    const d=n.declaration
    if(!d)continue
    for(const x of d.declarations??[d]){
      const id=nome(x.id)||nome(x)
      if(id)next.push([prefisso+'.'+id,d.type==='TSDeclareFunction'?'funzione':'simbolo',firma(s,x)])
    }
  }
}
for(const ingresso of ['navigation','link','image','headers','server','cache','form','script','dynamic','router','document','app','after']){
  if(readdirSync(root).includes(ingresso+'.d.ts'))leggiModulo(join(root,ingresso+'.d.ts'),'next/'+ingresso,new Set())
}
aggiungi('next','Next.js · esportazioni',versione('next'),'TypeScript','https://nextjs.org/docs/app/api-reference',next)
for(const [cat,pkg,titolo,fonte,f] of [
  ['electron','electron','Electron','https://www.electronjs.org/docs/latest/api/app','electron.d.ts'],
  ['node','@types/node','Node.js · tipi','https://nodejs.org/docs/latest-v24.x/api/',''],
  ['react','@types/react','React · tipi','https://react.dev/reference/react','index.d.ts']
])dati.push(estrai(cat,pkg,titolo,fonte,f,pacchetti))
process.stdout.write(JSON.stringify(dati))
