const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const props={},logs=[]
const ctx={PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k],setProperty:(k,v)=>props[k]=v})},
 SpreadsheetApp:{flush(){},openById:()=>({getSheetByName:()=>({getLastRow:()=>logs.length+1,getRange:()=>({setValues:a=>logs.push(...a)})})})},
 Utilities:{getUuid:()=>require('crypto').randomUUID(),formatDate:()=>'2026-12-19'}}
vm.runInNewContext(fs.readFileSync('Finca.gs','utf8'),ctx)
const users=Array.from({length:43},(_,i)=>({name:'N'+i,id:'cafe'+i,days:Array(14).fill(0),history:[0,0,0],position:i}))
const d={users,baseline:users.map(u=>u.days.slice(1,13)),events:[],closes:[],cfg:{price:8500}}
for(const week of [null,'2026-12-14']){
 const cells=users.map(u=>week?[u.id,u.name,...Array(6).fill(0)]:['','',u.name,'','',...Array(13).fill(0)])
 const sh={getName:()=>week||'Hoja1',getSheetId:()=>week||1,getRange:(r,c)=>({
  getValues:()=>cells,getFormulas:()=>cells.map(a=>a.map(()=>'')),getFormula:()=>'',
  getValue:()=>cells[r-(week?2:8)][c-1],setValue:v=>cells[r-(week?2:8)][c-1]=v})}
 if(week)props['grid'+week]=JSON.stringify(users.map(()=>Array(6).fill(0)))
 const sync=()=>ctx.mirror130(sh,users,d,week)
 const col=week?2:5
 const set=q=>{if(week)d.events=[{type:'Corte',status:'Confirmado',q,price:8500,date:week,id:users[0].id,key:'original'}];else users[0].days[1]=q}
 set(1.25);sync();assert.equal(cells[0][col],1.25)
 cells[0][col]=3.5;sync()
 const x=JSON.parse(logs.at(-1)[4]);assert.equal(week?x.event.q:x.users[0].days[1],3.5)
 set(4);cells[0][col]=5;assert.throws(sync);assert.equal(cells[0][col],5)
}
console.log('OK Hoja1 y semana, ida, vuelta y conflicto')
const anchor='2026-12-14'
d.calendar={starts:[null,null,null,null,anchor,'2026-12-21']}
assert.equal(ctx.cycle140('2026-12-27',anchor),anchor)
assert.equal(ctx.cycle140('2027-01-10',anchor),'2026-12-28')
assert.equal(ctx.cycle140('2027-01-11',anchor),'2027-01-11')
assert.equal(ctx.historyDate140(d,4),'2026-12-17')
assert.equal(ctx.historyDate140(d,7),'2026-12-21')
const grid=users.map(u=>['','',u.name,'','',...Array(13).fill('')])
const sheet={getSheetId:()=>99,getName:()=> 'Prueba',getRange:(r,c)=>({
 getValues:()=>grid,getFormulas:()=>grid.map(row=>row.map(()=>'')),getFormula:()=>'',
 getValue:()=>grid[r-8][c-1],setValue:v=>grid[r-8][c-1]=v})}
d.events=[]
for(const u of users)u.days.fill(0)
users[0].days.fill(5,4,7)
props.grid99=JSON.stringify(users.map(u=>u.days.slice(1,13)))
ctx.mirror130(sheet,users,d,null)
assert.deepEqual(users[0].days.slice(4,7),[0,0,0])
assert.deepEqual(grid[0].slice(8,11),['','',''])
ctx.Utilities.formatDate=()=>'2027-01-09'
d.events=[{id:users[0].id,date:'2027-01-04',type:'Corte',status:'Confirmado',q:2.25,price:8500}]
d.teams={'2026-12-28':[users[0].id,users[1].id]}
grid[1][10]=3.75
ctx.mirror130(sheet,users,d,'2026-12-28',true)
assert.equal(grid[0][12],2.25)
assert.equal(JSON.parse(logs.at(-1)[4]).event.date,'2027-01-02')
console.log('OK ceros, lunes, quincena y cambio de año')
const extra={id:'cafe080',name:'Prueba',hash:'hash',periods:['2026-12-14']}
d.users.push(extra)
const joined=ctx.change(d,'jefe',{op:'join',target:extra.id})
Object.assign(extra,joined.users[0])
assert.equal(extra.hash,'hash')
assert.equal(extra.periods.join(','),'2026-12-14,2026-12-28')
assert.throws(()=>ctx.change(d,users[0].id,{op:'join',target:extra.id}))
assert.throws(()=>ctx.change(d,'jefe',{op:'fast',date:'2027-01-04',list:[{id:extra.id,before:4,q:2,price:8500}]}))
const fast=ctx.change(d,'jefe',{op:'fast',date:'2027-01-04',key:'abc',list:[{id:extra.id,before:0,q:2.25,price:8500}]})
d.events.push(...fast.events)
let tab
const cells=Array.from({length:10},()=>Array(21).fill(''))
const ss={getSheetByName:()=>tab,insertSheet:name=>tab={
 getName:()=>name,getSheetId:()=>200,getLastRow:()=>cells[7][0]?8:7,setFrozenRows(){},setColumnWidth(){},
 getRange:(r,c,n=1,w=1)=>({
 setValues(v){if(typeof r==='number')cells[r-1].splice(c-1,v[0].length,...v[0]);return this},setFormula(){},setBackground(){return this},setFontColor(){},
 getValues:()=>cells.slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+w)),getFormulas:()=>[Array(w).fill('')],
 getFormula:()=>'',getValue:()=>cells[r-1][c-1],setValue:q=>cells[r-1][c-1]=q
 })}}
