using Casi;
using Magazzino;
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
Console.OutputEncoding = System.Text.Encoding.UTF8;
string[] nomi = ["record", "destruttura", "tupla", "pattern", "opzione", "lista", "dizionario", "insieme", "where", "select", "gruppi", "join", "ordina", "aggregato", "pagina", "ritardo", "generica", "vincolo", "funzione", "azione", "predicato", "evento", "rimuovi", "comando", "attendi", "tutti", "cancella", "semaforo", "atomico", "flusso", "errore", "canale", "normalizza", "valida", "totale", "json", "deserializza", "memoria", "limite", "vuoto"];
foreach (var id in args.Length == 0 ? nomi : args)
{
    var righe = Prodotto.Campione();
    switch (id)
    {
        case "record": Verifica(id, Esempi.Record(righe), "4 e 1"); break;
        case "destruttura": Verifica(id, Esempi.Destruttura(righe), "Penna 2"); break;
        case "tupla": Verifica(id, Esempi.Tupla(righe), "3/6"); break;
        case "pattern": Verifica(id, Esempi.Pattern(righe), "ordina"); break;
        case "opzione": Verifica(id, Esempi.Opzione(righe), "assente"); break;
        case "lista": Verifica(id, Esempi.Lista(righe), "Agenda"); break;
        case "dizionario": Verifica(id, Esempi.Dizionario(righe), "Penna"); break;
        case "insieme": Verifica(id, Esempi.Insieme(righe), "duplicato"); break;
        case "where": Verifica(id, Esempi.Where(righe), "Quaderno, Penna"); break;
        case "select": Verifica(id, Esempi.Select(righe), "1000"); break;
        case "gruppi": Verifica(id, Esempi.Gruppi(righe), "Gomma"); break;
        case "join": Verifica(id, Esempi.Join(righe), "Penna B3"); break;
        case "ordina": Verifica(id, Esempi.Ordina(righe), "Quaderno"); break;
        case "aggregato": Verifica(id, Esempi.Aggregato(righe), "1240"); break;
        case "pagina": Verifica(id, Esempi.Pagina(righe), "Penna"); break;
        case "ritardo": Verifica(id, Esempi.Ritardo(righe), "0 e 2"); break;
        case "generica": Verifica(id, Esempi.Generica(righe), "Quaderno"); break;
        case "vincolo": Verifica(id, Esempi.Vincolo(righe), "4"); break;
        case "funzione": Verifica(id, Esempi.Funzione(righe), "1240"); break;
        case "azione": Verifica(id, Esempi.Azione(righe), "Quaderno 4"); break;
        case "predicato": Verifica(id, Esempi.Predicato(righe), "Gomma"); break;
        case "evento": Verifica(id, Esempi.Evento(righe), "Filtro, Righe, Totale"); break;
        case "rimuovi": Verifica(id, Esempi.Rimuovi(righe), "0"); break;
        case "comando": Verifica(id, Esempi.Comando(righe), "pulito"); break;
        case "attendi": Verifica(id, await Esempi.Attendi(righe), "3"); break;
        case "tutti": Verifica(id, await Esempi.Tutti(righe), "6"); break;
        case "cancella": Verifica(id, await Esempi.Cancella(righe), "annullato"); break;
        case "semaforo": Verifica(id, await Esempi.Semaforo(righe), "0"); break;
        case "atomico": Verifica(id, Esempi.Atomico(righe), "6"); break;
        case "flusso": Verifica(id, await Esempi.Flusso(righe), "Gomma"); break;
        case "errore": Verifica(id, await Esempi.Errore(righe), "assente"); break;
        case "canale": Verifica(id, await Esempi.Canale(righe), "Quaderno"); break;
        case "normalizza": Verifica(id, Esempi.Normalizza(righe), "Agenda"); break;
        case "valida": Verifica(id, Esempi.Valida(righe), "Quantità non valida"); break;
        case "totale": Verifica(id, Esempi.Totale(righe), "12,40 EUR"); break;
        case "json": Verifica(id, Esempi.Json(righe), "{\"pezzi\":3}"); break;
        case "deserializza": Verifica(id, Esempi.Deserializza(righe), "Penna"); break;
        case "memoria": Verifica(id, await Esempi.Memoria(righe), "3"); break;
        case "limite": Verifica(id, Esempi.Limite(righe), "100000000000000"); break;
        case "vuoto": Verifica(id, Esempi.Vuoto(righe), "0,00 EUR"); break;
        default: throw new ArgumentException("Esercizio assente");
    }
}

static void Verifica(string id, string letto, string atteso)
{
    if (letto != atteso) throw new InvalidOperationException(id);
    Console.WriteLine($"{id}\t{letto}");
}
