---
argomento: crud-ricerca
titolo: Dati · Filtri e archivi
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Combinare filtri e paginazione {#crud-filtri}
sintassi: minimo massimo dopo limite
cosa: Filtra per quantità e riprendi dal codice precedente.
cerca: aspnet csharp crud api filtri minimo massimo dopo limite ricerca
livello: medio
prova: esegui

Leggi restituisce null per le opzioni non valide. L’endpoint traduce questo risultato in 422.

```csharp
public static Ricerca? Leggi(IQueryCollection q)
{
    int Intero(string k,int valore) => !q.ContainsKey(k)?valore:int.TryParse(q[k],out int n)?n:-1;
    string modo=q["modo"].FirstOrDefault()??"prefisso";
    string termine=Normalizza(q["q"].ToString().Trim());
    int min=Intero("minimo",0),max=Intero("massimo",1000000),dopo=Intero("dopo",0),n=Intero("limite",20);
    if(modo is not ("prefisso" or "contiene" or "parole" or "simile")||
       min<0||max<min||max>1000000||dopo<0||n is <1 or >100||termine.Length>80)return null;
    return new(termine,modo,min,max,dopo,n);
}
```

## Cercare anche senza accenti {#crud-normalizza}
sintassi: Unicode NFD
cosa: Cerca CAFFE nel nome Caffè.
cerca: aspnet csharp crud api normalizza unicode nfd ricerca
livello: medio
prova: esegui

FormD separa le lettere dai segni. Il filtro conserva gli elementi diversi dalla categoria NonSpacingMark.

```csharp
static string Normalizza(string s) => string.Concat(s.ToLowerInvariant().Normalize(NormalizationForm.FormD)
    .Where(c=>CharUnicodeInfo.GetUnicodeCategory(c)!=UnicodeCategory.NonSpacingMark));
```

## Calcolare la distanza di Levenshtein {#crud-distanza}
sintassi: Levenshtein
cosa: Confronta pena con penna.
cerca: aspnet csharp crud api distanza levenshtein ricerca
livello: medio
prova: esegui

EnumerateRunes evita di dividere le coppie surrogate UTF-16. Il costo di una corrispondenza esatta è zero.

```csharp
static int Distanza(string a,string b)
{
    var x=a.EnumerateRunes().ToArray();
    var y=b.EnumerateRunes().ToArray();
    var riga=Enumerable.Range(0,y.Length+1).ToArray();
    for(int i=1;i<=x.Length;i++)
    {
        var nuova=new int[y.Length+1];
        nuova[0]=i;
        for(int j=1;j<=y.Length;j++)
            nuova[j]=Math.Min(Math.Min(nuova[j-1]+1,riga[j]+1),riga[j-1]+(x[i-1]==y[j-1]?0:1));
        riga=nuova;
    }
    return riga[^1];
}
```

## Selezionare la modalità di ricerca {#crud-cerca}
sintassi: prefisso contiene simile parole
cosa: Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.
cerca: aspnet csharp crud api cerca prefisso contiene simile parole ricerca
livello: medio
prova: esegui

Lo switch distingue il prefisso dalla sottostringa. In modalità parole l’ordine dei termini è libero.

```csharp
bool Corrisponde(string testo)
{
    var nome=Normalizza(testo);
    return Modo switch {
        "prefisso"=>nome.StartsWith(Termine,StringComparison.Ordinal),
        "contiene"=>nome.Contains(Termine,StringComparison.Ordinal),
        "simile"=>Distanza(nome,Termine)<=1,
        _=>Termine.Split(' ',StringSplitOptions.RemoveEmptyEntries).All(t=>nome.Split(' ').Contains(t))
    };
}
```

## Legare i parametri della scrittura {#crud-sql}
sintassi: UPDATE WHERE versione
cosa: Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.
cerca: aspnet csharp crud api sql update where versione ricerca
livello: medio
prova: esegui

Il comando dipende da una lista chiusa di operazioni. I valori vengono aggiunti dall’apposita funzione Lega.

```csharp
static async Task<bool> ScriviSql(string motore, string op, Articolo p, string attesa)
{
    await using var db = Apri(motore);
    await db.OpenAsync();
    await using var cmd = db.CreateCommand();
    cmd.CommandText = op switch
    {
        "crea" => "INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(@id,@nome,@pezzi,@centesimi,@versione)",
        "modifica" => "UPDATE articoli SET nome=@nome,pezzi=@pezzi,centesimi=@centesimi,versione=@versione WHERE id=@id AND versione=@attesa",
        "elimina" => "DELETE FROM articoli WHERE id=@id AND versione=@attesa",
        _ => throw new ArgumentException(nameof(op))
    };
```

## Sostituire un documento MongoDB {#crud-mongo}
sintassi: replaceOne
cosa: Usa la versione nel filtro di sostituzione del singolo documento.
cerca: aspnet csharp crud api mongo replaceone ricerca
livello: medio
prova: esegui

Il driver restituisce MatchedCount per la sostituzione e DeletedCount per la cancellazione. Controlla il contatore adatto.

```csharp
static async Task<bool> Mongo(string op, Articolo p, string attesa)
{
    var dati = new BsonDocument {{"_id",p.Id},{"id",p.Id},{"nome",p.Nome},
        {"pezzi",p.Pezzi},{"centesimi",p.Centesimi},{"versione",p.Versione}};
    if (op=="crea")
    {
        try {await Raccolta.InsertOneAsync(dati);return true;}
        catch (MongoWriteException e) when (e.WriteError.Category==ServerErrorCategory.DuplicateKey) {return false;}
    }
    var filtro = new BsonDocument {{"_id",p.Id},{"versione",attesa}};
    return op=="modifica" ? (await Raccolta.ReplaceOneAsync(filtro,dati)).MatchedCount==1
        : (await Raccolta.DeleteOneAsync(filtro)).DeletedCount==1;
}
```

## Confrontare e scrivere in Redis {#crud-redis}
sintassi: HSETNX EVAL
cosa: Crea il campo solo se assente e modifica con uno script Lua.
cerca: aspnet csharp crud api redis hsetnx eval ricerca
livello: medio
prova: esegui

L’istanza del multiplexer viene riutilizzata. Il risultato numerico dello script distingue successo e rifiuto.

```csharp
static async Task<bool> Redis(string op, Articolo p, string attesa)
{
    var db = Rete.Value.GetDatabase();
    var corpo = System.Text.Json.JsonSerializer.Serialize(p,Json);
    if(op=="crea")return await db.HashSetAsync(Chiave,p.Id,corpo,When.NotExists);
    const string script = """
        local r=redis.call('HGET',KEYS[1],ARGV[1])
        if not r or cjson.decode(r).versione~=ARGV[2] then return 0 end
        if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
        redis.call('HSET',KEYS[1],ARGV[1],ARGV[4]); return 1
        """;
    return (long)await db.ScriptEvaluateAsync(script,[Chiave],[p.Id,attesa,op,corpo])==1;
}
```

## Scrivere con la Data API di Supabase {#crud-supabase}
sintassi: PostgREST Prefer
cosa: Applica il filtro per ID e versione alla richiesta.
cerca: aspnet csharp crud api supabase postgrest prefer ricerca
livello: medio
prova: esegui

La risposta 409 della creazione indica una chiave ripetuta. Per la modifica verifica il numero di righe restituite.

```csharp
static async Task<bool> Remoto(string op,Articolo p,string attesa)
{
    string url = op=="crea" ? "articoli" : $"articoli?id=eq.{p.Id}&versione=eq.{attesa}";
    using var r = op switch
    {
        "crea" => await Http.Value.PostAsJsonAsync(url,p),
        "modifica" => await Http.Value.PatchAsJsonAsync(url,p),
        _ => await Http.Value.DeleteAsync(url)
    };
    if (r.StatusCode==System.Net.HttpStatusCode.Conflict && op=="crea") return false;
    r.EnsureSuccessStatusCode();
    return (await r.Content.ReadFromJsonAsync<Articolo[]>())?.Length==1;
}
```
