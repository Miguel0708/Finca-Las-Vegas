const assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm'),fs=require('node:fs')
const data={secret:crypto.randomUUID()}
const context={PropertiesService:{getScriptProperties:()=>({
 getProperty:k=>data[k],setProperties:x=>Object.assign(data,x),deleteProperty:k=>delete data[k]})},
 Utilities:{getUuid:crypto.randomUUID,computeHmacSha256Signature:(s,k)=>Array.from(crypto.createHmac('sha256',k).update(s).digest())}}
vm.runInNewContext(fs.readFileSync('Finca.gs','utf8'),context)
const user={id:'cafe001',hash:'example',temp:true},d={users:[user]},temporary=crypto.randomBytes(8).toString('hex')
const read=id=>context.reveal190(d,{id,target:user.id}).temporary
assert.throws(()=>read('jefe'))
for(const op of ['issue','batch']){
 context.save190({op,temporary,list:[{id:user.id,temporary}]},d)
 assert(!JSON.stringify(data).includes(temporary))
 for(const id of ['jefe','subjefe'])assert.equal(read(id),temporary)
 assert.throws(()=>read('cafe002'))
 user.off=true;assert.throws(()=>read('subjefe'));user.off=false
 user.temp=false;assert.throws(()=>read('jefe'));user.temp=true
 context.save190({op:'password',id:user.id},{})
 assert.equal(data['temp190.'+user.id],undefined)
}
console.log('OK claves antiguas, emisión, lote, roles, estado y eliminación')
