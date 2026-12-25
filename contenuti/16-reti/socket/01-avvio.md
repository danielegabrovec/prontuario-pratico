---
argomento: avvio
titolo: Rete locale
intro: Modulo socket della libreria standard di Python. Usa solo il loopback.
---

## Assegnare una porta locale temporanea {#esempio}
sintassi: s.bind(("127.0.0.1", 0))
cosa: Chiedi al sistema una porta libera per un socket di prova senza contattare servizi remoti.
cerca: Socket TCP e UDP Assegnare una porta locale temporanea Rete locale
livello: base

Vedi True. La porta è riservata finché il socket rimane aperto. Per UDP usa SOCK_DGRAM.

```python
import socket

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.bind(("127.0.0.1", 0))
    print(s.getsockname()[1] > 0)
```

```uscita
True
```
