// Base64 → gzip → JSON, come farà il lettore vero (FORMATO-DATI §3).
export async function decodifica(base64) {
  const testo = base64.trim()
  const byte = Uint8Array.fromBase64 ? Uint8Array.fromBase64(testo) : Uint8Array.from(atob(testo), (c) => c.charCodeAt(0))
  const flusso = new Blob([byte]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(flusso).json()
}
