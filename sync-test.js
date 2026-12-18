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
