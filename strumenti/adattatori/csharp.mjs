// C#: `dotnet run voce.cs` (app a file singolo, istruzioni di primo livello), SDK .NET 10
// fissato con un global.json nella cartella del giro. ~0,35 s a esempio con il compilatore
// già caldo, quindi niente raggruppamenti: ogni voce è un programma vero, come per chi legge.
//   Il primo esempio va da solo (timeout 90 s: avvia il server del compilatore), gli altri in
//   parallelo (20 s: compilazione + esecuzione).
//   Gli avvisi del compilatore (che dotnet run stampa su stdout) finiscono in `avvisi`.
//   prepara csharp → in coda al file (tipi in più); altri blocchi → file o comandi.
//   compila / sintassi → `dotnet build voce.cs` (più lento: passa da MSBuild).
//   TEMP e TMP puntano dentro la cartella dell’esempio: gli artefatti di dotnet run
//   (TEMP\dotnet\runfile\…) spariscono con lei.
// App Web (`#:sdk Microsoft.NET.Sdk.Web`, catalogo aspnet): ASPNETCORE_URLS=http://127.0.0.1:0
//   (porta libera, così le prove in parallelo non si pestano: dopo StartAsync l’indirizzo vero è
//   app.Urls.First()) e tutti i log della console su stderr (avvisi, non uscita), senza le righe
//   informative di Kestrel e dell’avvio. Lo schema per gli autori (StartAsync, richiesta con
//   HttpClient, StopAsync) è in _lavoro/PROVE-FRAMEWORK.md; app.Run() non termina → compila.
// Nota per chi scrive: le app a file singolo di .NET 10 hanno PublishAot attivo, quindi
// JsonSerializer senza contesto generato fallisce («Reflection-based serialization has been
// disabled»): serve `#:property PublishAot=false` in cima o un JsonSerializerContext.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TIMEOUT, TIMEOUT_PRIMA, ambienteFigli, breve, cartellaGiro, chiedi, esegui, esitoProcesso, inParallelo, normalizza, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

const SDK = { sdk: { version: '10.0.100', rollForward: 'latestFeature' } }
const WEB = /^\s*#:sdk\s+Microsoft\.NET\.Sdk\.Web\b/m
const AMBIENTE_WEB = {
  ASPNETCORE_URLS: 'http://127.0.0.1:0',
  ASPNETCORE_ENVIRONMENT: 'Production',
  Logging__Console__LogToStandardErrorThreshold: 'Trace',
  'Logging__LogLevel__Microsoft.Hosting.Lifetime': 'Warning',
  'Logging__LogLevel__Microsoft.AspNetCore': 'Warning',
}
export const eWeb = (el) => WEB.test(el.testo) || el.prepara.some((p) => p.lingua === 'csharp' && WEB.test(p.testo))
const DIAG = /^(?:.*[\\/])?([^\\/]+\.cs)\((\d+),(\d+)\): (warning|error) ([A-Z]+\d+): (.*?)(?: \[[^\]]*\])?$/
const RUMORE = /^\s*(Determining projects to restore|Restored |All projects are up-to-date|The build failed|Build (succeeded|FAILED)|\d+ (Warning|Error)\(s\)|Time Elapsed|.*\.cs -> |.*\.csproj : )/i

function globalJson() {
  const f = join(cartellaGiro(), 'global.json')
  if (!existsSync(f)) writeFileSync(f, `${JSON.stringify(SDK, null, 2)}\n`)
}

// stdout di dotnet run = diagnostica del compilatore + uscita del programma
export function separa(testo) {
  const avvisi = [], errori = [], programma = []
  for (const r of String(testo).replace(/\r\n?/g, '\n').split('\n')) {
    const m = DIAG.exec(r.trim())
    if (m) (m[4] === 'error' ? errori : avvisi).push(`${m[1]}(${m[2]},${m[3]}): ${m[4]} ${m[5]}: ${m[6]}`)
    else if (!RUMORE.test(r)) programma.push(r)
  }
  const uniche = (l) => [...new Set(l)]
  return { avvisi: uniche(avvisi), errori: uniche(errori), programma: programma.join('\n') }
}

let versione

export default {
  nome: 'csharp',
  versione: '2', // 2: app Web (ASP.NET Core) su porta libera, log su stderr
  async strumento() {
    globalJson()
    versione ??= `.NET SDK ${chiedi('dotnet', ['--version'], { cwd: cartellaGiro() })}`
    return versione
  },
  async prova(elementi, ctx) {
    if (!elementi.length) return []
    globalJson()
    const una = (el, timeout) => provaUna(el, ctx, timeout)
    const [prima, ...altre] = elementi
    const r0 = await una(prima, TIMEOUT_PRIMA)
    const resto = await inParallelo(altre, ctx.paralleli, (el) => una(el, TIMEOUT + 5_000))
    return [r0, ...resto]
  },
}

async function provaUna(el, ctx, timeout) {
  const dir = nuovaCartella(el.chiave)
  try {
    const tmp = join(dir, '.tmp')
    mkdirSync(tmp)
    const env = ambienteFigli({ TEMP: tmp, TMP: tmp, DOTNET_CLI_UI_LANGUAGE: 'en', ...(eWeb(el) ? AMBIENTE_WEB : {}) })
    const prep = await preparaCartella(dir, el.prepara, 'csharp', { env })
    if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
    writeFileSync(join(dir, 'voce.cs'), `${[el.testo, ...prep.stessi].join('\n')}\n`)
    const livello = { esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' }[el.prova]
    const r = el.prova === 'esegui'
      ? await esegui('dotnet', ['run', 'voce.cs'], { cwd: dir, env, timeout })
      : await esegui('dotnet', ['build', 'voce.cs', '-nologo', '-v', 'q'], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
    const { avvisi, errori, programma } = separa(r.stdout)
    const percorsi = [tmp, dir]
    const base = esitoProcesso({ ...r, stdout: programma }, { livello, percorsi, uscita: el.prova === 'esegui' })
    if (errori.length) return { ok: false, livello, errore: breve(errori.join('\n')), ms: r.ms }
    const err = normalizza(r.stderr, percorsi)
    if (!base.ok && !r.scaduto) base.errore = err ? breve(err.split('\n').filter((x) => !/^\s+at (System\.|Microsoft\.)/.test(x)).join('\n')) : base.errore
    return { ...base, avvisi: avvisi.length ? breve(avvisi.join('\n')) : base.avvisi, ms: r.ms }
  } finally {
    if (!ctx.tieni) rimuovi(dir)
  }
}
