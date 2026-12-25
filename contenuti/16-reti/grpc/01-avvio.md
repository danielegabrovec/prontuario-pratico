---
argomento: avvio
titolo: Canali e attese
intro: Python con grpcio. L’esempio presuppone un server di prova locale.
---

## Aspettare che il canale sia pronto {#esempio}
sintassi: grpc.channel_ready_future(canale).result(timeout=1)
cosa: Limita il tempo di attesa di un canale verso il computer locale.
cerca: gRPC Aspettare che il canale sia pronto Canali e attese
livello: base

Senza server locale la prova termina con «Tempo scaduto». Il canale non cifrato di questo esempio è destinato solo al test locale.

```python
import grpc

with grpc.insecure_channel("127.0.0.1:50051") as canale:
    try:
        grpc.channel_ready_future(canale).result(timeout=1)
        print("Pronto")
    except grpc.FutureTimeoutError:
        print("Tempo scaduto")
```
