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
const day=(d=new Date())=>[d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')
const btn=(label,fn,alt=false)=>'<button class="'+(alt?'alt':'')+'" onclick="'+fn+'">'+label+'</button>'
const field=(id,label,type='text',value='',step='.01')=>'<label>'+label+'<input id="'+id+'" type="'+type+'" '+(type==='number'?'step="'+step+'" min="0"':'')+' value="'+value+'" autocomplete="off"></label>'
const card=s=>'<article>'+s+'</article>', show=s=>{$('root').innerHTML=s;scrollTo(0,0)}
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>('0'+x.toString(16)).slice(-2)).join('')
let db=JSON.parse(Phone.read())||{users:[],events:[],price:8500,min:100,max:50000,limit:2,review:true},me=null,tab=0,selected=-1
function save(){if(!Phone.save(JSON.stringify(db))){alert('Error de almacenamiento. No se guardó.');location.reload();throw Error()}}
function password(u,p){u.salt=random();u.hash=Phone.hash(p,u.salt)}
function login(){
 me=null;selected=-1;tab=0
 show(card('<h2>'+(db.users.length?'Bienvenido':'Configura tu finca')+'</h2>'+(db.users.length?field('user','Usuario'):'<p>Crea la contraseña del jefe. Tu usuario será <b>'+adminLogin+'</b>.</p>')+field('pass','Contraseña · mínimo 8 caracteres','password')+btn(db.users.length?'Entrar':'Crear cuenta de jefe','enter()'))+'<aside>Versión de prueba · Datos guardados solo en este teléfono. Usa el mismo equipo para ambas cuentas.</aside>')
}
function enter(){
 let p=val('pass')
 if(!db.users.length){
 if(p.length<8)return alert('Usa 8 caracteres o más')
 let u={id:'jefe',name:adminLogin};password(u,p);db.users.push(u);save();Phone.enable()
 }else{
 let u=db.users.find(x=>x.id===accountId(val('user')))
 if(!u||u.off||Phone.hash(p,u.salt)!==u.hash)return alert('Acceso denegado')
 me=u
 }
 me=me||db.users[0]
 if(me.temp)return show(card(field('newpass','Elige una contraseña nueva de 8 caracteres o más','password')+btn('Guardar','changePass()')+btn('Salir','login()',true)))
 render()
}
function changePass(){let p=val('newpass');if(p.length<8||Phone.hash(p,me.salt)===me.hash)return alert('Elige otra contraseña de al menos 8 caracteres');password(me,p);me.temp=false;save();render()}
const boss=()=>me===db.users[0], workers=()=>db.users.slice(1)
function worker(name){let u={name,id:'cafe'+String(db.users.length).padStart(3,'0'),off:true};db.users.push(u);return u}
function ingest(text){
 if(!boss()||db.imported)return
 let a;try{a=JSON.parse(text);if(!Array.isArray(a)||!a.length||!a.every(r=>Array.isArray(r)&&r.length===4&&typeof r[0]==='string'&&r.slice(1).every(x=>Number.isSafeInteger(x*4)&&x>=0))||new Set(a.map(r=>r[0].trim().toLowerCase())).size!==a.length)throw Error()}catch(e){return alert('Selecciona Cosecha.json')}
 if(!confirm('Importar '+a.length+' fichas y '+qty(sum(a,r=>r[1]+r[2]+r[3]))+' latas solo como historial. Las cuentas quedan inactivas hasta generar sus claves.'))return
 for(let [name,...history] of a)worker(name).history=history
 db.imported=true;save();render()
}
function issue(i){
 if(!boss())return
 let u=db.users[i]
 if(!u){let n=val('name');if(!n||workers().some(x=>x.name.toLowerCase()===n.toLowerCase()))return alert('Nombre vacío o repetido');u=worker(n)}
 else if(!confirm('¿Generar una nueva clave para '+u.name+'?'))return
 let p=random();password(u,p);u.temp=true;u.off=false;save();render();alert(u.name+'\nUsuario: '+u.id+'\nClave temporal: '+p+'\nAnótala ahora. Solo se muestra una vez.')
}
function edit(i){if(!boss())return;let u=db.users[i],n=prompt('Nombre completo',u.name);if(n&&n.trim()){u.name=n.trim();save();render()}}
function toggle(i){if(!boss())return;db.users[i].off=!db.users[i].off;save();render()}
function team(){
 return card(field('name','Nombre y apellido')+btn('Crear usuario y contraseña','issue(0)')+(db.imported?'':btn('Importar Cosecha.json','Phone.choose()',true)))+card('<h2>Equipo · '+workers().length+'</h2>'+workers().map((u,k)=>'<details><summary>'+esc(u.name)+' · '+u.id+'</summary>'+(u.off?'Inactivo':'Activo')+historyBox(u)+btn('Generar clave y activar','issue('+(k+1)+')')+btn('Editar nombre','edit('+(k+1)+')',true)+(u.hash?btn(u.off?'Reactivar':'Desactivar','toggle('+(k+1)+')',true):'')+'</details>').join(''))
}
function historyBox(u){if(!u.history)return '';let [a,b,c]=u.history;return '<p><b>Historial · '+qty(a+b+c)+' latas</b></p>Octubre · '+a+' × C$ 130<br>Noviembre · '+b+' × C$ 100<br>Sin fecha · '+c+' × C$ 85<aside>Pagos sin verificar. Excluido del saldo.</aside>'}
function period(date,mode){
 let d=new Date(date+'T12:00:00')
 if(mode===1){d.setDate(d.getDate()-(d.getDay()+6)%7);return day(d)}
 return mode===2?date.slice(0,7)+(d.getDate()<16?'-01':'-16'):date
}
function rows(id){return db.events.filter(e=>!id||e.id===id)}
function totals(a){
 let ok=a.filter(e=>e.status==='Confirmado'),gross=sum(ok,e=>e.q?e.c:0),amount=t=>sum(ok,e=>e.type===t?e.c:0),advance=amount('Adelanto'),discount=amount('Descuento'),paid=amount('Pago')
 return {gross,advance,discount,paid,net:gross-advance-discount-paid,q:sum(ok,e=>e.q||0)}
}
function record(type){
 let admin=boss(),u=admin?db.users[selected]:me
 if(!u||admin!==['Descuento','Pago'].includes(type))return
 let q=type==='Corte'?Number(val('q')):0,c=q?Math.round(q*db.price):type==='Corte'?0:Math.round(Number(val('amount'))*100)
 if(!Number.isSafeInteger(c)||c<=0||q<0||!Number.isInteger(q*4))return alert('Cantidad inválida. Registra las latas en cuartos.')
 let note=q?'':val('note'),date=day(),a=rows(u.id)
 if(!q&&!note)return alert('Escribe el motivo o referencia')
 if(type==='Adelanto'){
 let count=a.filter(e=>e.type===type&&e.status!=='Rechazado'&&period(date,2)===period(e.date,2)).length
 if(c<db.min||c>db.max||count>=db.limit)return alert('Revisa los límites de adelantos')
 }
 if(admin&&c>totals(a).net)return alert('El importe supera el saldo')
 if(!confirm(type+' · '+u.name+' · '+(q?q+' latas · ':'')+cash(c)+' ¿Confirmar?'))return
 db.events.unshift({id:u.id,date,type,q,c,note,price:db.price,status:admin||q&&!db.review?'Confirmado':'Pendiente'})
 save();render();Phone.notice(type==='Adelanto'?'Solicitud de adelanto pendiente':'Movimiento registrado')
}
function decide(i,accept){
 if(!boss())return
 let e=db.events[i];if(!['Pendiente','Aprobado'].includes(e.status))return
 let next=!accept?'Rechazado':e.type==='Adelanto'&&e.status==='Pendiente'?'Aprobado':'Confirmado'
 let comment=prompt((e.status==='Aprobado'&&accept?'Confirmar dinero entregado':'Estado: '+next)+' · '+cash(e.c)+' · Observación opcional','')
 if(comment===null)return
 e.reply=comment;e.status=next;if(next==='Confirmado'&&!e.q)e.date=day()
 save();render();Phone.notice('Se actualizó un movimiento')
}
function settings(){
 return card('<h2>Condiciones</h2>'+field('price','C$ por lata nueva','number',db.price/100)+field('min','Adelanto mínimo · C$','number',db.min/100)+field('max','Adelanto máximo · C$','number',db.max/100)+field('limit','Solicitudes por quincena · 0 desactiva','number',db.limit,'1')+'<label><input style="width:auto" type=checkbox id=review '+(db.review?'checked':'')+'> Aprobar cada corte</label>'+btn('Guardar ajustes','configure()')+btn('Activar avisos locales','Phone.enable()',true))
}
function configure(){
 if(!boss())return
 let [price,min,max]=['price','min','max'].map(k=>Math.round(Number(val(k))*100)),limit=Number(val('limit'))
 if(![price,min,max,limit].every(Number.isSafeInteger)||price<=0||min<0||max<min||limit<0)return alert('Revisa los valores')
 Object.assign(db,{price,min,max,limit,review:$('review').checked});save();tab=0;render()
}
function feed(a){
 return a.map(e=>{
 let u=db.users.find(x=>x.id===e.id),i=db.events.indexOf(e)
 return card('<small>'+e.date+' · '+esc(u.name)+'</small><b>'+e.type+' · '+cash(e.c)+'</b><p>'+(e.q?qty(e.q)+' latas × '+cash(e.price):esc(e.note))+'</p>'+e.status+' '+esc(e.reply||'')+(boss()&&['Pendiente','Aprobado'].includes(e.status)?btn(e.status==='Aprobado'?'Confirmar entrega':'Aprobar','decide('+i+',true)')+btn('Rechazar','decide('+i+',false)',true):''))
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
function render(){
 let labels=boss()?['Resumen','Revisar','Equipo','Ajustes']:['Resumen','Adelantos']
 let body=tab===0?dashboard():tab===2?team():tab===3?settings():boss()?feed(db.events.filter(e=>['Pendiente','Aprobado'].includes(e.status))):card('<h2>Solicitar adelanto</h2>'+cash(db.min)+' a '+cash(db.max)+' · Hasta '+db.limit+' por quincena'+field('amount','Monto en C$','number')+field('note','Motivo obligatorio')+btn('Enviar solicitud',"record('Adelanto')"))+feed(rows(me.id).filter(e=>e.type==='Adelanto'))
 show('<small>'+(boss()?adminLogin+' · Jefe':esc(me.name)+' · '+me.id)+'</small><nav>'+labels.map((l,i)=>btn(l,'tab='+i+';render()',i!==tab)).join('')+'</nav>'+body+btn('Cerrar sesión','login()',true))
}
login()
