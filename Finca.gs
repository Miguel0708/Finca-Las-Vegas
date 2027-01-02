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
// Un cambio explícito cubre solo la quincena manual activa. Nunca se deduce
// una tarifa de una fila al vincular, importar o sincronizar por primera vez.
function currentCuts200(d,start){
 const end=date130(start,14)
 return d.events.filter(e=>e.type==='Corte'&&e.status==='Confirmado'&&e.date>=start&&e.date<end)
}
function checkRate200(d,rate){
 const {start,before,price}=rate
 check(start&&active171(d,today())===start,'Sincroniza la quincena actual')
 check(Number.isSafeInteger(price)&&price>0&&price<=1e9,'Tarifa inválida')
 check(!d.closes.some(c=>c.start<date130(start,14)&&c.end>=start),'Hay una planilla cerrada en esta quincena')
 check(currentCuts200(d,start).every(e=>e.price===before&&Math.round(e.q*price)<=1e9),'Revisa los cortes con tarifas diferentes o importes fuera de límite')
}
function range200(sh,rate,applied=false){
 const {start,price,before,sheet}=rate
 check(sh&&props().getProperty('period'+sh.getSheetId())===start,'Vincula la quincena actual')
 const range=sh.getRange(8,22,capacity192(sh),1)
 const cells=range.getValues()
 check(range.getFormulas().every(([f])=>!f),'Hay fórmulas en V. No se reemplazaron.')
 check(cells.every(([v],i)=>v===price/100&&(applied||sheet&&i===0)||!(sheet&&i===0)&&(v===before/100||v==='')),'Revisa las tarifas en V. Usa solo V8 para cambiar el precio general.')
 return range
}
function rateSheet200(start){
 return SpreadsheetApp.openById(props().getProperty('source130')).getSheetByName('Quincena '+start)
}
function applyRate200(sh,d){
 const rate=d.rate200
 if(!rate||rate.start!==active171(d,today()))return
 const p=props(),key='applied200.'+sh.getSheetId()
 if(p.getProperty(key)===rate.key)return
 checkRate200(d,{...rate,before:rate.price})
 const range=range200(sh,rate,true)
 range.setValue(rate.price/100)
 SpreadsheetApp.flush()
 check(range.getValues().every(([v])=>v===rate.price/100),'Verifica la columna V')
 p.setProperty(key,rate.key)
}
function editRate200(e){
 const lock=LockService.getScriptLock();lock.waitLock(25000)
 try{
  const sh=e.range.getSheet(),start=sh.getName().slice(9),d=state()
  if(start!==active171(d,today()))return
  const price=Math.round(Number(e.value)*100),before=d.cfg.price
  if(price===before)return
  check(Number(e.oldValue)===before/100&&Number(e.value)===price/100,'V8 cambió o tiene más de dos decimales. Comprueba la tarifa anterior.')
  const rate200={start,before,price,sheet:true,key:uuid()}
  checkRate200(d,rate200)
  range200(sh,rate200)
  const x={cfg:{...d.cfg,price},rate200}
  book().getSheetByName('Registro').appendRow([new Date().toISOString(),'26-27','settings',rate200.key,JSON.stringify(x)])
  SpreadsheetApp.flush()
  applyRate200(sh,state())
 }catch(err){props().setProperty('error151',String(err.message).slice(0,180));throw err}
 finally{lock.releaseLock()}
}
function detail200(d,x){
 const money=c=>'C$ '+(c/100).toFixed(2)
 if(x.cfg){
  const info=[]
  if(x.cfg.price!==d.cfg.price)info.push('Precio por lata · '+money(d.cfg.price)+' → '+money(x.cfg.price)+(x.rate200?' · Desde '+x.rate200.start:''))
  for(const [k,title] of [['min','Mínimo'],['max','Máximo'],['limit','Límite']]){
   const f=k==='limit'?String:money
   if(x.cfg[k]!==d.cfg[k])info.push(title+' · '+f(d.cfg[k])+' → '+f(x.cfg[k]))
  }
  return info.join(' · ')
 }
 if(x.period171)return 'Inicio · '+x.period171.start
 if(x.list181)return x.list181.start+' · '+x.list181.active.length+' en la lista'
 if(x.close)return x.close.start+' al '+x.close.end
 const list=x.event?[x.event]:x.events||[]
 const rows=list.map(e=>e.type==='Corte'?e.id+' · '+e.date+' · '+(x.before!=null?x.before+' → ':'')+e.q+' latas':e.id+' · '+(e.kind||e.type)+' · '+money(e.c)+' · '+e.status)
 return rows.join('\n')
}

