'use strict'
// El identificador estable conserva la cuenta, el historial y la derivación de la clave.
const adminLogin='Miguel R'
function accountId(value){
 const entered=value.trim().replace(/\s+/g,' ').toLowerCase()
 if(entered==='subjefe'||entered==='sub jefe')return 'subjefe'
 if(entered===adminLogin.toLowerCase())return 'jefe'
 return /^cafe[0-9]+$/.test(entered)?entered:''
}
const $=id=>document.getElementById(id), val=id=>$(id).value.trim(), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cash=c=>'C$ '+(c/100).toFixed(2), qty=n=>n.toFixed(2), sum=(a,f)=>a.reduce((t,r)=>t+f(r),0)
const day=(d=new Date(Date.now()-21600000))=>[d.getUTCFullYear(),('0'+(d.getUTCMonth()+1)).slice(-2),('0'+d.getUTCDate()).slice(-2)].join('-')
const btn=(label,fn,alt=false)=>'<button class="'+(alt?'alt':'')+'" onclick="'+fn+'">'+label+'</button>'
const field=(id,label,type='text',value='',step='.01')=>'<label>'+label+'<input id="'+id+'" type="'+type+'" '+(type==='number'?'step="'+step+'" min="0"':'')+' value="'+value+'" autocomplete="off"></label>'
const card=s=>'<article>'+s+'</article>', show=s=>{$('root').innerHTML=s;scrollTo(0,0)}
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>('0'+x.toString(16)).slice(-2)).join('')
function localTeam(){
 const old=JSON.parse(Phone.read())
 if(!old||old.users.length<2)return alert('No hay equipo anterior.')
 const p=val('previous')
 if(Phone.hash(p,old.users[0].salt)!==old.users[0].hash)return alert('Clave local incorrecta')
 const a=old.users.slice(1).map(u=>[u.name,...(u.history||[0,0,0])])
 if(confirm('Se importarán solo los nombres y acumulados de la versión anterior. Los movimientos y las contraseñas locales seguirán separados.'))ingest(JSON.stringify(a))
}
function manualTeam(start){
 return db.calendar&&start>=shiftDate(db.calendar.starts[4],14)
}
function periodWorkers(start){
 if(!manualTeam(start))return workers().filter(u=>inPeriod(u,start))
 const people=new Map(workers().map(u=>[u.id,u]))
 return (db.teams?.[start]||[]).map(id=>people.get(id)).filter(Boolean)
}
function inPeriod(u,start){
 if(manualTeam(start))return !!db.teams?.[start]?.includes(u.id)
 return u.position!=null||!u.periods||u.periods.includes(start)||rows(u.id).some(e=>e.type==='Corte'&&e.date>=start&&e.date<shiftDate(start,14))
}
function registry(){
 if(!db.teams){$('matches').textContent='Actualiza Finca.gs a 1.7.0 y sincroniza.';return}
 if(db.release!==150){$('matches').textContent='Actualiza Finca.gs a 1.5.0 para usar el registro.';return}
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
 const query=clean(val('name')),start=fortnightStart(day())
 const found=workers().filter(u=>clean(u.name+' '+u.id).includes(query))
 $('matches').innerHTML=query?found.map(u=>'<p>'+esc(u.name)+' · '+u.id+(inPeriod(u,start)?' · Ya incluido':btn('Agregar a esta quincena',"send({op:'join',target:'"+u.id+"'})",true))+'</p>').join('')+(found.some(u=>clean(u.name)===query)?'':btn('Crear nuevo y agregar','issue(0)')):''
}
function quick(date=day(),reviewed=false){
 if(!boss()&&db.id!=='subjefe')return
 if(!countBook)return say('No se pudo leer la copia local. Vuelve a abrir la aplicación.')
 if(db.id==='subjefe'&&date<fortnightStart(day())){
  if($('fastdate'))$('fastdate').value=$('fastdate').defaultValue
  return say('Solo puedes editar la quincena actual')
 }
 if(db.release!==150)return alert('Actualiza Finca.gs a 1.5.0 en la base y vuelve a conectar.')
 const monday=period(date,1),k=db.calendar?.starts.indexOf(monday)??-1,i=new Date(date).getUTCDay()-1
 if(!date||date>day()||i<0||k>=0&&k<4){
  if($('fastdate'))$('fastdate').value=$('fastdate').defaultValue
  return alert('Selecciona una jornada de lunes a sábado que puedas editar.')
 }
 const team=periodWorkers(fortnightStart(date))
 const draft=myCounts().find(c=>c.date===date)
 if(draft?.state==='ready'){
  render()
  return say('Ya hay una jornada pendiente para esta fecha. Espera el envío antes de volver a editar.')
 }
 if(draft){
  const users=new Map(team.map(u=>[u.id,u]))
  if(draft.list.some(t=>!users.has(t.id))||draft.add.length&&(!Number.isInteger(db.next197)||draft.start!==activeStart(day()))){
   render()
   return say('Cambió la lista o el período. Revisa las cantidades de la copia local antes de descartarla.')
  }
  const conflict=draft.list.some(t=>dayCell(users.get(t.id),i,k,monday)!==t.before||boss()&&(rows(t.id).find(e=>e.type==='Corte'&&e.date===date&&e.status==='Confirmado')?.price||db.price)!==t.price)
  if(!reviewed&&(conflict||draft.state==='review'))return reviewCount(draft.key)
 }
 screen='daily'
 show(btn('Volver','back197()',true)+card('<h2>Recuento rápido</h2><input id=fastdate type=date max="'+day()+'" value="'+date+'" onchange="if(dirty197()){this.value=\''+date+'\';say(\'Guarda primero la jornada\')}else quick(this.value)"><aside>Deja en blanco los cortes que no cambian. El contador solo suma lo escrito.</aside>')+card(team.map(u=>{
  const before=dayCell(u,i,k,monday)
  const event=rows(u.id).find(e=>e.type==='Corte'&&e.date===date&&e.status==='Confirmado')
  return '<div class=picker><label for="'+u.id+'">'+esc(u.name)+'<small>'+u.id+'</small></label><input class=fast id="'+u.id+'" type=number min=0 max=1000 step=.25 inputmode=decimal enterkeyhint=next data-before="'+before+'" data-price="'+(event?.price||db.price)+'" placeholder="'+qty(before)+'"></div>'
 }).join('')+additions197(date))+'<article class=sticky><div><b id=counter></b><small id=draftState role=status></small></div>'+btn('Guardar jornada','saveFast()')+'</article>')
 const inputs=[...document.querySelectorAll('.fast')]
 inputs.forEach((el,n)=>{
  el.oninput=()=>{el.required=false;el.classList.toggle('changed',!!el.value||el.validity.badInput);markAmount(el);count197();draftCount()}
  el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(inputs[n+1])inputs[n+1].focus();else el.blur()}}
 })
 restoreCount(draft,reviewed)
}
function fastList(){
 return [...document.querySelectorAll('.fast.changed')].map(el=>({id:el.id,q:el.valueAsNumber,before:+el.dataset.before,price:+el.dataset.price})).filter(t=>t.before!==t.q)
}
function clean197(name){
 return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
}
function additions197(date){
 const start=activeStart(date)
 if(!start||start!==activeStart(day()))return '<aside>Solo se pueden añadir trabajadores en la quincena actual. Comprueba el inicio en Ajustes.</aside>'
 if(!Number.isInteger(db.next197))return '<aside>Para añadir trabajadores aquí, actualiza Finca.gs a 2.0.0 en la base privada y sincroniza.</aside>'
 return '<div id="added197"></div><section id="panel197">'+
  '<button class="alt" id="open197" onclick="open197()">＋ Añadir trabajador</button>'+
  '<div id="search197" hidden><label>Nombre o usuario<input id="query197" type="search" autocomplete="off" maxlength="140" placeholder="Buscar o escribir nombre nuevo" oninput="matches197();draftCount()"></label>'+
  '<div id="results197"></div>'+btn('Cancelar','close197()',true)+'</div>'+
  '<aside>Los nombres y las latas se envían juntos a 26-27 al guardar la jornada.</aside></section>'
}
function open197(){
 $('open197').hidden=true
 $('search197').hidden=false
 $('query197').focus()
 $('query197').scrollIntoView({block:'center'})
}
function close197(){
 $('query197').value=''
 $('results197').textContent=''
 $('open197').hidden=false
 $('search197').hidden=true
 draftCount()
}
function matches197(){
 const q=clean197(val('query197')),results=$('results197')
 results.textContent=''
 if(!q)return
 const people=workers()
 const matches=people.filter(u=>clean197(u.name+' '+u.id).includes(q))
 const staged=added197()
 for(const u of matches.slice(0,8)){
  const present=$(u.id)||staged.some(t=>t.id===u.id)
  const b=document.createElement('button')
  b.className='alt'
  b.textContent=u.name+' · '+u.id+(present?' · Ya está en la lista':'')
  b.disabled=!!present
  b.onclick=()=>add197(u)
  results.append(b)
 }
 if(matches.length>8)results.insertAdjacentHTML('beforeend','<aside>Escribe más letras para filtrar.</aside>')
 if(people.some(u=>[clean197(u.name),u.id].includes(q)))return
 if(staged.some(t=>clean197(t.name)===q)){
  results.insertAdjacentHTML('beforeend','<aside>Ya está en la lista.</aside>')
  return
 }
 const name=val('query197').replace(/\s+/g,' ')
 if(/^[=+@-]/.test(name))return
 const b=document.createElement('button')
 b.textContent='Crear y añadir · '+name
 b.onclick=()=>add197({name})
 results.append(b)
}
function added197(){
 return [...document.querySelectorAll('#added197 .picker')].map(el=>el.person)
}
function add197(u,restore=false){
 if(pending||!$('added197')||!restore&&$('search197').hidden)return
 const date=val('fastdate')
 const before=u.id?dayCell(u,new Date(date).getUTCDay()-1,-1,period(date,1)):0
 const prior=u.id&&rows(u.id).find(e=>e.date===date&&e.type==='Corte'&&e.status==='Confirmado')
 const row=document.createElement('div')
 row.className='picker'
 row.person={name:u.name,id:u.id,before,price:prior?.price||db.price}
 row.innerHTML='<div><b>'+esc(u.name)+'</b><small>'+(u.id||'Nuevo registro')+(before?' · Antes '+qty(before):'')+'</small><button class="alt remove197">Quitar</button></div>'+
  '<input type="number" min="0" max="1000" step=".25" inputmode="decimal" class="amount197" aria-label="Latas" placeholder="Latas" required>'
 row.querySelector('button').onclick=()=>{row.remove();count197();matches197();draftCount()}
 $('added197').append(row)
 close197()
 count197()
 const input=row.querySelector('input')
 input.oninput=()=>{markAmount(input);count197();draftCount()}
 if(restore){
  if(!$('fastdate').reviewed)row.person={...u}
  input.value=u.raw
  markAmount(input)
 }
 input.onkeydown=e=>{
  if(e.key==='Enter'&&input.reportValidity()){e.preventDefault();open197()}
 }
 if(restore)return
 input.focus()
 row.scrollIntoView({block:'center'})
}
function count197(){
 const fields=[...document.querySelectorAll('.fast.changed,.amount197')]
 const valid=fields.filter(t=>t.validity.valid&&t.value)
 $('counter').textContent=fields.length!==valid.length?'Revisa las latas':valid.length?valid.length+(valid.length===1?' anotación':' anotaciones')+' · '+qty(sum(valid,t=>t.valueAsNumber))+' latas':''

}
function dirty197(){
 return !!(document.querySelector('.fast.changed')||added197().length||$('query197')&&val('query197'))
}
function back197(){
 if(pending)return
 if(dirty197()&&!draftCount())return say('No se pudo guardar el borrador. Revisa el espacio del dispositivo.')
 render()
}
function valid197(){
 const el=[...document.querySelectorAll('.fast.changed,.amount197')].find(x=>!x.validity.valid)
 if(el){
  el.focus()
  el.scrollIntoView({block:'center'})
  el.reportValidity()
  return false
 }
 if($('query197')&&val('query197')){
  $('query197').focus()
  $('results197').insertAdjacentHTML('afterbegin','<aside role="alert">Selecciona una ficha, crea el registro o pulsa Cancelar.</aside>')
  return false
 }
 return true
}
// Solo las jornadas que el usuario ha cerrado se pueden transmitir.
// Conservar los valores originales permite detectar ediciones concurrentes.
const alertCans=30
let countBook
try{
 countBook=JSON.parse(Phone.readCounts())
 if(!Array.isArray(countBook))throw Error()
}catch{countBook=null}
function myCounts(){
 if(!db||db.temp||!['jefe','subjefe'].includes(db.id))return []
 return (countBook||[]).filter(c=>c.owner===db.id&&c.origin===Phone.address())
}
function storeCount(entry,remove=false){
 if(!countBook)return false
 const next=countBook.filter(c=>c.key!==entry.key)
 if(!remove)next.push(entry)
 try{
  if(!Phone.writeCounts(JSON.stringify(next)))return false
  countBook=next
  return true
 }catch{return false}
}
function collectCount(){
 const form=$('fastdate')
 const inputs=[...document.querySelectorAll('.fast.changed')]
 const list=inputs.map(el=>({id:el.id,name:db.users.find(u=>u.id===el.id)?.name||el.id,
  raw:el.value,before:+el.dataset.before,price:+el.dataset.price}))
 const add=[...document.querySelectorAll('#added197 .picker')].map(row=>({...row.person,raw:row.querySelector('input').value}))
 return {key:form.reference,owner:db.id,origin:Phone.address(),date:form.defaultValue,start:activeStart(form.defaultValue),
  state:'draft',list,add,query:$('query197')?.value||''}
}
function markAmount(el){
 const row=el.closest('.picker')
 let hint=row.querySelector('.highCans')
 if(el.valueAsNumber>=alertCans){
  if(!hint){
   hint=document.createElement('small')
   hint.className='highCans'
   row.firstElementChild.append(hint)
  }
  hint.textContent='Revisar · '+qty(el.valueAsNumber)+' latas'
 }else hint?.remove()
 row.classList.toggle('unusual',!!row.querySelector('.highCans'))
}
function draftCount(){
 const form=$('fastdate')
 if(!form||form.restoring||pending)return
 const entry=collectCount(),empty=!entry.list.length&&!entry.add.length&&!entry.query.trim()
 const ok=storeCount(entry,empty)
 const status=$('draftState')
 status.classList.toggle('failed',!ok)
 status.textContent=!ok?'No se pudo guardar en este dispositivo. Revisa el espacio.':empty?'':'Borrador guardado en este dispositivo'
 return ok
}
function restoreCount(entry,reviewed){
 const form=$('fastdate')
 form.reference=entry?.key||key()
 if(!entry)return
 form.restoring=true
 form.reviewed=reviewed
 for(const t of entry.list){
  const el=$(t.id)
  el.value=t.raw
  el.classList.add('changed')
  if(!reviewed){
   el.dataset.before=t.before
   el.dataset.price=t.price
  }
  // Un campo incompleto nunca debe convertirse en cero al reabrir.
  el.required=!t.raw
  markAmount(el)
 }
 for(const t of entry.add)add197(t,true)
 if(entry.query&&$('query197')){
  $('open197').hidden=true
  $('search197').hidden=false
  $('query197').value=entry.query
  matches197()
 }
 form.restoring=false
 count197()
 $('draftState').textContent='Borrador recuperado · '+entry.date
}
function reviewAmounts(date,rows,action){
 const high=rows.filter(t=>t.q>=alertCans)
 if(!high.length)return action()
 confirm196({title:'Revisa las cantidades',caption:date+' · Hay cortes de '+alertCans+' latas o más por persona. Comprueba el decimal.',
  info:high.map(t=>[t.name,qty(t.q)+' latas']),ok:'Confirmar y guardar'},action)
 $('back196').textContent='Corregir'
 $('back196').addEventListener('click',()=>{
  const el=document.querySelector('.unusual input')
  if(el){el.focus();el.select();el.scrollIntoView({block:'center'})}
 })
}
function saveFast(){
 if(pending||!boss()&&db.id!=='subjefe'||!valid197())return
 const entry=collectCount()
 if(entry.date!==val('fastdate'))return say('Comprueba la fecha de la jornada.')
 for(const row of [...entry.list,...entry.add]){
  if(!row.raw||!Number.isInteger(+row.raw*4)||+row.raw<0||+row.raw>1000)return say('Usa 0 o cuartos de lata.')
  row.q=+row.raw
 }
 entry.list=entry.list.filter(t=>t.before!==t.q)
 if(!entry.list.length&&!entry.add.length){
  if(storeCount(entry,true)){render();say('Sin cambios')}else say('Revisa el espacio disponible antes de salir.')
  return
 }
 reviewAmounts(entry.date,[...entry.list,...entry.add],()=>{
  entry.state='ready'
  if(!storeCount(entry))return confirm196({title:'No se guardó la jornada',caption:'Revisa el espacio del dispositivo. Conserva esta pantalla abierta y vuelve a guardar.'})
  render()
  say('Jornada guardada en el dispositivo · Pendiente de envío')
  sendCount()
 })
}
function countRequest(entry){
 const data=t=>({q:t.q,price:t.price,before:t.before})
 const r={op:'fast',date:entry.date,key:entry.key,list:entry.list.map(t=>({...data(t),id:t.id}))}
 if(entry.add.length){
  r.op='fast197'
  r.start=entry.start
  let next=db.next197
  r.add=entry.add.map(t=>{
   if(t.id)return {...data(t),id:t.id}
   const id='cafe'+String(next++).padStart(3,'0')
   const temporary=random()
   return {...data(t),id,name:t.name,temporary,pass:proof(temporary,id)}
  })
 }
 return r
}
function sendCount(){
 if(pending||session.paused||screen!=='main'||navigator.onLine===false||!db||db.temp)return false
 const entry=myCounts().find(c=>c.state==='ready')
 if(!entry)return false
 // Las claves temporales se crean al transmitir. Solo se persiste la referencia estable.
 const r=countRequest(entry)
 send(r,()=>{
  if(!storeCount(entry,true)){
   entry.state='review'
   entry.error='La base recibió la jornada. No se pudo retirar la copia local.'
  }
  render()
  say('Jornada recibida en la base · '+entry.date)
  if(myCounts().some(c=>c.state==='ready'))setTimeout(auto,400)
 },true)
 return true
}
function countFailure(r,v){
 const entry=myCounts().find(c=>c.key===r.key&&c.state==='ready')
 if(!entry)return false
 if(v.error==='Sesión caducada')return false
 if(v.retry){
  render()
  say('Jornada guardada en el dispositivo. Se reintentará la conexión.')
  return true
 }
 if(Number.isInteger(v.next197)&&db.next197!==v.next197){
  db.next197=v.next197
  save()
  render()
  setTimeout(auto,400)
  return true
 }
 entry.error=v.error
 entry.state='review'
 storeCount(entry)
 render()
 say('Revisa la jornada del '+entry.date+'. Se conservan las cantidades.')
 return true
}
function countPanel(){
 if(!db||!['jefe','subjefe'].includes(db.id))return ''
 if(!countBook)return card('No se pudieron leer los recuentos locales. Conserva los datos de la aplicación.')
 return myCounts().map(c=>{
  const draft=c.state==='draft',waiting=c.state==='ready'
  const label=draft?'Borrador':waiting?'Pendiente de envío':'Revisar jornada'
  const rows=[...c.list,...c.add]
  const total=sum(rows,t=>+t.raw||0)
  const details=rows.map(t=>'<p>'+esc(t.name)+' · <b>'+esc(t.raw||'Sin cantidad')+'</b></p>').join('')
  const action=waiting?(session.paused?btn('Reanudar nube','pauseCloud()',true):btn('Reintentar ahora','flush(true)',true)):
   (draft?btn('Continuar recuento',"quick('"+c.date+"')"):btn('Revisar datos',"reviewCount('"+c.key+"')",true))
  return '<article class="localCount"><small>'+label+' · '+c.date+'</small><details><summary>'+rows.length+' filas · '+qty(total)+' latas</summary>'+details+'</details>'+
   (c.error?'<aside>'+esc(c.error)+'</aside>':'')+action+
   (!waiting?btn('Descartar copia local',"dropCount('"+c.key+"')",true):'')+'</article>'
 }).join('')
}
function reviewCount(ref){
 const c=myCounts().find(x=>x.key===ref)
 if(!c||c.state==='ready')return
 screen='review'
 show(btn('Volver','render()',true)+card('<h2>Comparar jornada · '+c.date+'</h2><aside>'+esc(c.error||'Revisa la lista actual antes de volver a guardar.')+'</aside>'+
 [...c.list,...c.add].map(t=>{
  const u=db.users.find(u=>u.id===t.id)
  const old=u?dayCell(u,new Date(c.date).getUTCDay()-1,db.calendar?.starts.indexOf(period(c.date,1))??-1,period(c.date,1)):null
  return '<p><b>'+esc(t.name)+'</b><br>Escrito · '+esc(t.raw||'—')+'<br>Última consulta · '+(old===null?'Sin ficha':qty(old))+'</p>'
 }).join('')+btn('Abrir para corregir',"quick('"+c.date+"',true)")))
}
function dropCount(ref){
 const c=myCounts().find(x=>x.key===ref)
 if(!c||c.state==='ready')return
 confirm196({title:'Descartar copia local',caption:'Se perderán las anotaciones locales del '+c.date+'. Los registros de 26-27 se conservan.',ok:'Descartar'},()=>{
  if(storeCount(c,true))render()
  else say('No se pudo retirar la copia local.')
 })
}

