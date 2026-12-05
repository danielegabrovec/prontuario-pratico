// C++: `g++ -std=c++23 -Wall -Wextra` (+ -lstdc++exp se usa <print> o <stacktrace>).
// Stesse regole del C (c.mjs): frammenti avvolti in `int main() { … }`, #include in cima.
import { adattatoreC } from './c.mjs'

export default adattatoreC({ nome: 'cpp', compilatore: 'g++', standard: 'c++23', estensione: 'cpp', cpp: true })
