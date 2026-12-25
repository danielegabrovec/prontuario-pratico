import {readFileSync,readdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'

const tipi=fileURLToPath(new URL('../prova-ambiente/node_modules/',import.meta.url))
const {parse}=createRequire(import.meta.url)(join(tipi,'@babel/parser'))
export const dichiarazioni=s=>parse(s,{sourceType:'unambiguous',allowUndeclaredExports:true,plugins:[['typescript',{dts:true}]]})
export function estrai(id,pkg,nome,fonte,percorso='',base=tipi){
  const dir=resolve(base,pkg)
  const meta=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'))
  const righe=new Map()
  const files=percorso?[percorso]:readdirSync(dir,{recursive:true}).filter(x=>/\.d\.(?:m|c)?ts$/.test(x)&&!/(node_modules|__tests__|fixtures|[\\/]test[\\/])/.test(x))
  for(const file of files){
    const s=readFileSync(join(dir,file),'utf8')
    const ast=dichiarazioni(s)
    function visita(n,ns=''){
      if(!n||n.accessibility==='private'||n.accessibility==='protected'||n.key?.type==='PrivateName')return
      if(n.declaration)return visita(n.declaration,ns)
      const nome=n.id?.name||n.id?.value||n.key?.name
      if(!nome||typeof nome!=='string'||nome.startsWith('_'))return
      const k=ns+nome
      if(n.type==='TSModuleDeclaration'){
        for(const x of n.body?.body||[])visita(x,k+'.')
        return
      }
      const tipo=({ClassDeclaration:'classe',TSInterfaceDeclaration:'tipo',TSEnumDeclaration:'tipo',TSTypeAliasDeclaration:'tipo',
        TSDeclareFunction:'funzione',TSMethodSignature:'metodo',TSDeclareMethod:'metodo',TSPropertySignature:'proprietà',ClassProperty:'proprietà'})[n.type]
      if(!tipo)return
      const firma=s.slice(n.start,Math.min(n.body?.start??n.end,n.start+800)).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim()
      righe.set(k+'|'+firma,[k,tipo,firma])
      if(Array.isArray(n.body?.body))for(const x of n.body.body)visita(x,k+'.')
    }
    for(const n of ast.program.body)visita(n)
  }
  if(!righe.size)throw Error('Nessuna firma per '+pkg)
  return [id,nome,meta.version,'TypeScript',fonte,[...righe.values()]]
}
