---
argomento: test
titolo: Test con unittest, doctest e pytest
intro: unittest e doctest della libreria standard (il resoconto va sull’errore standard), pytest come libreria esterna.
---

## Scrivere un test con unittest {#unittest-base}
sintassi: class TestNome(unittest.TestCase): def test_cosa(self): …
cosa: Ogni metodo che inizia con `test` di una classe `TestCase` è un test; `unittest.main` li trova, li esegue e conta i risultati.
cerca: unittest TestCase test unitario main runner classe test_ asserzioni testare codice
concetto: test.crea
livello: base
vedi: py.unittest-assert-uguale, py.unittest-esegui

Il resoconto di `unittest` va sull’errore standard; con `exit=False` il programma non termina e puoi leggere `.result`.

```python
import unittest

def somma(a, b):
    return a + b

class TestSomma(unittest.TestCase):
    def test_interi(self):
        self.assertEqual(somma(2, 3), 5)

risultato = unittest.main(argv=['prova'], exit=False).result
print(risultato.testsRun, risultato.wasSuccessful())
```

```uscita
1 True
```

## Verificare che due valori siano uguali {#unittest-assert-uguale}
sintassi: self.assertEqual(ottenuto, atteso)
cosa: `assertEqual` fallisce con un `AssertionError` che mostra i due valori; esistono anche `assertNotEqual`, `assertListEqual` e `assertDictEqual`.
cerca: assertEqual uguale confronto atteso ottenuto asserzione assertNotEqual
concetto: test.uguale
livello: base
vedi: py.unittest-assert-altri

Nel metodo di test usa `self.assertEqual`; qui si crea un `TestCase` vuoto solo per mostrare il messaggio.

```python
import unittest

caso = unittest.TestCase()
caso.assertEqual(2 + 3, 5)
try:
    caso.assertEqual(2 + 2, 5)
except AssertionError as errore:
    print(errore)
```

```uscita
4 != 5
```

## Verificare condizioni, appartenenza e decimali {#unittest-assert-altri}
sintassi: assertTrue(x) · assertIn(a, contenitore) · assertAlmostEqual(a, b, places)
cosa: `assertTrue` e `assertFalse` controllano una condizione, `assertIn` l’appartenenza, `assertIsNone` il valore `None`, `assertAlmostEqual` i decimali con tolleranza.
cerca: assertTrue assertIn assertIsNone assertAlmostEqual float tolleranza asserzioni
concetto: test.vero
livello: base

Per i numeri decimali non usare `assertEqual`: `0.1 + 0.2` non è uguale a `0.3`.

```python
import unittest

caso = unittest.TestCase()
caso.assertTrue(3 > 2)
caso.assertIn('Anna', ['Anna', 'Marco'])
caso.assertIsNone(None)
caso.assertAlmostEqual(0.1 + 0.2, 0.3, places=7)
print('tutte le verifiche superate')
```

```uscita
tutte le verifiche superate
```

## Verificare che venga sollevato un errore {#unittest-assert-raises}
sintassi: with self.assertRaises(TipoErrore): …
cosa: Il blocco passa solo se solleva l’eccezione indicata; con `as contesto` leggi poi l’errore in `contesto.exception`.
cerca: assertRaises eccezione errore atteso assertRaisesRegex lanciare test fallimento
concetto: test.errore
livello: base

```python
import unittest

caso = unittest.TestCase()
with caso.assertRaises(ZeroDivisionError) as contesto:
    10 / 0
print('errore atteso:', contesto.exception)
```

```uscita
errore atteso: division by zero
```

## Preparare e pulire prima di ogni test {#unittest-setup}
sintassi: def setUp(self): …   def tearDown(self): …
cosa: `setUp` gira prima di ogni test e `tearDown` dopo, anche se il test fallisce; così ogni test parte da uno stato pulito.
cerca: setUp tearDown fixture preparazione pulizia prima dopo setUpClass
concetto: test.prima-dopo
livello: medio

