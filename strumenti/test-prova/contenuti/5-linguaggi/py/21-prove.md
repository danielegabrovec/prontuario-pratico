---
argomento: prove
titolo: Prove dell’adattatore Python
---

## Sommare due numeri {#t-somma-ok}
cosa: Deve passare: stampa 3 come atteso.
cerca: prova collaudo python somma

```python
print(1 + 2)
```

```uscita
3
```

## Uscita sbagliata {#t-uscita-ko}
cosa: Deve fallire: l’uscita attesa non coincide.
cerca: prova collaudo python uscita

```python
print('Anna')
```

```uscita
Marco
```

## Errore previsto {#t-errore-atteso-ok}
cosa: Deve passare: fallisce come previsto e il messaggio contiene ValueError.
cerca: prova collaudo python errore atteso
atteso: errore

```python
int('tre')
```

```uscita
ValueError
```

## Eccezione {#t-eccezione-ko}
cosa: Deve fallire: solleva un’eccezione.
cerca: prova collaudo python eccezione

```python
contatti = {'Anna': 1}
print(contatti['Zoe'])
```

## File da bash prepara {#t-prepara-ok}
cosa: Deve passare: legge un file creato da un blocco bash prepara.
cerca: prova collaudo python prepara file

```bash prepara
printf 'Anna\nMarco\n' > nomi.txt
```

```python
with open('nomi.txt', encoding='utf-8') as f:
    print(len(f.readlines()))
```

```uscita
2
```
