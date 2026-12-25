package it.prontuario;

import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/articoli")
class Risorsa {
    private final Deposito db;
    Risorsa(Deposito db) { this.db=db; }

    private ResponseEntity<Articolo> risposta(int stato,Articolo p) {
        return ResponseEntity.status(stato).eTag(p.versione()).body(p);
    }

    @GetMapping
    List<Articolo> elenco(@RequestParam Map<String,String> parametri) {
        return db.elenco(Filtro.da(parametri));
    }

    @GetMapping("/{id}")
    ResponseEntity<Articolo> leggi(@PathVariable int id) {
        if (id<1) throw new Rifiuto(422);
        return risposta(200,db.leggi(id));
    }

    @PostMapping
    ResponseEntity<Articolo> crea(@RequestBody Map<String,Object> input) {
        var p=Articolo.da(input);
        db.crea(p);
        return risposta(201,p);
    }

    @PutMapping("/{id}")
    ResponseEntity<Articolo> modifica(@PathVariable int id,@RequestBody Map<String,Object> input,
            @RequestHeader(value="If-Match",required=false) String versione) {
        var p=Articolo.da(input);
        if (p.id()!=id) throw new Rifiuto(400);
        db.modifica(p,Articolo.attesa(versione));
        return risposta(200,p);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> elimina(@PathVariable int id,
            @RequestHeader(value="If-Match",required=false) String versione) {
        if (id<1) throw new Rifiuto(422);
        db.elimina(id,Articolo.attesa(versione));
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler
    ResponseEntity<?> rifiuto(Rifiuto errore) {
        return ResponseEntity.status(errore.stato).body(Map.of("errore",errore.stato));
    }
}
