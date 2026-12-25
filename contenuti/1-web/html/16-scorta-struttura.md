---
argomento: scorta-struttura
titolo: Magazzino · Struttura e controlli
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Impostare lingua e viewport {#scorta-pagina}
sintassi: viewport
cosa: Indica la lingua del documento e la larghezza iniziale.
cerca: html magazzino pagina viewport struttura
livello: medio
prova: compila

Il foglio di stile è condiviso con le altre viste.

```html
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'">
  <title>Magazzino · Atlante</title>
  <link rel="stylesheet" href="stile.css">
  <script defer src="vista.js"></script>
</head>
```

## Caricare lo script dopo il DOM {#scorta-script}
sintassi: defer
cosa: Defer permette di trovare anche gli elementi definiti più avanti.
cerca: html magazzino script defer struttura
livello: medio
prova: compila

Il programma parte quando la pagina è stata analizzata.

```html
  <title>Magazzino · Atlante</title>
  <link rel="stylesheet" href="stile.css">
  <script defer src="vista.js"></script>
</head>
```

## Annunciare lo stato di caricamento {#scorta-stato}
sintassi: role status
cosa: Riserva una zona ai messaggi di lettura.
cerca: html magazzino stato role status struttura
livello: medio
prova: compila

Il suo contenuto cambia dopo Aggiorna senza spostare il focus.

```html
<header>
  <div><p class="sopra" id="tecnologia">Atlante / JavaScript</p><h1>Magazzino</h1></div>
  <button id="aggiorna" type="button">Aggiorna</button>
</header>
<p role="status" id="messaggio">Caricamento…</p>
```

## Rendere accessibile il riepilogo {#scorta-totali}
sintassi: aria-live
cosa: Raggruppa tre indicatori in una regione con nome.
cerca: html magazzino totali aria live struttura
livello: medio
prova: compila

Quando i numeri cambiano il lettore di schermo può annunciarli.

```html
<section class="numeri" aria-label="Riepilogo" aria-live="polite">
  <div>Articoli <strong id="articoli">–</strong></div>
  <div>Pezzi <strong id="pezzi">–</strong></div>
  <div>Valore <strong id="valore">–</strong></div>
</section>
```

## Etichettare un campo di ricerca {#scorta-ricerca}
sintassi: input search
cosa: Racchiudi il controllo nella sua etichetta.
cerca: html magazzino ricerca input search struttura
livello: medio
prova: compila

Il suggerimento scompare durante la scrittura mentre il nome rimane visibile.

```html
<form role="search" aria-label="Filtri inventario">
  <label>Nome prodotto
    <input id="testo" type="search" maxlength="80" placeholder="Cerca per nome" autocomplete="off">
  </label>
```

## Definire le opzioni del filtro {#scorta-disponibili}
sintassi: select
cosa: Usa valori interni distinti dal testo mostrato.
cerca: html magazzino disponibili select struttura
livello: medio
prova: compila

La logica riceve presenti anche se in pagina leggi In magazzino.

```html
<label>Disponibilità
  <select id="stato">
    <option value="tutti">Tutti</option>
    <option value="presenti">In magazzino</option>
    <option value="esauriti">Esauriti</option>
  </select>
</label>
```

## Riordinare e azzerare i criteri {#scorta-ordine}
sintassi: button reset
cosa: Imposta opzioni stabili per l’ordinamento.
cerca: html magazzino ordine button reset struttura
livello: medio
prova: compila

Il pulsante reset genera un evento sul modulo.

```html
  <label>Ordina per
    <select id="ordine">
      <option value="id">Codice</option>
      <option value="nome">Nome A–Z</option>
      <option value="valore">Valore decrescente</option>
    </select>
  </label>
  <button type="reset" class="secondario">Azzera</button>
</form>
```

## Preparare lo stato senza risultati {#scorta-vuoto}
sintassi: hidden
cosa: Nascondi il messaggio durante l’avvio.
cerca: html magazzino vuoto hidden struttura
livello: medio
prova: compila

Lo script lo rende visibile quando i filtri restituiscono zero risultati.

```html
<section class="pannelli" aria-label="Risultati e dettaglio">
  <div class="lista">
    <h2>Prodotti</h2>
    <p id="vuoto" hidden>Nessun prodotto trovato.</p>
    <ul id="elenco"></ul>
  </div>
```

## Affiancare il dettaglio del prodotto {#scorta-dettaglio}
sintassi: aside
cosa: Usa una lista di descrizioni per accoppiare etichette e valori.
cerca: html magazzino dettaglio aside struttura
livello: medio
prova: compila

Prima della selezione compare un invito.

```html
<aside aria-labelledby="titolo" aria-live="polite">
  <h2 id="titolo">Dettaglio</h2>
  <p id="invito">Scegli un prodotto.</p>
  <div id="dettaglio" hidden>
    <h3 id="nome"></h3>
    <dl>
      <dt>Pezzi</dt><dd id="quantita"></dd>
      <dt>Prezzo unitario</dt><dd id="prezzo"></dd>
      <dt>Valore</dt><dd id="subtotale"></dd>
    </dl>
  </div>
</aside>
```

## Preparare una riga riutilizzabile {#scorta-riga}
sintassi: template
cosa: Definisci il contenuto inattivo di ogni riga.
cerca: html magazzino riga template struttura
livello: medio
prova: compila

Clona un pulsante nativo per conservare i gesti da tastiera.

```html
<template id="riga">
  <li><button type="button" class="prodotto">
    <span class="nome"></span><span class="scorta"></span><span class="importo"></span>
  </button></li>
</template>
```
