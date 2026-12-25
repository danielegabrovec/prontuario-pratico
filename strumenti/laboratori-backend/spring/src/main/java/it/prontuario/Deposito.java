package it.prontuario;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
class Deposito {
    private final JdbcTemplate db;
    private static final String SELECT = "SELECT id,nome,pezzi,centesimi,versione FROM articoli ";
    private static final RowMapper<Articolo> RIGA = (r,n) -> new Articolo(
        r.getInt("id"), r.getString("nome"), r.getInt("pezzi"),
        r.getInt("centesimi"), r.getString("versione"));

    Deposito(JdbcTemplate db) { this.db = db; }

    List<Articolo> elenco(Filtro f) {
        var sql = SELECT+"WHERE id>? AND pezzi BETWEEN ? AND ? ORDER BY id";
        try (var righe = db.queryForStream(sql, RIGA, f.dopo(), f.minimo(), f.massimo())) {
            return righe.filter(f::accetta).limit(f.limite()).toList();
        }
    }

    Articolo leggi(int id) {
        return db.query(SELECT+"WHERE id=?",RIGA,id).stream().findFirst()
            .orElseThrow(() -> new Rifiuto(404));
    }

    @Transactional
    public void crea(Articolo p) {
        int n = db.update("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) "+
            "VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING",
            p.id(),p.nome(),p.pezzi(),p.centesimi(),p.versione());
        if (n!=1) throw new Rifiuto(409);
    }

    @Transactional
    public void modifica(Articolo p, String attesa) {
        int n = db.update("UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? "+
                "WHERE id=? AND versione=?",
                p.nome(),p.pezzi(),p.centesimi(),p.versione(),p.id(),attesa);
        if (n!=1) throw new Rifiuto(412);
    }

    @Transactional
    public void elimina(int id, String attesa) {
        int n = db.update("DELETE FROM articoli WHERE id=? AND versione=?",id,attesa);
        if (n!=1) throw new Rifiuto(412);
    }
}
