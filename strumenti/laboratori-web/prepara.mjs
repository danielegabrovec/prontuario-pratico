import {build} from 'esbuild'
import {mkdir,copyFile} from 'node:fs/promises'

for (const dir of ['dist','desktop/vista']) {
  await mkdir(dir,{recursive:true})
  for (const nome of ['index.html','stile.css']) await copyFile('viste/'+nome,dir+'/'+nome)
}
await build({
  entryPoints:['viste/vista.js','viste/react.tsx'],bundle:true,outdir:'dist',
  platform:'browser',format:'iife',jsx:'automatic',minify:true,target:'es2022'
})
await copyFile('viste/react.html','dist/react.html')
await copyFile('dist/vista.js','desktop/vista/vista.js')
await build({entryPoints:['server/esterno.mjs','dominio/inventario.mjs'],
  bundle:true,platform:'node',format:'cjs',outdir:'desktop/generati',outExtension:{'.js':'.cjs'}})
