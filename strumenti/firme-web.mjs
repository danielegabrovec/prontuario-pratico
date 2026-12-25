// Legge gli alberi sintattici dei tipi installati senza importarli nell'app.
import { join,dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { estrai as leggi } from './web/dichiarazioni.mjs'
const cartella=dirname(fileURLToPath(import.meta.url))
const uscite=[]
function estrai(...args){uscite.push(leggi(...args))}
estrai('react','@types/react','React · tipi','https://react.dev/reference/react','index.d.ts',join(cartella,'node_modules'))
estrai('playwright','playwright-core','Playwright','https://playwright.dev/docs/api/class-playwright','types/types.d.ts',join(cartella,'node_modules'))
estrai('node','@types/node','Node.js · tipi','https://nodejs.org/api/','',join(cartella,'node_modules'))
estrai('threejs','@types/three','Three.js · tipi','https://threejs.org/docs/')
estrai('electron','electron','Electron','https://www.electronjs.org/docs/latest/api/app','electron.d.ts')
estrai('tauri','@tauri-apps/api','Tauri','https://v2.tauri.app/reference/javascript/api/')
estrai('rn','react-native','React Native','https://reactnative.dev/docs/components-and-apis')
estrai('resend','resend','Resend','https://resend.com/docs/')
estrai('supabase','@supabase/supabase-js','Supabase','https://supabase.com/docs/reference/javascript/')
estrai('stripe','stripe','Stripe','https://docs.stripe.com/api')
estrai('claude','@anthropic-ai/sdk','Claude · SDK','https://platform.claude.com/docs/')
process.stdout.write(JSON.stringify(uscite))
