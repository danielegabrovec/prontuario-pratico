---
argomento: 01-python
titolo: Prova 01-python
---

## SQLAlchemy sqlite {#c-sa-sqlite}
cosa: Core.
cerca: sqlalchemy

```python
from sqlalchemy import create_engine, text

e = create_engine('sqlite:///rubrica.sqlite')
with e.connect() as c:
    print(c.execute(text('SELECT COUNT(*) FROM contatti')).scalar())
```

## SQLAlchemy PostgreSQL {#c-sa-pg}
cosa: PG.
cerca: sqlalchemy pg

```python
import os

from sqlalchemy import create_engine, text

e = create_engine(os.environ['PG_SQLALCHEMY_URL'])
with e.connect() as c:
    print(c.execute(text('SELECT nome FROM contatti ORDER BY id LIMIT 2')).scalars().all())
```

## pymongo {#c-pymongo}
cosa: Mongo vero.
cerca: pymongo

```python
import os

from pymongo import MongoClient

db = MongoClient(os.environ['MONGODB_URI']).get_default_database()
db.contatti.insert_one({'nome': 'Anna'})
print(db.contatti.count_documents({}))
```

## mongomock e fakeredis {#c-finti}
cosa: In memoria.
cerca: mongomock

```python
import fakeredis
import mongomock

print(mongomock.MongoClient().db.c.insert_one({'a': 1}).acknowledged)
r = fakeredis.FakeRedis()
r.set('a', 1)
print(r.get('a'))
```

## pymysql MariaDB {#c-pymysql}
cosa: MariaDB.
cerca: pymysql

```python
import os

import pymysql

c = pymysql.connect(host=os.environ['MARIADB_HOST'], port=int(os.environ['MARIADB_PORT']), user=os.environ['MARIADB_USER'], database=os.environ['MARIADB_DATABASE'])
with c.cursor() as cur:
    cur.execute('SELECT COUNT(*) FROM contatti')
    print(cur.fetchone())
```
