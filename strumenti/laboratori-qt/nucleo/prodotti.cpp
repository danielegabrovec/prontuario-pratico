#include "prodotti.hpp"
#include <algorithm>
#include <charconv>
#include <numeric>

namespace atlante {
Righe campione() {
    return {{1,"Quaderno",4,250}, {2,"Penna",2,120}, {3,"Gomma",0,80}};
}

bool valido(const Prodotto& p) {
    // Limiti condivisi con il programma Python e il servizio di prova.
    return p.id > 0 && p.id <= 2147483647 && !p.nome.empty() && p.nome.size() <= 120
        && p.nome.find_first_of("\r\n\t") == std::string::npos
        && p.pezzi >= 0 && p.pezzi <= 1000000 && p.centesimi >= 0 && p.centesimi <= 100000000;
}

std::optional<Intero> numero(const std::string& testo, Intero massimo) {
    if (testo.empty() || !std::ranges::all_of(testo, [](char c){ return c >= '0' && c <= '9'; }))
        return std::nullopt;
    Intero n = 0;
    const auto fine = testo.data() + testo.size();
    auto [pos, errore] = std::from_chars(testo.data(), fine, n);
    if (errore != std::errc{} || pos != fine || n > massimo) return std::nullopt;
    return n;
}

std::optional<Intero> prezzo(const std::string& testo) {
    const auto virgola = testo.find(',');
    const auto intero = numero(testo.substr(0, virgola), 1000000);
    if (!intero) return std::nullopt;
    Intero cifra = 0;
    if (virgola != std::string::npos) {
        const auto resto = testo.substr(virgola + 1);
        auto decimali = numero(resto, 99);
        if (!decimali || resto.size() > 2) return std::nullopt;
        cifra = *decimali * (resto.size() == 1 ? 10 : 1);
    }
    const auto totale = *intero * 100 + cifra;
    if (totale > 100000000) return std::nullopt;
    return totale;
}

std::string euro(Intero centesimi) {
    return std::to_string(centesimi / 100) + "," + (centesimi % 100 < 10 ? "0" : "")
        + std::to_string(centesimi % 100);
}

Intero valore(const Righe& righe) {
    // Con al massimo 1.000 righe valide la somma rientra in un intero a 64 bit.
    return std::accumulate(righe.begin(), righe.end(), Intero{0},
        [](Intero somma, const Prodotto& p){ return somma + p.valore(); });
}
} // namespace atlante
