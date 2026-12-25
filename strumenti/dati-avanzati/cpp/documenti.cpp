// Client C++ senza GUI. Le versioni costanti rendono ripetibile la singola prova isolata.
#include <mongoc/mongoc.h>
#include <hiredis/hiredis.h>
#include <memory>
#include <iostream>
#include <stdexcept>
#include <cstdlib>
#include <string>

static const char* prima="11111111111111111111111111111111";
static const char* dopo="22222222222222222222222222222222";

static std::string env(const char* k){
    const auto s=std::getenv(k);
    if(!s)throw std::runtime_error(k);
    return s;
}
static void verifica(bool esito){
    if(!esito)throw std::runtime_error("Operazione non confermata");
}

static void cache(int porta){
    timeval timeout{5,0};
    std::unique_ptr<redisContext,decltype(&redisFree)> db(
        redisConnectWithTimeout("127.0.0.1",porta,timeout),redisFree);
    verifica(db && !db->err && redisSetTimeout(db.get(),timeout)==REDIS_OK);
    auto invia=[&](auto... argomenti){
        auto* raw=static_cast<redisReply*>(redisCommand(db.get(),argomenti...));
        std::unique_ptr<redisReply,decltype(&freeReplyObject)> r(raw,freeReplyObject);
        verifica(r && r->type!=REDIS_REPLY_ERROR);
        return r;
    };
    const char* nuovo=R"({"id":20,"nome":"Agenda","pezzi":1,"centesimi":125,"versione":"11111111111111111111111111111111"})";
    verifica(invia("HSETNX inventario:v2 20 %s",nuovo)->integer==1);
    auto r=invia("HGET inventario:v2 20");
    verifica(r->type==REDIS_REPLY_STRING && std::string(r->str,r->len)==nuovo);
    const char* script=R"(
      local p=cjson.decode(redis.call('HGET',KEYS[1],ARGV[1]))
      if p.versione~=ARGV[2] then return 0 end
      if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
      p.pezzi=3; p.versione=ARGV[3]
      redis.call('HSET',KEYS[1],ARGV[1],cjson.encode(p)); return 1
    )";
    verifica(invia("EVAL %s 1 inventario:v2 20 %s %s",script,prima,dopo)->integer==1);
    verifica(invia("EVAL %s 1 inventario:v2 20 %s elimina",script,prima)->integer==0);
    verifica(invia("EVAL %s 1 inventario:v2 20 %s elimina",script,dopo)->integer==1);
    verifica(invia("HEXISTS inventario:v2 20")->integer==0);
}

struct Ambiente {
    Ambiente(){mongoc_init();}
    ~Ambiente(){mongoc_cleanup();}
};
struct Documento{
    bson_t b=BSON_INITIALIZER;
    ~Documento(){bson_destroy(&b);}
};
static int conteggio(const bson_t* doc,const char* k){
    bson_iter_t it;
    verifica(bson_iter_init_find(&it,doc,k));
    return int(bson_iter_as_int64(&it));
}

static void mongo(int porta){
    Ambiente ambiente;
    auto uri="mongodb://127.0.0.1:"+std::to_string(porta)+"/?serverSelectionTimeoutMS=5000";
    std::unique_ptr<mongoc_client_t,decltype(&mongoc_client_destroy)> client(
        mongoc_client_new(uri.c_str()),mongoc_client_destroy);
    verifica(bool(client));
    std::unique_ptr<mongoc_collection_t,decltype(&mongoc_collection_destroy)> c(
        mongoc_client_get_collection(client.get(),env("ATLANTE_DB").c_str(),"articoli"),mongoc_collection_destroy);
    Documento nuovo,vecchio,attuale,aggiornamento,campi;
    BSON_APPEND_INT32(&nuovo.b,"_id",20);
    BSON_APPEND_INT32(&nuovo.b,"id",20);
    BSON_APPEND_UTF8(&nuovo.b,"nome","Agenda");
    BSON_APPEND_INT32(&nuovo.b,"pezzi",1);
    BSON_APPEND_INT32(&nuovo.b,"centesimi",125);
    BSON_APPEND_UTF8(&nuovo.b,"versione",prima);
    bson_error_t err{};
    verifica(mongoc_collection_insert_one(c.get(),&nuovo.b,nullptr,nullptr,&err));

    BSON_APPEND_INT32(&vecchio.b,"_id",20);
    BSON_APPEND_UTF8(&vecchio.b,"versione",prima);
    verifica(mongoc_collection_count_documents(c.get(),&vecchio.b,nullptr,nullptr,nullptr,&err)==1);
    BSON_APPEND_INT32(&campi.b,"pezzi",3);
    BSON_APPEND_UTF8(&campi.b,"versione",dopo);
    BSON_APPEND_DOCUMENT(&aggiornamento.b,"$set",&campi.b);
    bson_t risposta;
    verifica(mongoc_collection_update_one(c.get(),&vecchio.b,&aggiornamento.b,nullptr,&risposta,&err));
    verifica(conteggio(&risposta,"modifiedCount")==1);
    bson_destroy(&risposta);

    verifica(mongoc_collection_delete_one(c.get(),&vecchio.b,nullptr,&risposta,&err));
    verifica(conteggio(&risposta,"deletedCount")==0);
    bson_destroy(&risposta);
    BSON_APPEND_INT32(&attuale.b,"_id",20);
    BSON_APPEND_UTF8(&attuale.b,"versione",dopo);
    verifica(mongoc_collection_delete_one(c.get(),&attuale.b,nullptr,&risposta,&err));
    verifica(conteggio(&risposta,"deletedCount")==1);
    bson_destroy(&risposta);
}

int main(){
    try{
        const int porta=std::stoi(env("ATLANTE_PORTA"));
        const auto motore=env("ATLANTE_MOTORE");
        if(motore=="mongo")mongo(porta);
        else if(motore=="redis")cache(porta);
        else return 2;
        std::cout<<"C++ OK\n";
    }catch(const std::exception& e){std::cerr<<e.what();return 1;}
}
