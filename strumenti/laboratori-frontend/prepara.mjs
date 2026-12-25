import {mkdirSync,readFileSync,writeFileSync,cpSync,copyFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {build} from 'esbuild'
import {parse,compileScript} from '@vue/compiler-sfc'
import {compile} from 'svelte/compiler'

const base=import.meta.dirname
const backend=join(base,'../laboratori-backend/web')
const leggi=f=>readFileSync(f,'utf8')
const viste={vue:'Vue 3',svelte:'Svelte 5',angular:'Angular 22',lts:'Angular 21 LTS'}

const componenti={
  name:'viste',
  setup(plugin){
    plugin.onLoad({filter:/\.vue$/},({path})=>{
      const {descriptor,errors}=parse(leggi(path),{filename:path})
      if(errors.length)throw Error(String(errors))
      const js=compileScript(descriptor,{id:'scorte',inlineTemplate:true,isProd:true})
      return {contents:js.content,loader:'js'}
    })
    plugin.onLoad({filter:/\.svelte$/},({path})=>{
      const js=compile(leggi(path),{filename:path,generate:'client',dev:false})
      if(js.warnings.length)throw Error(js.warnings.map(x=>x.message).join('\n'))
      return {contents:js.js.code,loader:'js'}
    })
  }
}

// Ogni versione ha il proprio compilatore, le dipendenze e una copia della stessa vista.
async function angular(n){
  const dir=n==='lts'?join(base,'lts'):base
  const require=createRequire(join(dir,'package.json'))
  const area=join(dir,'.esito')
  for(const f of ['angular','comune'])cpSync(join(base,f),join(area,f),{recursive:true})
  const ngc=join(dir,'node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js')
  execFileSync(process.execPath,[ngc,'-p',join(area,'angular/tsconfig.json')],{cwd:dir,stdio:'inherit'})
  const {createEs2015LinkerPlugin}=await import(pathToFileURL(require.resolve('@angular/compiler-cli/linker/babel')))
  const {NodeJSFileSystem,ConsoleLogger,LogLevel}=await import(pathToFileURL(require.resolve('@angular/compiler-cli')))
  const babel=require('@babel/core')
  const linker=createEs2015LinkerPlugin({fileSystem:new NodeJSFileSystem(),logger:new ConsoleLogger(LogLevel.warn)})
  const plugin={
    name:'angular-aot',
    setup(ctx){
      ctx.onLoad({filter:/[\\/]@angular[\\/].*\.mjs$/},({path})=>{
        const codice=leggi(path)
        if(!codice.includes('ɵɵngDeclare'))return
        const risultato=babel.transformSync(codice,{filename:path,configFile:false,babelrc:false,plugins:[linker]})
        return {contents:risultato.code,loader:'js'}
      })
    }
  }
  return {entry:join(area,'uscita/angular/main.js'),plugins:[plugin]}
}

for(const n of process.argv.length>2?process.argv.slice(2):Object.keys(viste)){
  if(!Object.hasOwn(viste,n))throw Error('Vista sconosciuta')
  const dir=resolve(base,'dist',n)
  mkdirSync(dir,{recursive:true})
  const opzioni=['angular','lts'].includes(n)?await angular(n):
    {entry:join(base,n,'main.js'),plugins:[componenti]}
  await build({entryPoints:[opzioni.entry],outfile:join(dir,'app.js'),bundle:true,minify:true,
    format:'esm',target:'es2022',platform:'browser',conditions:['browser','production'],
    plugins:opzioni.plugins,legalComments:'inline',define:{
      'process.env.NODE_ENV':'"production"',ngDevMode:'false',ngJitMode:'false',
      __VUE_OPTIONS_API__:'false',__VUE_PROD_DEVTOOLS__:'false',__VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'false'
    }})
  writeFileSync(join(dir,'index.html'),leggi(join(base,'index.html')).replaceAll('__VISTA__',viste[n]))
  writeFileSync(join(dir,'stile.css'),leggi(join(backend,'stile.css'))+'\n'+leggi(join(base,'vista.css')))
  copyFileSync(join(backend,'ponte.mjs'),join(dir,'ponte.mjs'))
  console.log(viste[n], 'OK')
}
