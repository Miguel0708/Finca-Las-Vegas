const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto')
const props={},logs=[]
const ctx={
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k],setProperty:(k,v)=>props[k]=v,deleteProperty:k=>delete props[k]})},
 SpreadsheetApp:{flush(){},openById:()=>({getSheetByName:()=>({getLastRow:()=>logs.length+1,getRange:()=>({setValues:a=>logs.push(...a)})})})},
 Utilities:{getUuid:()=>crypto.randomUUID(),formatDate:()=>'2027-01-10',base64EncodeWebSafe:x=>x,computeHmacSha256Signature:s=>crypto.createHash('sha256').update(s).digest('hex')}
}
vm.runInNewContext(fs.readFileSync('Finca.gs','utf8'),ctx)
const blank=()=>Array(27).fill(''),zero=()=>Array(12).fill(0)
const start='2026-12-28'
class Table{
 constructor(id,name,n){
  this.id=id;this.name=name;this.rows=Array.from({length:n},blank)
 }
 getName(){return this.name}
 setName(n){this.name=n}
 hideSheet(){this.hidden=true}
 getLastColumn(){return 27}
 getLastRow(){return this.rows.length}
 getSheetId(){return this.id}
 getRowHeight(){return 29}
 setRowHeights(r,n,h){this.height=h}
 insertRowsBefore(r,n){this.rows.splice(r-1,0,...Array.from({length:n},blank))}
 getRange(r,c,h=1,w=1){
  const read=()=>this.rows.slice(r-1,r-1+h).map(a=>a.slice(c-1,c-1+w))
  const formula=x=>typeof x==='string'&&x.startsWith('=')
  const values=()=>read().map(row=>row.map(x=>formula(x)?0:x))
  const formulas=()=>read().map(row=>row.map(x=>formula(x)?x:''))
  const set=a=>{assert.equal(a.length,h);a.forEach((row,i)=>{assert.equal(row.length,w);this.rows[r+i-1].splice(c-1,w,...row)})}
  const put=x=>set(Array.from({length:h},()=>Array(w).fill(x)))
  return {getValues:values,getFormulas:formulas,getFormulasR1C1:formulas,setFormulasR1C1:set,setValues:set,setValue:put,
   getValue:()=>values()[0][0],getFormula:()=>formulas()[0][0],setFormula:put,clearContent:()=>put(''),
   copyFormatToRange:(sheet,x,y,a,b)=>sheet.format=[x,y,a,b]}
 }
}
const main=new Table(192,'Quincena '+start,56),extra=new Table(193,'Altas '+start,9)
const ss={getSheetByName:n=>extra.name===n?extra:null}
const users=Array.from({length:80},(_,i)=>({id:'cafe'+(i+1),name:'Prueba '+(i+1)}))
const ids=users.map(u=>u.id)
const d={teams:{[start]:ids.slice(0,45)},users,manual:[start],retired:{},cfg:{price:8500},closes:[],events:[],calendar:{starts:['','','','','2026-12-07','2026-12-14']}}
const sync=()=>ctx.syncTeam170(ss,main,users.slice(0,43),d,start)
const row=n=>main.rows[n-1]
const amount=(i,q)=>({id:ids[i],type:'Corte',date:start,q,status:'Confirmado',price:8500})
for(let i=0;i<44;i++){
 const a=row(i+8)
 if(i<43){a[2]=users[i].name;a[3]=1}
 a[21]=85
 for(const j of [11,19,20,22,24])a[j]='=RC[-1]'
}
row(52)[2]='TOTALES '
for(let j=3;j<24;j++)if(j!==21){
 const l=String.fromCharCode(65+j)
 row(52)[j]='=SUM('+l+'8:'+l+'51)'
}
row(53)[2]='Latas Lavadas';row(54)[5]=12.5;row(56)[21]='QQ Acum'
props.members192=JSON.stringify(ids.slice(0,43))
props.grid192=JSON.stringify(Array.from({length:43},zero))
for(let i=0;i<2;i++){
 const a=extra.rows[7+i];a[0]=ids[43+i];a[2]=users[43+i].name;a[5]=i?1.25:4.5
}
d.events.push(amount(43,4.5))
props.grid193=JSON.stringify([[4.5,...zero().slice(1)],zero()])
extra.rows[7][5]=6;d.events[0].q=7
assert.throws(sync,/conflicto/);assert.equal(main.getLastRow(),56);assert.ok(!extra.hidden)
extra.rows[7][5]=4.5;d.events[0].q=4.5
row(51)[5]=6
assert.throws(sync,/fila 51/);assert.equal(row(51)[5],6);row(51)[5]=''
sync()
assert.equal(row(51)[5],4.5);assert.equal(row(52)[5],1.25)
assert.equal(logs.length,1)
const correction=JSON.parse(logs[0][4]).event
assert.equal(correction.id,ids[44]);assert.equal(correction.q,1.25)
d.events.push(correction)
assert.equal(extra.hidden,true);assert.match(extra.name,/Respaldo/)
assert.equal(row(53)[20],'=SUM(U8:U52)');assert.equal(row(53)[22],'=SUM(W8:W52)')
sync();assert.equal(logs.length,1)
d.teams[start]=ids.slice()
d.events.push(amount(79,2.75))
sync()
assert.equal(row(87)[5],2.75);assert.equal(row(87)[1],80);assert.equal(row(87)[2],users[79].name)
assert.equal(row(86)[5],'');assert.equal(row(86)[23],'');assert.equal(row(86)[21],85)
assert.equal(row(87)[11],'=RC[-1]');assert.equal(row(88)[20],'=SUM(U8:U87)')
assert.equal(row(89)[2],'Latas Lavadas');assert.equal(row(90)[5],12.5);assert.equal(row(92)[21],'QQ Acum')
assert.equal(main.height,29);assert.deepEqual(main.format,[1,27,53,87])
assert.equal(ctx.capacity192(main),80)
row(87)[12]=3.25;sync()
const week2=JSON.parse(logs.at(-1)[4]).event
assert.equal(week2.date,'2027-01-04');assert.equal(week2.id,ids[79]);assert.equal(week2.q,3.25)
d.events.push(week2)
d.retired[start]=[];d.teams[start].reverse();row(87)[23]=40
sync()
assert.equal(row(8)[5],2.75);assert.equal(row(8)[12],3.25);assert.equal(row(8)[23],40)
assert.equal(row(87)[5],'');assert.equal(logs.length,2)
let edits=0;ctx.sync130=()=>edits++
for(const n of [51,52,87,88,89])ctx.editar151({source:{getId:()=>props.source130},range:{getSheet:()=>main,getRow:()=>n,getLastRow:()=>n,getColumn:()=>6,getLastColumn:()=>6}})
assert.equal(edits,3)
console.log('OK 43 → 45 → 80, integración de Altas, conflictos, fórmulas, totales, QQ, edición y orden')
// Se aprovecha el espacio de la plantilla antes de insertar.
const fresh=new Table(194,'Quincena siguiente',56)
fresh.rows[51][2]='TOTALES'
props.grid194=JSON.stringify(Array.from({length:43},zero))
props.members194='[]'
const next={...d,events:[],teams:{[start]:ids.slice(0,44)}}
ctx.syncTeam170(ss,fresh,users.slice(0,43),next,start)
assert.equal(fresh.getLastRow(),56)
assert.equal(fresh.rows[50][2],users[43].name)
assert.equal(fresh.rows[51][2],'TOTALES')
assert.throws(()=>ctx.grow192(fresh,44,45,8500),/suma/)
assert.equal(fresh.getLastRow(),56)
const accumulated={}
const template={getRange:()=>({getValues:()=>users.slice(0,43).map(u=>[u.name])})}
const created={getName:()=>'Quincena siguiente',getSheetId:()=>195,getLastRow:()=>56,getRangeList:()=>({clearContent(){}}),
 getRange:(r,c,n,w)=>({clearContent(){},setValue(){},setFormula:f=>accumulated[r]=f,setNote(){},getValues:()=>fresh.rows.slice(7).map(a=>[a[2]])})}
