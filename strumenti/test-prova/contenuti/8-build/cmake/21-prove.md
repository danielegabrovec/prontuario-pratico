---
argomento: prove
titolo: Prove dell’adattatore CMake
---

## Progetto minimo {#t-progetto-ok}
cosa: Deve passare: configurazione e compilazione con Ninja e g++.
cerca: prova collaudo cmake progetto
prova: esegui

```cpp prepara
#include <iostream>
int main() { std::cout << "ciao\n"; }
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica main.cpp)
message("Progetto ${PROJECT_NAME}")
```

```uscita
Progetto Rubrica
```

## Sorgente mancante {#t-errore-ko}
cosa: Deve fallire la configurazione.
cerca: prova collaudo cmake errore

```cmake
cmake_minimum_required(VERSION 3.28)
project(Rubrica LANGUAGES CXX)
add_executable(rubrica manca.cpp)
```
