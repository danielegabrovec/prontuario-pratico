//! Ogni caso riceve la copia di lavoro. I dati originali restano nel banco.
use crate::{Prodotto, euro};
mod errori;
mod iteratori;
mod prestito;
mod stato;
mod tipi;

pub struct Scorta {
    pub righe: Vec<Prodotto>,
}

pub struct Caso {
    pub id: &'static str,
    pub titolo: &'static str,
    pub gruppo: &'static str,
    pub descrizione: &'static str,
    pub atteso: &'static str,
    pub esegui: fn(&mut Scorta) -> String,
}

#[rustfmt::skip]
pub const CASI: &[Caso] = &[
    Caso {id:"primo", titolo:"Leggere il nome senza copiarlo", gruppo:"Prestiti e ownership", descrizione:"Usa un riferimento al primo elemento e prendi in prestito il nome come stringa.", atteso:"Quaderno", esegui:prestito::primo},
    Caso {id:"rinomina", titolo:"Modificare con un prestito mutabile", gruppo:"Prestiti e ownership", descrizione:"Modifica il primo prodotto senza trasferire la proprietà del vettore.", atteso:"Quaderno XL", esegui:prestito::rinomina},
    Caso {id:"copia", titolo:"Modificare una copia indipendente", gruppo:"Prestiti e ownership", descrizione:"Clona una riga, cambia il nome della copia e confrontalo con il nome originale.", atteso:"Quaderno / Campione", esegui:prestito::copia},
    Caso {id:"estrae", titolo:"Spostare un elemento fuori dal vettore", gruppo:"Prestiti e ownership", descrizione:"Preleva l’ultimo prodotto con pop e usa il nome della riga estratta.", atteso:"Gomma", esegui:prestito::estrae},
    Caso {id:"sostituisci", titolo:"Sostituire recuperando il valore precedente", gruppo:"Prestiti e ownership", descrizione:"Inserisci un nuovo nome e conserva il vecchio senza clonarlo.", atteso:"Prima: Quaderno", esegui:prestito::sostituisci},
    Caso {id:"scambio", titolo:"Scambiare due prodotti in sicurezza", gruppo:"Prestiti e ownership", descrizione:"Controlla la lunghezza e scambia i primi due elementi della sequenza.", atteso:"Penna, Quaderno", esegui:prestito::scambio},
    Caso {id:"separa", titolo:"Prendere due prestiti mutabili distinti", gruppo:"Prestiti e ownership", descrizione:"Dividi la slice in due parti disgiunte per trasferire una unità tra le prime due righe.", atteso:"3 e 3", esegui:prestito::separa},
    Caso {id:"durata", titolo:"Restituire una slice legata ai dati", gruppo:"Prestiti e ownership", descrizione:"Esplicita con un lifetime che il nome restituito proviene dall’elenco, non dalla chiave cercata.", atteso:"Penna", esegui:prestito::durata},
    Caso {id:"trova", titolo:"Cercare un codice che può mancare", gruppo:"Option, Result e validazione", descrizione:"Cerca il prodotto con codice 2 e trasforma la riga trovata in una breve descrizione.", atteso:"Penna · 2", esegui:errori::trova},
    Caso {id:"manca", titolo:"Convertire None in un errore leggibile", gruppo:"Option, Result e validazione", descrizione:"Usa ok_or per passare da un prodotto facoltativo a un Result con un messaggio preciso.", atteso:"Codice assente", esegui:errori::manca},
    Caso {id:"numero", titolo:"Convertire il codice di una riga", gruppo:"Option, Result e validazione", descrizione:"Converti una chiave ricevuta come testo in un intero. Scarta gli spazi prima di interpretare i caratteri.", atteso:"Penna", esegui:errori::numero},
    Caso {id:"propaga", titolo:"Propagare un errore con il punto interrogativo", gruppo:"Option, Result e validazione", descrizione:"Combina una conversione fallibile e una ricerca, restituendo errori diversi in un’unica funzione.", atteso:"4 pezzi", esegui:errori::propaga},
    Caso {id:"valida", titolo:"Rifiutare una quantità negativa", gruppo:"Option, Result e validazione", descrizione:"Riusa la regola del modello sul valore modificato prima di sostituire i dati effettivi.", atteso:"Quantità non valida", esegui:errori::valida},
    Caso {id:"prezzo", titolo:"Dividere solo quando il divisore è valido", gruppo:"Option, Result e validazione", descrizione:"Calcola il prezzo medio ponderato in centesimi interi evitando la divisione per zero.", atteso:"206 centesimi", esegui:errori::prezzo},
    Caso {id:"seleziona", titolo:"Leggere un elemento senza uscire dai limiti", gruppo:"Option, Result e validazione", descrizione:"Chiedi il quarto elemento della sequenza con get e gestisci il risultato facoltativo.", atteso:"Riga assente", esegui:errori::seleziona},
    Caso {id:"verifica", titolo:"Validare tutte le righe con collect", gruppo:"Option, Result e validazione", descrizione:"Raccogli una sequenza di Result in un solo risultato che contiene il vettore se tutte le righe sono valide.", atteso:"3 validi", esegui:errori::verifica},
    Caso {id:"disponibili", titolo:"Filtrare i prodotti disponibili", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Seleziona le righe con almeno un pezzo e raccogli i nomi senza modificarne l’ordine.", atteso:"Quaderno, Penna", esegui:iteratori::disponibili},
    Caso {id:"esauriti", titolo:"Trovare il primo prodotto esaurito", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Ferma la scansione alla prima quantità nulla e mostra il nome corrispondente.", atteso:"Gomma", esegui:iteratori::esauriti},
    Caso {id:"quantita", titolo:"Sommare le quantità con un iteratore", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Somma il numero di pezzi di tutti i prodotti convertendo ogni quantità in un tipo più ampio.", atteso:"6", esegui:iteratori::quantita},
    Caso {id:"valore", titolo:"Calcolare il valore totale del magazzino", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Moltiplica quantità e prezzo in centesimi per ogni riga e formatta il totale una sola volta.", atteso:"12,40 EUR", esegui:iteratori::valore},
    Caso {id:"ordine", titolo:"Ordinare per nome senza perdere i dati", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Ordina le righe in memoria in base al nome e rileggi i valori nel nuovo ordine.", atteso:"Gomma, Penna, Quaderno", esegui:iteratori::ordine},
    Caso {id:"massimo", titolo:"Trovare la riga di valore maggiore", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Confronta le righe in base all’importo totale e restituisci il prodotto che vale di più.", atteso:"Quaderno", esegui:iteratori::massimo},
    Caso {id:"pagine", titolo:"Estrarre la seconda pagina di risultati", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Salta i primi due prodotti e seleziona fino a due righe successive.", atteso:"Gomma", esegui:iteratori::pagine},
    Caso {id:"gruppi", titolo:"Raggruppare le righe per disponibilità", gruppo:"Filtri, conteggi e ordinamenti", descrizione:"Partiziona le righe in due vettori di riferimenti con una sola scansione.", atteso:"2 disponibili, 1 esauriti", esegui:iteratori::gruppi},
    Caso {id:"generico", titolo:"Restituire il primo elemento di qualsiasi tipo", gruppo:"Tipi generici, trait e funzioni", descrizione:"Scrivi una funzione generica che accetta una slice e restituisce un riferimento facoltativo.", atteso:"Quaderno", esegui:tipi::generico},
    Caso {id:"trait", titolo:"Descrivere un prodotto con un trait", gruppo:"Tipi generici, trait e funzioni", descrizione:"Definisci un comportamento che può essere implementato da tipi diversi.", atteso:"1 · Quaderno", esegui:tipi::esempio_trait},
    Caso {id:"vincolo", titolo:"Usare un parametro con vincolo Display", gruppo:"Tipi generici, trait e funzioni", descrizione:"Crea una funzione che accetta qualunque valore stampabile e lo circonda con parentesi.", atteso:"[3]", esegui:tipi::vincolo},
    Caso {id:"chiusura", titolo:"Catturare una soglia in una closure", gruppo:"Tipi generici, trait e funzioni", descrizione:"Usa una variabile già disponibile per costruire un predicato da applicare a tutte le righe.", atteso:"2", esegui:tipi::chiusura},
    Caso {id:"funzione", titolo:"Passare un criterio come argomento", gruppo:"Tipi generici, trait e funzioni", descrizione:"Ricevi una funzione o una closure per scegliere il valore da sommare.", atteso:"6", esegui:tipi::funzione},
    Caso {id:"enum", titolo:"Rappresentare lo stato con un enum", gruppo:"Tipi generici, trait e funzioni", descrizione:"Distingui un prodotto assente da uno esaurito e da uno con pezzi disponibili.", atteso:"Esaurito", esegui:tipi::esempio_enum},
    Caso {id:"mappa", titolo:"Creare un indice per codice con HashMap", gruppo:"Tipi generici, trait e funzioni", descrizione:"Trasforma una sequenza di righe in coppie di codice e nome, poi cerca una chiave.", atteso:"Penna", esegui:tipi::mappa},
    Caso {id:"insieme", titolo:"Verificare codici unici con HashSet", gruppo:"Tipi generici, trait e funzioni", descrizione:"Inserisci i codici in un insieme e interrompi la verifica al primo doppione.", atteso:"Codici unici", esegui:tipi::insieme},
    Caso {id:"carico", titolo:"Incrementare la quantità disponibile", gruppo:"Operazioni sullo stato della vista", descrizione:"Aggiungi una unità al primo articolo della copia locale.", atteso:"5", esegui:stato::carico},
    Caso {id:"scarico", titolo:"Scalare solo i pezzi disponibili", gruppo:"Operazioni sullo stato della vista", descrizione:"Prova a prelevare tre unità e conserva il valore esistente se non bastano.", atteso:"Rimasti: 1", esegui:stato::scarico},
    Caso {id:"nuovo", titolo:"Inserire una riga se il nome è libero", gruppo:"Operazioni sullo stato della vista", descrizione:"Calcola il prossimo codice e aggiungi un prodotto fisso una sola volta.", atteso:"Aggiunto: 4", esegui:stato::nuovo},
    Caso {id:"elimina", titolo:"Rimuovere le righe a quantità zero", gruppo:"Operazioni sullo stato della vista", descrizione:"Mantieni nella vista soltanto gli articoli disponibili e conta quelli rimossi.", atteso:"Rimossi: 1", esegui:stato::elimina},
    Caso {id:"sconto", titolo:"Applicare lo sconto al prezzo unitario", gruppo:"Operazioni sullo stato della vista", descrizione:"Riduci il prezzo del primo prodotto del dieci per cento e arrotonda al centesimo più vicino.", atteso:"2,25 EUR", esegui:stato::sconto},
    Caso {id:"inverti", titolo:"Invertire l’ordine delle righe", gruppo:"Operazioni sullo stato della vista", descrizione:"Usa reverse per modificare l’ordine del vettore senza creare una seconda lista.", atteso:"Gomma", esegui:stato::inverti},
    Caso {id:"rotazione", titolo:"Portare in fondo la prima riga", gruppo:"Operazioni sullo stato della vista", descrizione:"Ruota le posizioni di un passo lasciando invariato il numero delle righe.", atteso:"Penna", esegui:stato::rotazione},
    Caso {id:"svuota", titolo:"Svuotare la copia di lavoro", gruppo:"Operazioni sullo stato della vista", descrizione:"Rimuovi le righe dal vettore corrente senza cambiare la base di partenza.", atteso:"0 righe", esegui:stato::svuota},
];
