package it.prontuario;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

record Articolo(int id, String nome, int pezzi, int centesimi, String versione) {
    private static int intero(Object dato, int min, int max) {
        if (!(dato instanceof Integer n) || n < min || n > max) throw new Rifiuto(422);
        return n;
    }

    static Articolo da(Map<String, Object> input) {
        if (!input.keySet().equals(Set.of("id","nome","pezzi","centesimi")))
            throw new Rifiuto(422);
        if (!(input.get("nome") instanceof String testo)) throw new Rifiuto(422);
        var nome = testo.strip();
        if (nome.isEmpty() || nome.codePointCount(0, nome.length()) > 80 ||
                nome.codePoints().anyMatch(Character::isISOControl)) throw new Rifiuto(422);
        return new Articolo(intero(input.get("id"),1,Integer.MAX_VALUE), nome,
            intero(input.get("pezzi"),0,1000000), intero(input.get("centesimi"),0,100000000),
            UUID.randomUUID().toString().replace("-",""));
    }

    static String attesa(String valore) {
        if (valore == null) throw new Rifiuto(428);
        if (!valore.matches("\"[a-f0-9]{32}\"")) throw new Rifiuto(400);
        return valore.substring(1,33);
    }
}

class Rifiuto extends RuntimeException {
    final int stato;
    Rifiuto(int stato) { this.stato = stato; }
}
