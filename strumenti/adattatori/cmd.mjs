// Prompt dei comandi: `cmd /d /c voce.cmd` in una cartella temporanea vuota (lavoro/),
// con stdout e stderr uniti. Il file è scritto con fine riga CRLF.
// cmd non ha un controllo della sola sintassi: `compila` e `sintassi` eseguono lo stesso
// script, ma lo stato registrato è quello richiesto.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ambienteFigli, breve, chiedi, coda, esegui, inParallelo, normalizza, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

let versione

export default {
  nome: 'cmd',
  versione: '1',
  async strumento() {
    versione ??= chiedi('cmd', ['/d', '/c', 'ver']).replace(/^\s*|\s*$/g, '') || 'cmd'
    return versione
  },
  async prova(elementi, ctx) {
    return inParallelo(elementi, ctx.paralleli, async (el) => {
      const dir = nuovaCartella(el.chiave)
      const lavoro = join(dir, 'lavoro')
      mkdirSync(lavoro)
      const percorsi = [[lavoro, '<tmp>'], [dir, '<tmp>']]
      try {
        const env = ambienteFigli()
        const prep = await preparaCartella(lavoro, el.prepara, 'cmd', { env })
        if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
        const testo = [...prep.stessi, el.testo].join('\n').replace(/\r?\n/g, '\r\n')
        writeFileSync(join(dir, 'voce.cmd'), `${testo}\r\n`)
        // i messaggi di cmd sono in CP850, il testo dello script (scritto in UTF-8) esce tale e quale
        const r = await esegui('cmd', ['/d', '/s', '/c', '"..\\voce.cmd 2>&1"'], { cwd: lavoro, env, verbatim: true, oem: true })
        const uscita = normalizza(r.stdout, percorsi)
        const livello = { esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' }[el.prova]
        if (r.scaduto) return { ok: false, livello, uscita, errore: 'Tempo scaduto: lo script non è terminato.', ms: r.ms }
        if (r.codice !== 0) return { ok: false, livello, uscita, errore: breve(`${coda(uscita, 400)}\n(codice di uscita ${r.codice})`.trim()), ms: r.ms }
        return { ok: true, livello, uscita, ms: r.ms }
      } finally {
        if (!ctx.tieni) rimuovi(dir)
      }
    })
  },
}
