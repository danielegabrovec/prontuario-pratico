import {prova} from './avvio.mjs'

// Per un archivio di prova appena creato. Non eseguire sui dati di lavoro.
const motore=process.env.ATLANTE_MOTORE
if(process.argv[2]!=='--campione'||!['sqlite','pg','mysql','sqlserver','mongo','redis','supabase'].includes(motore))
  throw Error('Seleziona un motore e conferma i dati sintetici con --campione')
await prova(process.env,['py','node','cs','rust'])