Per una preparazione costosa, da fare una volta sola, ci sono `setUpClass` e `tearDownClass`.

```python
import unittest

class TestRubrica(unittest.TestCase):
    def setUp(self):
        self.rubrica = ['Anna']
        print('setUp')

    def tearDown(self):
        print('tearDown')

    def test_aggiungi(self):
        self.rubrica.append('Marco')
        self.assertEqual(len(self.rubrica), 2)

unittest.main(argv=['prova'], exit=False)
```

```uscita
setUp
tearDown
```

## Provare più casi con subTest {#unittest-subtest}
sintassi: with self.subTest(parametro=valore): …
cosa: `subTest` ripete la stessa verifica su più dati e, se uno fallisce, segnala quale mentre gli altri proseguono.
cerca: subTest parametrizzati più casi dati ciclo test tabella
concetto: test.parametrici
livello: medio
vedi: py.pytest-parametrize

```python
import unittest

class TestQuadrato(unittest.TestCase):
    def test_valori(self):
        for n, atteso in [(2, 4), (3, 9), (4, 16)]:
            with self.subTest(n=n):
                self.assertEqual(n * n, atteso)

risultato = unittest.main(argv=['prova'], exit=False).result
print(risultato.wasSuccessful())
```

```uscita
True
```

## Saltare un test {#unittest-skip}
sintassi: @unittest.skip('motivo')  ·  @unittest.skipIf(condizione, 'motivo')
cosa: Il test saltato non viene eseguito ma compare nel resoconto con il suo motivo; `skipIf` e `skipUnless` decidono in base a una condizione.
cerca: skip skipIf skipUnless saltare ignorare test disattivare
concetto: test.salta
livello: medio

```python
import unittest

class TestOpzionali(unittest.TestCase):
    @unittest.skip('non ancora pronto')
    def test_futuro(self):
        self.fail('non dovrebbe girare')

    def test_presente(self):
        self.assertTrue(True)

risultato = unittest.main(argv=['prova'], exit=False).result
print(risultato.testsRun, len(risultato.skipped))
```

```uscita
2 1
```

## Eseguire tutti i test da terminale {#unittest-esegui}
sintassi: python -m unittest discover -s cartella -v
cosa: `discover` cerca i file `test*.py` nella cartella e ne esegue tutti i test; `-v` mostra un nome per ogni test.
cerca: unittest discover eseguire tutti test terminale riga comando -m verboso
concetto: test.esegui
livello: base
prova: fermo
vedi: py.unittest-esegui-uno

```bash
python -m unittest discover -s tests -v
```

## Eseguire un solo test {#unittest-esegui-uno}
sintassi: python -m unittest modulo.Classe.metodo
cosa: Il nome completo del test dopo `-m unittest` esegue solo quello: utile mentre correggi un errore.
cerca: unittest singolo test metodo classe modulo eseguire uno filtro -k
concetto: test.esegui-uno
livello: base
prova: fermo

Con `-k testo` esegui tutti i test il cui nome contiene quel testo.

```bash
python -m unittest test_rubrica.TestRubrica.test_aggiungi
```

## Sostituire una dipendenza con un oggetto finto {#unittest-mock}
sintassi: Mock()  ·  mock.metodo.return_value = valore  ·  assert_called_once_with(…)
cosa: Un `Mock` accetta qualunque chiamata, restituisce quello che gli dici e ricorda come è stato usato, così puoi verificarlo.
cerca: mock finto stub spy return_value assert_called_once_with unittest.mock dipendenza
concetto: test.finto
livello: medio
vedi: py.unittest-patch

```python
from unittest.mock import Mock

servizio = Mock()
servizio.cerca.return_value = {'nome': 'Anna'}
print(servizio.cerca('anna@example.com'))
servizio.cerca.assert_called_once_with('anna@example.com')
print(servizio.cerca.call_count)
```

```uscita
{'nome': 'Anna'}
1
```

