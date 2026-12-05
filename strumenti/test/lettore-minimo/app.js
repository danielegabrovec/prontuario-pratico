// Lettore minimo, solo per provare costruisci.mjs: decodifica il blob e mostra quante voci ci sono.
import { decodifica } from './decodifica.js'

// Queste stringhe servono a verificare che il manuale gestisca </script> e <!-- dentro lo script.
const trappole = ['</script>', '<!-- commento -->', '</SCRIPT >']

async function avvia() {
  const dati = await decodifica(document.getElementById('dati').textContent)
  document.getElementById('stato').textContent = `${dati.voci.length} voci`
  const elenco = document.getElementById('elenco')
  for (const v of dati.voci) {
    const li = document.createElement('li')
    li.dataset.id = v.id
    li.innerHTML = v.c
    elenco.append(li)
  }
  if (trappole.join('|') !== '</script>|<!-- commento -->|</SCRIPT >') throw new Error('stringhe dello script alterate')
  document.body.dataset.voci = String(dati.voci.length)
  document.body.dataset.pronto = '1'
}

avvia().catch((e) => {
  document.getElementById('stato').textContent = `Errore: ${e.message}`
  console.error(e)
})
