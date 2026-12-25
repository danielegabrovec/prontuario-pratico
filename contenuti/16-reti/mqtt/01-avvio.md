---
argomento: avvio
titolo: Argomenti e filtri
intro: Python con paho-mqtt 2. Verifica locale dei filtri per argomento.
---

## Controllare un filtro MQTT {#esempio}
sintassi: mqtt.topic_matches_sub(filtro, argomento)
cosa: Verifica se un nome di argomento corrisponde a un filtro senza aprire una connessione.
cerca: MQTT con Paho Controllare un filtro MQTT Argomenti e filtri
livello: base

Ottieni True e False. Il segno + corrisponde a un singolo livello del percorso.

```python
from paho.mqtt import client as mqtt

filtro = "stanza/+/luce"
print(mqtt.topic_matches_sub(filtro, "stanza/2/luce"))
print(mqtt.topic_matches_sub(filtro, "stanza/2/porta"))
```