ctx.createPeriod140({getSheetByName:()=>null,insertSheet:()=>created},template,users.slice(0,43),d,'2027-01-11',main)
assert.ok(accumulated.T53.endsWith('!T89+U52'))
assert.ok(accumulated.T56.endsWith('!T92+L56'))
console.log('OK fila 44, protección de fórmulas y acumulados de quincena ampliada')

// Una solicitud no puede redirigirse a un tercero. La fila se resuelve por id.
row(7)[23]='Adelantos'
d.cfg={price:8500,min:100,max:50000,limit:2}
const [ana,bea]=d.teams[start].slice(1,3)
let ref=0
function request(id,kind,c,phone='8888-7777'){
 const x=ctx.change(d,id,{key:'req'+(++ref),op:'record',type:'Adelanto',target:bea,kind,c,phone,note:'Transporte'})
 d.events.unshift(x.event)
 return x.event
}
function decide(e,accept=true){
 const before=e.status
 const result=ctx.change(d,'jefe',{op:'decide',expected:before,ref:e.key,accept})
 Object.assign(e,result.event)
 assert.throws(()=>ctx.change(d,'jefe',{op:'decide',expected:before,ref:e.key,accept}))
}
assert.throws(()=>request(ana,'Recarga',500,'12'))
const recharge=request(ana,'Recarga',2550,'+505 8888 7777')
assert.equal(recharge.id,ana)
assert.equal(recharge.phone,'88887777')
decide(recharge);sync()
assert.equal(row(9)[23],'')
assert.equal(ctx.balance(d.events,ana).advance,0)
decide(recharge);sync();sync()
assert.equal(row(9)[23],25.50)
const other=request(ana,'Otro',7500)
decide(other);decide(other)
const second=request(bea,'Recarga',4500)
decide(second);decide(second)
sync();sync()
assert.equal(row(8)[23],40)
assert.equal(row(9)[23],100.5)
assert.equal(row(10)[23],45)
assert.equal(ctx.balance(d.events,ana).advance,10050)
assert.equal(ctx.balance(d.events,bea).advance,4500)
d.teams[start].reverse()
sync();sync()
assert.equal(row(86)[23],100.5)
assert.equal(row(85)[23],45)
assert.equal(row(87)[23],40)
assert.equal(row(9)[23],'')
row(86)[23]=98
assert.throws(sync,/X86/)
assert.equal(row(86)[23],98)
row(86)[23]=100.5
const requests=Array.from({length:3},()=>request(ana,'Recarga',1000))
assert.throws(()=>request(ana,'Recarga',1000),/4 recargas/)
decide(requests[1],false)
request(ana,'Recarga',1000)
assert.throws(()=>request(ana,'Recarga',1000),/4 recargas/)
request(ana,'Otro',300)
assert.throws(()=>request(ana,'Otro',500),/otros adelantos/)
request(bea,'Recarga',1000)
sync()
assert.equal(row(86)[23],100.5)
assert.equal(row(85)[23],45)
// Efectivo del jefe + recarga del subjefe + solicitud desde la app.
const carla=d.teams[start][4], otherId=d.teams[start][5], carlaRow=12
const atDesk={op:'hand195',key:'cash195',target:carla,kind:'Otro',date:'2027-01-10',start,c:20000,note:'Transporte',before:0,open:0}
assert.throws(()=>ctx.change(d,carla,atDesk),/Acceso denegado/)
assert.throws(()=>ctx.change(d,'jefe',{...atDesk,target:'jefe'}))
assert.throws(()=>ctx.deputyChange(d,{...atDesk,target:'cafe999'}))
assert.throws(()=>ctx.deputyChange(d,{...atDesk,start:'2026-12-14'}))
assert.throws(()=>ctx.deputyChange(d,{...atDesk,c:200.2}))
assert.throws(()=>ctx.deputyChange(d,{...atDesk,note:' '}))
assert.throws(()=>ctx.deputyChange(d,{...atDesk,kind:'Recarga',phone:'123'}))
d.closes.push({start,end:'2027-01-10'})
assert.throws(()=>ctx.change(d,'jefe',atDesk),/cerrado/)
d.closes.pop()
const initialNet=ctx.balance(d.events,carla).net
const cash195=ctx.change(d,'jefe',atDesk).event
assert.equal(cash195.status,'Confirmado')
assert.equal(cash195.by,'jefe')
d.events.unshift(cash195)
sync();sync()
assert.equal(row(carlaRow)[23],200)
assert.throws(()=>ctx.deputyChange(d,atDesk),/cambiaron/)
const phone195=ctx.deputyChange(d,{...atDesk,key:'phone195',kind:'Recarga',phone:'8888-7777',before:20000,c:5000}).event
assert.equal(phone195.by,'subjefe')
d.events.unshift(phone195)
sync()
assert.equal(row(carlaRow)[23],250)
const requested195=request(carla,'Recarga',2500)
decide(requested195);sync()
assert.equal(row(carlaRow)[23],250)
decide(requested195);sync();sync()
assert.equal(row(carlaRow)[23],275)
assert.equal(row(carlaRow+1)[23],'')
assert.equal(ctx.balance(d.events,carla).net,initialNet-27500)
const summary195=ctx.desk195(d,atDesk.date).people[carla]
assert.equal(summary195.phone,7500)
assert.equal(summary195.cash,20000)
request(carla,'Recarga',1000)
request(carla,'Recarga',1000)
assert.throws(()=>ctx.deputyChange(d,{...atDesk,before:27500,open:2,kind:'Recarga',phone:'88887777'}),/4 recargas/)
assert.throws(()=>ctx.deputyChange(d,{...atDesk,before:27500,open:2}),/entrega igual/)
assert.equal(ctx.deputyChange(d,{...atDesk,before:27500,open:2,another:true}).event.kind,'Otro')
assert.equal(ctx.change(d,'jefe',{...atDesk,target:otherId,kind:'Recarga',phone:'88887777'}).event.kind,'Recarga')
console.log('OK entrega presencial, recargas, solicitudes, filas, saldo, cupos, permisos y concurrencia')
// Dos entregas iguales de la versión anterior, una celda vacía y una marca de sincronización anterior.
const duplicatedId=d.teams[start][7],slot=15
const event196={...cash195,id:duplicatedId,key:'first196',c:50000}
const test196={...event196,key:'second196'}
d.events.unshift(test196,event196)
d.audit=[{key:'second196',op:'hand195',time:'2027-01-10T13:00:32.000Z'},{key:'first196',op:'hand195',time:'2027-01-10T13:00:00.000Z'}]
const pair196=ctx.pairs196(d)[0]
assert.equal(pair196.seconds,32)
assert.equal(pair196.total,100000)
assert.equal(ctx.desk195(d,atDesk.date).people[duplicatedId].review,true)
const xCache=JSON.parse(props['paid194.192'])
xCache[duplicatedId]=50000
props['paid194.192']=JSON.stringify(xCache)
assert.throws(sync,/duplicado/)
assert.equal(row(slot)[23],'')
const fix196={op:'review196',...pair196,cancel:true}
assert.throws(()=>ctx.change(d,ana,fix196))
assert.throws(()=>ctx.deputyChange(d,fix196))
assert.throws(()=>ctx.change(d,'jefe',{...fix196,ref:'first196'}))
assert.throws(()=>ctx.change(d,'jefe',{...fix196,total:10}))
d.closes.push({start,end:'2027-01-10'})
assert.throws(()=>ctx.change(d,'jefe',fix196),/cerrada/)
d.closes.pop()
const keep=ctx.change(d,'jefe',{...fix196,cancel:false}).event
assert.equal(keep.status,'Confirmado')
assert.equal(ctx.pairs196({...d,events:[keep,event196]}).length,0)
const change196=ctx.change(d,'jefe',fix196).event
assert.equal(change196.key,'second196')
assert.equal(change196.status,'Anulado')
Object.assign(test196,change196)
assert.equal(ctx.pairs196(d).length,0)
assert.equal(ctx.balance(d.events,duplicatedId).advance,50000)
assert.throws(()=>ctx.change(d,'jefe',fix196))
sync();sync()
assert.equal(row(slot)[23],500)
assert.equal(row(slot)[24],'=RC[-1]')
row(slot)[23]=450
assert.throws(sync,/Valor manual/)
assert.equal(row(slot)[23],450)
row(slot)[23]='=100+200'
assert.throws(sync,/fórmula/)
assert.equal(row(slot)[23],'=100+200')
row(slot)[23]=''
sync()
assert.equal(row(slot)[23],500)
console.log('OK repetición, anulación auditada, conservación de saldo y escritura de X')
d.manual.push('2027-01-11')
d.teams['2027-01-11']=[ana]
ctx.Utilities.formatDate=()=>'2027-01-11'
request(ana,'Recarga',1000)
console.log('OK X por trabajador, entrega única, reordenamiento, importes manuales, cupos y cambio de quincena')

