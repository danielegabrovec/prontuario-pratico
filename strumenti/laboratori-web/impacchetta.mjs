import {packager} from '@electron/packager'
import {readFile} from 'node:fs/promises'
import './prepara.mjs'

const pacchetto = JSON.parse(await readFile('./package.json','utf8'))
const percorsi = await packager({
  dir:'desktop', out:'pacchetti', name:'MagazzinoAtlante',
  platform:'win32', arch:'x64', asar:true,
  electronVersion:pacchetto.devDependencies.electron,
  prune:false, overwrite:false
})
console.log(percorsi.join('\n'))
