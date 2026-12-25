import {Component,signal,OnInit} from '@angular/core'
import {bootstrapApplication} from '@angular/platform-browser'
import {iniziale,Sessione} from '../comune/sessione'
import {euro} from '../comune/dominio'

@Component({
  selector:'atlante-scorte',
  standalone:true,
  templateUrl:'./scorte.html'
})
export class Scorte implements OnInit {
  readonly stato=signal(iniziale())
  readonly euro=euro
  readonly app=new Sessione(s=>this.stato.set(s),testo=>window.confirm(testo))
  ngOnInit(){void this.app.pagina()}
}

bootstrapApplication(Scorte).catch(e=>console.error(e))