// Recorrido completo de una jornada desde la API hasta una pestaña 26-27 simulada.
{
 const day='2027-01-05',store={secret:crypto.randomUUID(),members197:'[]',grid197:JSON.stringify(Array.from({length:44},zero))}
 const sheet=new Table(197,'Quincena '+start,56)
 sheet.rows[51][2]='TOTALES'
 const roster=[{id:'jefe',name:'Jefe',rev:'a'},{id:'cafe001',name:'Ficha previa',rev:'a',hash:'previa'}]
 const log=[['','jefe','initial','init',JSON.stringify({calendar:d.calendar,users:roster,deputy:{id:'subjefe',rev:'a'},period171:{start,ids:[]}})]]
 const context={
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>store[k],setProperty:(k,v)=>store[k]=v,setProperties:o=>Object.assign(store,o),deleteProperty:k=>delete store[k]})},
  SpreadsheetApp:{flush(){},openById:()=>({getSheetByName:()=>({getLastRow:()=>log.length+1,getRange:()=>({getValues:()=>log}),appendRow:r=>log.push(r)})})},
  Utilities:{formatDate:()=>day,getUuid:crypto.randomUUID,computeHmacSha256Signature:(s,k)=>Array.from(crypto.createHmac('sha256',k).update(s).digest()),base64EncodeWebSafe:v=>Buffer.from(v).toString('base64')}
 }
 vm.runInNewContext(fs.readFileSync('Finca.gs','utf8'),context)
 let syncs=0
 context.run150=()=>{syncs++;context.syncTeam170({getSheetByName:()=>null},sheet,[],context.state(),start)}
 const expiry=Date.now()+300000
 const auth=id=>({id,token:expiry+'.'+vm.runInNewContext("sign('sesion:"+id+":a:"+expiry+"')",context),key:crypto.randomBytes(16).toString('hex')})
 const newRow=(id,name,q)=>({id,name,q,before:0,temporary:crypto.randomBytes(8).toString('hex'),pass:crypto.randomBytes(32).toString('base64'),price:8500})
 const r={op:'fast197',...auth('subjefe'),date:day,start,list:[],add:[{id:'cafe001',before:0,q:1.25},newRow('cafe002','Prueba alta',2.75)]}
 assert.throws(()=>context.api({...r,...auth('cafe001')}),/denegado/)
 assert.throws(()=>context.api({...r,date:'2027-01-03'}))
 assert.throws(()=>context.api({...r,add:[...r.add,{id:'cafe001',before:0,q:1}]}))
 assert.throws(()=>context.api({...r,add:[newRow('cafe002','  FÍCHA  previa ',2)]}),/registrado/)
 assert.throws(()=>context.api({...r,add:[newRow('cafe002','Invalida',1.2)]}),/cuartos/)
 assert.equal(log.length,1)
 assert.equal(syncs,0)
 const result=context.api(r)
 assert.equal(result.sheetStatus,'26-27 actualizado')
 assert.equal(syncs,1)
 assert.equal(log.length,2)
 assert.equal(sheet.rows[7][2],'Ficha previa')
 assert.equal(sheet.rows[8][2],'Prueba alta')
 assert.equal(sheet.rows[7][13],1.25)
 assert.equal(sheet.rows[8][13],2.75)
 assert.equal(sheet.rows[8][5],'')
 assert.equal(context.state().users[1].hash,'previa')
 assert.equal(context.reveal190(context.state(),{id:'jefe',target:'cafe002'}).temporary,r.add[1].temporary)
 assert(!JSON.stringify(log).includes(r.add[1].temporary))
 assert(!JSON.stringify(result).includes(r.add[1].temporary))
 context.api(r)
 assert.equal(log.length,2)
 assert.equal(context.state().events.length,2)
 const withList={...r,...auth('jefe'),add:[newRow('cafe003','Tercera ficha',4.5)],list:[{id:'cafe001',q:3,before:1.25,price:8500}]}
 assert.throws(()=>context.api({...withList,list:[{...withList.list[0],before:0}]}),/cambió/)
 assert.equal(log.length,2)
 assert.equal(context.api(withList).sheetStatus,'26-27 actualizado')
 assert.equal(sheet.rows[7][13],3)
 assert.equal(sheet.rows[9][13],4.5)
 assert.equal(context.state().events.length,3)
 assert.equal(context.state().events.find(e=>e.id==='cafe003').c,38250)
 console.log('OK alta conjunta, segunda semana, reintento, permisos, claves, duplicados y conflicto sin altas parciales')
}

