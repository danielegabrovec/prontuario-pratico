import {PrismaClient} from './prisma/generato/client.ts'
import {PrismaBetterSqlite3} from '@prisma/adapter-better-sqlite3'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

const adapter=new PrismaBetterSqlite3({url:'file:'+process.env.ATLANTE_FILE})
const db=new PrismaClient({adapter})
const prima=randomUUID().replaceAll('-',''),dopo=randomUUID().replaceAll('-','')
try {
  await db.articolo.create({data:{id:20,nome:'Agenda',pezzi:1,centesimi:125,repartoId:2,versione:prima}})
  const p=await db.articolo.findUniqueOrThrow({where:{id:20},include:{reparto:true}})
  assert.equal(p.reparto.nome,'Carta')
  const aggiorna=()=>db.articolo.updateMany({
    where:{id:20,versione:prima},data:{pezzi:3,versione:dopo}
  })
  assert.equal((await aggiorna()).count,1)
  assert.equal((await aggiorna()).count,0)
  await assert.rejects(db.$transaction(async tx=>{
    await tx.articolo.update({where:{id:20},data:{pezzi:99}})
    throw Error('annulla')
  }),/annulla/)
  assert.equal((await db.articolo.findUniqueOrThrow({where:{id:20}})).pezzi,3)
  assert.equal((await db.articolo.deleteMany({where:{id:20,versione:dopo}})).count,1)
  assert.equal(await db.articolo.findUnique({where:{id:20}}),null)
  console.log('Prisma OK')
}finally{await db.$disconnect()}
