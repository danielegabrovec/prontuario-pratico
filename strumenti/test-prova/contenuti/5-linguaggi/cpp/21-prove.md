---
argomento: prove
titolo: Prove dell’adattatore C++
---

## Stampare con std::println {#t-print-ok}
cosa: Deve passare: <print> richiede -lstdc++exp, aggiunto da solo.
cerca: prova collaudo cpp print vector

```cpp
#include <print>
#include <vector>

std::vector<int> minuti{12, 4, 7};
std::println("{} chiamate", minuti.size());
```

```uscita
3 chiamate
```

## Tipo sbagliato {#t-errore-ko}
cosa: Deve fallire la compilazione.
cerca: prova collaudo cpp errore

```cpp
#include <string>

int n = std::string("tre");
```
