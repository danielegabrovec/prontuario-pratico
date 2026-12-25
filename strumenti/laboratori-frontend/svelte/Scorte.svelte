<script>
  import {onMount} from 'svelte'
  import {iniziale,Sessione} from '../comune/sessione'
  import {euro} from '../comune/dominio'

  let stato=$state.raw(iniziale())
  const app=new Sessione(s=>{stato=s},testo=>window.confirm(testo))
  onMount(()=>{void app.pagina()})
</script>

<fieldset id="comandi" disabled={stato.attesa}>
  <legend>Archivio di esercizio · SQLite</legend>
  <form id="filtri" onsubmit={e => { e.preventDefault(); app.pagina() }}>
    <label>Nome prodotto
      <input type="search" name="q" placeholder="Prova PEN" maxlength="80"
          value={stato.filtri.q}
          oninput={e => app.filtro('q', e.currentTarget.value)}>
    </label>
    <label>Ricerca
      <select name="modo" value={stato.filtri.modo}
          onchange={e => app.filtro('modo', e.currentTarget.value)}>
        <option value="prefisso">Inizia con</option>
        <option value="contiene">Contiene</option>
        <option value="parole">Tutte le parole</option>
        <option value="simile">Simile</option>
      </select>
    </label>
    <label>Pezzi da
      <input name="minimo" type="number" min="0" max="1000000" required
          value={stato.filtri.minimo}
          oninput={e => app.filtro('minimo', e.currentTarget.value)}>
    </label>
    <label>Fino a
      <input name="massimo" type="number" min="0" max="1000000" required
          value={stato.filtri.massimo}
          oninput={e => app.filtro('massimo', e.currentTarget.value)}>
    </label>
    <button type="submit">Cerca</button>
    <button type="button" id="tutti" onclick={() => app.pagina('tutti')}>Tutti</button>
  </form>
  <div class="pannelli">
    <section>
      <div class="riga"><h2>Prodotti</h2><button type="button" id="nuovo" onclick={() => app.nuovo()}>Nuovo</button></div>
      <table>
        <thead><tr><th>Nome</th><th>Pezzi</th><th>Prezzo</th></tr></thead>
        <tbody id="elenco">
            {#each stato.righe as p (p.id)}
            <tr>
              <td><button type="button" aria-pressed={stato.corrente?.id === p.id}
                onclick={() => app.apri(p.id)}>{p.nome}</button></td>
              <td>{p.pezzi}</td>
              <td>{euro(p.centesimi)} €</td>
            </tr>
            {:else}
            <tr><td colspan="3">Nessun prodotto</td></tr>
            {/each}
        </tbody>
      </table>
      <div class="riga">
        <span>Pagina {stato.cursori.length}</span>
        <strong id="totale">Valore pagina · {stato.totale}</strong>
      </div>
      <div class="riga pagine">
        <button type="button" id="prima" onclick={() => app.pagina('prima')} disabled={stato.cursori.length === 1}>Prima pagina</button>
        <button type="button" id="indietro" onclick={() => app.pagina('indietro')} disabled={stato.cursori.length === 1}>Precedente</button>
        <button type="button" id="avanti" onclick={() => app.pagina('avanti')} disabled={!stato.avanti}>Successiva</button>
      </div>
    </section>
    <form id="editor" onsubmit={e => { e.preventDefault(); app.salva() }}>
      <h2>{stato.corrente ? 'Modifica articolo' : 'Nuovo articolo'}</h2>
      <label>Codice
        <input id="id" type="number" min="1" max="2147483647" required
          readonly={!!stato.corrente} value={stato.bozza.id}
          oninput={e => app.campo('id', e.currentTarget.value)}>
      </label>
      <label>Nome
        <input id="nome" maxlength="80" required value={stato.bozza.nome}
          oninput={e => app.campo('nome', e.currentTarget.value)}>
      </label>
      <label>Pezzi
        <input id="pezzi" type="number" min="0" max="1000000" required value={stato.bozza.pezzi}
          oninput={e => app.campo('pezzi', e.currentTarget.value)}>
      </label>
      <label>Prezzo in euro
        <input id="euro" inputmode="decimal" required value={stato.bozza.euro}
          oninput={e => app.campo('euro', e.currentTarget.value)}>
      </label>
      <div class="riga">
        <button id="salva" type="submit">Salva</button>
        <button type="button" id="annulla" onclick={() => app.annulla()}>Annulla</button>
        <button type="button" id="rileggi" onclick={() => app.rileggi()}>Rileggi</button>
        <button type="button" id="elimina" onclick={() => app.elimina()} disabled={!stato.corrente}>Elimina</button>
      </div>
    </form>
  </div>
</fieldset>
<p id="stato" role="status" class={stato.errore ? 'errore' : 'ok'}>
  {stato.messaggio}
  <strong>{stato.stato ? 'HTTP ' + stato.stato : ''}</strong>
</p>
