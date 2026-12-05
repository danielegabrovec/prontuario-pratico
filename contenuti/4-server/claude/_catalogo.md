---
catalogo: claude
titolo: API di Claude
descrizione: Usare i modelli Claude dal codice con l’SDK ufficiale: messaggi, conversazioni, streaming, strumenti, immagini, risposte JSON e cache.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio delle voci | TypeScript (alcune voci in Python) |
| Pacchetti | `npm install @anthropic-ai/sdk` · `pip install anthropic` |
| Chiave | variabile d’ambiente `ANTHROPIC_API_KEY`, mai nel codice |
| Chiamata principale | `client.messages.create` (API Messages) |
| Modello predefinito | `claude-opus-5-5` |
| Versione collaudata | `@anthropic-ai/sdk` 1.17 |
| Come sono provate | controllo dei tipi con l’SDK vero, senza chiamate alla rete |

## Fonti

- [Documentazione della piattaforma Claude](https://platform.claude.com/docs/en/build-with-claude/overview)
- [API Messages](https://platform.claude.com/docs/en/api/messages/create)
- [Modelli](https://platform.claude.com/docs/en/about-claude/models/overview)
- [Uso degli strumenti](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [SDK TypeScript](https://github.com/anthropics/anthropic-sdk-typescript)
- [SDK Python](https://github.com/anthropics/anthropic-sdk-python)