function addControl(u,start){
 if(!manualTeam(start)||!db.teams)return ''
 const n=db.teams[start]?.indexOf(u.id)??-1
 return n>=0?'<p><b>En esta quincena · Nº '+(n+1)+'</b></p>':btn('Agregar a esta quincena',"send({op:'join',target:'"+u.id+"'})",true)
}
function editList(start,i,step){
 const ids=db.teams[start],target=ids[i],u=db.users.find(z=>z.id===target)
 const count=sum(rows(target).filter(e=>e.type==='Corte'&&e.status==='Confirmado'&&e.date>=start&&e.date<=shiftDate(start,13)),e=>e.q)
 if(!step&&!confirm('¿Quitar a '+u.name+' de la quincena del '+start+'?'+(count?' Tiene '+qty(count)+' latas. Se conservarán en el total y en la planilla.':'')+' Su ficha y su clave se conservan.'))return
 const y=scrollY
 send({op:'list181',target,start,order:ids.join(','),step,count},()=>{render();scrollTo(0,y)})
}
function listEditor(start){
 if(!boss()||!db.manual?.includes(start))return ''
 if(!db.retired)return '<aside>Actualiza Finca.gs a 1.8.0 para organizar la lista.</aside>'
 const team=periodWorkers(start)
 const info=db.rows192?'26-27 · Una sola hoja. Las filas se amplían antes de TOTALES.':'Actualiza Finca.gs a 1.9.2 y sincroniza para reunir todas las filas.'
 return '<aside>'+info+'</aside><details class=picker14 data-worker="manage"><summary>Organizar quincena · '+team.length+'</summary><aside>Las flechas cambian el orden en la app y en 26-27.</aside>'+team.map((u,i)=>{
  const action=step=>"editList('"+start+"',"+i+","+step+")"
  return '<div class=entry><b>'+(i+1)+'. '+esc(u.name)+'</b>'+(db.rows192?'<small>Fila prevista en 26-27 · '+(i+8)+'</small>':'')+'<nav>'+(i?btn('↑ Subir',action(-1),true):'')+(i+1<team.length?btn('↓ Bajar',action(1),true):'')+btn('Quitar',action(0))+'</nav></div>'
 }).join('')+'</details>'
}
function team(){
 const start=fortnightStart(day()),current=periodWorkers(start)
 const summary=manualTeam(start)?card('<h2>Quincena · '+start+'</h2>'+(db.teams?'<b>'+current.length+' en la lista</b>'+ (current.length?btn('Organizar en Quincena',"tab=6;chooseWeek('date',day())",true):''):'Actualiza Finca.gs a 1.7.0 y sincroniza.')):''
 return (Phone.read()!=='null'&&!db.imported?card(field('previous','Clave del jefe de la versión local','password')+btn('Importar equipo anterior','localTeam()',true)):'')+(workers().some(u=>!u.enabled)?btn('Generar claves de cuentas nuevas','batch()'):'')+card('<h2>Registro de trabajadores</h2><aside>Busca y agrega en el orden de la jornada. Cada quincena empieza con una lista vacía.</aside><label>Buscar o agregar por nombre<input id=name oninput="registry()" placeholder="Nombre y apellido"></label><div id=matches></div>'+(db.imported?'':btn('Importar Cosecha130.json','Phone.choose()',true)))+summary+card('<h2>Registro permanente · '+workers().length+'</h2>'+workers().map((u,k)=>'<details><summary>'+esc(u.name)+' · '+u.id+'</summary>'+addControl(u,start)+(u.off?'Inactivo':'Activo')+historyBox(u)+keyControl190(u)+btn('Generar clave y activar','issue('+db.users.indexOf(u)+')')+btn('Editar nombre','edit('+db.users.indexOf(u)+')',true)+(u.enabled?btn(u.off?'Reactivar':'Desactivar','toggle('+db.users.indexOf(u)+')',true):'')+'</details>').join(''))
}
function historyBox(u){if(!u.history)return '';let [a,b,c]=u.history;return '<p><b>Historial · '+qty(a+b+c)+' latas</b></p>Octubre · '+a+' × C$ 130<br>Noviembre · '+b+' × C$ 100<br>Hoja1 · '+c+' × C$ 85<aside>Pagos sin verificar. Excluido del saldo.</aside>'}
function period(date,mode){
 let d=new Date(date+'T12:00:00Z')
 if(mode===1){d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return day(d)}
 if(mode===2&&db.manual&&manualTeam(date))return activeStart(date)||period(date,1)
 if(mode===2&&db.calendar&&date>=db.calendar.starts[4]){
  const anchor=db.calendar.starts[4]
  return shiftDate(anchor,14*Math.floor((Date.parse(date)-Date.parse(anchor))/1209600000))
 }
 return mode===2?date.slice(0,7)+(d.getUTCDate()<16?'-01':'-16'):date
}
function rows(id){return db.events.filter(e=>!id||e.id===id)}
function totals(a){
 let ok=a.filter(e=>e.status==='Confirmado'),gross=sum(ok,e=>e.q?e.c:0),amount=t=>sum(ok,e=>e.type===t?e.c:0),advance=amount('Adelanto'),discount=amount('Descuento'),paid=amount('Pago')
 return {gross,advance,discount,paid,net:gross-advance-discount-paid,q:sum(ok,e=>e.q||0)}
}
function manageDeputy(disable=false){
 if(!confirm(disable?'¿Desactivar al subjefe y cerrar su acceso?':'¿Crear una clave temporal para el subjefe? La anterior dejará de funcionar.'))return
 const p=random()
 send({op:'deputy',disable,pass:disable?undefined:proof(p,'subjefe')},()=>{
  render()
  if(!disable)alert('Usuario · subjefe\nClave temporal · '+p+'\nEntrégala en privado.')
 })
}
function activeStart(date){
 return db?.manual?.find(s=>date>=s&&date<shiftDate(s,14))
}
function selectStart(create){
 const start=val('manualStart')
 if(!start||start>day()||period(start,1)!==start)return alert('Selecciona un lunes que ya haya llegado.')
 if(!confirm((create?'Crear una pestaña nueva y vacía':'Vincular la pestaña existente sin borrar sus datos')+' · Quincena '+start+' ¿Continuar?'))return
 send({op:'period171',start,create},()=>{tab=6;chooseWeek('date',start);say('Quincena vinculada · '+start)})
}
function manualPanel(){
 if(!db.manual)return card('Actualiza Finca.gs a 1.7.1 para elegir el inicio de la quincena.')
 const current=activeStart(day())
 return card('<h2>Quincenas</h2><p>'+(current?'Inicio actual · '+current:'Sin quincena activa')+'</p><aside>Elige el lunes de inicio. Si ya existe la pestaña en 26-27, usa Vincular existente. Solo se crea una nueva cuando lo pides.</aside>'+field('manualStart','Lunes de inicio','date',period(day(),1))+btn('Vincular existente','selectStart(false)')+btn('Crear quincena vacía','selectStart(true)',true))
}
function settings(){
 const deputy=card('<h2>Subjefe</h2><p>Recuento de latas, adelantos presenciales, registro de trabajadores y entrega de claves temporales.</p>'+(db.deputyActive===undefined?'Actualiza Finca.gs a 1.6.0':btn(db.deputyActive?'Renovar clave de subjefe':'Crear acceso de subjefe','manageDeputy()')+(db.deputyActive?btn('Desactivar acceso','manageDeputy(true)',true):'')))
 return manualPanel()+deputy+card('<h2>Condiciones</h2>'+field('price','C$ por lata','number',db.price/100)+field('min','Adelanto mínimo · C$','number',db.min/100)+field('max','Adelanto máximo · C$','number',db.max/100)+field('limit','Efectivo y otros motivos por quincena · 0 desactiva todos los adelantos','number',db.limit,'1')+'<aside>Hasta 4 recargas por trabajador y quincena.</aside>'+btn('Guardar ajustes','configure()')+(Phone.desktop?'':btn('Activar avisos locales','Phone.enable()',true)))
}
function feed(a){
 return a.map(e=>{
 let u=db.users.find(x=>x.id===e.id),i=db.events.indexOf(e)
 return card('<small>'+e.date+' · '+esc(u.name)+' · '+esc(u.id)+'</small><b>'+e.type+' · '+cash(e.c)+'</b><p>'+(e.q?qty(e.q)+' latas × '+cash(e.price):esc(e.note))+'</p>'+(e.type==='Adelanto'?'<small>'+(e.source==='Presencial'?(e.kind==='Recarga'?'Recarga':'Efectivo')+' presencial · '+(e.by==='subjefe'?'Subjefe':'Jefe'):'Solicitud desde la app')+'</small>':'')+e.status+(e.type==='Pago'?btn('Comprobante PDF','receipt('+i+')',true):'')+' '+esc(e.reply||'')+(boss()&&['Pendiente','Aprobado'].includes(e.status)?btn(e.status==='Aprobado'?(e.kind==='Recarga'?'Confirmar recarga realizada':'Confirmar entrega'):'Aprobar','decide('+i+',true)')+btn('Rechazar','decide('+i+',false)',true):''))
 }).join('')||card('Aún no hay movimientos.')
}
function dashboard(){
 let u=boss()?db.users[selected]:me,a=rows(u&&u.id),t=totals(a)
 let html=boss()?'<select onchange="selected=Number(this.value);render()"><option value="-1">Toda la finca</option>'+workers().map((x,k)=>'<option value="'+db.users.indexOf(x)+'" '+(selected===db.users.indexOf(x)?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':''
 if(boss()&&db.review196?.length)html+=card('<b>Posible adelanto duplicado</b>'+btn('Revisar adelantos','tab=1;render()'))
 if(boss())html+=handButton()
 html+='<div class=hero><small>SALDO · NUEVOS REGISTROS</small><strong>'+cash(t.net)+'</strong>'+qty(t.q)+' latas confirmadas · '+cash(t.gross)+'</div>'
 const recharges=sum(a.filter(e=>e.type==='Adelanto'&&e.status==='Confirmado'&&e.kind==='Recarga'),e=>e.c)
 html+=card('<b>Adelantos entregados · '+cash(t.advance)+'</b><small>Efectivo y otros · '+cash(t.advance-recharges)+' · Recargas · '+cash(recharges)+'</small>Descuentos · '+cash(t.discount)+'<br>Pagos · '+cash(t.paid))
 html+=card(['Hoy','Semana desde','Quincena desde'].map((l,m)=>{
 let start=period(day(),m),v=totals(a.filter(e=>period(e.date,m)===start))
 if(db.calendar)db.calendar.starts.forEach((monday,k)=>{
  for(let j=0;j<6;j++){
   if(period(shiftDate(monday,j),m)!==start)continue
   const q=sum(u?[u]:workers(),person=>k<4?(person.past||[])[k*6+j]||0:(person.days||[])[1+6*(k-4)+j]||0)+(!u&&k<4?db.calendar.other[k*6+j]:0)
   v.q+=q;v.gross+=q*(k<2?13000:k<4?10000:8500)
  }
 })
 return '<small>'+l+' '+start+'</small><b>'+qty(v.q)+' latas · '+cash(v.gross)+'</b><progress max="'+Math.max(1,t.q,v.q)+'" value="'+v.q+'"></progress>'
 }).join('')+'<aside>Bruto del período · Incluye jornadas fechadas de Excel · Semana desde el lunes · El jefe establece el inicio de cada quincena.</aside>')
 if(u)html=(u.history||u.days?individual(u):'')+html
 if(!u&&db.imported)html+=card('Historial importado · '+qty((db.priorOther||0)+sum(workers(),u=>sum(u.history||[],x=>x)))+' latas<br>Pagos sin verificar')
 if(boss()&&u)html+=card(field('amount','Importe en C$','number')+field('note','Motivo o referencia')+btn('Registrar pago entregado',"record('Pago')")+btn('Aplicar descuento',"record('Descuento')",true))
 return html+btn('Imprimir o guardar PDF','Phone.printPage()',true)+'<h2>Movimientos</h2>'+feed(a)
}
let session=JSON.parse(Phone.cache())||{queue:[]},db=session.db,me,selected=-1,tab=0,pending=null,screen='login'
const boss=()=>db.id==='jefe',workers=()=>db.users.slice(1).filter(u=>!u.hidden).sort((a,b)=>(a.position??99999)-(b.position??99999)),key=()=>random()+random()
const proof=(p,id)=>Phone.hash(p,'FincaLasVegas.1.'+id)
const say=t=>$('status').textContent=t
function save(){
 const auth=db&&!db.temp&&!session.paused?JSON.stringify({id:db.id,token:db.token,op:'ping'}):''
 if(!Phone.store(JSON.stringify(session),auth,db?db.signal:''))alert('No se guardó en este teléfono. Verifica espacio disponible.')
}
function send(r,done,quiet=false){
 if(db&&!boss()&&db.id!=='subjefe'&&!['sync','password'].includes(r.op)&&!(r.op==='record'&&r.type==='Adelanto'))return
 if(pending)return
 if(session.paused){say('Nube en pausa · Reanuda para conectar');return}
 if(db){r.id=db.id;r.token=db.token}
 if(!r.key)r.key=key()
 pending={r,done,quiet}
 document.body.classList.add('wait');say('Consultando la nube…')
 Phone.call(JSON.stringify(r))
}
function receive(raw){
 const {r,done,quiet}=pending;pending=null;document.body.classList.remove('wait')
 const v=JSON.parse(raw)
 if(v.error){
  say(v.error)
  if((r.op==='fast197'||r.op==='fast')&&countFailure(r,v))return
  if(v.error==='Sesión caducada'){logout(true);say('Vuelve a entrar. Los envíos pendientes se conservan.');return}
  if(r.op==='record'&&session.queue.includes(r)){
   delete r.token
   if(!v.retry)r.error=v.error
   save();render();say(v.error+' · Movimiento guardado en el teléfono');return
  }
  if(['hand195','review196'].includes(r.op))return issue196(v.error+(v.retry?' · Sincroniza y revisa el historial antes de intentar de nuevo.':''))
  if(!quiet)alert(v.error+(v.retry&&db?' · Sincroniza y verifica antes de repetir.':''))
  return
 }
 if(r.op==='reveal190'){say('');done(v);return}
 if(db&&db.signal!==v.signal&&v.signal)Phone.notice(v.signal.endsWith('|hand195')?'Adelanto presencial registrado':v.signal.endsWith('|Adelanto')?'Nueva solicitud de adelanto':v.signal.endsWith('|Corte')?'Nuevo corte registrado':v.signal.endsWith('|Pago')?'Pago registrado':v.signal.endsWith('|settings')?'Se actualizaron las condiciones de corte':'Hay novedades en tu cuenta. Revisa los movimientos.')
 if(db?.calendar&&v.calendar&&session.lastPeriod&&session.lastPeriod!==fortnightStart(day())&&weekStart===session.lastPeriod)weekStart=period(day(),1)
 if(v.calendar&&(!db||!db.calendar)){weekMode='date';weekStart=period(day(),1)}
 session.db=db=v;if(v.calendar)session.lastPeriod=fortnightStart(day());session.last=new Date().toLocaleString('es-NI');save();say('')
 me=db.users&&db.users.find(u=>u.id===db.id)
 if(db.temp){screen='password';show(card(field('fresh','Contraseña nueva · al menos 10 caracteres','password')+btn('Guardar clave','renew()')+updateButton()+btn('Salir','logout()',true)));return}
 const expanded=[...document.querySelectorAll('.picker14[open]')].map(el=>el.dataset.worker)
 const y=scrollY
 if(done)done(v);else render()
 if((r.op==='sync'||r.op==='list181')&&screen==='main'){
  for(const el of document.querySelectorAll('.picker14'))if(expanded.includes(el.dataset.worker))el.open=true
  scrollTo(0,y)
 }
 if(v.sheetStatus&&r.op!=='hand195')say(v.sheetStatus)
}
function login(setup=false){
 screen='login';harvestPeriod='';harvestView='cut';weekMode='date';weekStart='';tab=0;selected=-1
 show(card('<h2>'+(setup?'Activar al jefe · '+adminLogin:'Acceso a la finca')+'</h2>'+(setup?field('url','URL de Google Apps Script · /exec')+field('code','Código privado de activación','password'):field('user','Usuario'))+field('pass',setup?'Nueva contraseña de jefe · mínimo 10 caracteres':'Contraseña','password')+btn(setup?'Activar':'Iniciar sesión','enter('+setup+')')+btn(setup?'Volver':'Primera activación del jefe','login('+!setup+')',true))+cloudPanel()+'<aside>Versión 2.0.0 · La primera conexión requiere internet. El jefe recibe el código en Google Sheets.</aside>'+(Phone.read()!=='null'?btn('Abrir versión local anterior','legacy()',true):''))
}
function updateButton(){
 return btn('Buscar actualizaciones','Phone.updates()',true)
}
function cloudPanel(){
 const url=Phone.address(),paused=session.paused
 return card(updateButton()+'<h2>Nube</h2><b>'+(paused?'En pausa':url?'Habilitada':'Sin URL guardada')+'</b>'+
  (paused?'<p>Los envíos y avisos están detenidos.</p>':'')+
  btn(paused?'Reanudar nube':'Pausar nube','pauseCloud()',!paused)+
  '<details'+(paused?' open':'')+'><summary>Cambiar URL de la app web</summary>'+
  '<label>URL de Apps Script<textarea id="cloudUrl" rows="4" style="font:inherit;width:100%;padding:8px" spellcheck="false" autocapitalize="off">'+esc(url)+'</textarea></label>'+
  '<aside>Usa solo la dirección /exec que verificaste con el jefe. Cambiarla cierra la sesión de este dispositivo.</aside>'+
  btn('Guardar URL y reanudar','replaceCloud()')+'</details>')
}
function pauseCloud(){
 if(pending)return
 session.paused=!session.paused
 save();say('')
 if(db){render();if(!session.paused)flush(true)}
 else login()
}
function replaceCloud(){
 if(pending)return
 const url=val('cloudUrl'),old=Phone.address()
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]{20,}\/exec$/.test(url))return alert('Pega la URL completa de Apps Script terminada en /exec.')
 if(url===old){if(session.paused)pauseCloud();else say('La dirección ya está guardada.');return}
 const q=session.queue.filter(x=>!x.origin||x.origin===old)
 if(!confirm('¿Guardar esta URL verificada y volver al inicio de sesión?'+(q.length?' Los '+q.length+' envíos pendientes quedarán en este teléfono hasta volver a la URL anterior.':'')))return
 const queue=session.queue.map(({token,...x})=>({...x,origin:x.origin||old}))
 pending={address:true};document.body.classList.add('wait')
 Phone.replaceAddress(url,JSON.stringify({queue,paused:false}))
}
function addressResult(ok){
 pending=null;document.body.classList.remove('wait')
 if(!ok)return say('Cambio cancelado o dirección no guardada.')
 session=JSON.parse(Phone.cache());db=me=null;login();say('URL guardada. Inicia sesión para comprobar la conexión.')
}
function legacy(){
 Phone.local(true)
}
function logout(force=false){
 if(!force&&session.queue.length&&!confirm('Hay movimientos pendientes. Se enviarán cuando vuelva a entrar su autor. ¿Salir?'))return
 delete session.db;db=me=null;save();say('');login()
}
function enter(setup){
 if(session.paused)return say('Reanuda la nube antes de entrar.')
 let id=setup?'jefe':accountId(val('user')),p=val('pass')
 if(!id||!p||setup&&(p.length<10||!val('code')))return alert('Revisa los campos')
 if(setup&&val('url')&&!Phone.configureUrl(val('url')))return alert('Revisa la URL o cámbiala en Nube antes de activar')
 send({op:setup?'activate':'login',id,loginName:id==='jefe'?adminLogin:id,pass:proof(p,id),activation:setup?val('code'):''},()=>{Phone.enable();render();flush()})
}
function passwordScreen(){
 screen='password';show(card(field('fresh','Nueva contraseña · mínimo 10 caracteres','password')+btn('Guardar','renew()')+btn('Volver','render()',true)))
}
function renew(){
 let p=val('fresh');if(p.length<10)return alert('Usa 10 caracteres como mínimo')
 send({op:'password',pass:proof(p,db.id)},()=>{Phone.enable();render()})
}
function ingest(text){
 if(!boss())return
 try{let a=JSON.parse(text)
 if(a.finca===130){
  if(db.format!==130)return alert('Actualiza Finca.gs y sincroniza')
  if(db.roster)return alert('Ya está instalado el equipo de Hoja1')
  if(confirm('¿Eliminar la importación anterior del listado y sustituirla por '+a.rows.length+' fichas en orden de Hoja1? Las fichas históricas externas se archivan y desactivan. Se conservan los movimientos y las claves de los usuarios coincidentes.'))send({op:'replace',rows:a.rows,priorOther:a.priorOther,confirm:true})
  return
 }
 if(db.format===130)return alert('Selecciona Cosecha130.json')
 if(a.finca===120){
  if(confirm('Importar '+a.rows.length+' fichas · '+qty(sum(a.rows,r=>r[1]+r[2]+r[3]))+' latas como historial sin volver a pagarlas'))send({op:'archive',rows:a.rows})
  return
 }
 let total=sum(a,r=>r[1]+r[2]+r[3])
 if(confirm('Importar '+a.length+' fichas y '+qty(total)+' latas sin afectar el saldo. ¿Continuar?'))send({op:'import',rows:a})
 }catch(e){alert('Selecciona Cosecha.json')}
}
function issue(i){
 const u=db.users[i],p=random(),name=i?u.name:val('name')
 if(!name||i&&!confirm('¿Restablecer la clave de '+name+'?'))return
 send({op:'issue',target:i?u.id:'',name,temporary:db.vault190?p:undefined,pass:proof(p,i?u.id:'cafe'+String(db.users.length).padStart(3,'0')),expectedCount:db.users.length},v=>{render();alert(name+' · '+(i?u.id:v.users[v.users.length-1].id)+'\nContraseña temporal: '+p)})
}
function batch(){
 const list=workers().filter(u=>!u.enabled).slice(0,100).map(u=>({...u,p:random()}))
 if(!confirm('Activar '+list.length+' cuentas nuevas. Guarda la lista privada en PDF antes de volver.'))return
 send({op:'batch',list:list.map(u=>({id:u.id,temporary:db.vault190?u.p:undefined,pass:proof(u.p,u.id)}))},()=>report('<h2>Claves temporales</h2><p>Privado · Entregar individualmente</p><table>'+list.map(u=>'<tr><td>'+esc(u.name)+'</td><td>'+u.id+'</td><td>'+u.p+'</td></tr>').join('')+'</table>'))
}
function edit(i){let u=db.users[i],name=prompt('Nombre completo',u.name);if(name)send({op:'edit',target:u.id,name})}
function toggle(i){send({op:'toggle',target:db.users[i].id})}
function configure(){
 let [price,min,max]=['price','min','max'].map(k=>Math.round(Number(val(k))*100))
 const rateStart=activeStart(day())||''
 const payload={op:'settings',price,min,max,limit:Number(val('limit')),review:true,priceBefore:db.price,rateStart}
 if(price===db.price)return send(payload)
 if(!db.rateSync200)return issue196('Actualiza Finca.gs a 2.0.0 y sincroniza antes de cambiar la tarifa.')
 if(!Number.isSafeInteger(price)||price<=0)return issue196('Escribe un precio válido por lata.')
 confirm196({title:'Cambiar precio por lata',caption:rateStart?'Se actualizará la columna V y se recalcularán todos los cortes de la quincena iniciada el '+rateStart+'.':'Sin quincena activa. La tarifa se usará para los próximos cortes.',info:[['Actual',cash(db.price)],['Nuevo',cash(price)]],warning:'Las quincenas anteriores se conservan.',ok:'Aplicar tarifa'},()=>send(payload))
}
function confirm196({title,person,amount,caption,info,ok,warning},act){
 if(pending||$('receipt196'))return
 const box=document.createElement('dialog')
 box.id='receipt196'
 box.setAttribute('aria-labelledby','receiptTitle')
 box.innerHTML='<div class="receiptTop"><img src="grano.png" alt=""><div><small>FINCA LAS VEGAS</small><h2 id="receiptTitle">'+esc(title)+'</h2></div></div>'+
 '<div class="receiptBody">'+(person?'<b>'+esc(person.name)+'</b><small>'+person.id+'</small>':'')+
 (amount!=null?'<strong>'+cash(amount)+'</strong>':'')+'<p>'+esc(caption)+'</p>'+
 (info||[]).map(([k,v])=>'<div class="receiptLine"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+
 (warning?'<p class="warning196">'+esc(warning)+'</p>':'')+
 '<div class="receiptAction">'+(act?'<button class="alt" id="back196">Volver</button>':'')+'<button id="ok196">'+esc(ok||'Entendido')+'</button></div></div>'
 document.body.append(box)
 const close=()=>{box.close();box.remove()}
 box.oncancel=e=>{e.preventDefault();close()}
 if(act)$('back196').onclick=close
 $('ok196').onclick=()=>{if(!box.open)return;close();if(act)act()}
 box.showModal()
}
function issue196(caption){
 confirm196({title:'Revisa la entrega',caption})
}
function reviews196(){
 if(!boss()||!db.review196?.length)return ''
 return db.review196.map((p,i)=>{
  const u=db.users.find(u=>u.id===p.id),e=db.events.find(e=>e.key===p.ref)
  return card('<small>REVISIÓN DE ADELANTOS · '+p.date+'</small><h2>¿Se registró dos veces?</h2><b>'+esc(u.name)+' · '+p.id+'</b><p>Dos registros de '+cash(p.c)+' con '+p.seconds+' segundos de diferencia.</p><p>'+esc(e.note)+'</p><div class="handTotals">Total de la quincena · '+cash(p.total)+'<b>Sin el segundo · '+cash(p.total-p.c)+'</b></div>'+btn('Anular el segundo','resolve196('+i+',true)')+btn('Fueron dos entregas','resolve196('+i+',false)',true))
 }).join('')
}
function resolve196(i,cancel){
 if(!boss()||pending)return
 const p=db.review196[i],u=db.users.find(u=>u.id===p.id)
 confirm196({title:cancel?'Anular el segundo':'Conservar ambos',person:u,amount:p.c,
  caption:cancel?'El primer adelanto se conserva. El segundo quedará anulado en el historial y se devolverá este importe al saldo.':'Confirma solo si hubo dos entregas reales.',
  info:[['Total de adelantos',cash(p.total)],['Nuevo total en X',cash(p.total-(cancel?p.c:0))]],
  ok:cancel?'Confirmar anulación':'Conservar ambos'},()=>{
   send({op:'review196',ref:p.ref,first:p.first,total:p.total,cancel},v=>{
    render()
    confirm196({title:cancel?'Registro anulado':'Revisión guardada',person:u,
     caption:v.sheetStatus||'Sincroniza para comprobar la columna X.',info:[['Adelantos',cash(p.total-(cancel?p.c:0))]]})
   })
  })
}
function result196(target,message,warning){
 const banner=$('handResult')
 if(!banner)return
 banner.className=warning?'warning196':'success196'
 banner.innerHTML='<span aria-hidden="true">'+(warning?'!':'✓')+'</span><div>'+message+'</div>'
 banner.hidden=false
 if($('handPerson').value!==target)$('handPerson').value=''
 banner.scrollIntoView({block:'nearest'})
}
function handButton(){
 return btn('Registrar adelanto presencial','openHand()')
}
function openHand(){
 if(!boss()&&db.id!=='subjefe')return
 const d=db.desk195
 if(!d?.revision)return issue196('Actualiza Finca.gs a 2.0.0 y sincroniza antes de registrar entregas.')
 if(!d.start||d.date!==day())return issue196('Sincroniza y verifica que el jefe haya iniciado la quincena actual.')
 if(!d.limit)return issue196('Los adelantos están desactivados en Ajustes.')
 const people=periodWorkers(d.start).filter(u=>d.people[u.id])
 if(!people.length)return issue196('Agrega trabajadores a la quincena antes de registrar entregas.')
 const current=boss()&&tab===0?db.users[selected]?.id:null
 screen='hand'
 const options=people.map(u=>'<option value="'+u.id+'" '+(u.id===current?'selected':'')+'>'+esc(u.name)+' · '+u.id+'</option>').join('')
 show(btn('Volver','render()',true)+card('<small>QUINCENA DESDE '+d.start+'</small><h2>Adelanto presencial</h2><div id="handResult" role="status" hidden></div><label>Trabajador<select id="handPerson" onchange="handFields(true)"><option value="">Selecciona a quién le entregaste</option>'+options+'</select></label><div id="handBody"></div>'))
 handFields()
}
function handFields(changed=false){
 if(changed)$('handResult').hidden=true
 const d=db.desk195,row=d.people[val('handPerson')]
 if(row?.review){$('handBody').innerHTML='<p class="warning196">Posible duplicado. El jefe debe revisarlo antes de hacer otra entrega a esta persona.</p>'+(boss()?btn('Revisar adelantos','tab=1;render()'):'');return}
 if(!row){$('handBody').innerHTML='';return}
 $('handBody').innerHTML='<div class="handTotals">Efectivo y otros · '+cash(row.cash)+'<br>Recargas · '+cash(row.phone)+'<b>Total entregado · '+cash(row.cash+row.phone)+'</b></div>'+
 (row.open?'<p role="alert">Hay '+row.open+' solicitud(es) sin resolver. Si es la misma entrega, el jefe debe confirmarla en Revisar para evitar duplicarla.</p>':'')+
 '<fieldset class="advance-kind"><legend>Entrega realizada</legend><label><input type="radio" name="handKind" checked onchange="handType()"> Efectivo</label><label><input type="radio" name="handKind" id="handPhone" onchange="handType()"> Recarga</label></fieldset>'+
 '<aside>De '+cash(d.min)+' a '+cash(d.max)+' por entrega.</aside><div id="handFields"></div>'+
 '<b id="handTotal"></b>'+btn('Confirmar entrega','deliverHand()')+'<aside>Se descontará del saldo y se sumará en la columna X de esta persona.</aside>'
 handType()
}
function handType(){
 $('handFields').innerHTML=$('handPhone').checked?
  field('amount','Precio de la recarga en C$','number')+'<label>Teléfono de la recarga<input id="phone" type="tel" maxlength="20" placeholder="8 dígitos" autocomplete="off"></label><aside>Registra la recarga después de realizarla con la operadora.</aside>':
  field('amount','Efectivo entregado en C$','number')+field('note','Motivo del adelanto')
 $('handTotal').textContent=''
 $('amount').oninput=()=>{
  const row=db.desk195.people[val('handPerson')],c=Math.round($('amount').valueAsNumber*100)
  $('handTotal').textContent=c>0&&$('amount').checkValidity()?'Total tras la entrega · '+cash(row.cash+row.phone+c):''
 }
}
function deliverHand(){
 if(pending||screen!=='hand'||(!boss()&&db.id!=='subjefe'))return
 const d=db.desk195,target=val('handPerson'),u=db.users.find(x=>x.id===target),row=d.people[target]
 const recharge=$('handPhone').checked,c=Math.round($('amount').valueAsNumber*100)
 if(!u||!row||!Number.isSafeInteger(c)||c<d.min||c>d.max||!$('amount').checkValidity())return issue196('Revisa el trabajador y el monto permitido.')
 const r={op:'hand195',date:d.date,start:d.start,target,c,kind:recharge?'Recarga':'Otro',before:row.cash+row.phone,open:row.open}
 if(recharge){
  r.phone=val('phone').replace(/[\s()-]/g,'').replace(/^\+?505(?=\d{8}$)/,'')
  if(!/^\d{8}$/.test(r.phone))return issue196('Escribe un teléfono de Nicaragua de 8 dígitos.')
 }else{
  r.note=val('note')
  if(!r.note||r.note.length>140)return issue196('Escribe un motivo de hasta 140 caracteres.')
 }
 const detail=recharge?'Recarga al '+r.phone:'Efectivo · '+r.note
 const repeat=row.delivered?.some(e=>e.kind===r.kind&&e.c===c)
 confirm196({title:'Confirmar entrega',person:u,amount:c,caption:detail,
  info:[['Adelantos previos',cash(r.before)],['Nuevo total en X',cash(r.before+c)]],
  warning:repeat?'Ya hay una entrega del mismo tipo e importe hoy. Continúa solo si entregaste el dinero otra vez.':'',
  ok:repeat?'Es otra entrega':'Ya entregué'},()=>{
   if(repeat)r.another=true
   send(r,v=>{
    const current=v.desk195?.people?.[target]
    if(!current||v.desk195.start!==r.start){render();return issue196('Entrega guardada. La quincena cambió. Verifica el registro antes de continuar.')}
    handFields()
    const warning=v.sheetStatus!=='26-27 actualizado'
    result196(target,'<b>'+esc(u.name)+' · '+cash(c)+' guardados</b>Total de adelantos · '+cash(current.cash+current.phone)+'<small>'+esc(v.sheetStatus||'Verifica la hoja')+(warning?' · No vuelvas a registrar esta entrega.':'')+'</small>',warning)
    if(!warning)$('amount')?.focus({preventScroll:true})
   })
  })
}
function advancePanel(){
 const allowed=db.limit>0
 const used=rows(db.id).filter(e=>e.type==='Adelanto'&&e.kind==='Recarga'&&!['Rechazado','Anulado'].includes(e.status)&&period(e.requested||e.date,2)===period(day(),2)).length
 const waiting=queued().filter(e=>e.kind==='Recarga'&&!e.error).length
 const controls='<fieldset class="advance-kind"><legend>Tipo de adelanto</legend>'+
 '<label><input type="radio" name="kind" value="Recarga" id="topup" onchange="advanceFields()" '+(!db.topups194?'disabled':'')+'> Recarga</label>'+
 '<label><input type="radio" name="kind" value="Otro" checked onchange="advanceFields()"> Otro motivo</label></fieldset>'
 const hint=db.topups194?'Recargas solicitadas esta quincena · '+used+' de 4'+(waiting?' · '+waiting+' sin enviar':''):'Para pedir recargas, el jefe debe actualizar Finca.gs a 1.9.4 y sincronizar.'
 return card('<h2>Solicitar adelanto</h2>'+(allowed?'<p>'+cash(db.min)+' a '+cash(db.max)+'</p>'+controls+'<aside>'+hint+'</aside><div id="advanceFields">'+otherFields()+'</div>'+btn('Enviar solicitud',"record('Adelanto')"):'Las solicitudes están desactivadas.'))+feed(rows(me.id).filter(e=>e.type==='Adelanto'))
}
function otherFields(){
 return field('note','Motivo obligatorio')+field('amount','Monto solicitado en C$','number')+'<aside>Hasta '+db.limit+' por quincena para otros motivos.</aside>'
}
function advanceFields(){
 $('advanceFields').innerHTML=$('topup').checked?field('amount','Precio de la recarga en C$','number')+'<label>Número de teléfono<input type="tel" id="phone" placeholder="8 dígitos" maxlength="20" autocomplete="off"></label>':otherFields()
}

function record(type){
 if(!(boss()?['Pago','Descuento'].includes(type):db.id!=='subjefe'&&type==='Adelanto'))return
 const recharge=type==='Adelanto'&&$('topup')?.checked
 const phone=recharge?val('phone').replace(/[\s()-]/g,'').replace(/^\+?505(?=\d{8}$)/,''):''
 if(recharge&&!/^\d{8}$/.test(phone))return alert('Escribe un teléfono de Nicaragua de 8 dígitos.')
 const c=Math.round(Number(val('amount'))*100),note=recharge?'Recarga · '+phone:val('note')
 if(type==='Adelanto'&&(c<db.min||c>db.max))return alert('Revisa los límites de adelantos.')
 if(recharge){
  const used=rows(db.id).filter(e=>e.type==='Adelanto'&&e.kind==='Recarga'&&!['Rechazado','Anulado'].includes(e.status)&&period(e.requested||e.date,2)===period(day(),2))
  if(used.length+queued().filter(e=>e.kind==='Recarga'&&!e.error).length>=4)return alert('Máximo de 4 recargas por quincena.')
 }
 if(!Number.isSafeInteger(c)||c<=0||!note||!$('amount').checkValidity())return alert('Verifica el importe y el motivo.')
 const u=boss()?db.users[selected]:me
 if(!u||!confirm((recharge?note:type)+' · '+u.name+' · '+cash(c)+' ¿Confirmar?'))return
 const r={op:'record',id:db.id,key:key(),type,c,note,target:u.id}
 if(boss())return send(r)
 r.kind=recharge?'Recarga':'Otro'
 if(recharge)r.phone=phone
 session.queue.push(r);save();render();flush()
}
function decide(i,accept){
 let e=db.events[i],reply=prompt((accept&&e.status==='Aprobado'?(e.kind==='Recarga'?'Confirmar recarga realizada':'Confirmar entrega de dinero'):accept?'Aprobar':'Rechazar')+' · '+db.users.find(u=>u.id===e.id).name+' · '+e.id+(e.kind==='Recarga'?' · '+e.note:'')+' · '+cash(e.c)+' · Observación opcional','')
 if(reply!==null)send({op:'decide',accept,expected:e.status,ref:e.key,reply})
}
// Las solicitudes de corte locales de versiones anteriores quedan visibles, sin reenvío.
const queued=()=>session.queue.filter(x=>x.id===db.id&&(!x.origin||x.origin===Phone.address()))
function flush(manual=false){
 if(session.paused||pending||!db||db.temp)return
 if(sendCount())return
 const r=queued().find(x=>!x.error&&x.type==='Adelanto'&&x.op==='record')
 if(r)return send(r,()=>{session.queue=session.queue.filter(x=>x.key!==r.key);save();render();flush()},true)
 if(manual)send({op:'sync',refreshSheet:boss()})
}
function discard(i){if(confirm('¿Descartar esta solicitud local rechazada?')){session.queue.splice(i,1);save();render()}}
function report(content){screen='report';show(card(content)+btn('Imprimir o guardar PDF','Phone.printPage()')+btn('Volver','render()',true))}
function receipt(i){
 const e=db.events[i],u=db.users.find(v=>v.id===e.id)
 report('<h2>Comprobante de pago</h2>'+esc(u.name)+' · '+u.id+'<br>'+e.date+'<strong>'+cash(e.c)+'</strong>'+esc(e.note)+'<p>Referencia · '+e.key+'</p><br><br>Firma ____________________')
}
function closePeriod(){
 const start=val('start'),end=val('end')
 if(confirm('Cerrar del '+start+' al '+end+' bloqueará los registros de esas fechas. Verifica que todos hayan sincronizado. El cierre no registra pagos.'))send({op:'close',start,end})
}
function statement(i){
 const c=db.closes[i]
 report('<h2>Planilla</h2>'+c.start+' — '+c.end+c.lines.map(l=>card('<b>'+esc(db.users.find(u=>u.id===l.id).name)+'</b><br>'+l.q+' latas · '+cash(l.gross)+'<br>Adelantos '+cash(l.advance)+'<br>Descuentos '+cash(l.discount)+'<br>Pagos '+cash(l.paid)+'<br>Neto del período '+cash(l.net))).join(''))
}
function payroll(){
 return (boss()?card('<h2>Cerrar período</h2>'+field('start','Desde','date',period(day(),2))+field('end','Hasta','date',day())+btn('Cerrar planilla','closePeriod()')):'')+card('<h2>Planillas cerradas</h2>'+db.closes.map((c,i)=>btn(c.start+' — '+c.end,'statement('+i+')',true)).join(''))
}
const columns='EFGHIJKMNOPQRS'.split('')
function progress(u){
 const [oct,nov,base]=u.history||[0,0,0],current=totals(rows(u.id))
 return {base,all:oct+nov+base+current.q,gross:oct*13000+nov*10000+base*8500+current.gross,current}
}
function individual(u){
 const p=progress(u)
 return card('<small>COSECHA · '+esc(u.name)+'</small><strong>'+qty(p.all)+' latas</strong><b>'+cash(p.gross)+' de salario bruto acumulado</b>'+
 (u.history?'<details><summary>Historial importado</summary>'+historyBox(u)+'</details>':'')+
 (u.days?'<details><summary>Jornadas de Hoja1</summary>'+u.days.map((q,i)=>'<p>'+columns[i]+' · '+qty(q)+' latas · '+cash(q*8500)+'</p>').join('')+'</details>':''))
}
function grid(head,data){
 return '<div class="scroll"><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const cutWeekdays=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
const cutMonth=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
let harvestPeriod='',harvestView='cut'
function cutDate(s,year=false){
 return s?Number(s.slice(8))+' '+cutMonth[Number(s.slice(5,7))-1]+(year?' '+s.slice(0,4):''):''
}
function cutPeriods(){
 const starts=db.calendar?.starts||[],periods=[]
 for(let i=0;i<starts.length;i+=2){
  if(starts[i]&&starts[i+1])periods.push({start:starts[i],weeks:starts.slice(i,i+2),index:i})
 }
 if(!starts.length&&workers().some(u=>u.days))periods.push({start:'base',weeks:['',''],index:4})
 for(const start of db.manual||[])periods.push({start,weeks:[start,shiftDate(start,7)],index:-1})
 const covered=new Set(periods.flatMap(p=>p.weeks))
 // No inventar una quincena para registros anteriores que solo tienen fecha.
 for(const e of db.events){
  if(e.type!=='Corte'||e.status!=='Confirmado'||!e.date)continue
  const start=period(e.date,1)
  if(!covered.has(start)){
   periods.push({start,weeks:[start],index:-1})
   covered.add(start)
  }
 }
 return periods.sort((a,b)=>b.start.localeCompare(a.start))
}
function cutPeriodLabel(p){
 if(p.start==='base')return 'Hoja1 · Sin fechas vinculadas'
 const end=shiftDate(p.weeks[p.weeks.length-1],5)
 return (p.index===4?'Hoja1 · ':p.weeks.length===1?'Semana · ':'')+cutDate(p.start,p.start.slice(0,4)!==end.slice(0,4))+' – '+cutDate(end,true)
}
function cutLedger(p){
 const people=workers(),all=new Map(people.map(u=>[u.id,u]))
 const ids=[...(db.teams?.[p.start]||[]),...(db.retired?.[p.start]||[]),...all.keys()]
 const byDay=new Map()
 const end=p.start==='base'?'':shiftDate(p.weeks[p.weeks.length-1],5)
 for(const e of db.events){
  if(e.status!=='Confirmado'||e.type!=='Corte'||!e.q||e.date<p.start||e.date>end)continue
  if(!byDay.has(e.date))byDay.set(e.date,new Map())
  const map=byDay.get(e.date),old=map.get(e.id)||{q:0,c:0}
  map.set(e.id,{q:old.q+e.q,c:old.c+e.c})
 }
 return p.weeks.map((start,w)=>cutWeekdays.map((name,i)=>{
  const date=start?shiftDate(start,i):'',k=p.index<0?-1:p.index+w
  const lines=[],events=byDay.get(date)
  for(const id of new Set([...ids,...(events?.keys()||[])])){
   const u=all.get(id)
   const imported=u&&k>=0&&(k<4||u.days)
   const q=imported?dayCell(u,i,k,start):events?.get(id)?.q||0
   if(q)lines.push({name:u?.name||id,q,c:imported?q*[13000,13000,10000,10000,8500,8500][k]:events.get(id).c})
  }
  const other=k>=0&&k<4?db.calendar.other?.[k*6+i]||0:0
  if(other)lines.push({name:'Otros · histórico',q:other,c:other*(k<2?13000:10000)})
  return {date,name,col:columns[1+6*w+i],lines,other,q:sum(lines,t=>t.q),c:sum(lines,t=>t.c)}
 }))
}
function cutRow(d){
 const title='<span>'+d.name+' <small>'+cutDate(d.date)+'</small></span>'
 const today=d.date===day()?' currentCut':''
 const total='<b>'+qty(d.q)+'</b>'
 if(!d.q)return '<div class="cutEmpty'+today+'">'+title+'<span>'+(d.date>day()?'Por venir':'Sin cortes')+'</span></div>'
 const n=d.lines.length
 const count=d.other?'Incluye cortes sin ficha individual':n+(n===1?' trabajador':' trabajadores')+' · Promedio '+qty(d.q/n)+' latas'
 return '<details class="cutDay'+today+'"><summary>'+title+total+'</summary><div class="cutInside">'+
 (d.date>day()?'<p role="alert">La hoja tiene cortes en una fecha futura. Revisa el calendario.</p>':'')+
 '<b>'+cash(d.c)+' brutos</b><small>'+count+'</small>'+
 d.lines.map(t=>'<div class="cutPerson"><span>'+esc(t.name)+'</span><span>'+qty(t.q)+' latas<small>'+cash(t.c)+'</small></span></div>').join('')+'</div></details>'
}
function washedRow(a,b,index,base){
 // En Hoja1 los QQ se guardan por lote. En las demás hojas se preservan las dos claves diarias.
 const refs=base?['lote'+index]:[a.date,b.date]
 const qq=sum(refs,r=>db.lots?.[r]||0),q=a.q+b.q
 const control=(ref,label)=>btn(label+' · '+qty(db.lots?.[ref]||0)+' QQ',"oreado('"+ref+"')",true)
 const dates=a.date?cutDate(a.date)+' + '+cutDate(b.date)+' · ':''
 return '<details class="cutDay washDay"><summary><span>'+a.name+' + '+b.name+'<small>'+dates+a.col+' + '+b.col+'</small></span><b>'+(q?qty(q):'—')+'</b></summary>'+
 '<div class="cutInside"><p>'+a.name+' '+qty(a.q)+' + '+b.name+' '+qty(b.q)+'</p>'+
 '<b>'+qty(qq)+' QQ oreados</b><small>Rendimiento · '+(qq?qty(q/qq)+' latas/QQ':'Sin dato')+'</small>'+
 (base?control(refs[0],'Editar lote'):[a,b].filter(t=>t.date<=day()&&(t.q||db.lots?.[t.date])).map(t=>control(t.date,t.name)).join(''))+'</div></details>'
}
function harvestDays(){
 const periods=cutPeriods(),now=day()
 if(!periods.length)return card('<h2>Latas por día</h2><p>Aún no hay jornadas. Selecciona el inicio de la quincena en Ajustes.</p>')
 const p=periods.find(x=>x.start===harvestPeriod)||periods.find(x=>x.start<=now&&now<=shiftDate(x.weeks[x.weeks.length-1],6))||periods[0]
 const weeks=cutLedger(p),washed=harvestView==='washed'
 const controls='<div class="cutTools"><label>Quincena<select id="cutPeriod" onchange="harvestPeriod=this.value;render()">'+periods.map(x=>'<option value="'+x.start+'" '+(x===p?'selected':'')+'>'+cutPeriodLabel(x)+'</option>').join('')+'</select></label>'+
 '<div class="cutSwitch">'+[['cut','Latas cortadas'],['washed','Latas lavadas']].map(([key,label])=>'<button aria-pressed="'+(key===harvestView)+'" onclick="harvestView=\''+key+'\';render()">'+label+'</button>').join('')+'</div></div>'
 const sheets=weeks.map((week,i)=>{
  const rows=washed?[0,2,4].map(j=>washedRow(week[j],week[j+1],i*3+j/2,p.index===4)):week.map(cutRow)
  return '<article class="cutWeek"><div class="cutHead"><b>Semana '+(i+1)+'</b><small>Latas</small></div>'+rows.join('')+
   '<div class="cutFoot"><span>Total semanal</span><b>'+qty(sum(week,d=>d.q))+'</b></div></article>'
 }).join('')
 const days=weeks.flat()
 const qq=p.index===4?sum([0,1,2,3,4,5],n=>db.lots?.['lote'+n]||0):sum(days,t=>db.lots?.[t.date]||0)
 return '<section class="cutReport">'+controls+'<div class="cutWeeks">'+sheets+'</div>'+
 '<div class="cutTotal"><span>'+(weeks.length===2?'Total de la quincena':'Total de la semana')+'<small>'+(washed?qty(qq)+' QQ oreados':cash(sum(days,d=>d.c))+' brutos')+'</small></span><b>'+qty(sum(days,d=>d.q))+' latas</b></div>'+
 '<aside>'+(washed?'Cada lote suma dos días de corte. Toca el lote para consultar los QQ y el rendimiento.':'Toca un día para ver el corte de cada trabajador. Solo se suman los registros confirmados.')+'</aside></section>'
}
function harvest(){
 if(!boss())return ''
 let action=''
 if(db.format!==130)action+=card('Actualiza la implementación de Finca.gs a 1.3.0 y sincroniza.')
 else action+=((db.release===150)?btn('Recuento rápido','quick()'):btn('Registrar jornada','dailyForm()'))+(db.roster?'':card('Selecciona Cosecha130.json para usar el orden de Hoja1.'+btn(db.imported?'Eliminar JSON anterior y reemplazar':'Importar Cosecha130.json','Phone.choose()',true)))

 const list=workers().map(u=>({u,...progress(u)}))
 const archive=list.some(x=>x.u.days),t=totals(db.events)
 let html='<div class=hero><small>LATAS ACUM · COSECHA COMPLETA</small><strong>'+qty(sum(list,x=>x.all)+(db.priorOther||0))+'</strong>'+cash(sum(list,x=>x.gross))+' · Bruto del equipo</div>'+ (db.priorOther?card('El acumulado incluye '+qty(db.priorOther)+' latas de períodos anteriores fuera del equipo actual.'):'')+''
 html+=card('<h2>Por trabajador</h2><aside>Toca el nombre para consultar su ficha. Desliza para ver todas las columnas.</aside>'+grid(['Nombre','Hoja1','Nuevas','Acum.','Bruto acum.'],list.map(x=>['<button class=link onclick="selected='+db.users.indexOf(x.u)+';tab=0;render()">'+esc(x.u.name)+'</button>',qty(x.base),qty(x.current.q),qty(x.all),cash(x.gross)])))
 const base=sum(list,x=>x.base),days=columns.map((_,i)=>sum(list,x=>x.u.days?x.u.days[i]:0))
 if(archive){
  html+=card('<h2>Totales · Hoja1</h2><small>C52–Y52 · Planilla original</small>'+grid(['Concepto','Total'],[
   ['D · Personas',sum(list,x=>x.u.persons||0)],['L · E a K',qty(sum(days.slice(0,7),x=>x))],['T · M a S',qty(sum(days.slice(7),x=>x))],['U · Latas',qty(base)],['W · Salario',cash(base*8500)],['X · Adelantos',cash(0)],['Y · Total',cash(base*8500)]])+
   '<details><summary>Totales por columna</summary>'+grid(['Jornada','Latas'],columns.map((c,i)=>[c,qty(days[i])]))+'</details>')
 }
 html+=card('<h2>Nuevos registros</h2>'+qty(t.q)+' latas · '+cash(t.gross)+'<br>Adelantos · '+cash(t.advance)+'<br>Descuentos · '+cash(t.discount)+'<br>Pagos · '+cash(t.paid)+'<br><b>Saldo · '+cash(t.net)+'</b>')
 html+=card('<b>QQ Acum · '+qty(sum(Object.values(db.lots||{}),v=>v))+'</b>')
 return harvestDays()+action+'<article class="season"><details><summary>Acumulado de toda la cosecha</summary>'+html+'</details></article>'+btn('Imprimir o guardar PDF','Phone.printPage()',true)
}
function oreado(ref){
 const raw=prompt('Equivalente en QQ oreados',String(db.lots[ref]||0))
 if(raw===null||!raw.trim())return
 const qq=Number(raw.replace(',','.'))
 if(!Number.isFinite(qq)||qq<0)return alert('Revisa los quintales')
 send({op:'oreado',ref,qq})
}
function dailyForm(date=day()){
 if(!boss())return
 if(db.calendar&&db.calendar.starts.includes(period(date,1)))return quick(date)
 screen='daily'
 const team=periodWorkers(fortnightStart(date))
 show(btn('Editar cantidades guardadas','tab=6;chooseWeek(\'date\',val(\'workdate\'))')+btn('Volver a cosecha','render()',true)+card('<h2>Registrar jornada</h2><label>Fecha del corte<input id=workdate type=date value="'+date+'" max="'+day()+'" onchange="changeDay(this)"></label><p>'+cash(db.price)+' por lata · Se confirma al guardar.</p><aside>Deja en blanco a quien no cortó. Usa cuartos de lata. Las jornadas ya registradas quedan bloqueadas.</aside>')+
 card(team.map(u=>{
 const a=rows(u.id).filter(e=>e.date===date&&e.q&&e.status!=='Rechazado')
 return '<div class=picker><label for="'+u.id+'">'+esc(u.name)+'<small>'+u.id+'</small></label>'+(a.length?'<b>'+qty(sum(a,e=>e.q))+' · '+(a.some(e=>e.status==='Pendiente')?'Revisar':'Guardado')+'</b>':'<input aria-label="Latas" id="'+u.id+'" type=number inputmode=decimal step="0.25" min="0" oninput="previewDay()" placeholder="0.00">')+'</div>'
 }).join(''))+'<article class=sticky><b id=preview></b>'+btn('Guardar jornada','submitDay()')+'</article>')
 $('workdate').dataset.previous=date;previewDay()
}
function changeDay(el){
 if(!el.value||el.value>day()||entries().length&&!confirm('¿Cambiar fecha y descartar lo escrito?')){el.value=el.dataset.previous;return}
 dailyForm(el.value)
}
function entries(){return workers().filter(u=>$(u.id)&&($(u.id).validity.badInput||val(u.id))).map(u=>({id:u.id,q:$(u.id).valueAsNumber}))}
function previewDay(){
 const a=entries()
 $('preview').textContent=a.some(e=>!Number.isInteger(e.q*4)||e.q<=0||e.q>1000)?'Usa cantidades positivas en cuartos':a.length+' personas · '+qty(sum(a,e=>e.q))+' latas · '+cash(sum(a,e=>Math.round(e.q*db.price)))
}
function submitDay(){
 if(!boss())return
 const list=entries(),date=val('workdate')
 if(!list.length||list.some(e=>!Number.isInteger(e.q*4)||e.q<=0||e.q>1000))return alert('Revisa las cantidades')
 send({op:'daily',date,list,price:db.price})
}

let weekStart='',weekMode='date'
function shiftDate(s,n){return new Date(Date.parse(s)+86400000*n).toISOString().slice(0,10)}
function chooseWeek(mode,start){
 weekMode=db.calendar?'date':mode
 if(start)weekStart=period(start,1)
 render()
}
function sourceWeek(){
 if(weekMode==='one')return 4
 if(weekMode==='two')return 5
 return db.calendar?db.calendar.starts.indexOf(weekStart):-1
}
function dayCell(u,i,k=sourceWeek(),start=weekStart){
 if(k>=4&&u.days)return u.days[1+(k-4)*6+i]
 if(k>=0&&k<4)return u.past?u.past[k*6+i]:0
 const date=shiftDate(start,i)
 return sum(rows(u.id).filter(e=>e.date===date&&e.type==='Corte'&&e.status==='Confirmado'),e=>e.q)
}
function fortnightStart(date){
 if(activeStart(date))return activeStart(date)
 if(db.manual&&manualTeam(date))return period(date,1)
 const monday=period(date,1),starts=db.calendar?.starts||[],index=starts.indexOf(monday)
 if(index>=0)return starts[index-index%2]
 if(starts.length&&monday<starts[4]){
  const base=starts.filter((s,i)=>i%2===0&&s<=monday).pop()||starts[0]
  return shiftDate(base,14*Math.floor((Date.parse(monday)-Date.parse(base))/1209600000))
 }
 const anchor=starts[4]||'2026-12-07'
 return shiftDate(anchor,14*Math.floor((Date.parse(monday)-Date.parse(anchor))/1209600000))
}
function weekly(){
 const dated=weekMode==='date',start=fortnightStart(weekStart||day())
 weekStart=start
 if(dated&&db.manual&&manualTeam(start)&&!activeStart(start)){
  return card('<h2>Sin quincena iniciada</h2><p>El jefe elige el lunes de inicio en Ajustes → Quincenas.</p>'+(boss()?btn('Elegir inicio','tab=3;render()'):'')+db.calendar.starts.filter((_,i)=>i%2===0).concat(db.manual).map(s=>btn('Ver '+s,"chooseWeek('date','"+s+"')",true)).join(''))
 }
 const dates=[start,shiftDate(start,7)],team=dated?(boss()?periodWorkers(start):[me].filter(u=>inPeriod(u,start))):(boss()?workers():[me]).filter(u=>u.days)
 const gap=dated&&(db.calendar?.starts.some((s,i)=>i%2===0&&s===dates[1])||db.manual?.includes(dates[1]))
 if(gap)dates.pop()
 const weeks=dates.map((date,j)=>({date,k:dated?(db.calendar?.starts.indexOf(date)??-1):4+j}))
 const totals=weeks.map(()=>({q:0,c:0}))
 let future=false
 const short=s=>s.slice(8)+'/'+s.slice(5,7)
 const label=j=>dated?short(dates[j])+' – '+short(shiftDate(dates[j],5)):'Semana '+(j+1)
 const line=t=>qty(t.q)+' latas · '+cash(t.c)
 const combined=pair=>({q:sum(pair,x=>x.q),c:sum(pair,x=>x.c)})
 function person(u,archived=false){
  const pair=weeks.map(({date,k},j)=>{
   const rate=u&&k>=4&&!u.days?null:[13000,13000,10000,10000,8500,8500][k]
   const events=u&&!rate?rows(u.id).filter(e=>e.type==='Corte'&&e.status==='Confirmado'&&e.date>=date&&e.date<=shiftDate(date,5)):[]
   let q=0
   const cells=['L','M','M','J','V','S'].map((letter,i)=>{
    const when=shiftDate(date,i),col=1+6*j+i
    const value=!u?(k>=0&&k<4?db.calendar.other[k*6+i]:0):dayCell(u,i,k,date)
    q+=value
    if(dated&&value&&when>day())future=true
    const heading=letter+' '+(dated?when.slice(8):columns[col])
    const editable=!archived&&u&&boss()&&(k>=4&&u.days||(k<0||k>=4)&&when<=day())
    return '<div><small>'+heading+'</small>'+(editable?btn(qty(value),'editCell('+db.users.indexOf(u)+','+i+','+j+')',true):qty(value))+'</div>'
   }).join('')
   const c=rate?q*rate:sum(events,e=>e.c)
   totals[j].q+=q;totals[j].c+=c
   return {q,c,cells}
  })
  if(!u&&!combined(pair).q)return ''
  return '<details class=picker14 data-worker="'+(u?u.id:'other')+'"><summary>'+ (u?esc(u.name):'Otros · histórico')+'<small>'+line(combined(pair))+'</small></summary>'+pair.map((t,j)=>'<p>'+label(j)+'<br><b>'+line(t)+'</b></p><div class=days14>'+t.cells+'</div>').join('')+'</details>'
 }
 const removed=boss()?(db.retired?.[start]||[]).map(id=>db.users.find(u=>u.id===id)).filter(Boolean):[]
 const list=team.map(u=>person(u)).join('')+(boss()?person(null):'')+(removed.length?'<h2>Retirados con movimientos</h2><aside>Sus cortes siguen en los totales. Para volver a contar, agrégalos desde Equipo.</aside>'+removed.map(u=>person(u,true)).join(''):'')+(!team.length?'<p>'+(db.teams?'Sin trabajadores registrados para esta quincena.':'Actualiza Finca.gs a 1.7.0 y sincroniza.')+'</p>':'')
 const links=db.calendar?'<label>Quincenas del Excel<select onchange="if(this.value)chooseWeek(\'date\',this.value)"><option value="">Elegir período</option>'+db.calendar.starts.filter((_,i)=>i%2===0).concat(db.manual||[]).map(s=>'<option value="'+s+'" '+(s===start?'selected':'')+'>'+s+' al '+shiftDate(s,12)+'</option>').join('')+'</select></label>':'<nav>'+btn('Por fecha',"chooseWeek(\'date\')",!dated)+btn('Hoja1',"chooseWeek(\'one\')",dated)+'</nav><aside>Configura los lunes de Hoja1 en Fechas de cosecha para consultar el Excel por fecha.</aside>'
 return card('<h2>Quincena de corte</h2>'+(boss()?btn('Recuento rápido','quick()'):'')+links+(dated?'<label>Fecha de la quincena<input type=date value="'+start+'" onchange="chooseWeek(\'date\',this.value)"></label><nav>'+btn('Anterior',"chooseWeek(\'date\',shiftDate(weekStart,-7))",true)+btn('Hoy',"chooseWeek(\'date\',day())",true)+btn('Siguiente',"chooseWeek(\'date\',shiftDate(weekStart,"+(dates.length*7)+"))",true)+'</nav>':'')+
 (future?'<p role=alert>Hay latas en fechas futuras. Revisa el calendario antes de pagar.</p>':'')+
 totals.map((t,j)=>'<p class=sub14>'+label(j)+'<br><b>'+line(t)+'</b></p>').join('')+
 '<div class=hero><small>TOTAL BRUTO · '+(gap?'SEMANA ENTRE PERÍODOS':'DOS SEMANAS')+'</small><strong>'+cash(combined(totals).c)+'</strong>'+qty(combined(totals).q)+' latas</div>'+listEditor(start)+'<aside>Antes de adelantos y descuentos. Toca un nombre para ver el detalle diario.'+(boss()?' Toca una cantidad editable para corregirla.':'')+'</aside>'+list)
}
function editCell(index,i,j=0){
 if(!boss())return
 const start=shiftDate(weekStart,7*j),k=weekMode==='date'?(db.calendar?.starts.indexOf(start)??-1):4+j
 const u=db.users[index],dated=k<0||!u.days,date=shiftDate(start,i),col=(k===4?1:7)+i
 const before=dayCell(u,i,k,start),e=rows(u.id).find(x=>x.date===date&&x.type==='Corte'&&x.status==='Confirmado')
 const price=dated?(e?e.price:db.price):8500
 const raw=prompt(u.name+' · '+(dated?date:'Hoja1 '+columns[col]+(db.calendar?' · '+date:''))+' · '+cash(price)+' por lata. Escribe el TOTAL del día.',qty(before))
 if(raw===null||!raw.trim())return
 const q=Number(raw.trim().replace(',','.'))
 if(!Number.isInteger(q*4)||q<0||q>1000)return alert('Usa 0 o cuartos de lata.')
 if(q!==before)reviewAmounts(dated?date:columns[col],[{name:u.name,q}],()=>send({op:'correct',target:u.id,date:dated?date:null,col:dated?null:col,q,before,price}))
}

function deputyPanel(){
 const people=workers()
 const list=people.map(u=>'<div class="entry"><b>'+esc(u.name)+'</b><small>'+u.id+'</small>' +keyControl190(u)+(u.canIssue?btn('Entregar clave temporal','issue('+db.users.indexOf(u)+')',true):'<aside>Clave gestionada por el jefe</aside>')+'</div>').join('')
 const body=tab===1?card('<h2>Trabajadores · '+people.length+'</h2><input type=search placeholder="Buscar nombre o usuario" oninput="searchDeputy(this.value)">'+list):tab===2?card(updateButton()+btn('Cambiar mi contraseña','passwordScreen()')+btn('Cerrar sesión','logout()',true)):card('<h2>Recuento de latas</h2><p>Quincena desde '+fortnightStart(day())+'</p>'+btn('Contar y enviar a 26-27','quick()')+handButton()+btn('Sincronizar ahora','flush(true)',true)+'<aside>Escribe el total del día por trabajador.</aside>')
 show('<small>Subjefe · '+esc(session.last)+'</small>'+countPanel()+body+'<nav class="dock sub">'+['Recuento','Registro','Cuenta'].map((l,i)=>btn(l,'tab='+i+';render()',i!==tab)).join('')+'</nav>')
}
function searchDeputy(value){
 document.querySelectorAll('.entry').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(value.toLowerCase()))
}
function render(){
 if(!boss()||tab!==5){harvestView='cut';harvestPeriod=''}
 screen='main'
 for(const x of queued())if(x.type==='Corte')x.error='Corte antiguo sin reenviar · '+x.date+' · '+qty(Number(x.q))+' latas. Verifica con el jefe antes de descartarlo.'
 if(db.id==='subjefe')return deputyPanel()
 const labels=boss()?['Resumen','Revisar','Equipo','Ajustes','Planillas','Cosecha','Quincena']:['Resumen','Adelantos','Planillas','Quincena']
 const body=tab===labels.length-1?weekly():boss()&&tab===5?harvest():tab===(boss()?4:2)?payroll():tab===0?dashboard():tab===2?team():tab===3?cloudPanel()+settings()+btn('Cambiar mi contraseña','passwordScreen()',true)+audit200():boss()?reviews196()+handButton()+feed(db.events.filter(e=>['Pendiente','Aprobado'].includes(e.status))):advancePanel()
 show((boss()&&!db.desk195?.revision?'<article role="alert"><b>Actualiza Finca.gs a 2.0.0</b><p>Publica el nuevo script para registrar adelantos presenciales en la columna X. Después pulsa Sincronizar ahora.</p></article>':'')+'<small>'+(boss()?adminLogin+' · Jefe':esc(me.name)+' · '+me.id)+'</small><aside>Última conexión · '+esc(session.last)+'</aside>'+(session.paused?(boss()&&tab===3?'':btn('Nube en pausa · Reanudar','pauseCloud()')):btn('Sincronizar ahora','flush(true)',true))+(!boss()&&tab===0?updateButton():'')+queued().map(x=>card(x.type+' · '+cash(x.c)+' · '+esc(x.error||'Por enviar')+(x.error?btn('Descartar','discard('+session.queue.indexOf(x)+')',true):''))).join('')+countPanel()+'<nav class=dock>'+labels.map((l,i)=>btn(l,'tab='+i+';render()',i!==tab)).join('')+'</nav>'+body+btn('Cerrar sesión','logout()',true))
}
function auto(){
 if($('upgrade200')||$('receipt196')||session.paused||!db||db.temp||pending||screen!=='main'||document.hidden||/INPUT|SELECT/.test(document.activeElement.tagName)||document.querySelector('details[open]:not(.picker14)'))return
 if(navigator.onLine===false)return
 if(queued().some(x=>!x.error&&x.type==='Adelanto')||myCounts().some(c=>c.state==='ready'))flush()
 else if(![...document.querySelectorAll('input')].some(x=>x.value!==x.defaultValue||x.checked!==x.defaultChecked))send({op:'sync'},null,true)
}
setInterval(auto,30000);addEventListener('online',auto);document.addEventListener('visibilitychange',auto)
if(db&&!db.temp&&Number(db.token.split('.')[0])>Date.now()){me=db.users.find(u=>u.id===db.id);render();auto()}else logout(true)

function keyControl190(u){
 if(!db.vault190)return '<aside>Actualiza Finca.gs a 1.9.0 y sincroniza.</aside>'
 if(u.off||!u.enabled)return ''
 if(!u.temp)return '<aside>Contraseña personalizada</aside>'
 return btn('👁 Ver clave temporal','revealKey190('+db.users.indexOf(u)+')',true)
}
function revealKey190(i){
 const u=db.users[i]
 send({op:'reveal190',target:u.id},v=>{
  if(document.hidden||!/^[a-f0-9]{16}$/.test(v.temporary))return
  const panel=document.createElement('dialog')
  panel.style.cssText='border:0;border-radius:18px;padding:26px;color:#103e30;max-width:90vw'
  panel.innerHTML='<h2>'+esc(u.name)+'</h2><p>'+esc(u.id)+' · Clave temporal</p><strong></strong><p>Se ocultará en 30 segundos.</p><button>Copiar clave</button><button class=alt>Ocultar</button>'
  panel.querySelector('strong').textContent=v.temporary
  const hide=()=>panel.close()
  const timer=setTimeout(hide,30000)
  document.addEventListener('visibilitychange',hide)
  panel.onclose=()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',hide);panel.remove()}
  panel.querySelector('button').onclick=async e=>{
   try{
    if(Phone.copyKey)Phone.copyKey(v.temporary)
    else await navigator.clipboard.writeText(v.temporary)
    hide();say('Clave copiada. Borra el portapapeles después de entregarla.')
   }catch{alert('Selecciona la clave y cópiala manualmente.')}
  }
  panel.lastElementChild.onclick=hide
  document.body.append(panel);panel.showModal()
 })
}

// El puente conserva la URL y la suma. La vista solo devuelve la decisión.
window.fincaUpdate=function(data){
 let box=$('upgrade200')
 if(data.state==='progress'){
  if(!box)return
  const n=Math.max(0,Math.min(100,data.pct))
  box.querySelector('progress').value=n
  $('progress200').textContent=n===100?'Verificando descarga…':'Descargando · '+n+' %'
  return
 }
 if(box){box.close();box.remove()}
 if(data.state==='close')return
 const offer=data.state==='offer',busy=data.state==='search'
 const title=offer?(data.patch?'Parche disponible':'Nueva versión disponible'):busy?'Buscando novedades…':data.state==='ok'?'Estás al día':'No se pudo actualizar'
 box=document.createElement('dialog')
 box.id='upgrade200'
 box.setAttribute('aria-labelledby','headline200')
 box.innerHTML='<div class="canopy"><img src="grano.png" alt=""><div><small>FINCA LAS VEGAS</small><h2 id="headline200">'+title+'</h2></div></div><div class="inside200"></div>'
 const body=box.lastChild
 const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;body.append(el);return el}
 const close=()=>{box.close();box.remove()}
 let locked=false
 const later=()=>{if(locked)return;close();if(offer)Phone.updateChoice(false)}
 box.oncancel=e=>{e.preventDefault();later()}
 if(offer){
  const strip=add('div','')
  strip.className='meta200'
  strip.innerHTML='<b></b><span></span>'
  strip.firstChild.textContent=data.patch?'v'+data.version+' · Parche '+(data.platform==='Windows'?data.revision:data.revision%100):'v'+data.current+'  →  v'+data.version
  strip.lastChild.textContent=data.platform+' · '+(data.size/1048576).toFixed(1)+' MB'
  const lines=data.notes.split(/\r?\n/).map(s=>s.trim().replace(/^[-*#• ]+/,'').replace(/\*\*/g,'')).filter(Boolean)
  if(lines.length){
   add('h3','Qué cambia')
   const list=add('ul','')
   for(const s of lines.slice(0,6)){const item=document.createElement('li');item.textContent=s;list.append(item)}
  }
  add('p','Guarda tus cambios antes de actualizar. '+(data.platform==='Windows'?'La aplicación se cerrará y volverá a abrirse.':'El teléfono te pedirá confirmar la instalación.'))
  const actions=add('div','')
  actions.className='actions200'
  actions.innerHTML='<button>Más tarde</button><button>Actualizar ahora</button>'
  actions.firstChild.onclick=later
  actions.lastChild.onclick=()=>{
   if(locked)return
   locked=true
   actions.remove()
   add('b','Preparando descarga…').id='progress200'
   const bar=add('progress','')
   bar.max=100
   bar.setAttribute('aria-label','Descarga de la actualización')
   box.scrollTop=box.scrollHeight
   Phone.updateChoice(true)
  }
 }else{
  add('p',data.message||'Consultando la última versión estable.')
  if(!busy)add('button','Entendido').onclick=close
  else add('progress','').setAttribute('aria-label','Buscando versiones')
 }
 document.body.append(box)
 box.showModal()
}

function audit200(){
 return card('<h2>Auditoría</h2><small>Últimos 100 movimientos · Hora de Nicaragua</small><label>Buscar trabajador, usuario o acción<input type="search" id="find200" oninput="filter200()"></label><label>Fecha del movimiento<input type="date" id="date200" oninput="filter200()"></label>'+btn('Limpiar filtros',"clear200()",true)+'<div id="log200">'+records200()+'</div>')
}
function clear200(){$('find200').value=$('date200').value='';filter200()}
function filter200(){$('log200').innerHTML=records200(val('find200'),val('date200'))}
function records200(query='',date=''){
 const names={fast197:'Recuento rápido',fast:'Recuento rápido',review196:'Revisión de adelanto',hand195:'Adelanto presencial',list181:'Lista de la quincena',period171:'Inicio de quincena',deputy:'Acceso del subjefe',join:'Alta en quincena',replace:'Reemplazo de cosecha',correct:'Corrección de latas',archive:'Archivo',daily:'Jornada',oreado:'Café oreado',activate:'Activación',password:'Cambio de clave',batch:'Registro en grupo',issue:'Entrega de clave',edit:'Edición de ficha',toggle:'Estado de cuenta',import:'Importación',record:'Registro',decide:'Revisión',settings:'Condiciones',close:'Cierre de planilla',sheet:'Edición en 26-27'}
 const who=id=>id==='jefe'?'Jefe':id==='subjefe'?'Subjefe':db.users.find(u=>u.id===id)?.name||id
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 return (db.audit||[]).map(a=>{
  const t=Date.parse(a.time),time=isNaN(t)?a.time:new Date(t-21600000).toISOString().slice(0,16).replace('T',' · ')
  const label=names[a.op]||a.op,actor=who(a.actor)
  const detail=String(a.detail||a.target||'').replace(/cafe\d+/g,id=>who(id)+' ('+id+')')
  if(date&&!time.startsWith(date)||!clean([label,actor,a.actor,a.target,detail].join(' ')).includes(clean(query)))return ''
  const lines=detail.split('\n')
  return '<div style="padding:14px 0;border-bottom:1px solid #d5e2db"><small>'+esc(time)+' · '+esc(actor)+'</small><b>'+esc(label)+'</b>'+(lines.length>1?'<details><summary>'+lines.length+' movimientos</summary>'+lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'</details>':'<div>'+esc(detail)+'</div>')+'</div>'
 }).join('')||'<p>Sin movimientos para estos filtros.</p>'
}
