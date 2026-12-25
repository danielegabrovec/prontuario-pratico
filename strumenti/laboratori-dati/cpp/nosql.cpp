#include <mongoc/mongoc.h>
#include <hiredis/hiredis.h>
#include <memory>
#include <iostream>
#include <string>
#include <cstdlib>
#include <stdexcept>

std::string variabile(const char* nome) {
    const auto p = std::getenv(nome);
    if (!p) throw std::runtime_error(nome);
    return p;
}

std::string cache(int porta,int id) {
    timeval timeout{5,0};
    std::unique_ptr<redisContext,decltype(&redisFree)> conn(
        redisConnectWithTimeout("127.0.0.1",porta,timeout),redisFree);
    if (!conn || conn->err) throw std::runtime_error("Redis non disponibile");
    redisSetTimeout(conn.get(),timeout);
    auto* raw = static_cast<redisReply*>(redisCommand(conn.get(),"HGET atlante:%d nome",id));
    std::unique_ptr<redisReply,decltype(&freeReplyObject)> r(raw,freeReplyObject);
    if (!r || r->type == REDIS_REPLY_ERROR) throw std::runtime_error("HGET fallita");
    return r->type == REDIS_REPLY_STRING ? std::string(r->str,r->len) : "assente";
}

struct Driver {
    Driver() { mongoc_init(); }
    ~Driver() { mongoc_cleanup(); }
};

std::string mongo(int porta,int id) {
    Driver ambiente;
    auto uri = "mongodb://127.0.0.1:"+std::to_string(porta)+"/?serverSelectionTimeoutMS=5000";
    std::unique_ptr<mongoc_client_t,decltype(&mongoc_client_destroy)> client(
        mongoc_client_new(uri.c_str()),mongoc_client_destroy);
    if (!client) throw std::runtime_error("MongoDB non disponibile");
    auto db = variabile("ATLANTE_DB");
    std::unique_ptr<mongoc_collection_t,decltype(&mongoc_collection_destroy)> prodotti(
        mongoc_client_get_collection(client.get(),db.c_str(),"prodotti"),mongoc_collection_destroy);
    bson_t filtro = BSON_INITIALIZER;
    BSON_APPEND_INT32(&filtro, "_id", id);
    std::unique_ptr<mongoc_cursor_t,decltype(&mongoc_cursor_destroy)> cursore(
        mongoc_collection_find_with_opts(prodotti.get(),&filtro,nullptr,nullptr),mongoc_cursor_destroy);
    bson_destroy(&filtro);
    const bson_t* doc = nullptr;
    if (!mongoc_cursor_next(cursore.get(),&doc)) {
        bson_error_t err;
        if (mongoc_cursor_error(cursore.get(),&err)) throw std::runtime_error("Ricerca fallita");
        return "assente";
    }
    bson_iter_t it;
    if (!bson_iter_init_find(&it,doc,"nome") || !BSON_ITER_HOLDS_UTF8(&it))
        throw std::runtime_error("Campo non valido");
    return bson_iter_utf8(&it,nullptr);
}

int main() {
    try {
        auto porta = std::stoi(variabile("ATLANTE_PORTA"));
        auto motore = variabile("ATLANTE_MOTORE");
        if (motore!="redis" && motore!="mongo") return 2;
        std::cout << (motore=="redis" ? cache(porta,2) : mongo(porta,2)) << '\n';
    } catch (const std::exception& e) { std::cerr << e.what(); return 1; }
}