ctx.extras150(ss,d,'2026-12-28')
assert.equal(cells[7][12],2.25)
cells[7][12]=4.5
ctx.extras150(ss,d,'2026-12-28')
assert.equal(JSON.parse(logs.at(-1)[4]).event.q,4.5)
console.log('OK reincorporación, recuento y sincronización de altas')
props.source130='test'
let edits=0
ctx.sync130=()=>edits++
function edit(name,row,col,last=col){
 ctx.editar151({source:{getId:()=>props.source130},range:{getSheet:()=>({getName:()=>name}),getColumn:()=>col,getLastColumn:()=>last,getRow:()=>row,getLastRow:()=>row}})
}
for(let r=8;r<=50;r++)for(let c=6;c<=18;c++)edit('Hoja1',r,c)
assert.equal(edits,516)
edit('Hoja1',52,6);edit('Hoja1',8,21);edit('Otra',8,6)
assert.equal(edits,516)
edit('Hoja1',10,4,18);edit('Altas 2026-12-07',8,16);edit('Quincena 2026-12-21',8,6)
assert.equal(edits,519)
console.log('OK edición de 516 celdas, pegado, altas y quincenas')
// Migración de una plantilla sin producción y orden distinto del registro.
const start170='2026-12-28'
const table=Array.from({length:43},(_,i)=>['','',users[i].name,1,...Array(23).fill('')])
const sh170={getLastRow:()=>51,getName:()=> 'Quincena '+start170,getSheetId:()=>170,getRange:(r,c,n,w)=>({
 getValues:()=>w===1?[...table.map(row=>[row[2]]),['TOTALES']]:table.slice(0,n).map(row=>row.slice(c-1,c-1+w)),
 getFormulas:()=>table.map(row=>row.map(()=>'')),getFormula:()=>'',
 setValues:a=>a.forEach((row,i)=>table[r-8+i].splice(c-1,w,...row)),
 getValue:()=>table[r-8][c-1],setValue:q=>table[r-8][c-1]=q
})}
props.grid170=JSON.stringify(table.map(()=>Array(12).fill(0)))
const d170={...d,events:[],teams:{[start170]:[]}}
const sync170=()=>ctx.syncTeam170({getSheetByName:()=>null},sh170,users,d170,start170)
sync170()
assert.ok(table.every(row=>row[2]===''&&row[3]===''))
d170.teams[start170].push(users[7].id,users[2].id)
sync170()
assert.equal(table[0][2],users[7].name)
assert.equal(table[1][2],users[2].name)
table[1][5]=1.25
sync170()
assert.equal(JSON.parse(logs.at(-1)[4]).event.id,users[2].id)
assert.throws(()=>ctx.change(d170,'jefe',{op:'correct',target:users[4].id,date:start170,q:1,before:0,price:8500}))
table[2][5]=2
assert.throws(sync170)
assert.equal(table[2][5],2)
console.log('OK quincena vacía, orden, edición y protección de filas sin asignar')
// Vincular una pestaña ya llena no debe crear otra ni duplicar cortes.
props.book='base'
props.source130='source'
const monday='2026-12-28'
const sample=users.slice(0,36)
const d171={...d,manual:[],calendar:{starts:['','','','','2026-12-07','2026-12-14']},events:sample.map((u,i)=>({id:u.id,date:monday,type:'Corte',status:'Confirmado',q:i?10:11}))}
const matrix=Array.from({length:43},(_,i)=>[sample[i]?.name||'',1,'',sample[i]?d171.events[i].q:'',...Array(12).fill('')])
const tab171={getName:()=>'Quincena '+monday,getLastRow:()=>51,getSheetId:()=>171,getRange:(r,c,n,w)=>({getValues:()=>w===1?[...matrix.map(row=>[row[0]]),['TOTALES']]:matrix,getFormulas:()=>matrix.map(r=>r.map(()=>''))})}
ctx.PropertiesService.getScriptProperties=()=>({getProperty:k=>props[k],setProperty:(k,v)=>props[k]=v,deleteProperty:k=>delete props[k]})
ctx.SpreadsheetApp.openById=()=>({getSheetByName:name=>name==='Quincena '+monday?tab171:null,insertSheet(){throw Error('Creación indebida')}})
const req={op:'period171',start:monday}
assert.throws(()=>ctx.change(d171,'cafe001',req))
assert.throws(()=>ctx.change(d171,'jefe',{...req,create:true}))
assert.throws(()=>ctx.change(d171,'jefe',{...req,start:'2026-12-21'}))
matrix[0][3]=12
assert.throws(()=>ctx.change(d171,'jefe',req))
assert.equal(props.period171,undefined)
matrix[0][3]=11
const link=ctx.change(d171,'jefe',req)
assert.equal(link.period171.ids.length,36)
assert.equal(JSON.parse(props.grid171).flat().reduce((a,b)=>a+b,0),361)
d171.manual.push(monday)
assert.equal(ctx.selected171(d171,'2027-01-05'),monday)
assert.equal(ctx.active171(d171,'2027-01-11'),undefined)
assert.throws(()=>ctx.change(d171,'jefe',{...req,start:'2027-01-04'}))
console.log('OK vínculo, conflictos, permisos, cambio de año y fin sin apertura automática')
const data181=Array.from({length:43},()=>Array(27).fill(''))
data181[0][2]='N0';data181[1][2]='N1'
data181[0][5]=3.5;data181[0][23]=45;data181[0][21]=85;data181[1][21]=90
const ref181=Array.from({length:43},()=>Array(12).fill(0))
ref181[0][0]=3.5
props.members181=JSON.stringify(['cafe0','cafe1'])
props.grid181=JSON.stringify(ref181)
const sheet181={getSheetId:()=>181,getName:()=>monday,getRange:()=>({
 getValues:()=>data181.map(r=>r.slice()),getFormulas:()=>data181.map((r,i)=>r.map((v,j)=>j===11?'=SUM(E'+(8+i)+':K'+(8+i)+')':'')),
 setValues:rows=>data181.splice(0,43,...rows)
})}
const align=ids=>ctx.align181({getSheetByName:()=>null},sheet181,d,monday,ids)
data181[0][5]=7
assert.throws(()=>align(['cafe1','cafe0']))
data181[0][5]=3.5
align(['cafe1','cafe0'])
assert.equal(data181[1][5],3.5)
assert.equal(data181[1][23],45)
assert.equal(data181[0][21],90)
assert.equal(data181[0][11],'=SUM(E8:K8)')
assert.equal(JSON.parse(props.grid181)[1][0],3.5)
align(['cafe0'])
assert.equal(data181[0][23],45)
assert.equal(data181[1][2],'')
assert.throws(()=>align([]))
assert.throws(()=>ctx.change(d171,'cafe001',{op:'list181',start:monday,step:0}))
assert.throws(()=>ctx.deputyChange(d171,{op:'list181',start:monday,step:0}))
console.log('OK orden, retiros, fórmulas, adelantos, permisos y conflictos')

// Las cuentas trabajadoras de clientes antiguos tampoco pueden enviar cortes.
for (const review of [false,true]){
 const plan={users:[{id:'cafe001'}],events:[],closes:[],cfg:{price:8500,min:100,max:50000,limit:2,review}}
 const worker='cafe001'
 const cut={op:'record',type:'Corte',target:worker,q:5,date:'2026-12-19',price:8500}
 for(const op of ['record','correct','daily','fast','decide','replace','settings']){
  assert.throws(()=>ctx.change(plan,worker,{...cut,op}),/Solo el jefe/)
 }
 const request=ctx.change(plan,worker,{...cut,type:'Adelanto',c:500,note:'Transporte',target:'cafe002'})
 assert.equal(request.event.q,0)
 assert.equal(request.event.id,worker)
 assert.equal(request.event.status,'Pendiente')
 assert.equal(plan.events.length,0)
}
console.log('OK trabajador sin registro de cortes, con adelanto propio y sin modificar el saldo')
