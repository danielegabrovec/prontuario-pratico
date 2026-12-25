<script setup>
import {shallowRef,onMounted} from 'vue'
import {iniziale,Sessione} from '../comune/sessione'
import {euro} from '../comune/dominio'

const stato=shallowRef(iniziale())
const app=new Sessione(s=>{stato.value=s},testo=>window.confirm(testo))
onMounted(()=>app.pagina())
</script>

<template>
<fieldset id="comandi" :disabled="stato.attesa">
  <legend>Archivio di esercizio · SQLite</legend>
  <form id="filtri" @submit.prevent="app.pagina()">
    <label>Nome prodotto
      <input type="search" name="q" placeholder="Prova PEN" maxlength="80"
          :value="stato.filtri.q"
          @input="app.filtro('q', $event.target.value)">
    </label>
    <label>Ricerca
      <select name="modo" :value="stato.filtri.modo"
          @change="app.filtro('modo', $event.target.value)">
        <option value="prefisso">Inizia con</option>
        <option value="contiene">Contiene</option>
        <option value="parole">Tutte le parole</option>
        <option value="simile">Simile</option>
      </select>
    </label>
    <label>Pezzi da
      <input name="minimo" type="number" min="0" max="1000000" required
          :value="stato.filtri.minimo"
          @input="app.filtro('minimo', $event.target.value)">
    </label>
    <label>Fino a
      <input name="massimo" type="number" min="0" max="1000000" required
          :value="stato.filtri.massimo"
          @input="app.filtro('massimo', $event.target.value)">
    </label>
    <button type="submit">Cerca</button>
    <button type="button" id="tutti" @click="app.pagina('tutti')">Tutti</button>
  </form>
  <div class="pannelli">
    <section>
      <div class="riga"><h2>Prodotti</h2><button type="button" id="nuovo" @click="app.nuovo()">Nuovo</button></div>
      <table>
        <thead><tr><th>Nome</th><th>Pezzi</th><th>Prezzo</th></tr></thead>
        <tbody id="elenco">
            <tr v-for="p in stato.righe" :key="p.id">
              <td><button type="button" :aria-pressed="stato.corrente?.id === p.id"
                @click="app.apri(p.id)">{{ p.nome }}</button></td>
              <td>{{ p.pezzi }}</td>
              <td>{{ euro(p.centesimi) }} €</td>
            </tr>
            <tr v-if="!stato.righe.length"><td colspan="3">Nessun prodotto</td></tr>
        </tbody>
      </table>
      <div class="riga">
        <span>Pagina {{ stato.cursori.length }}</span>
        <strong id="totale">Valore pagina · {{ stato.totale }}</strong>
      </div>
      <div class="riga pagine">
        <button type="button" id="prima" @click="app.pagina('prima')" :disabled="stato.cursori.length === 1">Prima pagina</button>
        <button type="button" id="indietro" @click="app.pagina('indietro')" :disabled="stato.cursori.length === 1">Precedente</button>
        <button type="button" id="avanti" @click="app.pagina('avanti')" :disabled="!stato.avanti">Successiva</button>
      </div>
    </section>
    <form id="editor" @submit.prevent="app.salva()">
      <h2>{{ stato.corrente ? 'Modifica articolo' : 'Nuovo articolo' }}</h2>
      <label>Codice
        <input id="id" type="number" min="1" max="2147483647" required
          :readonly="!!stato.corrente" :value="stato.bozza.id"
          @input="app.campo('id', $event.target.value)">
      </label>
      <label>Nome
        <input id="nome" maxlength="80" required :value="stato.bozza.nome"
          @input="app.campo('nome', $event.target.value)">
      </label>
      <label>Pezzi
        <input id="pezzi" type="number" min="0" max="1000000" required :value="stato.bozza.pezzi"
          @input="app.campo('pezzi', $event.target.value)">
      </label>
      <label>Prezzo in euro
        <input id="euro" inputmode="decimal" required :value="stato.bozza.euro"
          @input="app.campo('euro', $event.target.value)">
      </label>
      <div class="riga">
        <button id="salva" type="submit">Salva</button>
        <button type="button" id="annulla" @click="app.annulla()">Annulla</button>
        <button type="button" id="rileggi" @click="app.rileggi()">Rileggi</button>
        <button type="button" id="elimina" @click="app.elimina()" :disabled="!stato.corrente">Elimina</button>
      </div>
    </form>
  </div>
</fieldset>
<p id="stato" role="status" :class="stato.errore ? 'errore' : 'ok'">
  {{ stato.messaggio }}
  <strong>{{ stato.stato ? 'HTTP ' + stato.stato : '' }}</strong>
</p>
</template>
