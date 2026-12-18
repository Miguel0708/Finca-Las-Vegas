'use strict'
// El identificador estable conserva la cuenta, el historial y la derivación de la clave.
const adminLogin='Miguel R'
function accountId(value){
 const entered=value.trim().replace(/\s+/g,' ').toLowerCase()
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
function team(){
 return (Phone.read()!=='null'&&!db.imported?card(field('previous','Clave del jefe de la versión local','password')+btn('Importar equipo anterior','localTeam()',true)):'')+(workers().some(u=>!u.enabled)?btn('Generar claves de cuentas nuevas','batch()'):'')+card(field('name','Nombre y apellido')+btn('Crear usuario y contraseña','issue(0)')+(db.imported?'':btn('Importar Cosecha.json','Phone.choose()',true)))+card('<h2>Equipo · '+workers().length+'</h2>'+workers().map((u,k)=>'<details><summary>'+esc(u.name)+' · '+u.id+'</summary>'+(u.off?'Inactivo':'Activo')+historyBox(u)+btn('Generar clave y activar','issue('+(k+1)+')')+btn('Editar nombre','edit('+(k+1)+')',true)+(u.enabled?btn(u.off?'Reactivar':'Desactivar','toggle('+(k+1)+')',true):'')+'</details>').join(''))
}
function historyBox(u){if(!u.history)return '';let [a,b,c]=u.history;return '<p><b>Historial · '+qty(a+b+c)+' latas</b></p>Octubre · '+a+' × C$ 130<br>Noviembre · '+b+' × C$ 100<br>Sin fecha · '+c+' × C$ 85<aside>Pagos sin verificar. Excluido del saldo.</aside>'}
function period(date,mode){
 let d=new Date(date+'T12:00:00Z')
 if(mode===1){d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return day(d)}
 return mode===2?date.slice(0,7)+(d.getUTCDate()<16?'-01':'-16'):date
}
function rows(id){return db.events.filter(e=>!id||e.id===id)}
function totals(a){
 let ok=a.filter(e=>e.status==='Confirmado'),gross=sum(ok,e=>e.q?e.c:0),amount=t=>sum(ok,e=>e.type===t?e.c:0),advance=amount('Adelanto'),discount=amount('Descuento'),paid=amount('Pago')
 return {gross,advance,discount,paid,net:gross-advance-discount-paid,q:sum(ok,e=>e.q||0)}
}
function settings(){
 return card('<h2>Condiciones</h2>'+field('price','C$ por lata nueva','number',db.price/100)+field('min','Adelanto mínimo · C$','number',db.min/100)+field('max','Adelanto máximo · C$','number',db.max/100)+field('limit','Solicitudes por quincena · 0 desactiva','number',db.limit,'1')+'<label><input style="width:auto" type=checkbox id=review '+(db.review?'checked':'')+'> Aprobar cada corte</label>'+btn('Guardar ajustes','configure()')+btn('Activar avisos locales','Phone.enable()',true))
}
function feed(a){
 return a.map(e=>{
 let u=db.users.find(x=>x.id===e.id),i=db.events.indexOf(e)
 return card('<small>'+e.date+' · '+esc(u.name)+'</small><b>'+e.type+' · '+cash(e.c)+'</b><p>'+(e.q?qty(e.q)+' latas × '+cash(e.price):esc(e.note))+'</p>'+e.status+(e.type==='Pago'?btn('Comprobante PDF','receipt('+i+')',true):'')+' '+esc(e.reply||'')+(boss()&&['Pendiente','Aprobado'].includes(e.status)?btn(e.status==='Aprobado'?'Confirmar entrega':'Aprobar','decide('+i+',true)')+btn('Rechazar','decide('+i+',false)',true):''))
 }).join('')||card('Aún no hay movimientos.')
}
function dashboard(){
 let u=boss()?db.users[selected]:me,a=rows(u&&u.id),t=totals(a)
 let html=boss()?'<select onchange="selected=Number(this.value);render()"><option value="-1">Toda la finca</option>'+workers().map((x,k)=>'<option value="'+(k+1)+'" '+(selected===k+1?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':''
 html+='<div class=hero><small>SALDO · NUEVOS REGISTROS</small><strong>'+cash(t.net)+'</strong>'+qty(t.q)+' latas confirmadas · '+cash(t.gross)+'</div>'
 html+=card('Adelantos entregados · '+cash(t.advance)+'<br>Descuentos · '+cash(t.discount)+'<br>Pagos · '+cash(t.paid))
 html+=card(['Hoy','Semana desde','Quincena desde'].map((l,m)=>{
 let start=period(day(),m),v=totals(a.filter(e=>period(e.date,m)===start))
 return '<small>'+l+' '+start+'</small><b>'+qty(v.q)+' latas · '+cash(v.gross)+'</b><progress max="'+Math.max(1,t.q)+'" value="'+v.q+'"></progress>'
 }).join('')+'<aside>Ganancia bruta aprobada · Semana desde el lunes · Quincenas del 1 al 15 y del 16 al cierre del mes.</aside>')
 if(u&&u.history)html+=card(historyBox(u))
 if(!u&&db.imported)html+=card('Historial importado · '+qty(sum(workers(),u=>sum(u.history||[],x=>x)))+' latas<br>Pagos sin verificar')
 if(!boss())html+=card(field('q','Latas de hoy · '+cash(db.price)+' por lata','number','','0.25')+'<nav>'+[0,.25,.5,.75].map(x=>btn(x.toFixed(2).slice(1),'fraction('+x+')',true)).join('')+'</nav>'+btn('Registrar corte',"record('Corte')"))
 else if(u)html+=card(field('amount','Importe en C$','number')+field('note','Motivo o referencia')+btn('Registrar pago entregado',"record('Pago')")+btn('Aplicar descuento',"record('Descuento')",true))
 return html+btn('Imprimir o guardar PDF','Phone.printPage()',true)+'<h2>Movimientos</h2>'+feed(a)
}
function fraction(x){$('q').value=(Math.floor(Number(val('q')))+x).toFixed(2)}
let session=JSON.parse(Phone.cache())||{queue:[]},db=session.db,me,selected=-1,tab=0,pending=null,screen='login'
const boss=()=>db.id==='jefe',workers=()=>db.users.slice(1),key=()=>random()+random()
const proof=(p,id)=>Phone.hash(p,'FincaLasVegas.1.'+id)
const say=t=>$('status').textContent=t
function save(){
 const auth=db&&!db.temp&&!session.paused?JSON.stringify({id:db.id,token:db.token,op:'ping'}):''
 if(!Phone.store(JSON.stringify(session),auth,db?db.signal:''))alert('No se guardó en este teléfono. Verifica espacio disponible.')
}
function send(r,done,quiet=false){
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
  if(v.error==='Sesión caducada'){logout(true);say('Vuelve a entrar. Los envíos pendientes se conservan.');return}
  if(r.op==='record'&&session.queue.includes(r)){
   delete r.token
   if(!v.retry)r.error=v.error
   save();render();say(v.error+' · Movimiento guardado en el teléfono');return
  }
  if(!quiet)alert(v.error+(v.retry&&db?' · Sincroniza y verifica antes de repetir.':''))
  return
 }
 if(db&&db.signal!==v.signal&&v.signal)Phone.notice(v.signal.endsWith('|Adelanto')?'Nueva solicitud de adelanto':v.signal.endsWith('|Corte')?'Nuevo corte registrado':v.signal.endsWith('|Pago')?'Pago registrado':v.signal.endsWith('|settings')?'Se actualizaron las condiciones de corte':'Hay novedades en tu cuenta. Revisa los movimientos.')
 session.db=db=v;session.last=new Date().toLocaleString('es-NI');save();say('')
 me=db.users&&db.users.find(u=>u.id===db.id)
 if(db.temp){screen='password';show(card(field('fresh','Contraseña nueva · al menos 10 caracteres','password')+btn('Guardar clave','renew()')+btn('Salir','logout()',true)));return}
 if(done)done(v);else render()
}
function login(setup=false){
 screen='login';tab=0;selected=-1
 show(card('<h2>'+(setup?'Activar al jefe · '+adminLogin:'Acceso a la finca')+'</h2>'+(setup?field('url','URL de Google Apps Script · /exec')+field('code','Código privado de activación','password'):field('user','Usuario'))+field('pass',setup?'Nueva contraseña de jefe · mínimo 10 caracteres':'Contraseña','password')+btn(setup?'Activar':'Iniciar sesión','enter('+setup+')')+btn(setup?'Volver':'Primera activación del jefe','login('+!setup+')',true))+cloudPanel()+'<aside>Versión 1.0.0 · La primera conexión requiere internet. El jefe recibe el código en Google Sheets.</aside>'+(Phone.read()!=='null'?btn('Abrir versión local anterior','legacy()',true):''))
}
function cloudPanel(){
 const url=Phone.address(),paused=session.paused
 return card('<h2>Nube</h2><b>'+(paused?'En pausa':url?'Habilitada':'Sin URL guardada')+'</b> · Este teléfono'+
  (db?'<aside>Última conexión · '+esc(session.last)+'</aside>':'')+
  (paused?'<p>Los envíos y avisos están detenidos.</p>':'')+
  btn(paused?'Reanudar nube':'Pausar nube','pauseCloud()',!paused)+
  '<details'+(paused?' open':'')+'><summary>Cambiar URL de la app web</summary>'+
  '<label>URL de Apps Script<textarea id="cloudUrl" rows="4" style="font:inherit;width:100%;padding:8px" spellcheck="false" autocapitalize="off">'+esc(url)+'</textarea></label>'+
  '<aside>Usa solo la dirección /exec que verificaste con el jefe. Cambiarla cierra la sesión de este teléfono.</aside>'+
  btn('Guardar URL y reanudar','replaceCloud()')+'</details>'+
  (db&&!paused?btn('Probar conexión','flush(true)',true):''))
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
 try{let a=JSON.parse(text),total=sum(a,r=>r[1]+r[2]+r[3])
 if(confirm('Importar '+a.length+' fichas y '+qty(total)+' latas sin afectar el saldo. ¿Continuar?'))send({op:'import',rows:a})
 }catch(e){alert('Selecciona Cosecha.json')}
}
function issue(i){
 const u=db.users[i],p=random(),name=i?u.name:val('name')
 if(!name||i&&!confirm('¿Restablecer la clave de '+name+'?'))return
 send({op:'issue',target:i?u.id:'',name,pass:proof(p,i?u.id:'cafe'+String(db.users.length).padStart(3,'0')),expectedCount:db.users.length},v=>{render();alert(name+' · '+(i?u.id:v.users[v.users.length-1].id)+'\nContraseña temporal: '+p)})
}
function batch(){
 const list=workers().filter(u=>!u.enabled).slice(0,100).map(u=>({...u,p:random()}))
 if(!confirm('Activar '+list.length+' cuentas nuevas. Guarda la lista privada en PDF antes de volver.'))return
 send({op:'batch',list:list.map(u=>({id:u.id,pass:proof(u.p,u.id)}))},()=>report('<h2>Claves temporales</h2><p>Privado · Entregar individualmente</p><table>'+list.map(u=>'<tr><td>'+esc(u.name)+'</td><td>'+u.id+'</td><td>'+u.p+'</td></tr>').join('')+'</table>'))
}
function edit(i){let u=db.users[i],name=prompt('Nombre completo',u.name);if(name)send({op:'edit',target:u.id,name})}
function toggle(i){send({op:'toggle',target:db.users[i].id})}
function configure(){
 let [price,min,max]=['price','min','max'].map(k=>Math.round(Number(val(k))*100))
 send({op:'settings',price,min,max,limit:Number(val('limit')),review:$('review').checked})
}
function record(type){
 const q=type==='Corte'?Number(val('q')):0,c=type==='Corte'?Math.round(q*db.price):Math.round(Number(val('amount'))*100),note=type==='Corte'?'':val('note')
 if(!Number.isSafeInteger(c)||c<=0||!Number.isInteger(q*4)||(!q&&!note))return alert('Verifica la cantidad y el motivo. Usa cuartos de lata.')
 const u=boss()?db.users[selected]:me
 if(!confirm(type+' · '+u.name+' · '+cash(c)+' ¿Confirmar?'))return
 const r={op:'record',id:db.id,key:key(),type,q,c,note,date:day(),price:db.price,target:u.id}
 if(boss())return send(r)
 session.queue.push(r);save();render();flush()
}
function decide(i,accept){
 let e=db.events[i],reply=prompt((accept&&e.status==='Aprobado'?'Confirmar entrega de dinero':accept?'Aprobar':'Rechazar')+' · '+cash(e.c)+' · Observación opcional','')
 if(reply!==null)send({op:'decide',accept,expected:e.status,ref:e.key,reply})
}
const queued=()=>session.queue.filter(x=>x.id===db.id&&(!x.origin||x.origin===Phone.address()))
function flush(manual=false){
 if(session.paused||pending||!db||db.temp)return
 const r=queued().find(x=>!x.error)
 if(r)return send(r,()=>{session.queue=session.queue.filter(x=>x.key!==r.key);save();render();flush()},true)
 if(manual)send({op:'sync'})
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
function render(){
 screen='main'
 const labels=boss()?['Resumen','Revisar','Equipo','Ajustes','Planillas']:['Resumen','Adelantos','Planillas']
 const body=tab===labels.length-1?payroll():tab===0?dashboard():tab===2?team():tab===3?cloudPanel()+settings()+btn('Cambiar mi contraseña','passwordScreen()',true)+card('<h2>Auditoría</h2>'+db.audit.map(a=>'<p>'+esc(a.time)+' · '+a.actor+' · '+esc(a.op)+' '+esc(a.target)+'</p>').join('')):boss()?feed(db.events.filter(e=>['Pendiente','Aprobado'].includes(e.status))):card('<h2>Solicitar adelanto</h2>'+cash(db.min)+' a '+cash(db.max)+' · Hasta '+db.limit+' por quincena'+field('amount','Monto en C$','number')+field('note','Motivo obligatorio')+btn('Enviar solicitud',"record('Adelanto')"))+feed(rows(me.id).filter(e=>e.type==='Adelanto'))
 show('<small>'+(boss()?adminLogin+' · Jefe':esc(me.name)+' · '+me.id)+'</small><aside>Última conexión · '+esc(session.last)+'</aside>'+(session.paused?btn('Nube en pausa · Reanudar','pauseCloud()'):btn('Sincronizar ahora','flush(true)',true))+queued().map(x=>card(x.type+' · '+cash(x.c)+' · '+esc(x.error||'Por enviar')+(x.error?btn('Descartar','discard('+session.queue.indexOf(x)+')',true):''))).join('')+'<nav>'+labels.map((l,i)=>btn(l,'tab='+i+';render()',i!==tab)).join('')+'</nav>'+body+btn('Cerrar sesión','logout()',true))
}
function auto(){
 if(session.paused||!db||db.temp||pending||screen!=='main'||document.hidden||/INPUT|SELECT/.test(document.activeElement.tagName)||document.querySelector('details[open]'))return
 if(queued().some(x=>!x.error))flush()
 else if(![...document.querySelectorAll('input')].some(x=>x.value!==x.defaultValue||x.checked!==x.defaultChecked))send({op:'sync'},null,true)
}
setInterval(auto,120000);addEventListener('online',auto);document.addEventListener('visibilitychange',auto)
if(db&&!db.temp&&Number(db.token.split('.')[0])>Date.now()){me=db.users.find(u=>u.id===db.id);render();auto()}else logout(true)
