#include "prodotti.hpp"
#include <algorithm>
#include <array>
#include <atomic>
#include <concepts>
#include <deque>
#include <future>
#include <iostream>
#include <latch>
#include <map>
#include <memory>
#include <mutex>
#include <numeric>
#include <queue>
#include <ranges>
#include <set>
#include <span>
#include <stack>
#include <string>
#include <thread>
#include <unordered_map>
#include <variant>

namespace {
using namespace std;
using namespace atlante;

// Memoria e riferimenti
string caso_copia() {
    auto r = campione();
    auto copia = r.front();
    copia.pezzi = 9;
    return to_string(r.front().pezzi);
}
string caso_alias() {
    auto r = campione();
    auto& p = r.front();
    p.pezzi -= 1;
    return euro(valore(r));
}
string caso_costante() {
    auto leggi = [](const Prodotto& p){ return p.nome; };
    auto r = campione();
    return leggi(r.at(1));
}
string caso_puntatore() {
    auto r = campione();
    const Prodotto* p = r.empty() ? nullptr : &r.front();
    return p ? p->nome : "assente";
}
string caso_vista() {
    auto r = campione();
    span<const Prodotto> vista(r);
    return vista.subspan(1, 2).front().nome;
}
string caso_esclusivo() {
    auto p = make_unique<Prodotto>(campione().front());
    auto q = std::move(p);
    return p ? "errore" : q->nome;
}
string caso_condiviso() {
    auto p = make_shared<Prodotto>(campione().front());
    auto q = p;
    p.reset();
    return euro(q->valore());
}
string caso_debole() {
    auto p = make_shared<Righe>(campione());
    weak_ptr<Righe> osservatore = p;
    p.reset();
    return osservatore.lock() ? "presente" : "scaduta";
}

// Contenitori STL
string caso_vettore() {
    auto r = campione();
    r.reserve(12);
    r.emplace_back(4, "Agenda", 2, 300);
    return to_string(r.size());
}
string caso_array() {
    array<int, 3> corsie{10, 20, 30};
    return to_string(corsie.at(2));
}
string caso_mappa() {
    map<Intero, string> nomi;
    for (const auto& p : campione()) nomi.emplace(p.id, p.nome);
    return nomi.at(2);
}
string caso_hash() {
    unordered_map<string, Intero> pezzi;
    for (const auto& p : campione()) pezzi[p.nome] += p.pezzi;
    return to_string(pezzi.at("Quaderno"));
}
string caso_insieme() {
    set<int> codici{3, 1, 1, 2};
    return to_string(codici.size());
}
string caso_coda() {
    queue<string> ordini;
    ordini.push("A");
    ordini.push("B");
    ordini.pop();
    return ordini.front();
}
string caso_pila() {
    stack<Righe> storia;
    auto r = campione();
    storia.push(r);
    r.clear();
    return euro(valore(storia.top()));
}
string caso_deque() {
    deque<string> ordini{"normale"};
    ordini.push_front("urgente");
    return ordini.front();
}

// Algoritmi e intervalli
string caso_ordina() {
    auto r = campione();
    ranges::sort(r, {}, &Prodotto::nome);
    return r.front().nome;
}
string caso_trova() {
    auto r = campione();
    auto it = ranges::find(r, 2, &Prodotto::id);
    return it == r.end() ? "assente" : it->nome;
}
string caso_conta() {
    auto r = campione();
    int limite = 2;
    auto n = ranges::count_if(r, [limite](auto& p){ return p.pezzi <= limite; });
    return to_string(n);
}
string caso_filtra() {
    auto r = campione();
    auto filtro = views::filter(r, [](auto& p){ return p.pezzi > 0; });
    return to_string(ranges::distance(filtro));
}
string caso_trasforma() {
    vector<string> nomi;
    ranges::transform(campione(), back_inserter(nomi), &Prodotto::nome);
    return nomi.back();
}
string caso_rimuovi() {
    auto r = campione();
    auto n = erase_if(r, [](auto& p){ return !p.pezzi; });
    return to_string(n);
}
string caso_somma() {
    auto r = campione();
    auto c = accumulate(r.begin(), r.end(), Intero{0},
        [](Intero s, const auto& p){ return s + p.valore(); });
    return euro(c);
}
string caso_massimo() {
    auto r = campione();
    auto it = ranges::max_element(r, {}, &Prodotto::centesimi);
    return it == r.end() ? "nessuno" : it->nome;
}

// Classi e template
string caso_classe() {
    class Scorta {
        int pezzi = 2;
    public:
        void ritira() { if (pezzi > 0) --pezzi; }
        int conta() const { return pezzi; }
    };
    Scorta s;
    s.ritira();
    return to_string(s.conta());
}
string caso_costruttore() {
    struct Etichetta {
        const int codice;
        explicit Etichetta(int n) : codice(n) {}
    };
    return to_string(Etichetta(42).codice);
}
string caso_raii() {
    struct Guardia {
        bool& occupato;
        explicit Guardia(bool& b) : occupato(b) { b = true; }
        ~Guardia() { occupato = false; }
        Guardia(const Guardia&) = delete;
    };
    bool stato = false;
    { Guardia g(stato); }
    return stato ? "occupato" : "libero";
}
string caso_virtuale() {
    struct Tariffa {
        virtual int costo() const = 0;
        virtual ~Tariffa() = default;
    };
    struct Ridotta : Tariffa {
        int costo() const override { return 90; }
    };
    Ridotta concreta;
    const Tariffa& t = concreta;
    return euro(t.costo());
}
string caso_generica() {
    auto somma = []<integral T>(T a, T b) { return a + b; };
    return to_string(somma(2, 4));
}
string caso_opzione() {
    auto c = prezzo("0,00");
    return to_string(c.value_or(-1));
}
string caso_variante() {
    variant<int, string> chiave = string("P02");
    auto p = get_if<string>(&chiave);
    return p ? *p : "numero";
}
string caso_scomponi() {
    pair<int, string> dato{2, "Penna"};
    const auto& [id, nome] = dato;
    return to_string(id) + " " + nome;
}

// Concorrenza e sincronizzazione
string caso_thread() {
    int n = 0;
    { jthread lavoro([&n]{ n = 6; }); }
    return to_string(n);
}
string caso_mutex() {
    mutex m;
    int n = 0;
    auto aggiungi = [&]{ lock_guard blocco(m); n += 3; };
    { jthread a(aggiungi), b(aggiungi); }
    return to_string(n);
}
string caso_atomico() {
    atomic<int> n{0};
    auto incrementa = [&]{ n.fetch_add(1); };
    { jthread a(incrementa), b(incrementa); }
    return to_string(n.load());
}
string caso_futuro() {
    auto lavoro = async(launch::async, [r = campione()]{ return valore(r); });
    return euro(lavoro.get());
}
string caso_promessa() {
    promise<int> consegna;
    auto risultato = consegna.get_future();
    jthread produttore([&]{ consegna.set_value(4); });
    return to_string(risultato.get());
}
string caso_arresto() {
    stop_source controllo;
    auto token = controllo.get_token();
    controllo.request_stop();
    return token.stop_requested() ? "ferma" : "continua";
}
string caso_singola() {
    once_flag flag;
    int n = 0;
    auto avvia = [&]{ call_once(flag, [&]{ ++n; }); };
    { jthread a(avvia), b(avvia); }
    return to_string(n);
}
string caso_attesa() {
    latch pronti(2);
    int a = 0, b = 0;
    jthread uno([&]{ a = 4; pronti.count_down(); });
    jthread due([&]{ b = 2; pronti.count_down(); });
    pronti.wait();
    return to_string(a + b);
}
struct Esercizio {
    string nome;
    string (*esegui)();
    string atteso;
};
const Esercizio casi[] = {
    {"copia", caso_copia, "4"},
    {"alias", caso_alias, "9,90"},
    {"costante", caso_costante, "Penna"},
    {"puntatore", caso_puntatore, "Quaderno"},
    {"vista", caso_vista, "Penna"},
    {"esclusivo", caso_esclusivo, "Quaderno"},
    {"condiviso", caso_condiviso, "10,00"},
    {"debole", caso_debole, "scaduta"},
    {"vettore", caso_vettore, "4"},
    {"array", caso_array, "30"},
    {"mappa", caso_mappa, "Penna"},
    {"hash", caso_hash, "4"},
    {"insieme", caso_insieme, "3"},
    {"coda", caso_coda, "B"},
    {"pila", caso_pila, "12,40"},
    {"deque", caso_deque, "urgente"},
    {"ordina", caso_ordina, "Gomma"},
    {"trova", caso_trova, "Penna"},
    {"conta", caso_conta, "2"},
    {"filtra", caso_filtra, "2"},
    {"trasforma", caso_trasforma, "Gomma"},
    {"rimuovi", caso_rimuovi, "1"},
    {"somma", caso_somma, "12,40"},
    {"massimo", caso_massimo, "Quaderno"},
    {"classe", caso_classe, "1"},
    {"costruttore", caso_costruttore, "42"},
    {"raii", caso_raii, "libero"},
    {"virtuale", caso_virtuale, "0,90"},
    {"generica", caso_generica, "6"},
    {"opzione", caso_opzione, "0"},
    {"variante", caso_variante, "P02"},
    {"scomponi", caso_scomponi, "2 Penna"},
    {"thread", caso_thread, "6"},
    {"mutex", caso_mutex, "6"},
    {"atomico", caso_atomico, "2"},
    {"futuro", caso_futuro, "12,40"},
    {"promessa", caso_promessa, "4"},
    {"arresto", caso_arresto, "ferma"},
    {"singola", caso_singola, "1"},
    {"attesa", caso_attesa, "6"},
};
}

int main(int argc, char** argv) {
    int eseguiti = 0;
    for (const auto& caso : casi) {
        if (argc > 1 && caso.nome != argv[1]) continue;
        const auto letto = caso.esegui();
        std::cout << caso.nome << '\t' << letto << '\n';
        if (letto != caso.atteso) return 1;
        ++eseguiti;
    }
    return eseguiti ? 0 : 2;
}
