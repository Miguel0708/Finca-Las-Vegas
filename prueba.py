from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 server=b.new_page()
 server.add_init_script("Date.now=()=>Date.parse('2026-12-23T18:00:00Z')")
 server.goto('http://127.0.0.1:8872/index.html')
 server.evaluate("""()=>{
 const store={activation:'secret',secret:'test'},log=[]
 const PropertiesService={getScriptProperties:()=>({getProperty:k=>store[k],setProperties:v=>Object.assign(store,v),deleteProperty:k=>delete store[k]})}
 const CacheService={getScriptCache:()=>({get:()=>0,remove:()=>{},put:()=>{}})}
 const Utilities={getUuid:()=>crypto.randomUUID(),computeHmacSha256Signature:s=>s.startsWith("temporal/")?Array(32).fill(3):s,base64EncodeWebSafe:s=>btoa(s),formatDate:()=>new Date(Date.now()-21600000).toISOString().slice(0,10)}
 const SpreadsheetApp={flush:()=>{},openById:()=>({getSheetByName:()=>({getLastRow:()=>log.length+1,appendRow:r=>log.push(r),getRange:()=>({getValues:()=>log})})})}
 const LockService={getScriptLock:()=>({waitLock:()=>{},hasLock:()=>false})}
 const ContentService={MimeType:{},createTextOutput:s=>({setMimeType:()=>s})}
 """+Path('Finca.gs').read_text()+"""
 window.loadPast=blocks=>log.push(['test','jefe','calendario','test',JSON.stringify(detalle131(state(),blocks,['2026-10-05','2026-10-12','2026-11-16','2026-11-23','2026-11-30','2026-12-07']))])
 window.periodFixture=()=>log.push(['test','jefe','period171','test171',JSON.stringify({period171:{start:'2026-12-14',ids:[]}})])
 window.repeatFixture=()=>{
  const a=state().events.find(e=>e.source==='Presencial'&&e.kind==='Otro'&&e.id==='cafe002')
  const key='e'.repeat(32)
  const t=Date.parse(log.find(x=>x[3]===a.key)[0])
  log.push([new Date(t+32000).toISOString(),'subjefe','hand195',key,JSON.stringify({event:{...a,key}})])
 }
 window.post=r=>doPost({postData:{contents:r}})
 }""")
 errors=[]
 def client():
  p=b.new_page(viewport={'width':375,'height':780})
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.add_init_script("""Date.now=()=>Date.parse('2026-12-23T18:00:00Z');let stored='null',address='https://script.google.com/macros/s/aaaaaaaaaaaaaaaaaaaa/exec';window.Phone={readCounts:()=>window.localCounts||'[]',writeCounts:s=>{window.localCounts=s;return true},updates:()=>window.updatePressed=true,address:()=>address,replaceAddress:(url,state)=>{address=url;stored=state;addressResult(true)},cache:()=>stored,read:()=>'null',store:s=>{stored=s;return true},call:r=>window.sent=r,enable:()=>{},configureUrl:()=>true,notice:()=>{},hash:(p,s)=>btoa((p+s).padEnd(32,'x').slice(0,32))};window.alert=x=>window.msg=x;window.confirm=()=>true;window.prompt=()=>''""")
  p.goto('http://127.0.0.1:8872/index.html')
  return p.evaluate
 def send(ev,js):
  ev(js)
  r=ev('sent')
  v=server.evaluate('r=>post(r)',r)
  assert 'error' not in json.loads(v),v[:130]
  ev('v=>receive(v)',v)
  return r
 a=client()
 send(a,"login(true);code.value='secret';pass.value='1234567890';enter(true)")
 data=json.loads(Path(sys.argv[1]).read_text()) if len(sys.argv)>1 else [['Prueba',1,2,3],['Otra',0,1,0]]
 a("logout();user.value='jefe';pass.value='1234567890';enter(false)")
 assert a("pending===null && !db")
 a("user.value='Miguel R';pass.value='incorrecta';enter(false)")
 wrong=server.evaluate('r=>post(r)',a('sent'))
 assert 'error' in json.loads(wrong)
 a('v=>receive(v)',wrong)
 send(a,"user.value='  MIGUEL   r ';pass.value='1234567890';enter(false)")
 assert a("boss() && document.body.innerText.includes('Miguel R')")
 a('tab=3;render();pauseCloud();auto()')
 assert a("session.paused && !pending && document.body.innerText.includes('Reanudar nube')")
 a("cloudUrl.value='https://example.org/exec';replaceCloud()")
 assert a("session.paused && msg.includes('URL completa')")
 send(a,'pauseCloud()')
 a('tab=2;render()')
 send(a,'send({op:"import",rows:'+json.dumps(data)+'})')
 assert a('workers().length')==len(data)
 if len(sys.argv)>2:
  detail=Path(sys.argv[2]).read_text()
  a('tab=5;render()')
  send(a,'send({op:"archive",rows:('+detail+').rows})')
  a("harvestView='washed'")
  assert a("workers().length===51 && harvest().includes('3918.25') && harvest().includes('268323.75') && harvest().includes('709.50') && harvest().includes('3156.75') && harvest().includes('Sin dato')")
  send(a,"send({op:'oreado',ref:'lote0',qq:10})")
  assert a("harvest().includes('70.95')")
  a('tab=2;render()')
 send(a,'batch()')
 pwd=a('document.querySelector("td:nth-child(3)").textContent')
 a('render()')
 if len(sys.argv)>3:
  fresh=Path(sys.argv[3]).read_text()
  send(a,'ingest('+json.dumps(fresh)+')')
  assert a('workers().map(u=>u.name)')==[r[0] for r in json.loads(fresh)['rows']]
  assert a("workers().length===43 && harvest().includes('3918.25') && db.users.filter(u=>u.hidden).length===8")
  if len(sys.argv)>4:
   server.evaluate('b=>loadPast(b)',json.loads(Path(sys.argv[4]).read_text()))
   send(a,"flush(true)")
   for i,n in enumerate(['70.50','70.50','513.25','107.25','2169.25','987.50']):
    a(f"tab=6;chooseWeek('date',db.calendar.starts[{i}])")
    assert a(f"document.querySelectorAll('.sub14 b')[{i%2}].textContent.split(' ')[0]")==n
   assert a("document.querySelector('.hero').textContent.includes('268323.75') && document.querySelector('.hero').textContent.includes('3156.75') && document.querySelectorAll('.picker14').length===43")
   a("chooseWeek('date',db.calendar.starts[4]);document.querySelector('.picker14').open=true")
   a("Object.defineProperty(document,'hidden',{value:false,configurable:true});auto()")
   assert a("pending?.r.op==='sync'")
   a('v=>receive(v)',server.evaluate('r=>post(r)',a('sent')))
   assert a("document.querySelector('.picker14').open")
   assert json.loads(send(a,'flush(true)'))['refreshSheet']
   assert a("document.querySelector('.picker14').open")
  a("tab=6;chooseWeek('one');window.prompt=()=>'4.25'")
  send(a,'editCell(1,0)')
  assert a("db.users[1].days[1]===4.25")
  a("window.prompt=()=>'2.75'")
  send(a,'editCell(1,0,1)')
  assert a("db.users[1].days[7]===2.75 && db.users[1].days[1]===4.25")
  a("window.prompt=()=>''")
 w=client()
 send(w,"user.value='cafe001';pass.value='"+pwd+"';enter(false)")
 send(w,"fresh.value='abcdefg123';renew()")
 assert w('db.users.length')==1
 w("document.querySelector('button[onclick*=updates]').click()")
 assert w("window.updatePressed && !$('cloudUrl')")
 w("tab=1;render();$('topup').click()")
 assert w("$('phone') && $('amount') && !$('note')")
 w("$('amount').value=25;$('phone').value='000';record('Adelanto')")
 assert w("!pending && !queued().length")
 w("document.querySelector('[value=Otro]').click()")
 assert w("$('note') && !$('phone')")
 w("tab=0;render()")
 if len(sys.argv)>4:
  w("tab=3;chooseWeek('date',db.calendar.starts[5])")
  assert w("document.querySelectorAll('.picker14').length===1 && document.querySelectorAll('.days14 button').length===0 && document.querySelectorAll('.days14 div').length===12")
  w("tab=0;render()")
 if len(sys.argv)>4:
  a("tab=6;chooseWeek('date',day())")
  server.evaluate("()=>window.periodFixture()")
  send(a,"flush(true)")
  assert a("periodWorkers(fortnightStart(day())).length===0 && workers().length===43")
  for uid in ['cafe003','cafe001','cafe002','cafe001']:
   send(a,"send({op:'join',target:'"+uid+"'})")
  assert a("periodWorkers(fortnightStart(day())).map(u=>u.id).join(',')==='cafe003,cafe001,cafe002'")
  assert a("periodWorkers(shiftDate(fortnightStart(day()),14)).length===0")
  assert a("periodWorkers(db.calendar.starts[4]).length===43")
  a("quick();window.firstFast=document.querySelector('.fast').id;render()")
  assert a("firstFast==='cafe003'")
  send(a,"editList(fortnightStart(day()),0,1)")
  assert a("periodWorkers(fortnightStart(day()))[0].id==='cafe001'")
  send(a,"editList(fortnightStart(day()),1,0)")
  assert a("workers().length===43 && periodWorkers(fortnightStart(day())).length===2")
  send(a,"send({op:'join',target:'cafe003'})")
  assert a("periodWorkers(fortnightStart(day()))[2].id==='cafe003'")
 a("tab=5;render();dailyForm(day(new Date(Date.now()-108000000)));cafe001.value='1.25';cafe002.value='2.5';previewDay()")
 r=send(a,'submitDay()')
 assert a("db.events.length===2 && totals(db.events).gross===31875")
 if len(sys.argv)>4:
  send(a,"tab=6;chooseWeek('date',day());editList(fortnightStart(day()),0,0)")
  assert a("db.retired[fortnightStart(day())][0]==='cafe001' && totals(db.events).gross===31875 && document.body.innerText.includes('Retirados con movimientos')")
  send(a,"send({op:'join',target:'cafe001'})")
  assert a("db.retired[fortnightStart(day())].length===0 && periodWorkers(fortnightStart(day())).length===3")
 assert 'error' in json.loads(server.evaluate("r=>post(r)",r.replace(json.loads(r)['key'],'f'*32)))
 send(w,'flush(true)')
 assert w('db.events.length===1 && totals(db.events).gross===10625 && !db.users[1]')
 if len(sys.argv)>3:
  assert w("me.days[1]===4.25")
  send(a,"send({op:'correct',target:'cafe001',date:db.events[0].date,q:2,before:1.25,price:8500})")
  assert a('totals(db.events).gross===38250')
  send(a,"send({op:'correct',target:'cafe001',date:db.events[0].date,q:1.25,before:2,price:8500})")
 denied=w("JSON.stringify({id:db.id,token:db.token,key:key(),op:'toggle',target:db.id})")
 assert 'error' in json.loads(server.evaluate('r=>post(r)',denied))
 assert w("!document.getElementById('q') && !document.body.innerText.includes('Registrar corte')")
 w("record('Corte');quick();dailyForm();editCell(0,0)")
 assert w('queued().length===0 && !pending')
 for op in ['review196','hand195','record','daily','fast','correct','settings','decide','archive','replace','import']:
  req=w("JSON.stringify({op:'"+op+"',type:'Corte',id:db.id,target:db.id,date:day(),price:8500,q:3.25,before:0,list:[{id:db.id,q:3.25,before:0,price:8500}],token:db.token,key:key()})")
  assert 'Acceso denegado' in json.loads(server.evaluate('r=>post(r)',req))['error'],op
 w("session.queue.push({id:db.id,key:key(),op:'record',type:'Corte',q:3.25,c:27625,date:day()});render();flush()")
 assert w("queued()[0].error && !pending && document.body.innerText.includes('sin reenviar')")
 send(w,'flush(true)')
 assert w("db.events.length===1 && totals(db.events).gross===10625")
 w("discard(0)")
 send(a,"send({op:'correct',target:'cafe001',date:day(),q:3.25,before:0,price:8500})")
 w("tab=1;render();amount.value=100;note.value='Prueba';record('Adelanto');receive(JSON.stringify({error:'offline',retry:true}))")
 assert w("queued().length===1 && queued()[0].type==='Adelanto'")
 r=send(w,'flush()')
 assert len(json.loads(server.evaluate('r=>post(r)',r))['events'])==3
 send(a,'flush(true)')
 send(a,'decide(0,true)')
 assert a('totals(db.events).net')==59500
 send(a,'decide(0,true)')
 assert a('totals(db.events).net')==49500
 if len(sys.argv)>4:
  send(a,"tab=3;render();manageDeputy()")
  assert a("db.deputyActive")
  temp=a("msg.split(' · ')[2].split(String.fromCharCode(10))[0]")
  sub=client()
  send(sub,"user.value='subjefe';pass.value='"+temp+"';enter(false)")
  assert sub('db.temp')
  send(sub,"fresh.value='pruebaprivada';renew()")
  assert sub("!db.price && !db.audit && !db.closes && db.events.every(e=>!('c' in e)&&!e.price) && workers().length===43")
  sub("tab=2;render();document.querySelector('button[onclick*=updates]').click()")
  assert sub("window.updatePressed && !$('cloudUrl')")
  sub("tab=1;render();searchDeputy('cafe001')")
  assert sub("document.querySelectorAll('.entry:not([hidden])').length===1")
  for op,target in [('settings',''),('issue','jefe'),('issue','cafe001'),('issue',''),('record',''),('deputy',''),('close',''),('toggle','cafe002'),('join','cafe002')]:
   req=sub("JSON.stringify({id:db.id,token:db.token,key:key(),op:'"+op+"',target:'"+target+"',pass:proof('temporal123','cafe001')})")
   assert 'error' in json.loads(server.evaluate('r=>post(r)',req)),op
  send(sub,"issue(db.users.findIndex(u=>u.canIssue))")
  send(sub,"tab=0;render();quick();cafe003.value='1.25';cafe003.oninput();saveFast()")
  assert sub("db.events.some(e=>e.id==='cafe003'&&e.q===1.25)")
  send(sub,"quick();cafe003.value='0';cafe003.oninput();saveFast()")
  assert sub("document.body.innerText.includes('Registrar adelanto presencial')")
  r=send(sub,"openHand();handPerson.value='cafe002';handFields();amount.value='50';note.value='Comida';deliverHand();$('ok196').click()")
  assert sub("screen==='hand' && $('handPerson').value==='cafe002' && !val('amount') && !val('note') && !$('handResult').hidden")
  assert sub("db.desk195.people.cafe002.cash===5000 && db.events.every(e=>e.type==='Corte')")
  assert json.loads(server.evaluate('r=>post(r)',r))['desk195']['people']['cafe002']['cash']==5000
  send(a,'flush(true)')
  send(a,"tab=1;render();openHand();handPerson.value='cafe002';handFields();handPhone.click();amount.value='25';phone.value='8888-7777';deliverHand();$('ok196').click()")
  assert a("db.desk195.people.cafe002.phone===2500 && totals(rows('cafe002')).advance===7500")
  send(w,'flush(true)')
  assert w("!db.desk195 && !db.events.some(e=>e.id==='cafe002')")
  server.evaluate('()=>window.repeatFixture()')
  send(a,'flush(true)')
  assert a("db.review196.length===1 && db.review196[0].seconds===32 && reviews196().includes('Anular el segundo')")
  a("tab=1;render();resolve196(0,true)")
  assert a("!pending && $('receipt196').open && $('receipt196').textContent.includes('75.00')")
  submitted=send(a,"$('ok196').click()")
  a("$('ok196').click()")
  assert a("db.review196.length===0 && totals(rows('cafe002')).advance===7500 && rows('cafe002').filter(e=>e.status==='Anulado').length===1")
  assert json.loads(server.evaluate('r=>post(r)',submitted))['desk195']['people']['cafe002']['cash']==5000
  send(a,"manageDeputy(true)")
  req=sub("JSON.stringify({id:db.id,token:db.token,op:'sync'})")
  assert 'error' in json.loads(server.evaluate('r=>post(r)',req))
 send(a,"tab=4;render();start.value=db.events[db.events.length-1].date;closePeriod()")
 send(w,'flush(true)')
 assert w('db.closes[0].lines[0].net')==28250
 assert w('document.body.scrollWidth')<=375
 send(a,"logout();user.value='Miguel R';pass.value='1234567890';enter(false)")
 assert a("boss() && db.closes[0].lines.find(l=>l.id==='cafe001').net===28250")
 w("logout();pauseCloud();session.queue.push({id:'cafe001',key:key()});window.original=Phone.address();cloudUrl.value=original.replaceAll('aaaa','bbbb');replaceCloud()")
 assert w("!db&&!session.paused&&session.queue[0].origin===original&&Phone.address()!==original")
 send(w,"user.value='cafe001';pass.value='abcdefg123';enter(false)")
 assert w("queued().length===0 && !pending")
 w("logout();cloudUrl.value=original;replaceCloud()")
 assert w("Phone.address()===original && session.queue.length===1")
 if len(sys.argv)>4:
  send(a,"tab=2;render();$('name').value='Prueba Nueva';registry();issue(0)")
  assert a("db.users.at(-1).periods.includes(fortnightStart(day())) && db.sheetStatus.includes('pendiente')")
  a("$('name').value='prueba nue';registry()")
  assert a("$('matches').textContent.includes('Ya incluido')")
  send(a,"window.confirm=()=>{throw Error('confirmación extra')};quick(db.calendar.starts[5]);cafe001.value='3.75';cafe001.oninput();saveFast()")
  assert a('db.users[1].days[7]===3.75 && db.users[1].days[1]===4.25')
 assert not errors,errors
 print('OK cloud')
