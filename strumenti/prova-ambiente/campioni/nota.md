---
titolo: Nota di prova
autore: Anna Bianchi
data: 2027-05-03
tag: [rubrica, prova, markdown]
bozza: false
---

# Nota di prova

La rubrica contiene **otto contatti** divisi in tre gruppi: *Famiglia*, *Amici* e *Lavoro*.

## Da fare

- Chiamare Marco Conti
- Scrivere a [Giulia Amato](mailto:giulia@example.com)
- Aggiornare il numero di Luca Ferri

## Gruppi

| Gruppo   | Contatti |
|----------|---------:|
| Famiglia |        2 |
| Amici    |        3 |
| Lavoro   |        2 |

## Codice

```python
for contatto in rubrica:
    print(contatto["nome"])
```

> Un contatto senza gruppo: Davide Marini.

Vedi anche [il sito di esempio](https://example.com/rubrica).
