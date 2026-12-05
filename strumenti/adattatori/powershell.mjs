// PowerShell 7 (pwsh -NoProfile).
//   sintassi → [System.Management.Automation.Language.Parser]::ParseFile, tutte le voci in un
//   solo processo pwsh (avviarlo costa ~0,4 s).
//   esegui → `pwsh -NoProfile -NonInteractive` in una cartella temporanea vuota (lavoro/),
//   con l’uscita in UTF-8. Fallisce se il codice di uscita non è 0 o se qualcosa finisce
//   nel flusso degli errori (anche un errore «non terminante»).
//   prepara powershell → eseguito prima nella stessa cartella; altri blocchi → file.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TIMEOUT_PRIMA, ambienteFigli, breve, chiedi, copiaCampioni, esegui, inParallelo, normalizza, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

const PARSER = `
$ErrorActionPreference = 'Stop'
$file = Get-Content -Raw -LiteralPath $args[0] | ConvertFrom-Json
$esiti = foreach ($f in $file) {
  $t = $null; $e = $null
  [void][System.Management.Automation.Language.Parser]::ParseFile($f, [ref]$t, [ref]$e)
  [pscustomobject]@{ file = $f; errori = @($e | ForEach-Object { "riga $($_.Extent.StartLineNumber): $($_.Message)" }) }
}
ConvertTo-Json -InputObject @($esiti) -Depth 4 -Compress | Set-Content -LiteralPath $args[1] -Encoding utf8
`
const PWSH = ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass']
let versione

export default {
  nome: 'powershell',
  versione: '1',
  async strumento() {
    versione ??= `PowerShell ${chiedi('pwsh', [...PWSH, '-Command', '$PSVersionTable.PSVersion.ToString()'])}`
    return versione
  },
  async prova(elementi, ctx) {
    const risultati = new Array(elementi.length)
    const sintassi = elementi.map((el, i) => i).filter((i) => elementi[i].prova !== 'esegui')
    const esegui_ = elementi.map((el, i) => i).filter((i) => elementi[i].prova === 'esegui')
    const lavori = []
    if (sintassi.length) lavori.push(controllaSintassi(sintassi.map((i) => elementi[i]), ctx).then((r) => r.forEach((x, k) => { risultati[sintassi[k]] = x })))
    lavori.push(inParallelo(esegui_, ctx.paralleli, (i) => eseguiUna(elementi[i], ctx)).then((r) => r.forEach((x, k) => { risultati[esegui_[k]] = x })))
    await Promise.all(lavori)
    return risultati
  },
}

async function controllaSintassi(elementi, ctx) {
  const dir = nuovaCartella('powershell-sintassi')
  try {
    const file = elementi.map((el, i) => {
      const f = join(dir, `v${String(i).padStart(4, '0')}.ps1`)
      writeFileSync(f, `${el.testo}\n`)
      return f
    })
    writeFileSync(join(dir, 'elenco.json'), JSON.stringify(file))
    writeFileSync(join(dir, 'controlla.ps1'), PARSER)
    const r = await esegui('pwsh', [...PWSH, '-File', join(dir, 'controlla.ps1'), join(dir, 'elenco.json'), join(dir, 'esiti.json')], { cwd: dir, env: ambienteFigli(), timeout: TIMEOUT_PRIMA + elementi.length * 200 })
    let esiti
    try { esiti = JSON.parse(readFileSync(join(dir, 'esiti.json'), 'utf8').replace(/^﻿/, '')) } catch {
      const errore = `Il controllo della sintassi di PowerShell non è partito: ${breve(normalizza(r.stderr || r.stdout, [dir]), 300)}`
      return elementi.map(() => ({ ok: false, livello: 'sintassi', errore }))
    }
    const ms = r.ms / elementi.length
    return elementi.map((el, i) => {
      const e = esiti[i]?.errori ?? []
      return e.length ? { ok: false, livello: 'sintassi', errore: breve(e.join('\n')), ms } : { ok: true, livello: 'sintassi', ms }
    })
  } finally {
    if (!ctx.tieni) rimuovi(dir)
  }
}

async function eseguiUna(el, ctx) {
  const dir = nuovaCartella(el.chiave)
  const lavoro = join(dir, 'lavoro')
  mkdirSync(lavoro)
  const percorsi = [[lavoro, '<tmp>'], [dir, '<tmp>']]
  try {
    const env = ambienteFigli({ NO_COLOR: '1', POWERSHELL_TELEMETRY_OPTOUT: '1', POWERSHELL_UPDATECHECK: 'Off' })
    copiaCampioni(el, lavoro)
    const prep = await preparaCartella(lavoro, el.prepara, 'powershell', { env })
    if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
    const passi = [...prep.stessi.map((t, k) => [`prepara${k}.ps1`, t]), ['voce.ps1', el.testo]]
    for (const [nome, testo] of passi) writeFileSync(join(dir, nome), `${testo}\n`)
    const avvio = (nome) => `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); $PSStyle.OutputRendering = 'PlainText'; & '../${nome}'`
    let r
    for (const [nome] of passi) {
      r = await esegui('pwsh', [...PWSH, '-Command', avvio(nome)], { cwd: lavoro, env })
      const err = normalizza(r.stderr, percorsi)
      if (nome !== 'voce.ps1' && (r.codice !== 0 || err)) return { ok: false, livello: 'eseguito', errore: `Il blocco «powershell prepara» non è andato: ${breve(err, 400)}` }
    }
    const uscita = normalizza(r.stdout, percorsi)
    const err = normalizza(r.stderr, percorsi)
    if (r.scaduto) return { ok: false, livello: 'eseguito', uscita, errore: `Tempo scaduto (${Math.round(r.ms / 1000)} s): lo script non è terminato.`, ms: r.ms }
    if (r.codice !== 0 || err) return { ok: false, livello: 'eseguito', uscita, errore: breve(err || `Codice di uscita ${r.codice}`), ms: r.ms }
    return { ok: true, livello: 'eseguito', uscita, ms: r.ms }
  } finally {
    if (!ctx.tieni) rimuovi(dir)
  }
}