## Sostituire una funzione per la durata di un test {#unittest-patch}
sintassi: with patch('modulo.funzione', return_value=valore): …
cosa: `patch` mette un finto al posto di una funzione esistente dentro il blocco e rimette l’originale all’uscita; serve per orologi, numeri casuali e rete.
cerca: patch mock sostituire funzione random tempo rete monkeypatch unittest.mock
livello: medio
vedi: py.unittest-mock

Sostituisci il nome nel modulo che lo usa, non dove è definito.

```python
import random
from unittest.mock import patch

with patch('random.randint', return_value=4):
    print(random.randint(1, 6))
print(random.randint(1, 1))
```

```uscita
4
1
```

## Testare codice asincrono {#unittest-async}
sintassi: class TestNome(unittest.IsolatedAsyncioTestCase): async def test_cosa(self): …
cosa: `IsolatedAsyncioTestCase` permette metodi di test `async def` con `await`, ognuno nel suo ciclo di eventi.
cerca: async test asyncio IsolatedAsyncioTestCase await coroutine testare
concetto: test.asincrono
livello: medio

```python
import asyncio
import unittest

class TestAsync(unittest.IsolatedAsyncioTestCase):
    async def test_attesa(self):
        await asyncio.sleep(0.01)
        self.assertEqual(await asyncio.sleep(0, 'ok'), 'ok')

risultato = unittest.main(argv=['prova'], exit=False).result
print(risultato.wasSuccessful())
```

```uscita
True
```

## Verificare gli esempi nei commenti con doctest {#doctest-base}
sintassi: >>> espressione   (dentro la docstring)  ·  doctest.testmod()
cosa: `doctest` esegue gli esempi scritti con `>>>` nelle docstring e controlla che l’output coincida: documentazione e test insieme.
cerca: doctest docstring esempi >>> testmod documentazione verifica prompt
livello: medio

Da terminale: `python -m doctest -v file.py`.

```python
import doctest

def somma(a, b):
    """Somma due numeri.

    >>> somma(2, 3)
    5
    """
    return a + b

print(doctest.testmod())
```

```uscita
TestResults(failed=0, attempted=1)
```

## Scrivere test semplici con pytest {#pytest-base}
sintassi: def test_cosa(): assert condizione
cosa: In `pytest` un test è una funzione che inizia con `test_` e usa `assert`: niente classi; se il confronto fallisce mostra i valori coinvolti.
cerca: pytest assert test funzione libreria esterna eseguire python -m pytest
concetto: test.crea
livello: base
prova: fermo
vedi: py.unittest-base

Libreria esterna: `python -m pip install pytest`; si lancia con `python -m pytest`.

```python
def somma(a, b):
    return a + b

def test_somma():
    assert somma(2, 3) == 5
```

## Provare più casi con pytest.mark.parametrize {#pytest-parametrize}
sintassi: @pytest.mark.parametrize('nome, atteso', [(…), (…)])
cosa: Il decoratore esegue lo stesso test una volta per ogni riga di dati, e ognuna compare nel resoconto come test separato.
cerca: pytest parametrize parametrico più casi dati decoratore mark
concetto: test.parametrici
livello: medio
prova: fermo
vedi: py.unittest-subtest

```python
import pytest

@pytest.mark.parametrize('n, atteso', [(2, 4), (3, 9), (4, 16)])
def test_quadrato(n, atteso):
    assert n * n == atteso
```

## Misurare la copertura dei test {#test-copertura}
sintassi: python -m coverage run -m unittest  ·  python -m coverage report
cosa: `coverage` registra quali righe il codice esegue durante i test e `report` mostra la percentuale per ogni file.
cerca: coverage copertura percentuale righe testate report html pytest-cov
concetto: test.copertura
livello: medio
prova: fermo

Libreria esterna: `python -m pip install coverage`. Con `coverage html` ottieni un report navigabile.

```bash
python -m coverage run -m unittest discover
python -m coverage report -m
```
