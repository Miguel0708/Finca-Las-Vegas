// Script vinculado a una hoja privada. V8, zona horaria de Nicaragua.
const adminLogin='Miguel R'
const props=()=>PropertiesService.getScriptProperties()
const uuid=()=>Utilities.getUuid().replace(/-/g,'')
const sign=s=>Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s,props().getProperty('secret')))
const today=()=>Utilities.formatDate(new Date(),'America/Managua','yyyy-MM-dd')
function check(ok,msg){if(!ok)throw new Error('!'+(msg||'Datos inválidos'))}
function book(){return SpreadsheetApp.openById(props().getProperty('book'))}
function onOpen(){SpreadsheetApp.getUi().createMenu('Finca').addItem('Preparar nube','instalar').addItem('Actualizar informes','informes').addItem('Respaldo ahora','respaldo').addItem('Vincular 26-27','vincular130').addItem('Activar lectura al editar 26-27','activar151').addItem('Sincronizar 26-27','sync130').addItem('Leer Hoja1 sin escribir en 26-27','leer140').addItem('Fechas de cosecha','calendario131').addToUi()}
function instalar(){
 const ss=SpreadsheetApp.getActive(),p=props(),ui=SpreadsheetApp.getUi()
 if(!p.getProperty('book')){
  if(ss.getSheets().some(sh=>sh.getLastRow()>0||['Registro','Usuarios','Cortes','Adelantos','Descuentos','Pagos','Planillas','Auditoría','Configuración'].includes(sh.getName())))throw Error('Utiliza una hoja nueva y vacía')
  ss.insertSheet('Registro').appendRow(['UTC','Actor','Acción','Referencia','Cambio interno • no editar']).setFrozenRows(1)
  p.setProperties({book:ss.getId(),secret:uuid()+uuid(),activation:uuid(),folder:DriveApp.createFolder('Respaldos privados · Finca Las Vegas').getId()})
 }
 check(ss.getId()===p.getProperty('book'))
 for(const [fn,h] of [['respaldo',2],['informes',null]]){
  if(ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()===fn))continue
  const t=ScriptApp.newTrigger(fn).timeBased()
  if(h)t.everyDays(1).atHour(h).inTimezone('America/Managua').create()
  else t.everyHours(1).create()
 }
 informes()
 ui.alert(p.getProperty('activation')?'Código de activación privado para jefe (un uso)\n'+p.getProperty('activation'):'Nube preparada. El jefe ya está registrado.')
}
function respaldo(){
 const p=props(),folder=DriveApp.getFolderById(p.getProperty('folder'))
 DriveApp.getFileById(p.getProperty('book')).makeCopy('Finca '+new Date().toISOString(),folder)
}
function addMember170(d,start,id){
 const team=d.teams[start]||(d.teams[start]=[])
 if(!team.includes(id))team.push(id)
}
function state(){
 const sheet=book().getSheetByName('Registro'),n=sheet.getLastRow()-1
 const d={retired:{},manual:[],teams:{},lots:{},users:[],events:[],closes:[],audit:[],keys:new Set(),cfg:{price:8500,min:100,max:50000,limit:2,review:true},version:n}
 for(const [time,actor,op,key,json] of n?sheet.getRange(2,1,n,5).getValues():[]){
  const x=JSON.parse(json)
  d.keys.add(key)
  if(x.period171){
   const {start,ids}=x.period171
   d.manual.push(start)
   d.teams[start]=ids
   const prior=date130(start,-7)
   if(!d.manual.includes(prior)&&!(d.events.some(e=>e.type==='Corte'&&e.date>=prior&&e.date<start)))delete d.teams[prior]
  }
  if(x.list181){
   const {start,active,retired}=x.list181
   d.teams[start]=active
   d.retired[start]=retired
  }
  for(const u of x.users||[])for(const start of u.periods||[]){
   if(d.manual.length&&!d.manual.includes(start))continue
   if(d.retired[start]&&d.users.some(v=>v.id===u.id))continue
   addMember170(d,start,u.id)
  }
  if(d.calendar)for(const e of [...(x.events||[]),x.event]){
   if(e&&e.type==='Corte'&&e.status==='Confirmado'){
    const start=selected171(d,e.date)
    if(!d.retired[start]?.includes(e.id))addMember170(d,start,e.id)
   }
  }
  for(const u of x.users||[]){const old=d.users.find(v=>v.id===u.id);if(old)Object.assign(old,u);else d.users.push(u)}
  if(x.deputy)d.deputy=x.deputy
  if(x.calendar)d.calendar=x.calendar
  if(x.roster){d.baseline=x.users.filter(u=>u.days).map(u=>u.days.slice(1,13));d.roster=true;d.priorOther=x.priorOther}
  if(x.replaceKeys)d.events=d.events.filter(e=>!x.replaceKeys.includes(e.key))
  if(x.events)d.events.unshift(...x.events)
  if(x.lot)d.lots[x.lot.ref]=x.lot.qq
  if(x.event){const e=d.events.find(v=>v.key===x.event.key);if(e)Object.assign(e,x.event);else d.events.unshift(x.event)}
  if(x.cfg)d.cfg=x.cfg
  if(x.close)d.closes.unshift(x.close)
  d.audit.unshift({time:String(time),actor,op,kind:x.event?x.event.type:'',target:x.events?x.events.map(e=>e.id).join(', '):x.lot?x.lot.ref:x.event?x.event.id:x.users?x.users.map(u=>u.id).join(', '):'',key})
 }
 return d
}
function informes(){
 const d=state(),ss=book()
 function put(name,header,rows){
  const sh=ss.getSheetByName(name)||ss.insertSheet(name)
  sh.clearContents()
  sh.getRange(1,1,rows.length+1,header.length).setValues([header,...rows].map(r=>r.map(v=>typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v)))
  sh.getRange(1,1,1,header.length).setBackground('#123c31').setFontColor('white').setFontWeight('bold')
  sh.setFrozenRows(1);sh.autoResizeColumns(1,header.length)
 }
 put('Usuarios',['Usuario','Nombre','Estado','Octubre','Noviembre','Sin fecha'],ordered130(d).map(u=>[u.id==='jefe'?adminLogin:u.id,u.id==='jefe'?adminLogin:u.name,u.off?'Inactivo':u.temp?'Temporal':'Activo',...(u.history||['','',''])]))
 for(const t of ['Corte','Adelanto','Descuento','Pago'])put(t+'s',['Fecha','Usuario','Latas','C$ por lata','C$ importe','Estado','Motivo','Respuesta','Referencia'],d.events.filter(e=>e.type===t).map(e=>[e.date,e.id,e.q||'',e.price/100,e.c/100,e.status,e.note,e.reply||'',e.key]))
 put('Configuración',['C$ por lata','Mínimo C$','Máximo C$','Solicitudes','Revisión'],[[d.cfg.price/100,d.cfg.min/100,d.cfg.max/100,d.cfg.limit,d.cfg.review]])
 put('Planillas',['Desde','Hasta','Usuario','Latas','Bruto C$','Adelantos','Descuentos','Pagos','Neto período'],d.closes.flatMap(c=>c.lines.map(l=>[c.start,c.end,l.id,l.q,l.gross/100,l.advance/100,l.discount/100,l.paid/100,l.net/100])))
 put('Auditoría',['Fecha UTC','Usuario','Operación','Afectado','Referencia'],d.audit.map(a=>[a.time,a.actor,a.op,a.target,a.key]))
}
function periodKey(s,d){if(d.calendar&&s>=d.calendar.starts[4])return selected171(d,s);return s.slice(0,7)+(Number(s.slice(-2))<=15?'A':'B')}
function balance(events,id){
 const l={id,q:0,gross:0,advance:0,discount:0,paid:0}
 for(const e of events)if(e.id===id&&e.status==='Confirmado'){
 l.q+=e.q;l[({Corte:'gross',Adelanto:'advance',Descuento:'discount',Pago:'paid'})[e.type]]+=e.c}
 l.net=l.gross-l.advance-l.discount-l.paid;return l
}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().startsWith(s)}
function trim(s){check(typeof s==='string'&&s.trim()&&s.length<=140);return s.trim()}
function proof(p){check(typeof p==='string'&&/^[A-Za-z0-9+/]{43}=$/.test(p));return sign('clave:'+p)}
function change(d,a,r,fromSheet=false){
 const admin=a==='jefe',now=today(),cfg=d.cfg,find=id=>d.users.find(u=>u.id===id),money=n=>Number.isSafeInteger(n)&&n>0&&n<=1e9
 const open=date=>check(!d.closes.some(c=>date>=c.start&&date<=c.end),'Período cerrado')
 if(d.manual&&d.calendar&&now>=date130(d.calendar.starts[4],14)&&(r.op==='join'||r.op==='issue'&&!r.target))check(active171(d,now),'Inicia la nueva quincena en Ajustes')
 const make=(name,i)=>({name:trim(name),id:'cafe'+String(d.users.length+i).padStart(3,'0'),off:true})
 if(d.calendar&&validDate(r.date)&&(r.op==='daily'||r.op==='record'&&r.type==='Corte'||r.op==='correct'&&!Number.isInteger(r.col)))check(!d.calendar.starts.includes(monday130(r.date))||r.op!=='daily'&&d.calendar.starts.indexOf(monday130(r.date))>=4&&find(r.op==='record'?a:r.target)?.position==null,'Semana importada. Edita la celda en Semana para evitar duplicados.')
 if(d.calendar&&validDate(r.date)&&(r.op==='record'&&r.type==='Corte'||r.op==='correct'&&!Number.isInteger(r.col)||r.op==='daily')){
  if(d.manual&&r.date>=date130(d.calendar.starts[4],14))check(active171(d,r.date),'El jefe debe iniciar esa quincena en Ajustes')
  const targets=r.op==='daily'?r.list.map(t=>find(t.id)):[find(r.op==='record'?a:r.target)]
  for(const u of targets)if(r.date>=date130(d.calendar.starts[4],14))check(u&&(d.teams?.[selected171(d,r.date)]?.includes(u.id)||(!d.manual&&u.periods?.includes(selected171(d,r.date)))),'Agrega al trabajador a esta quincena primero.')
 }
 if(r.op==='password'){const u=find(a),hash=proof(r.pass);check(hash!==u.hash,'Elige otra contraseña');return {users:[{...u,hash,temp:false,rev:uuid()}]}}
 if(r.op==='record'){
  const t=r.type,u=admin?find(r.target):find(a)
  check(u&&u.id!=='jefe'&&(admin?['Pago','Descuento']:['Corte','Adelanto']).includes(t))
  let e={id:u.id,type:t,key:r.key,q:0,c:r.c,date:now,price:0,note:'',status:'Confirmado'}
  if(t==='Corte'){
   check(validDate(r.date)&&r.date<=now&&Date.parse(now)-Date.parse(r.date)<=30*86400000,'Fecha fuera de rango')
   check(Number.isInteger(r.q*4)&&typeof r.q==='number'&&r.q>0&&r.q<=1000)
   check(r.price===cfg.price,'Cambió la tarifa. Consulta al jefe antes de reenviar.')
   check(!d.events.some(e=>e.daily&&e.id===a&&e.date===r.date),'El jefe ya registró tu jornada. Consulta el resumen.')
   e.q=r.q;e.date=r.date;e.price=cfg.price;e.c=Math.round(e.q*cfg.price);if(cfg.review)e.status='Pendiente'
  }else{
   e.note=trim(r.note)
   if(admin)check(e.c<=balance(d.events,u.id).net,'Saldo insuficiente')
   else{
    check(e.c>=cfg.min&&e.c<=cfg.max&&d.events.filter(v=>v.id===a&&v.type===t&&v.status!=='Rechazado'&&periodKey(v.requested||v.date,d)===periodKey(now,d)).length<cfg.limit,'Límite de adelantos')
    e.status='Pendiente';e.requested=now
   }
  }
  open(e.date);check(money(e.c));return {event:e}
 }
 check(admin,'Acceso denegado')
 if(r.op==='fast'){
  check(validDate(r.date)&&r.date<=now&&new Date(r.date).getUTCDay()!==0&&Array.isArray(r.list)&&r.list.length&&r.list.length<=150)
  check(new Set(r.list.map(t=>t.id)).size===r.list.length)
  const k=d.calendar?d.calendar.starts.indexOf(monday130(r.date)):-1
  check(k<0||k>=4,'Período de consulta')
  const users=[],events=[],replaceKeys=[]
  for(const t of r.list){
   const u=find(t.id)
   check(u&&!u.hidden&&u.id!=='jefe')
   const col=k>=4&&u.days?(k-4)*6+new Date(r.date).getUTCDay():null
   const z=change(d,a,{op:'correct',target:t.id,col,date:r.date,before:t.before,q:t.q,price:t.price,key:r.key+'-'+t.id})
   if(z.users)users.push(...z.users)
   if(z.event){events.push(z.event);replaceKeys.push(...z.replaceKeys)}
  }
  return {users,events,replaceKeys}
 }
 if(r.op==='list181')return editList181(d,r)
 if(r.op==='period171')return open171(d,r)
 if(r.op==='join'){
  const u=find(r.target)
  check(u&&u.id!=='jefe'&&!u.hidden&&d.calendar)
  const start=selected171(d,now)
  const list181=d.retired?.[start]?{start,active:[...new Set([...d.teams[start],u.id])],retired:d.retired[start].filter(id=>id!==u.id)}:undefined
  return {list181,users:[{id:u.id,off:u.hash?false:u.off,rev:u.off?uuid():u.rev,periods:[...new Set([...(u.periods||[]),start])]}]}
 }
 if(r.op==='replace'){
  check(Array.isArray(r.rows)&&r.rows.length===43&&r.confirm===true,'Selecciona Cosecha130.json')
  check(!d.roster,'El equipo de Hoja1 ya está instalado')
  let n=0
  const users=r.rows.map((row,i)=>{
   check(Array.isArray(row)&&row.length===6)
   const [name,b,c,h,persons,days]=row
   check(Array.isArray(days)&&days.length===14&&[b,c,h,...days].every(q=>typeof q==='number'&&Number.isInteger(q*4)&&q>=0&&q<1e6)&&days.reduce((a,b)=>a+b,0)===h&&Number.isInteger(persons)&&persons>=0)
   const old=d.users.find(u=>u.name.trim().toLowerCase()===trim(name).toLowerCase())
   check(old?old.id!=='jefe':!d.users.some(u=>u.history),'Verifica el nombre antes de reemplazar: '+trim(name))
   return {...(old?{id:old.id}:make(name,n++)),history:[b,c,h],persons,days,position:i,hidden:false}
  })
  check(new Set(users.map(u=>u.id)).size===43&&new Set(r.rows.map(v=>v[0].trim().toLowerCase())).size===43)
  const extras=d.users.filter(u=>u.history&&!users.some(v=>v.id===u.id))
  check(extras.every(u=>!u.history[2]),'Hay otra ficha con producción en Hoja1. Revisa los nombres.')
  for(const u of extras)users.push({id:u.id,hidden:true,history:null,days:null,off:true,rev:uuid()})
  check(typeof r.priorOther==='number'&&Number.isInteger(r.priorOther*4)&&r.priorOther>=0)
  return {users,roster:true,priorOther:r.priorOther}
 }
 if(r.op==='correct'){
  const u=find(r.target),q=r.q
  check(u&&!u.hidden&&u.id!=='jefe'&&typeof q==='number'&&Number.isInteger(q*4)&&q>=0&&q<=1000,'Usa cuartos de lata')
  if(Number.isInteger(r.col)){
   check(u.days&&[1,2,3,4,5,6,7,8,9,10,11,12].includes(r.col)&&u.days[r.col]===r.before,'Dato cambiado. Sincroniza.')
   const date=historyDate140(d,r.col)
   if(date){check(date<=now||q===0||fromSheet,'No se permiten cortes futuros');open(date)}
   const days=u.days.slice();days[r.col]=q
   return {users:[{id:u.id,days,history:[u.history[0],u.history[1],days.reduce((a,b)=>a+b,0)]}],col:r.col,before:r.before}
  }
  check(validDate(r.date)&&r.date<=now,'Fecha inválida o futura');open(r.date)
  const old=d.events.filter(e=>e.id===u.id&&e.date===r.date&&e.type==='Corte'&&e.status!=='Rechazado'&&e.status!=='Corregido')
  check(old.every(e=>e.status==='Confirmado'),'Resuelve los cortes pendientes primero')
  check(old.reduce((n,e)=>n+e.q,0)===r.before,'La cantidad cambió. Sincroniza.')
  const price=old.length?old[0].price:cfg.price
  check(old.every(e=>e.price===price)&&price===r.price,'Tarifas distintas. Revisa la jornada.')
  const c=Math.round(q*price);check(!q||money(c))
  return {replaceKeys:old.map(e=>e.key),before:r.before,event:{id:u.id,date:r.date,type:'Corte',key:r.key,q,c,price,note:'Total diario corregido',status:'Confirmado',daily:true}}
 }
 if(r.op==='archive'){
  check(!d.users.some(u=>u.days)&&Array.isArray(r.rows)&&r.rows.length>0&&r.rows.length<=150,'Detalle ya importado o inválido')
  let n=0
  const users=r.rows.map(row=>{
   check(Array.isArray(row)&&row.length===6)
   const [name,b,c,h,persons,days]=row,history=[b,c,h]
   check(Array.isArray(days)&&days.length===14&&[...history,...days].every(q=>typeof q==='number'&&Number.isInteger(q*4)&&q>=0&&q<1e6)&&days.reduce((a,b)=>a+b,0)===h&&Number.isInteger(persons)&&persons>=0)
   const old=d.users.find(u=>u.name.toLowerCase()===trim(name).toLowerCase())
   check(!old||old.id!=='jefe'&&(!old.history||JSON.stringify(old.history)===JSON.stringify(history)),'Revisa el historial de '+trim(name))
   check(old||!d.users.some(u=>u.history),'Nombre sin coincidencia. Revisa '+trim(name)+' antes de importar.')
   return {...(old?{id:old.id}:make(name,n++)),history,persons,days}
  })
  check(new Set(users.map(u=>u.id)).size===users.length&&new Set(r.rows.map(v=>v[0].trim().toLowerCase())).size===users.length,'Nombres repetidos')
  return {users}
 }
 if(r.op==='daily'){
  check(validDate(r.date)&&r.date<=now&&Array.isArray(r.list)&&r.list.length>0&&r.list.length<=100)
  open(r.date)
  check(r.price===cfg.price,'La tarifa cambió. Sincroniza primero.')
  check(new Set(r.list.map(v=>v.id)).size===r.list.length)
  const events=r.list.map(({id,q})=>{
   const u=find(id)
   check(u&&!u.hidden&&id!=='jefe'&&typeof q==='number'&&Number.isInteger(q*4)&&q>0&&q<=1000)
   check(!d.events.some(e=>e.id===id&&e.date===r.date&&e.type==='Corte'&&e.status!=='Rechazado'),'Ya hay un corte de '+u.name+' en esta fecha. Revisa antes de guardar.')
   const c=Math.round(q*cfg.price);check(money(c))
   return {id,date:r.date,type:'Corte',key:r.key+'-'+id,q,c,price:cfg.price,note:'Registro del jefe',status:'Confirmado',daily:true}
  })
  return {events}
 }
 if(r.op==='oreado'){
  check(/^lote[0-5]$/.test(r.ref)||validDate(r.ref)&&r.ref<=now)
  check(typeof r.qq==='number'&&Number.isFinite(r.qq)&&r.qq>=0&&r.qq<=1e6)
  return {lot:{ref:r.ref,qq:r.qq}}
 }
 if(r.op==='batch'){
  check(Array.isArray(r.list)&&r.list.length>0&&r.list.length<=100)
  const users=r.list.map(v=>{const u=find(v.id);check(u&&u.id!=='jefe'&&!u.hidden&&!u.hash);return {...u,hash:proof(v.pass),rev:uuid(),temp:true,off:false}})
  return {users}
 }
 if(r.op==='import'){
  check(!d.users.some(u=>u.history)&&Array.isArray(r.rows)&&r.rows.length>0&&r.rows.length<=150)
  const users=r.rows.map((v,i)=>{check(Array.isArray(v)&&v.length===4&&v.slice(1).every(n=>typeof n==='number'&&n>=0&&n<1e6&&Number.isInteger(n*4)));return {...make(v[0],i),history:v.slice(1)}})
  check(new Set([...d.users,...users].map(u=>u.name.toLowerCase())).size===d.users.length+users.length,'Hay nombres repetidos')
  return {users}
 }
 if(['issue','edit','toggle'].includes(r.op)){
  const old=find(r.target);check(old?old.id!=='jefe':r.op==='issue'&&!r.target)
  if(!old)check(r.expectedCount===d.users.length,"Actualiza el equipo e inténtalo otra vez")
  const u=old?{...old}:make(r.name,0)
  if(!old&&d.roster)check(d.calendar,'Configura Fechas de cosecha antes de agregar personal')
  if(!old&&d.calendar)u.periods=[selected171(d,now)]
  if(r.op==='edit')u.name=trim(r.name)
  check(!d.users.some(v=>v.id!==u.id&&v.name.toLowerCase()===u.name.toLowerCase()),'Nombre repetido')
  check(!u.hidden);if(r.op==='issue'){u.hash=proof(r.pass);u.off=false;u.temp=true;u.rev=uuid()}
  if(r.op==='toggle'){check(u.hash);u.off=!u.off;u.rev=uuid()}
  return {users:[u]}
 }
 if(r.op==='settings'){
  const {price,min,max,limit,review}=r
  check(money(price)&&money(min)&&money(max)&&min<=max&&Number.isInteger(limit)&&limit>=0&&limit<=100&&typeof review==='boolean')
  return {cfg:{price,min,max,limit,review}}
 }
 if(r.op==='decide'){
  const e=d.events.find(v=>v.key===r.ref)
  check(e&&e.status===r.expected&&['Pendiente','Aprobado'].includes(e.status),'Ya procesado')
  open(e.date)
  const status=r.accept===true?(e.type==='Adelanto'&&e.status==='Pendiente'?'Aprobado':'Confirmado'):'Rechazado'
  const date=status==='Confirmado'&&!e.q?now:e.date;open(date)
  return {event:{...e,date,status,reply:r.reply?trim(r.reply):''}}
 }
 if(r.op==='close'){
  const {start,end}=r
  check(validDate(start)&&validDate(end)&&start<=end&&end<=now,'Fechas inválidas')
  const rows=d.events.filter(e=>e.date>=start&&e.date<=end)
  check(rows.length&&!rows.some(e=>['Pendiente','Aprobado'].includes(e.status)),'Sin movimientos o hay pendientes')
  check(!d.closes.some(c=>c.start===start&&c.end===end),'Ya cerrado')
  return {close:{start,end,lines:[...new Set(rows.map(e=>e.id))].map(id=>balance(rows,id))}}
 }
 check(false)
}
function api(r){
 const p=props(),a=r.id,admin=a==='jefe'
 check(typeof r.op==='string'&&['list181','period171','deputy','join','fast','replace','correct','archive','daily','oreado','activate','login','ping','sync','password','batch','issue','edit','toggle','import','record','decide','settings','close'].includes(r.op))
 const d=state()
 check(typeof a==='string'&&/^(jefe|subjefe|cafe\d{3,8})$/.test(a))
 const sub=a==='subjefe'
 let u=sub?d.deputy:d.users.find(v=>v.id===a),x,expiry=Date.now()+7*86400000
 const token=(v,t)=>t+'.'+sign('sesion:'+a+':'+v.rev+':'+t)
 if(r.op==='activate'){
  check(admin&&!d.users.length&&p.getProperty('activation')&&r.activation===p.getProperty('activation'),'Activación inválida o ya realizada')
  u={id:a,name:adminLogin,rev:uuid(),hash:proof(r.pass)};x={users:[u]}
 }else if(r.op==='login'){
  const cache=CacheService.getScriptCache(),key='fail:'+a,n=Number(cache.get(key)||0)
  check(n<6,'Espera 10 minutos antes de reintentar')
  if(!u||u.off||(admin&&r.loginName!==adminLogin)||u.hash!==proof(r.pass)){cache.put(key,String(n+1),600);check(false,'Acceso denegado')}
  cache.remove(key)
 }else{
  expiry=Number(String(r.token).split('.')[0])
  check(u&&!u.off&&expiry>Date.now()&&r.token===token(u,expiry),'Sesión caducada')
  if(r.op==='ping')return {version:d.version,signal:signal(d,a)}
  check(!u.temp||r.op==='password','Cambia la contraseña')
  if(r.op!=='sync'&&!d.keys.has(r.key)){
   if(sub)x=deputyChange(d,r)
   else if(r.op==='deputy'){
    check(admin,'Acceso denegado')
    x={deputy:r.disable===true?{off:true,rev:uuid()}:{id:'subjefe',hash:proof(r.pass),rev:uuid(),temp:true,off:false}}
   }else x=change(d,a,r)
  }
 }
 if(x){
  check(typeof r.key==='string'&&/^[a-f0-9]{32}$/.test(r.key)&&JSON.stringify(x).length<48000)
  book().getSheetByName('Registro').appendRow([new Date().toISOString(),a,r.op,r.key,JSON.stringify(x)])
  SpreadsheetApp.flush()
  if(r.op==='activate')p.deleteProperty('activation')
  if(r.op==='password')u=sub?x.deputy:x.users[0]
 }
 let sheetStatus=''
 if(x&&(r.op==='list181'||r.op==='fast'||r.op==='join'||r.op==='issue'&&!r.target||r.op==='correct'||r.op==='daily'||x.event?.type==='Corte'&&x.event.status==='Confirmado')){
  try{
   check(d.calendar,'Configura Fechas de cosecha')
   run150()
   sheetStatus='26-27 actualizado'
  }catch(err){
   sheetStatus='Guardado en la base · 26-27 pendiente'
   if(admin)sheetStatus+=' · '+err.message.slice(0,160)
  }
 }
 const refresh=admin&&r.op==='sync'&&r.refreshSheet===true&&d.roster&&p.getProperty('source130')
 if(refresh){
  try{run150();sheetStatus='26-27 actualizado'}
  catch(err){sheetStatus='Revisa 26-27 · '+err.message.slice(0,180)}
 }
 if(!sheetStatus&&admin&&p.getProperty('error151'))sheetStatus='Revisa 26-27 · '+p.getProperty('error151')
 const v=x||refresh?state():d
 const out={manual:v.manual,token:token(u,expiry),id:a,temp:!!u.temp,version:v.version,signal:signal(v,a)}
 if(u.temp)return out
 out.teams=admin||sub?v.teams:Object.fromEntries(Object.entries(v.teams).filter(([s,ids])=>ids.includes(a)).map(([s])=>[s,[a]]))
 if(admin)out.retired=v.retired
 if(!admin&&!sub)for(const [s,ids] of Object.entries(v.retired))if(ids.includes(a))out.teams[s]=[a]
 if(sub){
  const users=[{id:a,name:'Subjefe'},...ordered130(v).filter(z=>z.id!=='jefe').map(({id,name,position,periods,days,hash,temp,off})=>({id,name,position,periods,days,canIssue:!hash||!!temp&&!off}))]
  const events=v.events.filter(e=>e.type==='Corte'&&e.status==='Confirmado').map(({id,date,type,status,q})=>({id,date,type,status,q}))
  return {...out,release:150,users,events,sheetStatus,calendar:v.calendar?{starts:v.calendar.starts}:null}
 }
 if(admin)out.deputyActive=!!v.deputy&&!v.deputy.off
 const users=v.users.filter(z=>admin||z.id===a).map(({hash,rev,...z})=>({...z,name:z.id==='jefe'?adminLogin:z.name,enabled:!!hash}))
 return {...out,...v.cfg,format:130,datesEnabled:true,release:150,liveSheet:true,sheetStatus,calendar:v.calendar?{starts:v.calendar.starts,other:admin?v.calendar.other:[]}:null,roster:!!v.roster,priorOther:admin?v.priorOther||0:0,lots:admin?v.lots:{},users,imported:users.some(z=>z.history),events:v.events.filter(e=>admin||e.id===a),audit:admin?v.audit.slice(0,100):[],closes:v.closes.map(c=>({...c,lines:c.lines.filter(l=>admin||l.id===a)}))}
}
function signal(d,a){
 const e=d.audit.find(x=>x.actor!==a&&(a==='jefe'||x.target.split(', ').includes(a)||['settings','close'].includes(x.op)))
 return e?e.key+'|'+(e.op==='record'?e.kind:e.op):''
}
function doPost(e){
 const lock=LockService.getScriptLock()
 let out
 try{
  check(e.postData.contents.length<60000)
  lock.waitLock(15000)
  out=api(JSON.parse(e.postData.contents))
 }catch(err){out={error:err.message.startsWith('!')?err.message.slice(1):'Servicio ocupado o sin configurar. Reintenta.',retry:!err.message.startsWith('!')}}
 finally{if(lock.hasLock())lock.releaseLock()}
 return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON)
}

