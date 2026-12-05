// Bash: Git Bash (C:\Program Files\Git\bin\bash.exe), MAI il `bash` del PATH (è WSL).
//   sintassi → `bash -n`; esegui → lo script gira in una cartella temporanea vuota (lavoro/),
//   con HOME in una cartella a parte (casa/) e messaggi in inglese (LC_ALL=C.UTF-8).
//   L’uscita è stdout + stderr nell’ordine in cui escono, come in un terminale.
//   prepara bash → eseguito prima, nella stessa cartella; altri blocchi → file in lavoro/.
//   Lo script sta fuori da lavoro/, così `ls` non lo vede.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { GIT_BASH, ambienteBash, breve, chiedi, coda, copiaCampioni, esegui, inParallelo, normalizza, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

let versione

// Prova di script bash con un ambiente in più (git.mjs lo usa con la configurazione di Git).
export function adattatoreBash({ nome, versione: v = '1', ambienteExtra = () => ({}), preparaCasa = () => {}, strumento }) {
  return {
    nome,
    versione: v,
    async strumento() {
      versione ??= `Bash ${/version (\d+\.\d+\.\d+)/.exec(chiedi(GIT_BASH, ['--version']))?.[1] ?? '?'} (Git for Windows)`
      return strumento ? strumento(versione) : versione
    },
    async prova(elementi, ctx) {
      return inParallelo(elementi, ctx.paralleli, async (el) => {
        const dir = nuovaCartella(el.chiave)
        const lavoro = join(dir, 'lavoro'), casa = join(dir, 'casa')
        mkdirSync(lavoro)
        mkdirSync(casa)
        const percorsi = [[lavoro, '<tmp>'], [casa, '~'], [dir, '<tmp>']]
        try {
          preparaCasa(casa)
          const env = ambienteBash(casa, ambienteExtra(casa))
          writeFileSync(join(dir, 'voce.sh'), `${el.testo}\n`)
          if (el.prova !== 'esegui') {
            const r = await esegui(GIT_BASH, ['-n', '../voce.sh'], { cwd: lavoro, env })
            const err = normalizza(r.stderr, percorsi).replace(/\.\.\/voce\.sh: /g, '')
            return r.codice === 0 && !r.scaduto
              ? { ok: true, livello: 'sintassi', ms: r.ms }
              : { ok: false, livello: 'sintassi', errore: breve(err || `bash -n: codice ${r.codice}`), ms: r.ms }
          }
          // prepara bash = stessa lingua: va eseguito prima, qui
          copiaCampioni(el, lavoro)
          const prep = await preparaCartella(lavoro, el.prepara, 'bash', { env })
          if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
          for (const [k, p] of prep.stessi.entries()) {
            writeFileSync(join(dir, `prepara${k}.sh`), `${p}\n`)
            const r = await esegui(GIT_BASH, ['-c', `bash ../prepara${k}.sh 2>&1`], { cwd: lavoro, env })
            if (r.codice !== 0 || r.scaduto) return { ok: false, livello: 'eseguito', errore: `Il blocco «bash prepara» non è andato: ${breve(normalizza(r.stdout, percorsi), 400)}` }
          }
          const r = await esegui(GIT_BASH, ['-c', 'bash ../voce.sh 2>&1'], { cwd: lavoro, env })
          const uscita = normalizza(r.stdout, percorsi).replace(/\.\.\/voce\.sh: /g, '')
          if (r.scaduto) return { ok: false, livello: 'eseguito', uscita, errore: `Tempo scaduto (${Math.round(r.ms / 1000)} s): lo script non è terminato.`, ms: r.ms }
          if (r.codice !== 0) return { ok: false, livello: 'eseguito', uscita, errore: `${coda(uscita, 500) || ''}\n(codice di uscita ${r.codice})`.trim(), ms: r.ms }
          return { ok: true, livello: 'eseguito', uscita, ms: r.ms }
        } finally {
          if (!ctx.tieni) rimuovi(dir)
        }
      })
    },
  }
}

export default adattatoreBash({ nome: 'bash' })
