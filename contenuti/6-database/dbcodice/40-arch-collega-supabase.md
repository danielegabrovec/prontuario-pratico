---
argomento: arch-collega-supabase
titolo: Atlante dati · Connessioni a Supabase
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Connessione Python a Supabase {#arch-py-supabase}
sintassi: httpx
cosa: Apri Supabase con httpx e cerca il nome del prodotto 2.
cerca: python supabase database py httpx connessione connettere collegare
livello: medio
prova: esegui

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

```python
def apri_supabase():
    return httpx.Client(base_url="http://127.0.0.1:58421/rest/v1/", timeout=5,
                        trust_env=False, headers={"apikey": env["ATLANTE_PUBBLICA"],
                        "Authorization": "Bearer " + env["ATLANTE_SESSIONE"]})
```

```uscita
Penna
```

## Connessione JavaScript a Supabase {#arch-js-supabase}
sintassi: fetch
cosa: Apri Supabase con fetch e cerca il nome del prodotto 2.
cerca: javascript supabase database js fetch connessione connettere collegare
livello: medio
prova: esegui

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

```js
async function supabase(id) {
  const url = new URL('http://127.0.0.1:58421/rest/v1/scorte_atlante')
  url.search = new URLSearchParams({select:'nome',id:'eq.'+id}).toString()
  const r = await fetch(url,{headers:{
    apikey:env.ATLANTE_PUBBLICA,Authorization:'Bearer '+env.ATLANTE_SESSIONE
  },redirect:'error',signal:AbortSignal.timeout(5000)})
  if (!r.ok) throw Error('Richiesta rifiutata '+r.status)
  const righe = await r.json()
  return Array.isArray(righe) && typeof righe[0]?.nome==='string' ? righe[0].nome : undefined
}
```

```uscita
Penna
```

## Connessione TypeScript a Supabase {#arch-ts-supabase}
sintassi: fetch
cosa: Apri Supabase con fetch e cerca il nome del prodotto 2.
cerca: typescript supabase database ts fetch connessione connettere collegare
livello: medio
prova: esegui

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

```ts
async function supabase(id:number) {
  const url = new URL('http://127.0.0.1:58421/rest/v1/scorte_atlante')
  url.search = new URLSearchParams({select:'nome',id:'eq.'+id}).toString()
  const r = await fetch(url,{headers:{
    apikey:env.ATLANTE_PUBBLICA!,Authorization:'Bearer '+env.ATLANTE_SESSIONE
  },redirect:'error',signal:AbortSignal.timeout(5000)})
  if (!r.ok) throw Error('Richiesta rifiutata '+r.status)
  const righe:unknown = await r.json()
  return Array.isArray(righe) && typeof righe[0]?.nome==='string' ? righe[0].nome : undefined
}
```

```uscita
Penna
```

## Connessione C# a Supabase {#arch-cs-supabase}
sintassi: HttpClient
cosa: Apri Supabase con HttpClient e cerca il nome del prodotto 2.
cerca: c# supabase database cs httpclient connessione connettere collegare
livello: medio
prova: esegui

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

```csharp
static async Task<string?> Supabase(int id)
{
    using var http = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false });
    http.Timeout = TimeSpan.FromSeconds(5);
    http.DefaultRequestHeaders.Add("apikey", Variabile("PUBBLICA"));
    http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", Variabile("SESSIONE"));
    var url = $"http://127.0.0.1:58421/rest/v1/scorte_atlante?select=nome&id=eq.{id}";
    var righe = await http.GetFromJsonAsync<Riga[]>(url);
    return righe?.FirstOrDefault()?.Nome;
}
```

```uscita
Penna
```

## Connessione Rust a Supabase {#arch-rust-supabase}
sintassi: reqwest
cosa: Apri Supabase con reqwest e cerca il nome del prodotto 2.
cerca: rust supabase database reqwest connessione connettere collegare
livello: medio
prova: esegui

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

```rust
async fn supabase(id: i32) -> Ris<Option<String>> {
    let http = reqwest::Client::builder().timeout(Duration::from_secs(5))
        .redirect(reqwest::redirect::Policy::none()).build()?;
    let righe = http.get("http://127.0.0.1:58421/rest/v1/scorte_atlante")
        .header("apikey",leggi("PUBBLICA")?).bearer_auth(leggi("SESSIONE")?)
        .query(&[("select","nome"),("id",&format!("eq.{id}"))])
        .send().await?.error_for_status()?.json::<Vec<serde_json::Value>>().await?;
    Ok(righe.first().and_then(|r| r["nome"].as_str()).map(str::to_owned))
}
```

```uscita
Penna
```

## Connessione C++ a Supabase {#arch-cpp-supabase}
sintassi: Qt Network
cosa: Apri Supabase con Qt Network e cerca il nome del prodotto 2.
cerca: c++ supabase database cpp qt network connessione connettere collegare
livello: medio
prova: esegui

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

```cpp
int supabase(QCoreApplication& app, int id) {
    QNetworkAccessManager rete;
    QNetworkRequest req(QUrl(QString("http://127.0.0.1:58421/rest/v1/scorte_atlante?select=nome&id=eq.%1").arg(id)));
    req.setTransferTimeout(5000);
    req.setAttribute(QNetworkRequest::RedirectPolicyAttribute,QNetworkRequest::ManualRedirectPolicy);
    req.setRawHeader("apikey", qgetenv("ATLANTE_PUBBLICA"));
    req.setRawHeader("Authorization", "Bearer " + qgetenv("ATLANTE_SESSIONE"));
    auto* reply = rete.get(req);
```

```uscita
Penna
```
