#pragma once
#include <cstdint>
#include <optional>
#include <string>
#include <vector>

namespace atlante {
using Intero = std::int64_t;
struct Prodotto {
    Intero id;
    std::string nome;
    Intero pezzi;
    Intero centesimi;
    Intero valore() const { return pezzi * centesimi; }
    bool operator==(const Prodotto&) const = default;
};
using Righe = std::vector<Prodotto>;
Righe campione();
bool valido(const Prodotto& p);
std::optional<Intero> numero(const std::string& testo, Intero massimo);
std::optional<Intero> prezzo(const std::string& testo);
std::string euro(Intero centesimi);
Intero valore(const Righe& righe);
} // namespace atlante