// La quincena abierta es la única que puede cambiar de precio.
{
 const sh=new Table(200,'Quincena '+start,88),log=[]
 sh.rows[87][2]='TOTALES'
 sh.getRange(8,22,80,1).setValue(85)
 const prop={source130:'source',period200:start,book:'private'}
 const logBook={getSheetByName:()=>({getLastRow:()=>log.length+1,getRange:()=>({getValues:()=>log}),appendRow:r=>log.push(r)})}
 const context={Utilities:{getUuid:()=>crypto.randomUUID(),formatDate:()=>'2027-01-05'},PropertiesService:{getScriptProperties:()=>({getProperty:k=>prop[k],setProperty:(k,v)=>prop[k]=v})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  SpreadsheetApp:{flush(){},openById:k=>k==='source'?{getSheetByName:()=>sh}:logBook}}
 vm.runInNewContext(fs.readFileSync('Finca.gs','utf8'),context)
 const push=x=>log.push(['2027-01-05T11:00:00Z','jefe','settings','test',JSON.stringify(x)])
 const cut={id:'cafe001',q:1.25,c:10625,price:8500,date:start,status:'Confirmado',type:'Corte'}
 push({period171:{start,ids:[cut.id]},events:[cut,{...cut,date:'2026-12-18'},{...cut,type:'Adelanto',c:50000}]})
 const r={op:'settings',price:8000,priceBefore:8500,rateStart:start,min:100,max:50000,limit:2,key:'0001'}
 const save=()=>context.change(context.state(),'jefe',r)
 assert.throws(()=>context.change(context.state(),'subjefe',r))
 assert.throws(()=>context.change(context.state(),'jefe',{...r,rateStart:'2026-12-14'}))
 sh.rows[22][21]='=85'
 assert.throws(save,/fórmulas/)
 sh.rows[22][21]=75
 assert.throws(save,/tarifas/)
 sh.rows[22][21]=85
 push(save())
 context.applyRate200(sh,context.state())
 assert.equal(sh.rows[86][21],80)
 assert.equal(sh.rows[87][21],'')
 assert.deepEqual(Array.from(context.state().events,v=>v.c),[10000,10625,50000])
 assert.match(context.state().audit[0].detail,/85.00 → C\$ 80.00/)
 const edit={value:'82',oldValue:'80',source:{getId:()=>'source'},range:{getSheet:()=>sh,getRow:()=>8,getLastRow:()=>8,getColumn:()=>22,getLastColumn:()=>22}}
 sh.rows[7][21]=82
 context.editar151(edit)
 context.editar151(edit)
 assert.equal(log.length,3)
 assert.equal(context.state().cfg.price,8200)
 assert.deepEqual(Array.from(context.state().events,v=>v.c),[10250,10625,50000])
 assert.equal(sh.rows[86][21],82)
 assert.throws(save,/sincroniza/)
 push({close:{start,end:'2027-01-10'}})
 assert.throws(()=>context.change(context.state(),'jefe',{...r,priceBefore:8200}),/cerrada/)
 console.log('OK tarifas en ambos sentidos, 80 filas, auditoría, cierres e históricos intactos')
}
