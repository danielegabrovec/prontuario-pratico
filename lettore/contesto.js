// Lo stato condiviso fra app.js e le viste. app.js lo riempie all’avvio.
export const ctx = {
  D: null, // dati preparati (dati.js → preparaDati)
  indice: null, // indice di ricerca (ricerca.js → creaIndice)
  memoria: null, // localStorage con il prefisso del libro
  raccolte: null, // stato delle raccolte (raccolte.js)
  rotta: { vista: 'home' },
  ultimaAperta: null, // l’ultima voce aperta nella vista: la stella del tasto «s»
  salvaRaccolte: () => {},
  vai: () => {},
}

export const cat = (id) => ctx.D.catPerId.get(id)
export const arg = (id) => ctx.D.argPerId.get(id)
export const areaDi = (idCat) => ctx.D.areaPerId.get(cat(idCat)?.area)
export const tinta = (idCat) => `var(--t${areaDi(idCat)?.colore ?? 7})`
export const tintaArea = (area) => `var(--t${area?.colore ?? 7})`