function state(){
 const sheet=book().getSheetByName('Registro'),n=sheet.getLastRow()-1
 const d={retired:{},manual:[],teams:{},lots:{},users:[],events:[],closes:[],audit:[],keys:new Set(),cfg:{price:8500,min:100,max:50000,limit:2,review:true},version:n}
 for(const [time,actor,op,key,json] of n?sheet.getRange(2,1,n,5).getValues():[]){
  const x=JSON.parse(json)
  const detail=detail200(d,x)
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
  if(x.rate200){
   d.rate200=x.rate200
   for(const e of currentCuts200(d,x.rate200.start)){
    e.price=x.rate200.price
    e.c=Math.round(e.q*e.price)
   }
  }
  if(x.cfg)d.cfg=x.cfg
  if(x.close)d.closes.unshift(x.close)
  d.audit.unshift({detail,time:String(time),actor,op,kind:x.event?x.event.type:'',target:x.events?x.events.map(e=>e.id).join(', '):x.lot?x.lot.ref:x.event?x.event.id:x.users?x.users.map(u=>u.id).join(', '):'',key})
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
 for(const t of ['Corte','Adelanto','Descuento','Pago'])put(t+'s',['Fecha','Usuario','Latas','C$ por lata','C$ importe','Estado','Motivo','Respuesta','Referencia'],d.events.filter(e=>e.type===t).map(e=>[e.date,e.id,e.q||'',e.price/100,e.c/100,e.status,e.source==='Presencial'?'Presencial · '+e.by+' · '+(e.kind==='Recarga'?'':'Efectivo · ')+e.note:e.note,e.reply||'',e.key]))
 put('Configuración',['C$ por lata','Mínimo C$','Máximo C$','Solicitudes','Registro de latas'],[[d.cfg.price/100,d.cfg.min/100,d.cfg.max/100,d.cfg.limit,"Jefe y subjefe"]])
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
// Las solicitudes consumen cupo por fecha de solicitud. La planilla usa la entrega.
function request194(d,e,r,now){
 const kind=r.kind===undefined?'Otro':r.kind
 check(['Recarga','Otro'].includes(kind),'Tipo de adelanto inválido')
 const cfg=d.cfg, recharge=kind==='Recarga'
 check(cfg.limit>0,'Los adelantos están desactivados')
 check(e.c>=cfg.min&&e.c<=cfg.max,'Revisa el monto permitido')
 const key=periodKey(now,d)
 if(d.manual?.length&&now>=d.manual[0]){
  check(active171(d,now)&&d.teams[key]?.includes(e.id),'Consulta con el jefe tu inscripción en la quincena actual.')
 }
 const count=d.events.filter(v=>v.id===e.id&&v.type==='Adelanto'&&!['Rechazado','Anulado'].includes(v.status)&&
  (v.kind||'Otro')===kind&&periodKey(v.requested||v.date,d)===key).length
 check(count<(recharge?4:cfg.limit),recharge?'Máximo de 4 recargas por quincena.':'Límite de otros adelantos por quincena.')
 if(recharge){
  const phone=typeof r.phone==='string'?r.phone.replace(/[\s()-]/g,'').replace(/^\+?505(?=\d{8}$)/,''):''
  check(/^\d{8}$/.test(phone),'Escribe un teléfono de Nicaragua de 8 dígitos.')
  e.phone=phone
  e.note='Recarga · '+phone
 }else e.note=trim(r.note)
 e.kind=kind
 e.status='Pendiente'
 e.requested=now
}

// Conserva ambos asientos del libro. Solo el jefe puede decidir cuál fue real.
function pairs196(d){
 const times=new Map((d.audit||[]).filter(a=>a.op==='hand195').map(a=>[a.key,Date.parse(a.time)]))
 const seen=new Map(),pairs=[]
 for(const e of [...d.events].reverse()){
  if(e.type!=='Adelanto'||e.status!=='Confirmado'||e.source!=='Presencial')continue
  const tag=JSON.stringify([e.id,e.date,e.kind,e.c,e.note]),first=seen.get(tag)
  seen.set(tag,e)
  if(!first||e.reviewed196)continue
  const seconds=Math.round((times.get(e.key)-times.get(first.key))/1000)
  if(seconds>=0&&seconds<=120){
   const start=active171(d,e.date)||d.calendar?.starts[4]
   if(!start||e.date<start||e.date>=date130(start,14))continue
   const total=d.events.filter(v=>v.id===e.id&&v.type==='Adelanto'&&v.status==='Confirmado'&&v.date>=start&&v.date<date130(start,14)).reduce((s,v)=>s+v.c,0)
   pairs.push({first:first.key,ref:e.key,id:e.id,start,date:e.date,seconds,c:e.c,total})
  }
 }
 return pairs
}
function review196(d,r){
 const pair=pairs196(d).find(p=>p.ref===r.ref&&p.first===r.first&&p.total===r.total)
 check(pair&&typeof r.cancel==='boolean','La entrega ya cambió. Sincroniza y revisa el historial.')
 const event=d.events.find(e=>e.key===pair.ref)
 check(!r.cancel||!d.closes.some(c=>event.date>=c.start&&event.date<=c.end),'Planilla cerrada. No se puede anular.')
 return {event:{...event,reviewed196:true,status:r.cancel?'Anulado':'Confirmado',
  reply:r.cancel?'Anulado por el jefe · Segundo registro de prueba o duplicado':'El jefe confirmó dos entregas distintas'}}
}
function sheetMessage196(s){
 return String(s).replace(/!+/g,'').replace(/^Revisa Adelantos de /,'').slice(0,225)
}

// Solo totales de la quincena para el formulario compartido. El subjefe no
// recibe salarios, teléfonos, motivos ni los movimientos privados de las cuentas.
function desk195(d,date){
 const anchor=d.calendar?.starts[4]
 const start=active171(d,date)||(anchor&&date>=anchor&&date<date130(anchor,14)?anchor:null)
 const {min,max,limit}=d.cfg,people={}
 if(!start)return {date,start:null,revision:196}
 const ids=start===anchor?ordered130(d).filter(u=>u.position!=null).map(u=>u.id):d.teams[start]||[]
 for(const id of ids)people[id]={cash:0,phone:0,open:0}
 const end=date130(start,14)
 for(const e of d.events){
  const row=people[e.id]
  if(!row||e.type!=='Adelanto')continue
  if(e.status==='Pendiente'||e.status==='Aprobado')row.open++
  if(e.status==='Confirmado'&&e.date>=start&&e.date<end)row[e.kind==='Recarga'?'phone':'cash']+=e.c
 }
 for(const pair of pairs196(d))if(pair.start===start&&people[pair.id])people[pair.id].review=true
 for(const e of d.events){
  if(e.source==='Presencial'&&e.type==='Adelanto'&&e.status==='Confirmado'&&e.date===date&&people[e.id]){
   const row=people[e.id]
   if(!row.delivered)row.delivered=[]
   row.delivered.push({kind:e.kind,c:e.c})
  }
 }
 return {date,start,min,max,limit,people,revision:196}
}
function hand195(d,actor,r){
 check(actor==='jefe'||actor==='subjefe','Acceso denegado')
 const date=today(),desk=desk195(d,date)
 check(desk.start&&r.start===desk.start&&r.date===date,'Verifica el día y la quincena. Sincroniza antes de registrar.')
 check(!d.closes.some(c=>date>=c.start&&date<=c.end),'Período cerrado')
 const id=r.target
 check(typeof id==='string'&&/^cafe[0-9]+$/.test(id)&&d.users.some(u=>u.id===id&&!u.hidden)&&desk.people[id],'Selecciona un trabajador de esta quincena.')
 const row=desk.people[id]
 check(r.before===row.cash+row.phone&&r.open===row.open,'Los adelantos cambiaron. Sincroniza y revisa las entregas antes de repetir.')
 check(['Otro','Recarga'].includes(r.kind)&&Number.isSafeInteger(r.c)&&r.c>0&&r.c<=1e9,'Verifica el tipo y el monto.')
 const event={key:r.key,id,date,c:r.c,type:'Adelanto',q:0,price:0,by:actor,source:'Presencial'}
 check(!row.review,'El jefe debe revisar el posible duplicado antes de registrar otra entrega.')
 const repeat=row.delivered?.some(e=>e.kind===r.kind&&e.c===r.c)
 check(!repeat||r.another===true,'Ya hay una entrega igual hoy. Verifica si es otra entrega antes de continuar.')
 if(repeat)event.reviewed196=true
 request194(d,event,r,date)
 event.status='Confirmado'
 return {event}
}

// X contiene un total por persona, nunca una suma incremental al sincronizar.
function advances194(sh,team,d,start){
 const end=date130(start,14),amounts=new Map()
 for(const e of d.events){
  if(e.type==='Adelanto'&&e.status==='Confirmado'&&e.date>=start&&e.date<end)
   amounts.set(e.id,(amounts.get(e.id)||0)+e.c)
 }
 if(!amounts.size)return
 check(/^adelantos?$/i.test(String(sh.getRange(7,24).getValue()).trim()),'Verifica el encabezado Adelantos de X7 en '+sh.getName())
 check(new Set(team.map(u=>u.id)).size===team.length,'Hay usuarios duplicados en '+sh.getName())
 const p=props(),key='paid194.'+sh.getSheetId(),last=JSON.parse(p.getProperty(key)||'{}')
 const index=new Map(team.map((u,i)=>[u.id,i+8])),writes=[],errors=[]
 const pending=new Set(pairs196(d).filter(v=>v.start===start).map(v=>v.id))
 for(const [id,cents] of amounts){
  const row=index.get(id)
  if(!row){errors.push(id+' sin fila');continue}
  if(pending.has(id)){errors.push('X'+row+' · Posible duplicado. El jefe debe abrir Revisar.');continue}
  const cell=sh.getRange(row,24),value=cell.getValue()
  const before=value===''?0:typeof value==='number'?Math.round(value*100):NaN
  if(String(sh.getRange(row,3).getValue()).trim()!==team[row-8].name||cell.getFormula()||(value!==''&&before!==cents&&before!==(last[id]||0))){
   errors.push('X'+row+' · '+(cell.getFormula()?'Contiene una fórmula':String(sh.getRange(row,3).getValue()).trim()!==team[row-8].name?'El nombre no coincide':'Valor manual diferente')+'. Se conservó la celda. Total en la app C$ '+(cents/100).toFixed(2));continue
  }
  if(before!==cents)writes.push({cell,value,id,cents,row})
  else last[id]=cents
 }
 for(const {cell,value,id,cents,row} of writes){
  if(cell.getFormula()||cell.getValue()!==value||String(sh.getRange(row,3).getValue()).trim()!==team[row-8].name){
   errors.push('X'+row+' cambió');continue
  }
  cell.setValue(cents/100)
  last[id]=cents
 }
 if(writes.length)SpreadsheetApp.flush()
 if(JSON.stringify(last)!==p.getProperty(key))p.setProperty(key,JSON.stringify(last))
 check(!errors.length,'Revisa Adelantos de '+sh.getName()+' · '+errors.join(', '))
}

function change(d,a,r,fromSheet=false){
 const admin=a==='jefe',now=today(),cfg=d.cfg,find=id=>d.users.find(u=>u.id===id),money=n=>Number.isSafeInteger(n)&&n>0&&n<=1e9
 const open=date=>check(!d.closes.some(c=>date>=c.start&&date<=c.end),'Período cerrado')
 if(r.op==='review196'){check(admin,'Solo el jefe puede resolver duplicados');return review196(d,r)}
 if(r.op==='hand195')return hand195(d,a,r)
 // Un trabajador puede cambiar su clave y pedir adelantos. Los cortes se cargan desde administración.
 if(!admin)check(r.op==='password'||(r.op==='record'&&r.type==='Adelanto'),'Solo el jefe y el subjefe pueden registrar latas')
 if(d.manual&&d.calendar&&now>=date130(d.calendar.starts[4],14)&&(r.op==='join'||r.op==='issue'&&!r.target))check(active171(d,now),'Inicia la nueva quincena en Ajustes')
 const make=(name,i)=>({name:trim(name),id:'cafe'+String(d.users.length+i).padStart(3,'0'),off:true})
 if(d.calendar&&validDate(r.date)&&(r.op==='daily'||r.op==='correct'&&!Number.isInteger(r.col)))check(!d.calendar.starts.includes(monday130(r.date))||r.op!=='daily'&&d.calendar.starts.indexOf(monday130(r.date))>=4&&find(r.target)?.position==null,'Semana importada. Edita la celda en Semana para evitar duplicados.')
 if(d.calendar&&validDate(r.date)&&(r.op==='correct'&&!Number.isInteger(r.col)||r.op==='daily')){
  if(d.manual&&r.date>=date130(d.calendar.starts[4],14))check(active171(d,r.date),'El jefe debe iniciar esa quincena en Ajustes')
  const targets=r.op==='daily'?r.list.map(t=>find(t.id)):[find(r.target)]
  for(const u of targets)if(r.date>=date130(d.calendar.starts[4],14))check(u&&(d.teams?.[selected171(d,r.date)]?.includes(u.id)||(!d.manual&&u.periods?.includes(selected171(d,r.date)))),'Agrega al trabajador a esta quincena primero.')
 }
 if(r.op==='password'){const u=find(a),hash=proof(r.pass);check(hash!==u.hash,'Elige otra contraseña');return {users:[{...u,hash,temp:false,rev:uuid()}]}}
 if(r.op==='record'){
  const t=r.type,u=admin?find(r.target):find(a)
  check(u&&u.id!=='jefe'&&(admin?['Pago','Descuento']:['Adelanto']).includes(t))
  let e={id:u.id,type:t,key:r.key,q:0,c:r.c,date:now,price:0,note:'',status:'Confirmado'}
  if(admin){e.note=trim(r.note);check(e.c<=balance(d.events,u.id).net,'Saldo insuficiente')}
  else request194(d,e,r,now)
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
  const {price,min,max,limit}=r
  check(money(price)&&money(min)&&money(max)&&min<=max&&Number.isInteger(limit)&&limit>=0&&limit<=100)
  const result={cfg:{price,min,max,limit,review:true}}
  const start=active171(d,now)||''
  if(price!==cfg.price){
   check(r.priceBefore===cfg.price&&r.rateStart===start,'Actualiza la app y sincroniza antes de cambiar la tarifa')
   if(start){
    const rate={start,price,before:cfg.price,key:r.key}
    checkRate200(d,rate)
    range200(rateSheet200(start),rate)
    result.rate200=rate
   }
  }
  return result
 }
 if(r.op==='decide'){
  const e=d.events.find(v=>v.key===r.ref)
  check(e&&e.status===r.expected&&['Pendiente','Aprobado'].includes(e.status),'Ya procesado')
  open(e.date)
  const status=r.accept===true?(e.type==='Adelanto'&&e.status==='Pendiente'?'Aprobado':'Confirmado'):'Rechazado'
  const date=status==='Confirmado'&&!e.q?now:e.date;open(date)
  if(e.type==='Adelanto'&&status==='Confirmado'&&d.manual?.length){
   const start=active171(d,date)
   check(start&&d.teams[start]?.includes(e.id),'Antes de confirmar, agrega al trabajador a la quincena de entrega.')
  }
  return {event:{...e,date,status,reply:r.reply?trim(r.reply):''}}
 }
 if(r.op==='close'){
  const {start,end}=r
  check(!pairs196(d).some(p=>p.date>=start&&p.date<=end),'Resuelve los posibles adelantos duplicados en Revisar antes de cerrar.')
  check(validDate(start)&&validDate(end)&&start<=end&&end<=now,'Fechas inválidas')
  const rows=d.events.filter(e=>e.date>=start&&e.date<=end)
  check(rows.length&&!rows.some(e=>['Pendiente','Aprobado'].includes(e.status)),'Sin movimientos o hay pendientes')
  check(!d.closes.some(c=>c.start===start&&c.end===end),'Ya cerrado')
  return {close:{start,end,lines:[...new Set(rows.map(e=>e.id))].map(id=>balance(rows,id))}}
 }
 check(false)
}
// Una jornada, un asiento en Registro y una sola pasada por 26-27.
function fast197(d,r){
 const start=active171(d,r.date)
 check(d.calendar&&validDate(r.date)&&start&&start===active171(d,today())&&start===r.start,'Elige una jornada de la quincena actual')
 check(Array.isArray(r.add)&&r.add.length&&Array.isArray(r.list)&&r.list.length+r.add.length<=150,'Revisa la jornada. Máximo 150 cambios por envío.')
 const active=[...d.teams[start]],retired=d.retired[start]||[]
 const users=[],list=[],fresh=[]
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
 const names=new Set(d.users.map(u=>normalize(u.name)))
 for(const row of r.add){
  let id=row.id
  if(row.name!==undefined){
   const name=trim(row.name).replace(/\s+/g,' ')
   check(!/^[=+@-]/.test(name)&&normalize(name),'Revisa el nombre del trabajador')
   check(!names.has(normalize(name)),'Nombre ya registrado. Selecciona la ficha existente.')
   names.add(normalize(name))
   check(id==='cafe'+String(d.users.length+fresh.length).padStart(3,'0')&&!d.users.some(u=>u.id===id),'El registro cambió. Actualiza la lista y revisa las altas.')
   check(typeof row.temporary==='string'&&/^[0-9a-f]{16}$/.test(row.temporary))
   const u={id,name,hash:proof(row.pass),rev:uuid(),temp:true,off:false,periods:[start]}
   fresh.push(u)
   users.push(u)
  }else{
   const u=d.users.find(v=>v.id===id&&!v.hidden&&/^cafe\d+$/.test(v.id))
   check(u,'Selecciona un trabajador del registro')
   // Reincorporar a la planilla no cambia el estado ni la clave de la cuenta.
   users.push({id,periods:[...new Set([...(u.periods||[]),start])]})
  }
  check(!active.includes(id),'Ya está en esta quincena. Revisa la lista.')
  active.push(id)
  list.push({id,q:row.q,before:row.before,price:row.price})
 }
 const joined={...d,users:[...d.users,...fresh],teams:{...d.teams,[start]:active}}
 for(const t of r.list){
  check(d.teams[start].includes(t.id),'La lista cambió. Revisa quién sigue en la quincena.')
  list.push({id:t.id,q:t.q,before:t.before,price:t.price})
 }
 const request={op:'fast',key:r.key,date:r.date,list}
 const saved=r.id==='subjefe'?deputyChange(joined,request):change(joined,'jefe',request)
 return {...saved,users,list181:{start,active,retired:retired.filter(id=>!active.includes(id))}}
}

function api(r){
 const p=props(),a=r.id,admin=a==='jefe'
 check(typeof r.op==='string'&&['fast197','review196','hand195','reveal190','list181','period171','deputy','join','fast','replace','correct','archive','daily','oreado','activate','login','ping','sync','password','batch','issue','edit','toggle','import','record','decide','settings','close'].includes(r.op))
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
  if(!admin&&!sub)check(['sync','password'].includes(r.op)||r.op==='record'&&r.type==='Adelanto','Acceso denegado. El recuento corresponde al jefe y al subjefe.')
  if(r.op==='reveal190')return reveal190(d,r)
  if(r.op!=='sync'&&!d.keys.has(r.key)){
   if(r.op==='fast197'){
    const first=Array.isArray(r.add)&&r.add.find(t=>t.name!==undefined)
    if(first&&first.id!=='cafe'+String(d.users.length).padStart(3,'0')){
     return {error:'Otra persona añadió una ficha. Vuelve a pulsar Guardar jornada para usar el siguiente usuario disponible.',next197:d.users.length}
    }
    x=fast197(d,r)
   }
   else if(sub)x=deputyChange(d,r)
   else if(r.op==='deputy'){
    check(admin,'Acceso denegado')
    x={deputy:r.disable===true?{off:true,rev:uuid()}:{id:'subjefe',hash:proof(r.pass),rev:uuid(),temp:true,off:false}}
   }else x=change(d,a,r)
  }
 }
 if(x){
  if(r.op==='fast197')check(JSON.stringify(x).length<48000,'Jornada demasiado grande. Guarda en dos partes.')
  check(typeof r.key==='string'&&/^[a-f0-9]{32}$/.test(r.key)&&JSON.stringify(x).length<48000)
  book().getSheetByName('Registro').appendRow([new Date().toISOString(),a,r.op,r.key,JSON.stringify(x)])
  SpreadsheetApp.flush()
  try{save190(r,x)}catch(e){check(false,'Cuenta guardada. No se pudo guardar la clave temporal. Sincroniza y verifica antes de volver a generarla.')}
  if(r.op==='activate')p.deleteProperty('activation')
  if(r.op==='password')u=sub?x.deputy:x.users[0]
 }
 let sheetStatus=''
 if(x?.rate200){
  try{applyRate200(rateSheet200(x.rate200.start),state());sheetStatus='Tarifa actualizada en 26-27'}
  catch(err){sheetStatus='Tarifa guardada · V pendiente · '+sheetMessage196(err.message)}
 }
 if((x||r.op==='fast197'&&d.keys.has(r.key))&&(r.op==='fast197'||r.op==='review196'||r.op==='list181'||r.op==='fast'||r.op==='join'||r.op==='issue'&&!r.target||r.op==='correct'||r.op==='daily'||['Corte','Adelanto'].includes(x.event?.type)&&x.event.status==='Confirmado')){
  try{
   check(d.calendar,'Configura Fechas de cosecha')
   if(x.event?.type==='Adelanto'&&d.manual.length)check(active171(d,x.event.date),'No hay quincena para la fecha de entrega')
   run150()
   sheetStatus='26-27 actualizado'
  }catch(err){
   sheetStatus='Guardado en la base · 26-27 pendiente'
   if(admin)sheetStatus+=' · '+sheetMessage196(err.message)
  }
 }
 const refresh=admin&&r.op==='sync'&&r.refreshSheet===true&&d.roster&&p.getProperty('source130')
 if(refresh){
  try{run150();sheetStatus='26-27 actualizado'}
  catch(err){sheetStatus='Revisa 26-27 · '+sheetMessage196(err.message)}
 }
 if(!sheetStatus&&admin&&p.getProperty('error151'))sheetStatus='Revisa 26-27 · '+sheetMessage196(p.getProperty('error151'))
 const v=x||refresh||r.op==='fast197'?state():d
 const out={topups194:true,supervised193:true,rows192:true,vault190:true,manual:v.manual,token:token(u,expiry),id:a,temp:!!u.temp,version:v.version,signal:signal(v,a)}
 if(u.temp)return out
 if(admin||sub)out.next197=v.users.length
 if(admin||sub)out.desk195=desk195(v,today())
 out.teams=admin||sub?v.teams:Object.fromEntries(Object.entries(v.teams).filter(([s,ids])=>ids.includes(a)).map(([s])=>[s,[a]]))
 if(admin){out.rateSync200=true;out.retired=v.retired;out.review196=pairs196(v)}
 if(!admin&&!sub)for(const [s,ids] of Object.entries(v.retired))if(ids.includes(a))out.teams[s]=[a]
 if(sub){
  const users=[{id:a,name:'Subjefe'},...ordered130(v).filter(z=>z.id!=='jefe').map(({id,name,position,periods,days,hash,temp,off})=>({id,name,position,periods,days,temp:!!temp,enabled:!!hash,off:!!off,canIssue:!hash||!!temp&&!off}))]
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
  try{
   const first=ss.getSheetByName('Hoja1')
   mirror130(first,users,d,null)
   if(anchor)advances194(first,users,d,anchor)
  }catch(e){issues.push(e.message)}
  if(anchor){
   for(const start of d.manual){
    const sh=ss.getSheetByName('Quincena '+start)
    if(!sh||p.getProperty('period'+sh.getSheetId())!==start){issues.push('Falta vincular Quincena '+start);continue}
    try{
     if(start===active171(d,today()))applyRate200(sh,d)
     syncTeam170(ss,sh,users,d,start)
    }catch(e){issues.push(e.message)}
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
function mirror130(sh,users,d,week,period=false,preview=false){
 const legacy=week&&!period
 const first=legacy?2:8,range=sh.getRange(first,1,users.length,legacy?8:18),data=range.getValues(),formulas=range.getFormulas()
 const p=props(),key='grid'+sh.getSheetId(),saved=readGrid192(key)
 check(saved||!week,'Ya existe una pestaña sin vincular. Revisa '+sh.getName())
 const last=saved||d.baseline.map(row=>row.slice())
 const pending=[],write=[],errors=[]
 const confirmed=new Map()
 if(week)for(const e of d.events){
  if(e.type!=='Corte'||e.status!=='Confirmado')continue
  const key=e.id+'|'+e.date
  if(!confirmed.has(key))confirmed.set(key,[])
  confirmed.get(key).push(e)
 }
 const now=today()
 users.forEach((u,i)=>{
  check(legacy?data[i][0]===u.id:String(data[i][2]).trim()===u.name,'Orden distinto en '+sh.getName()+' fila '+(first+i))
  last[i].forEach((base,j)=>{
   const col=legacy?3+j:6+j+(j>=6?1:0),raw=data[i][col-1],sheet=raw===''?0:raw
   const date=week?date130(week,j+(period&&j>=6?1:0)):null
   const events=week?confirmed.get(u.id+'|'+date)||[]:[]
   const app=week?events.reduce((n,e)=>n+e.q,0):u.days[j+1]
   if(period&&date>now&&sheet!==0){errors.push(sh.getName()+' fecha futura '+date);return}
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
 if(preview){check(!errors.length,'Revisa valores o conflicto en '+errors.join(', '));return}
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
 saveGrid192(key,last)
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
 sh.getRange('B8:B51').clearContent()
 sh.getRange('V8:V51').setValue(d.cfg.price/100)
 const prevTotal=capacity192(previous)+8
 sh.getRange('T53').setFormula("='"+previous.getName().replace(/'/g,"''")+"'!T"+(prevTotal+1)+"+U52")
 sh.getRange('T56').setFormula("='"+previous.getName().replace(/'/g,"''")+"'!T"+(prevTotal+4)+"+L56")
 for(let j=0;j<12;j++)sh.getRange(7,6+j+(j>=6?1:0)).setNote(date130(start,j+(j>=6?1:0)))
 SpreadsheetApp.flush()
 const id=sh.getSheetId()
 saveGrid192('grid'+id,Array.from({length:capacity192(sh)},()=>Array(12).fill(0)))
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
 if(name.startsWith('Quincena ')&&r.getRow()===8&&r.getLastRow()===8&&r.getColumn()===22&&r.getLastColumn()===22)return editRate200(e)
 if(/^Semana /.test(name)){
  if(r.getLastRow()<2||r.getRow()>44||!overlaps(3,8))return
 }else{
  if(name!=='Hoja1'&&!/^(Quincena|Altas) /.test(name))return
  if(r.getLastRow()<8||(name==='Hoja1'&&r.getRow()>50)||(name.startsWith('Quincena ')&&r.getRow()>50&&r.getRow()>7+capacity192(r.getSheet()))||!(overlaps(6,11)||overlaps(13,18)))return
 }
 sync130()
}

function deputyChange(d,r){
 if(r.op==='hand195')return hand195(d,'subjefe',r)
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
// La plantilla original deja la fila 51 disponible antes de TOTALES.
function capacity192(sh){
 const labels=sh.getRange(8,3,sh.getLastRow()-7,1).getValues()
 const n=labels.findIndex((r,i)=>i>=43&&String(r[0]).trim().toUpperCase()==='TOTALES')
 check(n>=43,'No se encontró TOTALES en '+sh.getName()+' desde la fila 51')
 return n
}
function readGrid192(key){
 const text=props().getProperty(key)
 if(!text)return null
 return JSON.parse(text.startsWith('gz:')?Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(text.slice(3)),'application/x-gzip')).getDataAsString():text)
}
function saveGrid192(key,grid){
 const text=JSON.stringify(grid)
 const value=text.length<8000?text:'gz:'+Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(text)).getBytes())
 check(value.length<9000,'Límite de almacenamiento de la quincena')
 props().setProperty(key,value)
}
function grow192(sh,capacity,count,price){
 if(count<=capacity)return
 const total=capacity+8,delta=count-capacity,width=sh.getLastColumn()
 const sums=sh.getRange(total,4,1,21).getFormulas()[0]
 const columns=[]
 for(let col=4;col<=24;col++){
  if(col===22)continue
  const letter=String.fromCharCode(64+col)
  const formula=sums[col-4].replace(/[\s$]/g,'').toUpperCase()
  check(formula==='=SUM('+letter+'8:'+letter+(total-1)+')','Revisa la suma de '+sh.getName()+' '+letter+total)
  columns.push([col,letter])
 }
 const source=sh.getRange(total-1,1,1,width)
 const formulas=source.getFormulasR1C1()[0]
 for(const col of [12,20,21,23,25])check(formulas[col-1],'Falta fórmula en '+sh.getName()+' fila '+(total-1))
 for(const col of [3,4,5,6,7,8,9,10,11,13,14,15,16,17,18,19,22,24,27])check(!formulas[col-1],'Fórmula en columna de entrada de '+sh.getName())
 const height=sh.getRowHeight(total-1)
 sh.insertRowsBefore(total,delta)
 source.copyFormatToRange(sh,1,width,total,total+delta-1)
 sh.setRowHeights(total,delta,height)
 // Solo se replican las fórmulas relativas. No copiar cortes, nombres ni descuentos.
 sh.getRange(total,1,delta,width).setFormulasR1C1(Array.from({length:delta},()=>formulas.map(f=>f||'')))
 sh.getRange(total,22,delta,1).setValue(price/100)
 for(const [col,letter] of columns)sh.getRange(total+delta,col).setFormula('=SUM('+letter+'8:'+letter+(total+delta-1)+')')
 SpreadsheetApp.flush()
}
function incoming192(extra,team,d,start){
 const grid=readGrid192('grid'+extra.getSheetId()),n=extra.getLastRow()-7
 check(grid&&grid.length===n,'Revisa el vínculo de '+extra.getName())
 if(!n)return {grid}
 const range=extra.getRange(8,1,n,21),data=range.getValues(),formulas=range.getFormulas()
 const people=data.map((row,i)=>{
  const u=team[43+i]
  check(u&&u.id===row[0]&&u.name===String(row[2]).trim(),'Revisa el orden de '+extra.getName()+' fila '+(8+i))
  check(![4,18].some(j=>row[j]||formulas[i][j])&&[5,6,7,8,9,10,12,13,14,15,16,17].every(j=>!formulas[i][j]&&(row[j]===''||typeof row[j]==='number')),'Datos fuera de los días en '+extra.getName())
  return u
 })
 mirror130(extra,people,d,start,true,true)
 const verify=()=>check(extra.getLastRow()===7+n&&JSON.stringify(data)===JSON.stringify(range.getValues())&&JSON.stringify(formulas)===JSON.stringify(range.getFormulas()),'Cambió '+extra.getName()+' durante la integración. Revisa ambas hojas.')
 return {data,grid,verify}
}
function syncTeam170(ss,sh,original,d,start){
 const p=props(),id=sh.getSheetId(),key='members'+id,gridKey='grid'+id
 const order=[...(d.teams[start]||[]),...(d.retired?.[start]||[])]
 const team=order.map(uid=>d.users.find(u=>u.id===uid&&!u.hidden))
 check(team.every(Boolean)&&new Set(order).size===order.length,'Revisa las fichas de '+start)
 const extra=ss.getSheetByName('Altas '+start)
 const saved=p.getProperty(key),members=JSON.parse(saved||'[]')
 let grid=readGrid192(gridKey)
 const capacity=capacity192(sh)
 check(grid&&grid.length>=43&&grid.length<=capacity&&members.length<=capacity,'Falta referencia de '+start)
 const range=sh.getRange(8,3,capacity,25),rows=range.getValues(),formulas=range.getFormulas()
 const inputs=[2,3,4,5,6,7,8,10,11,12,13,14,15,16,21,24]
 const occupied=i=>grid[i]?.some(Boolean)||inputs.some(j=>formulas[i][j]||rows[i][j]!==''&&rows[i][j]!==0)
 if(!saved&&(rows.some((r,i)=>occupied(i))||extra)){
  check(!extra&&!rows.some((r,i)=>i>=43&&occupied(i))&&order.length<=43,'Vincula la quincena antes de integrar Altas')
  mirror130(sh,original,d,start,true)
  advances194(sh,original,d,start)
  return
 }
 const attached=extra?incoming192(extra,team,d,start):null
 if(extra){
  if(members.length>43&&attached.data){
   check(p.getProperty('transfer192.'+id)===sign(JSON.stringify(attached.data)),'Revisa los datos de Altas antes de archivar '+start)
  }
  check(!ss.getSheetByName('Respaldo Altas '+start),'Ya existe Respaldo Altas '+start)
  check(members.length===43||members.length>=43+attached.grid.length,'Revisa la integración de Altas '+start)
 }
 // El orden puede cambiar al retirar o reincorporar personal.
 const moved=members.some((uid,i)=>uid!==order[i])
 if(moved)check(!extra&&d.retired?.[start],'Sincroniza Altas antes de reorganizar '+start)
 for(let i=0;i<capacity;i++){
  const name=String(rows[i][0]).trim(),msg='Revisa '+sh.getName()+' fila '+(8+i)
  if(i<members.length)check(name===d.users.find(u=>u.id===members[i])?.name,msg)
  else check(!occupied(i)&&(!name||(!saved&&name===original[i]?.name)||name===team[i]?.name),msg)
 }
 grow192(sh,capacity,team.length,d.cfg.price)
 const size=Math.max(capacity,team.length)
 if(grid.length<size){
  while(grid.length<size)grid.push(Array(12).fill(0))
  saveGrid192(gridKey,grid)
 }
 if(moved){
  align181(ss,sh,d,start,order)
 }else if(!saved||members.length<team.length){
  const first=members.length,n=(saved?team.length:size)-first
  const values=Array.from({length:n},(_,j)=>{
   const u=team[first+j]
   if(!u)return ['','']
   return [/^[=+@-]/.test(u.name)?"'"+u.name:u.name,u.persons||1]
  })
  attached?.verify?.()
  const snapshot=range.getValues()
  check(rows.every((row,i)=>i<first||[0,1,...inputs].every(j=>snapshot[i][j]===row[j])),'Cambio simultáneo en '+sh.getName())
  if(n)sh.getRange(8+first,3,n,2).setValues(values)
  if(attached?.data&&first===43){
   p.setProperty('transfer192.'+id,sign(JSON.stringify(attached.data)))
   for(const col of [6,13])sh.getRange(51,col,attached.data.length,6).setValues(attached.data.map(row=>row.slice(col-1,col+5)))
   attached.grid.forEach((row,i)=>grid[43+i]=row)
   saveGrid192(gridKey,grid)
  }
  SpreadsheetApp.flush()
  p.setProperty(key,JSON.stringify(order))
 }
 if(!saved||members.length<team.length||extra||moved||!p.getProperty('numbered192.'+id)){
  sh.getRange(8,2,size,1).setValues(grid.map((_,i)=>[i<team.length?i+1:'']))
  p.setProperty('numbered192.'+id,'1')
 }
 if(team.length)mirror130(sh,team,d,start,true)
 advances194(sh,team,d,start)
 if(extra){
  attached.verify?.()
  extra.setName('Respaldo Altas '+start)
  extra.hideSheet()
  p.deleteProperty('transfer192.'+id)
 }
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
 const data=sh.getRange(8,3,capacity192(sh),16),rows=data.getValues(),formulas=data.getFormulas(),ids=[]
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
 saveGrid192('grid'+id,grid)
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
 const p=props(),key='members'+sh.getSheetId(),ids=JSON.parse(p.getProperty(key)||'null')
 check(ids,'Falta vincular la quincena')
 check(!ss.getSheetByName('Altas '+start),'Sincroniza para integrar Altas antes de reorganizar')
 if(ids.every((id,i)=>id===order[i]))return
 const k='grid'+sh.getSheetId(),grid=readGrid192(k),size=grid.length
 check(size>=ids.length&&size>=order.length,'Sincroniza la quincena antes de reorganizar')
 const range=sh.getRange(8,1,size,27)
 const values=range.getValues(),formulas=range.getFormulas(),records=new Map()
 const movable=[2,3,4,5,6,7,8,9,10,12,13,14,15,16,17,18,21,23,26]
 for(let i=0;i<size;i++){
  const id=ids[i],row=values[i],user=d.users.find(u=>u.id===id)
  const msg='Sincroniza y revisa '+sh.getName()+' fila '+(8+i)
  check(String(row[2]).trim()===(user?.name||'')&&movable.every(j=>!formulas[i][j]),msg)
  grid[i].forEach((q,j)=>check((row[5+j+(j>=6?1:0)]||0)===q,msg))
  if(!id||!order.includes(id))check(!grid[i].some(Boolean)&&![4,18,23,26].some(j=>row[j]),msg)
  if(!id)continue
  check(!records.has(id),msg)
  records.set(id,{row,base:grid[i]})
 }
 if(validateOnly)return
 const next=values.map((old,i)=>{
  const id=order[i],record=records.get(id)
  const row=old.map((v,j)=>formulas[i][j]||v)
  grid[i]=record?.base||Array(12).fill(0)
  for(const j of movable)row[j]=record?.row[j]??(j===21?d.cfg.price/100:j===3&&id?1:'')
  if(id&&!record)row[2]=d.users.find(u=>u.id===id).name
  return row.map((v,j)=>!formulas[i][j]&&typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v)
 })
 check(JSON.stringify(range.getValues())===JSON.stringify(values)&&JSON.stringify(range.getFormulas())===JSON.stringify(formulas),'Cambio simultáneo en la hoja')
 range.setValues(next)
 SpreadsheetApp.flush()
 saveGrid192(k,grid)
 p.setProperty(key,JSON.stringify(order))
}

// Las temporales se guardan fuera de las hojas y del historial.
function cipher190(user,nonce){
 const key=Uint8Array.from(Utilities.computeHmacSha256Signature('temporal/v1/'+user.id+'/'+user.hash,props().getProperty('secret')))
 return Vault190.xchacha20poly1305(key,Uint8Array.from(nonce,c=>c.charCodeAt(0)))
}
function save190(r,x){
 const p=props()
 if(r.op==='password'&&/^cafe\d+$/.test(r.id)){p.deleteProperty('temp190.'+r.id);return}
 if(r.op==='fast197'){
  const list=r.add.filter(t=>t.name!==undefined)
  if(list.length)save190({op:'batch',list},{users:x.users.filter(u=>u.temp)})
  return
 }
 if(!['batch','issue'].includes(r.op))return
 const values={}
 for(const user of x.users){
  const k='temp190.'+user.id
  const plain=(r.op==='batch'?r.list.find(z=>z.id===user.id):r).temporary
  if(!plain){p.deleteProperty(k);continue}
  check(typeof plain==='string'&&/^[0-9a-f]{16}$/.test(plain))
  const nonce=uuid().slice(0,12)+uuid().slice(0,12)
  values[k]=JSON.stringify([nonce,Array.from(cipher190(user,nonce).encrypt(Uint8Array.from(plain,c=>c.charCodeAt(0))))])
 }
 if(Object.keys(values).length)p.setProperties(values)
}
function reveal190(d,r){
 check(r.id==='jefe'||r.id==='subjefe','Acceso denegado')
 const user=d.users.find(z=>z.id===r.target&&/^cafe\d+$/.test(z.id))
 check(user&&user.temp&&!user.off&&!user.hidden,'La clave ya no está disponible')
 try{
  const [nonce,data]=JSON.parse(props().getProperty('temp190.'+user.id))
  return {temporary:String.fromCharCode(...cipher190(user,nonce).decrypt(Uint8Array.from(data)))}
 }catch(e){check(false,'Clave anterior o no disponible. Genera una nueva temporal si es necesario.')}
}
/* @noble/ciphers 1.3.0 · chacha · esbuild 0.25.12
The MIT License (MIT)

Copyright (c) 2022 Paul Miller (https://paulmillr.com)
Copyright (c) 2016 Thomas Pornin <pornin@bolet.org>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.*/
var Vault190=(()=>{var nt=Object.defineProperty;var Et=Object.getOwnPropertyDescriptor;var Bt=Object.getOwnPropertyNames;var Ot=Object.prototype.hasOwnProperty;var _t=(e,t)=>{for(var i in t)nt(e,i,{get:t[i],enumerable:!0})},Ct=(e,t,i,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Bt(t))!Ot.call(e,s)&&s!==i&&nt(e,s,{get:()=>t[s],enumerable:!(n=Et(t,s))||n.enumerable});return e};var Tt=e=>Ct(nt({},"__esModule",{value:!0}),e);var Wt={};_t(Wt,{xchacha20poly1305:()=>At});function lt(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"}function Q(e){if(typeof e!="boolean")throw new Error(`boolean expected, not ${e}`)}function D(e){if(!Number.isSafeInteger(e)||e<0)throw new Error("positive integer expected, got "+e)}function $(e,...t){if(!lt(e))throw new Error("Uint8Array expected");if(t.length>0&&!t.includes(e.length))throw new Error("Uint8Array expected of length "+t+", got length="+e.length)}function rt(e,t=!0){if(e.destroyed)throw new Error("Hash instance has been destroyed");if(t&&e.finished)throw new Error("Hash#digest() has already been called")}function xt(e,t){$(e);let i=t.outputLen;if(e.length<i)throw new Error("digestInto() expects output buffer of length at least "+i)}function V(e){return new Uint32Array(e.buffer,e.byteOffset,Math.floor(e.byteLength/4))}function P(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}function Nt(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}var St=new Uint8Array(new Uint32Array([287454020]).buffer)[0]===68;function vt(e){if(typeof e!="string")throw new Error("string expected");return new Uint8Array(new TextEncoder().encode(e))}function k(e){if(typeof e=="string")e=vt(e);else if(lt(e))e=tt(e);else throw new Error("Uint8Array expected, got "+typeof e);return e}function ut(e,t){if(t==null||typeof t!="object")throw new Error("options must be defined");return Object.assign(e,t)}function at(e,t){if(e.length!==t.length)return!1;let i=0;for(let n=0;n<e.length;n++)i|=e[n]^t[n];return i===0}var ot=(e,t)=>{function i(n,...s){if($(n),!St)throw new Error("Non little-endian hardware is not yet supported");if(e.nonceLength!==void 0){let l=s[0];if(!l)throw new Error("nonce / iv required");e.varSizeNonce?$(l):$(l,e.nonceLength)}let r=e.tagLength;r&&s[1]!==void 0&&$(s[1]);let f=t(n,...s),o=(l,a)=>{if(a!==void 0){if(l!==2)throw new Error("cipher output not supported");$(a)}},h=!1;return{encrypt(l,a){if(h)throw new Error("cannot encrypt() twice with same key + nonce");return h=!0,$(l),o(f.encrypt.length,a),f.encrypt(l,a)},decrypt(l,a){if($(l),r&&l.length<r)throw new Error("invalid ciphertext length: smaller than tagLength="+r);return o(f.decrypt.length,a),f.decrypt(l,a)}}}return Object.assign(i,e),i};function ft(e,t,i=!0){if(t===void 0)return new Uint8Array(e);if(t.length!==e)throw new Error("invalid output length, expected "+e+", got: "+t.length);if(i&&!Ht(t))throw new Error("invalid output, must be aligned");return t}function ht(e,t,i,n){if(typeof e.setBigUint64=="function")return e.setBigUint64(t,i,n);let s=BigInt(32),r=BigInt(4294967295),f=Number(i>>s&r),o=Number(i&r),h=n?4:0,u=n?0:4;e.setUint32(t+h,f,n),e.setUint32(t+u,o,n)}function pt(e,t,i){Q(i);let n=new Uint8Array(16),s=Nt(n);return ht(s,0,BigInt(t),i),ht(s,8,BigInt(e),i),n}function Ht(e){return e.byteOffset%4===0}function tt(e){return Uint8Array.from(e)}var yt=e=>Uint8Array.from(e.split("").map(t=>t.charCodeAt(0))),Rt=yt("expand 16-byte k"),It=yt("expand 32-byte k"),Kt=V(Rt),jt=V(It);function c(e,t){return e<<t|e>>>32-t}function it(e){return e.byteOffset%4===0}var et=64,zt=16,wt=2**32-1,gt=new Uint32Array;function Mt(e,t,i,n,s,r,f,o){let h=s.length,u=new Uint8Array(et),l=V(u),a=it(s)&&it(r),d=a?V(s):gt,w=a?V(r):gt;for(let g=0;g<h;f++){if(e(t,i,n,l,f,o),f>=wt)throw new Error("arx: counter overflow");let y=Math.min(et,h-g);if(a&&y===et){let p=g/4;if(g%4!==0)throw new Error("arx: invalid block position");for(let b=0,m;b<zt;b++)m=p+b,w[m]=d[m]^l[b];g+=et;continue}for(let p=0,b;p<y;p++)b=g+p,r[b]=s[b]^u[p];g+=y}}function st(e,t){let{allowShortKeys:i,extendNonceFn:n,counterLength:s,counterRight:r,rounds:f}=ut({allowShortKeys:!1,counterLength:8,counterRight:!1,rounds:20},t);if(typeof e!="function")throw new Error("core must be a function");return D(s),D(f),Q(r),Q(i),(o,h,u,l,a=0)=>{$(o),$(h),$(u);let d=u.length;if(l===void 0&&(l=new Uint8Array(d)),$(l),D(a),a<0||a>=wt)throw new Error("arx: counter overflow");if(l.length<d)throw new Error(`arx: output (${l.length}) is shorter than data (${d})`);let w=[],g=o.length,y,p;if(g===32)w.push(y=tt(o)),p=jt;else if(g===16&&i)y=new Uint8Array(32),y.set(o),y.set(o,16),p=Kt,w.push(y);else throw new Error(`arx: invalid 32-byte key, got length=${g}`);it(h)||w.push(h=tt(h));let b=V(y);if(n){if(h.length!==24)throw new Error("arx: extended nonce must be 24 bytes");n(p,b,V(h.subarray(0,16)),b),h=h.subarray(16)}let m=16-s;if(m!==h.length)throw new Error(`arx: nonce must be ${m} or 16 bytes`);if(m!==12){let I=new Uint8Array(12);I.set(h,r?0:12-h.length),h=I,w.push(h)}let H=V(h);return Mt(e,p,b,H,u,l,a,f),P(...w),l}}var K=(e,t)=>e[t++]&255|(e[t++]&255)<<8,ct=class{constructor(t){this.blockLen=16,this.outputLen=16,this.buffer=new Uint8Array(16),this.r=new Uint16Array(10),this.h=new Uint16Array(10),this.pad=new Uint16Array(8),this.pos=0,this.finished=!1,t=k(t),$(t,32);let i=K(t,0),n=K(t,2),s=K(t,4),r=K(t,6),f=K(t,8),o=K(t,10),h=K(t,12),u=K(t,14);this.r[0]=i&8191,this.r[1]=(i>>>13|n<<3)&8191,this.r[2]=(n>>>10|s<<6)&7939,this.r[3]=(s>>>7|r<<9)&8191,this.r[4]=(r>>>4|f<<12)&255,this.r[5]=f>>>1&8190,this.r[6]=(f>>>14|o<<2)&8191,this.r[7]=(o>>>11|h<<5)&8065,this.r[8]=(h>>>8|u<<8)&8191,this.r[9]=u>>>5&127;for(let l=0;l<8;l++)this.pad[l]=K(t,16+2*l)}process(t,i,n=!1){let s=n?0:2048,{h:r,r:f}=this,o=f[0],h=f[1],u=f[2],l=f[3],a=f[4],d=f[5],w=f[6],g=f[7],y=f[8],p=f[9],b=K(t,i+0),m=K(t,i+2),H=K(t,i+4),I=K(t,i+6),F=K(t,i+8),j=K(t,i+10),z=K(t,i+12),M=K(t,i+14),U=r[0]+(b&8191),L=r[1]+((b>>>13|m<<3)&8191),A=r[2]+((m>>>10|H<<6)&8191),E=r[3]+((H>>>7|I<<9)&8191),B=r[4]+((I>>>4|F<<12)&8191),O=r[5]+(F>>>1&8191),_=r[6]+((F>>>14|j<<2)&8191),C=r[7]+((j>>>11|z<<5)&8191),T=r[8]+((z>>>8|M<<8)&8191),N=r[9]+(M>>>5|s),x=0,v=x+U*o+L*(5*p)+A*(5*y)+E*(5*g)+B*(5*w);x=v>>>13,v&=8191,v+=O*(5*d)+_*(5*a)+C*(5*l)+T*(5*u)+N*(5*h),x+=v>>>13,v&=8191;let R=x+U*h+L*o+A*(5*p)+E*(5*y)+B*(5*g);x=R>>>13,R&=8191,R+=O*(5*w)+_*(5*d)+C*(5*a)+T*(5*l)+N*(5*u),x+=R>>>13,R&=8191;let S=x+U*u+L*h+A*o+E*(5*p)+B*(5*y);x=S>>>13,S&=8191,S+=O*(5*g)+_*(5*w)+C*(5*d)+T*(5*a)+N*(5*l),x+=S>>>13,S&=8191;let q=x+U*l+L*u+A*h+E*o+B*(5*p);x=q>>>13,q&=8191,q+=O*(5*y)+_*(5*g)+C*(5*w)+T*(5*d)+N*(5*a),x+=q>>>13,q&=8191;let Z=x+U*a+L*l+A*u+E*h+B*o;x=Z>>>13,Z&=8191,Z+=O*(5*p)+_*(5*y)+C*(5*g)+T*(5*w)+N*(5*d),x+=Z>>>13,Z&=8191;let W=x+U*d+L*a+A*l+E*u+B*h;x=W>>>13,W&=8191,W+=O*o+_*(5*p)+C*(5*y)+T*(5*g)+N*(5*w),x+=W>>>13,W&=8191;let X=x+U*w+L*d+A*a+E*l+B*u;x=X>>>13,X&=8191,X+=O*h+_*o+C*(5*p)+T*(5*y)+N*(5*g),x+=X>>>13,X&=8191;let Y=x+U*g+L*w+A*d+E*a+B*l;x=Y>>>13,Y&=8191,Y+=O*u+_*h+C*o+T*(5*p)+N*(5*y),x+=Y>>>13,Y&=8191;let G=x+U*y+L*g+A*w+E*d+B*a;x=G>>>13,G&=8191,G+=O*l+_*u+C*h+T*o+N*(5*p),x+=G>>>13,G&=8191;let J=x+U*p+L*y+A*g+E*w+B*d;x=J>>>13,J&=8191,J+=O*a+_*l+C*u+T*h+N*o,x+=J>>>13,J&=8191,x=(x<<2)+x|0,x=x+v|0,v=x&8191,x=x>>>13,R+=x,r[0]=v,r[1]=R,r[2]=S,r[3]=q,r[4]=Z,r[5]=W,r[6]=X,r[7]=Y,r[8]=G,r[9]=J}finalize(){let{h:t,pad:i}=this,n=new Uint16Array(10),s=t[1]>>>13;t[1]&=8191;for(let o=2;o<10;o++)t[o]+=s,s=t[o]>>>13,t[o]&=8191;t[0]+=s*5,s=t[0]>>>13,t[0]&=8191,t[1]+=s,s=t[1]>>>13,t[1]&=8191,t[2]+=s,n[0]=t[0]+5,s=n[0]>>>13,n[0]&=8191;for(let o=1;o<10;o++)n[o]=t[o]+s,s=n[o]>>>13,n[o]&=8191;n[9]-=8192;let r=(s^1)-1;for(let o=0;o<10;o++)n[o]&=r;r=~r;for(let o=0;o<10;o++)t[o]=t[o]&r|n[o];t[0]=(t[0]|t[1]<<13)&65535,t[1]=(t[1]>>>3|t[2]<<10)&65535,t[2]=(t[2]>>>6|t[3]<<7)&65535,t[3]=(t[3]>>>9|t[4]<<4)&65535,t[4]=(t[4]>>>12|t[5]<<1|t[6]<<14)&65535,t[5]=(t[6]>>>2|t[7]<<11)&65535,t[6]=(t[7]>>>5|t[8]<<8)&65535,t[7]=(t[8]>>>8|t[9]<<5)&65535;let f=t[0]+i[0];t[0]=f&65535;for(let o=1;o<8;o++)f=(t[o]+i[o]|0)+(f>>>16)|0,t[o]=f&65535;P(n)}update(t){rt(this),t=k(t),$(t);let{buffer:i,blockLen:n}=this,s=t.length;for(let r=0;r<s;){let f=Math.min(n-this.pos,s-r);if(f===n){for(;n<=s-r;r+=n)this.process(t,r);continue}i.set(t.subarray(r,r+f),this.pos),this.pos+=f,r+=f,this.pos===n&&(this.process(i,0,!1),this.pos=0)}return this}destroy(){P(this.h,this.r,this.buffer,this.pad)}digestInto(t){rt(this),xt(t,this),this.finished=!0;let{buffer:i,h:n}=this,{pos:s}=this;if(s){for(i[s++]=1;s<16;s++)i[s]=0;this.process(i,0,!0)}this.finalize();let r=0;for(let f=0;f<8;f++)t[r++]=n[f]>>>0,t[r++]=n[f]>>>8;return t}digest(){let{buffer:t,outputLen:i}=this;this.digestInto(t);let n=t.slice(0,i);return this.destroy(),n}};function $t(e){let t=(n,s)=>e(s).update(k(n)).digest(),i=e(new Uint8Array(32));return t.outputLen=i.outputLen,t.blockLen=i.blockLen,t.create=n=>e(n),t}var dt=$t(e=>new ct(e));function Ut(e,t,i,n,s,r=20){let f=e[0],o=e[1],h=e[2],u=e[3],l=t[0],a=t[1],d=t[2],w=t[3],g=t[4],y=t[5],p=t[6],b=t[7],m=s,H=i[0],I=i[1],F=i[2],j=f,z=o,M=h,U=u,L=l,A=a,E=d,B=w,O=g,_=y,C=p,T=b,N=m,x=H,v=I,R=F;for(let q=0;q<r;q+=2)j=j+L|0,N=c(N^j,16),O=O+N|0,L=c(L^O,12),j=j+L|0,N=c(N^j,8),O=O+N|0,L=c(L^O,7),z=z+A|0,x=c(x^z,16),_=_+x|0,A=c(A^_,12),z=z+A|0,x=c(x^z,8),_=_+x|0,A=c(A^_,7),M=M+E|0,v=c(v^M,16),C=C+v|0,E=c(E^C,12),M=M+E|0,v=c(v^M,8),C=C+v|0,E=c(E^C,7),U=U+B|0,R=c(R^U,16),T=T+R|0,B=c(B^T,12),U=U+B|0,R=c(R^U,8),T=T+R|0,B=c(B^T,7),j=j+A|0,R=c(R^j,16),C=C+R|0,A=c(A^C,12),j=j+A|0,R=c(R^j,8),C=C+R|0,A=c(A^C,7),z=z+E|0,N=c(N^z,16),T=T+N|0,E=c(E^T,12),z=z+E|0,N=c(N^z,8),T=T+N|0,E=c(E^T,7),M=M+B|0,x=c(x^M,16),O=O+x|0,B=c(B^O,12),M=M+B|0,x=c(x^M,8),O=O+x|0,B=c(B^O,7),U=U+L|0,v=c(v^U,16),_=_+v|0,L=c(L^_,12),U=U+L|0,v=c(v^U,8),_=_+v|0,L=c(L^_,7);let S=0;n[S++]=f+j|0,n[S++]=o+z|0,n[S++]=h+M|0,n[S++]=u+U|0,n[S++]=l+L|0,n[S++]=a+A|0,n[S++]=d+E|0,n[S++]=w+B|0,n[S++]=g+O|0,n[S++]=y+_|0,n[S++]=p+C|0,n[S++]=b+T|0,n[S++]=m+N|0,n[S++]=H+x|0,n[S++]=I+v|0,n[S++]=F+R|0}function Ft(e,t,i,n){let s=e[0],r=e[1],f=e[2],o=e[3],h=t[0],u=t[1],l=t[2],a=t[3],d=t[4],w=t[5],g=t[6],y=t[7],p=i[0],b=i[1],m=i[2],H=i[3];for(let F=0;F<20;F+=2)s=s+h|0,p=c(p^s,16),d=d+p|0,h=c(h^d,12),s=s+h|0,p=c(p^s,8),d=d+p|0,h=c(h^d,7),r=r+u|0,b=c(b^r,16),w=w+b|0,u=c(u^w,12),r=r+u|0,b=c(b^r,8),w=w+b|0,u=c(u^w,7),f=f+l|0,m=c(m^f,16),g=g+m|0,l=c(l^g,12),f=f+l|0,m=c(m^f,8),g=g+m|0,l=c(l^g,7),o=o+a|0,H=c(H^o,16),y=y+H|0,a=c(a^y,12),o=o+a|0,H=c(H^o,8),y=y+H|0,a=c(a^y,7),s=s+u|0,H=c(H^s,16),g=g+H|0,u=c(u^g,12),s=s+u|0,H=c(H^s,8),g=g+H|0,u=c(u^g,7),r=r+l|0,p=c(p^r,16),y=y+p|0,l=c(l^y,12),r=r+l|0,p=c(p^r,8),y=y+p|0,l=c(l^y,7),f=f+a|0,b=c(b^f,16),d=d+b|0,a=c(a^d,12),f=f+a|0,b=c(b^f,8),d=d+b|0,a=c(a^d,7),o=o+h|0,m=c(m^o,16),w=w+m|0,h=c(h^w,12),o=o+h|0,m=c(m^o,8),w=w+m|0,h=c(h^w,7);let I=0;n[I++]=s,n[I++]=r,n[I++]=f,n[I++]=o,n[I++]=p,n[I++]=b,n[I++]=m,n[I++]=H}var qt=st(Ut,{counterRight:!1,counterLength:4,allowShortKeys:!1}),Vt=st(Ut,{counterRight:!1,counterLength:8,extendNonceFn:Ft,allowShortKeys:!1});var Pt=new Uint8Array(16),bt=(e,t)=>{e.update(t);let i=t.length%16;i&&e.update(Pt.subarray(i))},Zt=new Uint8Array(32);function mt(e,t,i,n,s){let r=e(t,i,Zt),f=dt.create(r);s&&bt(f,s),bt(f,n);let o=pt(n.length,s?s.length:0,!0);f.update(o);let h=f.digest();return P(r,o),h}var Lt=e=>(t,i,n)=>({encrypt(r,f){let o=r.length;f=ft(o+16,f,!1),f.set(r);let h=f.subarray(0,-16);e(t,i,h,h,1);let u=mt(e,t,i,h,n);return f.set(u,o),P(u),f},decrypt(r,f){f=ft(r.length-16,f,!1);let o=r.subarray(0,-16),h=r.subarray(-16),u=mt(e,t,i,o,n);if(!at(h,u))throw new Error("invalid tag");return f.set(r.subarray(0,-16)),e(t,i,f,f,1),P(u),f}}),re=ot({blockSize:64,nonceLength:12,tagLength:16},Lt(qt)),At=ot({blockSize:64,nonceLength:24,tagLength:16},Lt(Vt));return Tt(Wt);})();
/*! Bundled license information:

@noble/ciphers/esm/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)
*/
