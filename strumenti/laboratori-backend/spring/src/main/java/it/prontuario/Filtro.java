package it.prontuario;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

record Filtro(String q, String modo, int minimo, int massimo, int dopo, int limite) {
    private static int numero(Map<String,String> p, String k, int valore, int max) {
        var s = p.getOrDefault(k, String.valueOf(valore));
        if (!s.matches("[0-9]{1,10}") || Long.parseLong(s) > max) throw new Rifiuto(422);
        return Integer.parseInt(s);
    }

    static Filtro da(Map<String,String> p) {
        int min = numero(p,"minimo",0,1000000), max = numero(p,"massimo",1000000,1000000);
        int limite = numero(p,"limite",20,100);
        var modo = p.getOrDefault("modo","prefisso");
        var q = p.getOrDefault("q","");
        if (min > max || limite == 0 || q.codePointCount(0,q.length()) > 80 ||
            !Set.of("prefisso","contiene","parole","simile").contains(modo)) throw new Rifiuto(422);
        return new Filtro(chiave(q.strip()),modo,min,max,numero(p,"dopo",0,Integer.MAX_VALUE),limite);
    }

    private static String chiave(String s) {
        return Normalizer.normalize(s.toLowerCase(Locale.ROOT),Normalizer.Form.NFD).replaceAll("\\p{M}","");
    }

    boolean accetta(Articolo p) {
        var nome = chiave(p.nome());
        return switch (modo) {
            case "contiene" -> nome.contains(q);
            case "simile" -> distanza(nome,q) <= 1;
            case "parole" -> q.isEmpty() || Arrays.asList(nome.split("\\s+")).containsAll(Arrays.asList(q.split("\\s+")));
            default -> nome.startsWith(q);
        };
    }

    static int distanza(String a,String b) {
        int[] x = a.codePoints().toArray(), y = b.codePoints().toArray();
        int[] prima = new int[y.length+1];
        Arrays.setAll(prima,i -> i);
        for (int i=0; i<x.length; i++) {
            int[] riga = new int[y.length+1];
            riga[0] = i+1;
            for (int j=0; j<y.length; j++)
                riga[j+1] = Math.min(Math.min(riga[j],prima[j+1])+1,prima[j]+(x[i]==y[j]?0:1));
            prima = riga;
        }
        return prima[y.length];
    }
}
