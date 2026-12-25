// L'identità viene verificata da Auth. La lettura avviene con i permessi del chiamante.
Deno.serve(async (req:Request) => {
  const risposta = (codice:number, dati:unknown) =>
    Response.json(dati, {status:codice, headers:{"Cache-Control":"no-store"}})
  if (req.method !== "POST") return risposta(405,{errore:"Usare POST"})
  const authorization = req.headers.get("authorization")
  if (!authorization?.startsWith("Bearer ")) return risposta(401,{errore:"Accesso richiesto"})
  const base = Deno.env.get("SUPABASE_URL")!
  const headers = {authorization, apikey:Deno.env.get("SUPABASE_ANON_KEY")!}
  try {
    const utente = await fetch(base+"/auth/v1/user",{headers,signal:AbortSignal.timeout(4000)})
    if (!utente.ok || !(await utente.json()).id) return risposta(401,{errore:"Sessione non valida"})
    const r = await fetch(base+"/rest/v1/rpc/totali_atlante",{
      method:"POST", headers,signal:AbortSignal.timeout(4000)
    })
    if (!r.ok) return risposta(502,{errore:"Lettura non riuscita"})
    return risposta(200,await r.json())
  } catch {
    return risposta(503,{errore:"Servizio non disponibile"})
  }
})
