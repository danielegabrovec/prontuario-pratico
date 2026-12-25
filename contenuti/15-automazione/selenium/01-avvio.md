---
argomento: avvio
titolo: Individuare elementi
intro: Python con Selenium e un driver già configurato. La pagina di prova è in memoria.
---

## Cercare un elemento per ID {#esempio}
sintassi: driver.find_element(By.ID, nome)
cosa: Trova un elemento con un identificatore noto e leggi il testo visibile.
cerca: Selenium Cercare un elemento per ID Individuare elementi
livello: base

Vedi Pronto. Se l’elemento viene aggiunto più tardi da uno script, usa un’attesa esplicita.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By

with webdriver.Chrome() as driver:
    driver.get("data:text/html,<p id='esito'>Pronto</p>")
    print(driver.find_element(By.ID, "esito").text)
```