function ordered130(d){
 return d.users.filter(u=>!u.hidden).sort((a,b)=>(a.id==='jefe'?-1:a.position??99999)-(b.id==='jefe'?-1:b.position??99999))
}
function date130(date,n){return new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10)}
function monday130(date){return date130(date,-((new Date(date).getUTCDay()+6)%7))}
function vincular130(){
 const ui=SpreadsheetApp.getUi(),answer=ui.prompt('Pega el enlace de Google Sheets del archivo 26-27',ui.ButtonSet.OK_CANCEL)
 if(answer.getSelectedButton()!==ui.Button.OK)return
 const match=answer.getResponseText().trim().match(/^(?:https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/)?([\w-]{20,})(?:[/?#].*)?$/)
 check(match&&match[1]!==props().getProperty('book'),'Enlace inválido')
 const ss=SpreadsheetApp.openById(match[1]),d=state()
 check(ss.getName().trim()==='26-27','Abre el archivo de Google Sheets llamado 26-27 y copia su enlace.')
 check(ss.getSheetByName('Hoja1'),'No se encontró la pestaña Hoja1 en 26-27.')
 check(d.roster,'Falta Cosecha130.json. En la app 1.3.0 entra en Cosecha, reemplaza el JSON anterior y vuelve a vincular.')
 check(!props().getProperty('source130')||props().getProperty('source130')===ss.getId(),'Ya existe otra vinculación')
 if(ui.alert('¿Sincronizar las cantidades de Hoja1 y crear semanas en 26-27? Los editores podrán cambiar cortes.',ui.ButtonSet.YES_NO)!==ui.Button.YES)return
 DriveApp.getFileById(ss.getId()).makeCopy('26-27 antes de sincronizar '+new Date().toISOString(),DriveApp.getFolderById(props().getProperty('folder')))
 props().setProperty('source130',ss.getId())
 sync130()
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='sync130'))ScriptApp.newTrigger('sync130').timeBased().everyMinutes(5).create()
 ui.alert('Vinculación lista')
}
function sync130(){
 const lock=LockService.getScriptLock();lock.waitLock(25000)
 try{run150()}
 catch(err){props().setProperty('error151',String(err.message).slice(0,180));throw err}
 finally{try{SpreadsheetApp.flush()}finally{lock.releaseLock()}}
}
// doPost ya tiene el bloqueo del script.
function run150(){
  const p=props(),source=p.getProperty('source130')
  check(source,'Falta vincular el libro. Primero completa Finca → Vincular 26-27.')
  const ss=SpreadsheetApp.openById(source),d=state()
  check(d.roster,'Falta importar Cosecha130.json desde la app.')
  const users=ordered130(d).filter(u=>u.position!=null)
  check(users.length===43)
  const sheets=ss.getSheets(),weeks=new Set()
  const anchor=d.calendar&&d.calendar.starts[4]
  if(anchor)check(date130(anchor,7)===d.calendar.starts[5],'Revisa los lunes consecutivos de Hoja1')
  for(const e of d.events)if(e.type==='Corte'&&e.status==='Confirmado')weeks.add(monday130(e.date))
  for(const s of sheets)if(/^Semana \d{4}-\d\d-\d\d$/.test(s.getName())&&p.getProperty('grid'+s.getSheetId()))weeks.add(s.getName().slice(7))
  const issues=[]
  try{mirror130(ss.getSheetByName('Hoja1'),users,d,null)}catch(e){issues.push(e.message)}
  if(anchor){
   for(const start of d.manual){
    const sh=ss.getSheetByName('Quincena '+start)
    if(!sh||p.getProperty('period'+sh.getSheetId())!==start){issues.push('Falta vincular Quincena '+start);continue}
    try{syncTeam170(ss,sh,users,d,start)}catch(e){issues.push(e.message)}
   }
   if(!d.manual.length&&today()>=date130(anchor,14))issues.push('Elige el inicio en Ajustes → Quincenas')
  }
  for(const week of weeks){
   if(anchor&&week>=anchor)continue
   if(d.calendar&&d.calendar.starts.includes(week))continue
   let sh=ss.getSheetByName('Semana '+week)
   if(!sh)continue
   try{mirror130(sh,users,d,week)}catch(e){issues.push(e.message)}
  }
  if(anchor&&ss.getSheetByName('Altas '+anchor)){
   try{extras150(ss,d,anchor)}catch(e){issues.push(e.message)}
  }
  check(!issues.length,issues.join(' · '))
  p.deleteProperty('error151')
}
function mirror130(sh,users,d,week,period=false){
 const legacy=week&&!period
 const first=legacy?2:8,range=sh.getRange(first,1,users.length,legacy?8:18),data=range.getValues(),formulas=range.getFormulas()
 const p=props(),key='grid'+sh.getSheetId(),saved=p.getProperty(key)
 check(saved||!week,'Ya existe una pestaña sin vincular. Revisa '+sh.getName())
 const last=saved?JSON.parse(saved):d.baseline.map(row=>row.slice())
 const pending=[],write=[],errors=[]
 users.forEach((u,i)=>{
  check(legacy?data[i][0]===u.id:String(data[i][2]).trim()===u.name,'Orden distinto en '+sh.getName()+' fila '+(first+i))
  last[i].forEach((base,j)=>{
   const col=legacy?3+j:6+j+(j>=6?1:0),raw=data[i][col-1],sheet=raw===''?0:raw
   const date=week?date130(week,j+(period&&j>=6?1:0)):null
   const events=week?d.events.filter(e=>e.id===u.id&&e.date===date&&e.type==='Corte'&&e.status==='Confirmado'):[]
   const app=week?events.reduce((n,e)=>n+e.q,0):u.days[j+1]
   if(period&&date>today()&&sheet!==0){errors.push(sh.getName()+' fecha futura '+date);return}
   if(sheet===app){last[i][j]=app;return}
   const at=sh.getName()+' '+String.fromCharCode(64+col)+(first+i)
   if(formulas[i][col-1]||sheet!==base&&app!==base){errors.push(at);return}
   if(sheet===base)write.push({i,j,col,app,base})
   else try{
    const r={op:'correct',key:uuid(),target:u.id,q:sheet,before:app,date,col:week?null:j+1,price:events.length?events[0].price:d.cfg.price}
    const x=change(d,'jefe',r,true)
    if(x.users)Object.assign(u,x.users[0])
    pending.push([new Date().toISOString(),'Sheets','correct',r.key,JSON.stringify(x)])
    last[i][j]=sheet
   }catch(err){errors.push(at+' '+err.message)}
  })
 })
 if(pending.length){
  const log=book().getSheetByName('Registro')
  log.getRange(log.getLastRow()+1,1,pending.length,5).setValues(pending)
 }
 for(const w of write){
  const cell=sh.getRange(first+w.i,w.col)
  if((cell.getValue()||0)!==w.base||cell.getFormula()){errors.push('Cambio simultáneo en '+sh.getName());continue}
  if(w.app===0)cell.clearContent();else cell.setValue(w.app);last[w.i][w.j]=w.app
 }
 SpreadsheetApp.flush()
 p.setProperty(key,JSON.stringify(last))
 check(!errors.length,'Revisa valores o conflicto en '+errors.join(', '))
}

// Las fechas de las columnas F y M se confirman una vez por finca.
function calendario131(){
 const ui=SpreadsheetApp.getUi(),p=props()
 check(p.getProperty('source130'),'Primero vincula 26-27.')
 const answer=ui.prompt('Calendario de Hoja1','Escribe los lunes de F7 y M7 separados por coma en formato AAAA-MM-DD, AAAA-MM-DD.',ui.ButtonSet.OK_CANCEL)
 if(answer.getSelectedButton()!==ui.Button.OK)return
 const dates=answer.getResponseText().split(',').map(s=>s.trim())
 check(dates.length===2&&dates.every(s=>validDate(s)&&monday130(s)===s)&&dates[0]<dates[1],'Indica dos lunes distintos en orden cronológico.')
 const starts=['2026-10-05','2026-10-12','2026-11-16','2026-11-23',...dates]
 check(new Set(starts).size===6,'Las semanas no pueden coincidir.')
 if(ui.alert('Confirma los lunes de las columnas F y M', 'Octubre: 5 y 12 (primer jueves con corte: 8). Noviembre: 16 y 23. Hoja1: '+dates.join(' y ')+'. ¿Aplicar estas fechas?',ui.ButtonSet.YES_NO)!==ui.Button.YES)return
 const lock=LockService.getScriptLock();lock.waitLock(25000)
 try{
  const d=state(),ss=SpreadsheetApp.openById(p.getProperty('source130'))
  check(d.roster,'Importa Cosecha130.json primero.')
  const conflict=d.events.find(e=>e.type==='Corte'&&e.status!=='Rechazado'&&starts.includes(monday130(e.date)))
  check(!conflict,'Ya hay cortes por fecha en '+(conflict||{}).date+'. Revisa la coincidencia antes de vincular.')
  for(const start of starts){
   const tab=ss.getSheetByName('Semana '+start)
   check(!tab||!tab.getRange('C2:H44').getValues().flat().some(Boolean),'Hay cantidades en Semana '+start+'. Revisa esa pestaña antes de continuar.')
  }
  const sheets=ss.getSheets()
  const blocks=['06-10 19-10 2026','16-11 29-11 2026'].map(name=>{
   const sh=sheets.find(s=>s.getName().trim().replace(/\s+/g,' ')===name)
   check(sh,'Falta la hoja '+name)
   const data=sh.getRange(8,3,sh.getLastRow()-7,19).getValues()
   const stop=data.findIndex(row=>String(row[0]).trim().toUpperCase()==='TOTALES')
   check(stop>0,'Falta TOTALES en '+name)
   return data.slice(0,stop).filter(row=>String(row[0]).trim())
  })
  const x=detalle131(d,blocks,starts)
  book().getSheetByName('Registro').appendRow([new Date().toISOString(),'jefe','calendario',uuid(),JSON.stringify(x)])
  SpreadsheetApp.flush()
 }finally{lock.releaseLock()}
 ui.alert('Calendario guardado. Pulsa Sincronizar ahora en el teléfono.')
}
function detalle131(d,blocks,starts){
 const team=ordered130(d).filter(u=>u.position!=null),other=Array(24).fill(0)
 check(team.length===43,'Revisa las fichas de Hoja1')
 const users=team.map(u=>({id:u.id,past:Array(24).fill(0)}))
 blocks.forEach((block,m)=>{
  const seen=new Set()
  for(const row of block){
   const name=String(row[0]).trim().toLowerCase()
   check(!seen.has(name),'Nombre repetido en el historial: '+name);seen.add(name)
   const i=team.findIndex(u=>u.name.trim().toLowerCase()===name)
   const days=[...row.slice(3,9),...row.slice(10,16)].map(v=>v===''?0:v)
   check(days.every(v=>typeof v==='number'&&v>=0&&Number.isInteger(v*4))&&days.reduce((a,b)=>a+b,0)===row[18],'Revisa el total diario de '+name)
   days.forEach((v,j)=>{(i<0?other:users[i].past)[12*m+j]+=v})
  }
  users.forEach((u,i)=>check(u.past.slice(12*m,12*m+12).reduce((a,b)=>a+b,0)===team[i].history[m],'El acumulado anterior difiere para '+team[i].name))
 })
 check(other.reduce((a,b)=>a+b,0)===d.priorOther,'El historial externo cambió. Revisa octubre y noviembre.')
 return {users,calendar:{starts,other}}
}

function cycle140(day,anchor){
 return date130(anchor,14*Math.floor((Date.parse(day)-Date.parse(anchor))/1209600000))
}
function historyDate140(d,col){
 return d.calendar&&date130(d.calendar.starts[col<=6?4:5],(col-1)%6)
}
function createPeriod140(ss,template,users,d,start,previous){
 const p=props(),name='Quincena '+start
 const existing=ss.getSheetByName(name)
 if(existing){
  check(p.getProperty('period'+existing.getSheetId())===start,'Pestaña no registrada: '+name+'. Verifica antes de sincronizar.')
  return existing
 }
 check(users.length===43&&template.getRange('C8:C50').getValues().every((r,i)=>String(r[0]).trim()===users[i].name),'Revisa el orden de Hoja1')
 const sh=ss.insertSheet(name,{template:template})
 sh.getRangeList(['C8:K51','M8:S51','X8:X51','AA8:AA51','F54','H54','J54','M54','O54','Q54']).clearContent()
 sh.getRange('V8:V51').setValue(d.cfg.price/100)
 sh.getRange('T53').setFormula("='"+previous.getName().replace(/'/g,"''")+"'!T53+U52")
 sh.getRange('T56').setFormula("='"+previous.getName().replace(/'/g,"''")+"'!T56+L56")
 for(let j=0;j<12;j++)sh.getRange(7,6+j+(j>=6?1:0)).setNote(date130(start,j+(j>=6?1:0)))
 SpreadsheetApp.flush()
 const id=sh.getSheetId()
 p.setProperty('grid'+id,JSON.stringify(users.map(()=>Array(12).fill(0))))
 p.setProperty('period'+id,start)
 p.setProperty('members'+id,'[]')
 return sh
}

function leer140(){
 const ui=SpreadsheetApp.getUi()
 if(ui.alert('Recargar Hoja1','Se reemplazarán en la base las cantidades de Hoja1, incluso cambios de la app sin enviar a 26-27. No se modificará el Excel. ¿Continuar?',ui.ButtonSet.YES_NO)!==ui.Button.YES)return
 const lock=LockService.getScriptLock();lock.waitLock(25000)
 try{
  const p=props(),d=state(),users=ordered130(d).filter(u=>u.position!=null)
  const sh=SpreadsheetApp.openById(p.getProperty('source130')).getSheetByName('Hoja1')
  check(users.length===43&&d.roster&&sh,'Revisa el vínculo y el equipo')
  const data=sh.getRange('A8:R50').getValues()
  const updates=users.map((u,i)=>{
   check(String(data[i][2]).trim()===u.name,'Revisa fila '+(i+8))
   const days=u.days.slice()
   for(let j=1;j<=12;j++){
    const raw=data[i][4+j+(j>6?1:0)],q=raw===''?0:raw
    check(typeof q==='number'&&Number.isInteger(q*4)&&q>=0&&q<=1000,'Cantidad inválida en fila '+(i+8))
    const date=historyDate140(d,j)
    if(date&&q!==days[j])check(!d.closes.some(c=>date>=c.start&&date<=c.end),'Período cerrado')
    days[j]=q
   }
   return {id:u.id,days,history:[u.history[0],u.history[1],days.reduce((a,b)=>a+b,0)]}
  })
  book().getSheetByName('Registro').appendRow([new Date().toISOString(),'jefe','lectura',uuid(),JSON.stringify({users:updates})])
  SpreadsheetApp.flush()
  p.setProperty('grid'+sh.getSheetId(),JSON.stringify(updates.map(u=>u.days.slice(1,13))))
 }finally{lock.releaseLock()}
 ui.alert('Hoja1 leída. Pulsa Sincronizar ahora en el teléfono.')
}

function extras150(ss,d,start,overflow=null){
 const name='Altas '+start,p=props()
 let sh=ss.getSheetByName(name)
 const extra=overflow||ordered130(d).filter(u=>u.id!=='jefe'&&u.position==null&&
  (u.periods?.includes(start)||d.events.some(e=>e.id===u.id&&e.type==='Corte'&&e.status==='Confirmado'&&cycle140(e.date,start)===start)))
 if(!extra.length&&!sh)return
 if(!sh){
  sh=ss.insertSheet(name)
  sh.getRange('A7:U7').setValues([['Usuario','','Trabajador','','','L','M','M','J','V','S','Semana 1','L','M','M','J','V','S','','Semana 2','Latas']]).setBackground('#123c31').setFontColor('white')
  sh.setFrozenRows(7);sh.setColumnWidth(3,215)
  p.setProperty('grid'+sh.getSheetId(),'[]')
 }
 const key='grid'+sh.getSheetId(),saved=p.getProperty(key)
 check(saved,'Altas sin vincular')
 const grid=JSON.parse(saved),n=grid.length
 check(sh.getLastRow()===7+n,'Revisa las filas de '+name)
 const ids=n?sh.getRange(8,1,n,1).getValues().flat():[]
 const team=ids.map(id=>extra.find(u=>u.id===id))
 check(team.every(Boolean)&&new Set(ids).size===n,'Revisa los usuarios de '+name)
 for(const u of extra.filter(u=>!ids.includes(u.id))){
  const row=8+team.length
  sh.getRange(row,1,1,3).setValues([[u.id,'',/^[=+@-]/.test(u.name)?"'"+u.name:u.name]])
  for(const [c,f] of [[12,'SUM(F'+row+':K'+row+')'],[20,'SUM(M'+row+':R'+row+')'],[21,'L'+row+'+T'+row]])sh.getRange(row,c).setFormula('='+f)
  team.push(u);grid.push(Array(12).fill(0))
 }
 if(team.length!==n)p.setProperty(key,JSON.stringify(grid))
 if(team.length)mirror130(sh,team,d,start,true)
}

function activar151(){
 const source=props().getProperty('source130')
 check(source,'Primero vincula 26-27')
 const ss=SpreadsheetApp.openById(source)
 const triggers=ScriptApp.getProjectTriggers()
 if(!triggers.some(t=>t.getHandlerFunction()==='editar151'&&t.getTriggerSourceId()===source)){
  ScriptApp.newTrigger('editar151').forSpreadsheet(ss).onEdit().create()
 }
 if(!triggers.some(t=>t.getHandlerFunction()==='sync130'))ScriptApp.newTrigger('sync130').timeBased().everyMinutes(5).create()
 SpreadsheetApp.getUi().alert('Lectura al editar activada en '+ss.getName())
}
function editar151(e){
 if(!e||!e.range||e.source.getId()!==props().getProperty('source130'))return
 const r=e.range,name=r.getSheet().getName()
 const overlaps=(a,b)=>r.getColumn()<=b&&r.getLastColumn()>=a
 if(/^Semana /.test(name)){
  if(r.getLastRow()<2||r.getRow()>44||!overlaps(3,8))return
 }else{
  if(name!=='Hoja1'&&!/^(Quincena|Altas) /.test(name))return
  if(r.getLastRow()<8||(!name.startsWith('Altas ')&&r.getRow()>50)||!(overlaps(6,11)||overlaps(13,18)))return
 }
 sync130()
}

function deputyChange(d,r){
 if(r.op==='password'){
  const hash=proof(r.pass)
  check(hash!==d.deputy.hash,'Cambia la clave temporal')
  return {deputy:{...d.deputy,hash,temp:false,rev:uuid()}}
 }
 const worker=id=>{
  const u=d.users.find(z=>z.id===id&&!z.hidden&&/^cafe[0-9]+$/.test(z.id))
  check(u,'Selecciona un trabajador')
  return u
 }
 if(r.op==='issue'){
  const u=worker(r.target)
  check(!u.hash||u.temp&&!u.off,'La clave personal solo puede restablecerla el jefe')
  return {users:[{id:u.id,hash:proof(r.pass),rev:uuid(),temp:true,off:false}]}
 }
 check(r.op==='fast'&&Array.isArray(r.list)&&r.list.length<=150,'Acceso denegado')
 check(d.calendar&&validDate(r.date)&&r.date>=selected171(d,today()),'Solo puedes editar la quincena actual')
 const list=r.list.map(({id,q,before})=>{
  worker(id)
  const old=d.events.find(e=>e.id===id&&e.date===r.date&&e.type==='Corte'&&e.status==='Confirmado')
  return {id,q,before,price:old?old.price:d.cfg.price}
 })
 return change(d,'jefe',{op:'fast',key:r.key,date:r.date,list})
}

// El orden de la quincena pertenece al registro, no a las filas de Hoja1.
function syncTeam170(ss,sh,original,d,start){
 const p=props(),id=sh.getSheetId(),key='members'+id
 const order=[...(d.teams[start]||[]),...(d.retired?.[start]||[])]
 if(d.retired?.[start])align181(ss,sh,d,start,order)
 const team=order.map(uid=>d.users.find(u=>u.id===uid&&!u.hidden))
 check(team.every(Boolean),'Revisa las fichas de '+start)
 const saved=p.getProperty(key),grid=JSON.parse(p.getProperty('grid'+id)||'null')
 check(grid&&grid.length===43,'Falta referencia de '+start)
 const rows=sh.getRange('C8:AA50').getValues()
 const names=rows.map(r=>String(r[0]).trim())
 const inputs=[2,3,4,5,6,7,8,10,11,12,13,14,15,16,21,24]
 const occupied=i=>grid[i].some(Boolean)||inputs.some(j=>rows[i][j]!==''&&rows[i][j]!==0)
 const legacyExtras=ss.getSheetByName('Altas '+start)
 if(!saved&&(rows.some((r,i)=>occupied(i))||legacyExtras)){
  // Nunca mover filas con importes de versiones anteriores.
  mirror130(sh,original,d,start,true)
  extras150(ss,d,start)
  return
 }
 const members=saved?JSON.parse(saved):[]
 const main=team.slice(0,43)
 check(members.every((uid,i)=>main[i]?.id===uid&&names[i]===main[i].name),'Orden distinto en '+sh.getName())
 for(let i=members.length;i<43;i++){
  check(!occupied(i)&&(!names[i]||(!saved&&names[i]===original[i].name)||names[i]===main[i]?.name),'Revisa '+sh.getName()+' fila '+(8+i))
 }
 if(!saved||members.length<main.length){
  const first=members.length
  const values=rows.slice(first).map((_,j)=>{
   const u=main[first+j]
   if(!u)return ['','']
   return [/^[=+@-]/.test(u.name)?"'"+u.name:u.name,u.persons||1]
  })
  if(values.length)sh.getRange(8+first,3,values.length,2).setValues(values)
  SpreadsheetApp.flush()
  p.setProperty(key,JSON.stringify(main.map(u=>u.id)))
 }
 if(main.length)mirror130(sh,main,d,start,true)
 if(team.length>43||legacyExtras)extras150(ss,d,start,team.slice(43))
}

function active171(d,date){
 return (d.manual||[]).find(s=>date>=s&&date<date130(s,14))
}
function selected171(d,date){
 return active171(d,date)||(d.manual?.length&&date>=date130(d.calendar.starts[4],14)?monday130(date):cycle140(date,d.calendar.starts[4]))
}
function open171(d,r){
 const start=r.start,anchor=d.calendar?.starts[4],last=d.manual[d.manual.length-1]
 check(anchor&&validDate(start)&&monday130(start)===start&&start<=today(),'Elige un lunes de inicio que ya haya llegado')
 check(start>=date130(last||anchor,14),'Se superpone con una quincena registrada')
 check(!d.closes.some(c=>c.start<date130(start,14)&&c.end>=start),'Ya hay planillas cerradas')
 const p=props(),ss=SpreadsheetApp.openById(p.getProperty('source130'))
 const name='Quincena '+start,sh=ss.getSheetByName(name)
 const cuts=d.events.filter(e=>e.type==='Corte'&&e.status==='Confirmado'&&e.date>=start&&e.date<date130(start,14))
 if(r.create===true){
  check(!sh&&!cuts.length&&!d.teams[start]?.length,'Ya hay datos o una pestaña. Usa Vincular existente.')
  const template=ss.getSheetByName('Hoja1'),previous=last?ss.getSheetByName('Quincena '+last):template
  check(template&&previous,'Falta plantilla o período anterior')
  createPeriod140(ss,template,ordered130(d).filter(u=>u.position!=null),d,start,previous)
  return {period171:{start,ids:[]}}
 }
 check(sh,'No se encuentra '+name+'. Revisa la fecha y el nombre.')
 const data=sh.getRange('C8:R50'),rows=data.getValues(),formulas=data.getFormulas(),ids=[]
 const grid=rows.map((row,i)=>{
  const name=String(row[0]).trim()
  const matches=d.users.filter(u=>!u.hidden&&u.id!=='jefe'&&u.name.trim()===name)
  if(name){
   check(i===ids.length&&matches.length===1&&!ids.includes(matches[0].id),'Revisa nombre u orden en C'+(i+8))
   ids.push(matches[0].id)
  }
  return Array.from({length:12},(_,j)=>{
   const col=3+j+(j>=6?1:0),date=date130(start,j+(j>=6?1:0))
   const q=row[col]===''?0:row[col]
   const app=cuts.filter(e=>e.id===ids[i]&&e.date===date).reduce((n,e)=>n+e.q,0)
   check(!formulas[i][col]&&q===app,'Diferencia en '+String.fromCharCode(67+col)+(i+8)+'. No se cambió la hoja.')
   return q
  })
 })
 check(cuts.every(e=>ids.includes(e.id)),'Faltan trabajadores con cortes en la pestaña')
 const id=sh.getSheetId()
 p.setProperty('grid'+id,JSON.stringify(grid))
 p.setProperty('members'+id,JSON.stringify(ids))
 p.setProperty('period'+id,start)
 p.deleteProperty('error151')
 return {period171:{start,ids}}
}

function editList181(d,r){
 const {start,target,step}=r
 check(d.manual.includes(start)&&[-1,0,1].includes(step),'Selecciona una quincena vinculada')
 const end=date130(start,13)
 check(!d.closes.some(c=>c.start<=end&&c.end>=start),'Planilla cerrada')
 const active=d.teams[start].slice(),retired=(d.retired[start]||[]).slice()
 const i=active.indexOf(target)
 check(i>=0&&r.order===active.join(','),'Cambió la lista. Sincroniza y revisa.')
 if(step){
  check(i+step>=0&&i+step<active.length)
  active.splice(i,1);active.splice(i+step,0,target)
 }else{
  const entries=d.events.filter(e=>e.id===target&&e.date>=start&&e.date<=end&&e.status!=='Rechazado')
  check(!entries.some(e=>e.status==='Pendiente'||e.status==='Aprobado'),'Resuelve primero las solicitudes pendientes')
  const count=entries.reduce((n,e)=>n+(e.type==='Corte'&&e.status==='Confirmado'?e.q:0),0)
  check(r.count===count,'Cambió el recuento. Sincroniza antes de quitar.')
  active.splice(i,1)
  if(count||entries.some(e=>e.c&&e.status==='Confirmado'))retired.push(target)
 }
 const source=props().getProperty('source130')
 if(source){
  const ss=SpreadsheetApp.openById(source),sh=ss.getSheetByName('Quincena '+start)
  check(sh&&props().getProperty('period'+sh.getSheetId())===start,'Comprueba la pestaña vinculada')
  align181(ss,sh,d,start,active.concat(retired),true)
 }
 return {list181:{start,active,retired,target,step}}
}

// Reordenar solo si la hoja todavía coincide con la última sincronización.
function align181(ss,sh,d,start,order,validateOnly=false){
 const p=props(),key='members'+sh.getSheetId(),main=JSON.parse(p.getProperty(key)||'null')
 check(main,'Falta vincular la quincena')
 const extra=ss.getSheetByName('Altas '+start)
 const n=extra?extra.getLastRow()-7:0
 const ids=main.concat(n?extra.getRange(8,1,n,1).getValues().flat():[])
 if(ids.every((id,i)=>id===order[i]))return
 const blocks=[],records=new Map()
 for(const [sheet,offset,size] of [[sh,0,43],[extra,43,n]]){
  if(!size)continue
  const k='grid'+sheet.getSheetId(),grid=JSON.parse(p.getProperty(k)||'null')
  check(grid?.length===size,'Revisa la vinculación de '+sheet.getName())
  const width=offset?21:27,range=sheet.getRange(8,1,size,width)
  const values=range.getValues(),formulas=range.getFormulas()
  blocks.push({sheet,offset,size,k,grid,values,formulas,range})
  for(let i=0;i<size;i++){
   const id=ids[offset+i],row=values[i],user=d.users.find(u=>u.id===id)
   const msg='Sincroniza y revisa '+sheet.getName()+' fila '+(8+i)
   check(String(row[2]).trim()===(user?.name||'')&&(!offset||row[0]===id),msg)
   grid[i].forEach((q,j)=>{
    const col=5+j+(j>=6?1:0)
    check(!formulas[i][col]&&(row[col]||0)===q,msg)
   })
   if(!id){
    check(![4,18,23,26].some(j=>row[j]||formulas[i][j]),msg)
    continue
   }
   check(!records.has(id),msg)
   const dest=order.indexOf(id)
   if(dest<0)check(!grid[i].some(Boolean),msg)
   if(!offset&&(dest<0||dest>=43))check(![4,18,23,26].some(j=>row[j]||formulas[i][j]),msg)
   records.set(id,{row,grid:grid[i],offset})
  }
 }
 const movable=[2,3,4,5,6,7,8,9,10,12,13,14,15,16,17,18,21,23,26]
 const batches=blocks.map(({sheet,offset,size,k,values,formulas,grid})=>{
  const next=values.map((old,i)=>{
   const id=order[offset+i],record=records.get(id)
   const row=old.map((v,j)=>formulas[i][j]||v)
   grid[i]=record?.grid||Array(12).fill(0)
   if(offset&&!id)return row.map(()=>'')
   if(offset)row[0]=id
   for(const j of movable){
    if(j>=row.length)continue
    check(!formulas[i][j],'Revisa las fórmulas de entrada en '+sheet.getName())
    row[j]=record?.row[j]??(j===21?d.cfg.price/100:j===3&&id?1:'')
   }
   if(id&&!record)row[2]=d.users.find(u=>u.id===id).name
   return row.map((v,j)=>!formulas[i][j]&&typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v)
  })
  return {next,k,grid:offset?grid.slice(0,Math.max(0,order.length-43)):grid}
 })
 if(validateOnly)return
 blocks.forEach(({range,values})=>check(JSON.stringify(range.getValues())===JSON.stringify(values),'Cambio simultáneo en la hoja'))
 blocks.forEach(({range},i)=>range.setValues(batches[i].next))
 SpreadsheetApp.flush()
 for(const b of batches)p.setProperty(b.k,JSON.stringify(b.grid))
 p.setProperty(key,JSON.stringify(order.slice(0,43)))
}
