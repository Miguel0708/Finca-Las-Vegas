from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1152,'height':680})
 p.on('pageerror',lambda e: print('ERROR',e))
 p.on('dialog',lambda d:d.accept())
 p.add_init_script("""window.saved=JSON.stringify({url:'https://example.invalid'});window.chrome.webview={hostObjects:{sync:{vault:{ReadCounts:()=>window.localCounts||'[]',WriteCounts:s=>{window.localCounts=s;return true},Read:()=>saved,Save:v=>{saved=v;return true},Hash:()=>''}}},postMessage:v=>window.last=v,addEventListener:()=>{}}""")
 def route(r):
  n=r.request.url.split('/')[-1]
  if n=='index.html':
   r.fulfill(content_type='text/html',body=Path('assets/index.html').read_text().replace("style-src 'unsafe-inline'","style-src 'self' 'unsafe-inline'").replace('<script src="intro.js"','<link rel=stylesheet href=desktop.css><script src=desktop.js></script><script src="intro.js"'))
  elif n=='favicon.ico':r.abort()
  else:r.fulfill(path=Path('windows' if n.startswith('desktop') else 'assets')/n)
 p.route('**/*',route)
 p.goto('https://finca.invalid/index.html')
 p.set_default_timeout(2500)
 p.wait_for_timeout(3150)
 p.evaluate("""()=>{
 session={queue:[],last:'Prueba'}
 db={id:'jefe',users:[{id:'jefe',name:'Jefe'},{id:'cafe001',name:'Prueba'}],events:[],price:8500,min:100,max:50000,limit:2,topups194:true,audit:[],closes:[]}
 me=db.users[0];render()
 }""")
 nav=p.locator('nav.dock')
 assert nav.locator('button').all_text_contents()==['Resumen','Quincena','Cosecha','Equipo','Revisar','Planillas','Ajustes','Cerrar sesión']
 q=nav.locator('.fortnight')
 w=q.bounding_box()['width']
 q.hover()
 p.wait_for_timeout(300)
 assert q.bounding_box()['width']>w
 q.click()
 assert p.evaluate('tab===6')
 nav.get_by_text('Ajustes').click()
 p.get_by_text('Buscar actualizaciones').click()
 assert p.evaluate("last==='updates'")
 p.evaluate("""()=>{db.id='cafe001';db.users.shift();me=db.users[0];tab=0;window.last='';render()}""")
 p.get_by_text('Buscar actualizaciones').click()
 assert p.evaluate("last==='updates' && !$('cloudUrl')")
 nav.get_by_text('Adelantos').click()
 p.get_by_text('Recarga',exact=True).click()
 p.locator('#phone').fill('88887777')
 p.locator('#amount').fill('25')
 p.get_by_text('Enviar solicitud').click()
 assert p.evaluate("pending.r.kind==='Recarga' && pending.r.c===2500 && pending.r.phone==='88887777'")
 print('OK menú, Quincena, actualizaciones y solicitud')

 # Recuento en una ventana pequeña y en pantalla completa, sin guardar la jornada.
 for role,width,height in [('jefe',900,540),('subjefe',1440,900)]:
  p.set_viewport_size({'width':width,'height':height})
  p.evaluate("""role=>{
   const crew=Array.from({length:80},(_,i)=>({id:'cafe'+(100+i),name:'Persona '+(i+1)}))
   db={...db,id:role,release:150,users:[{id:role,name:role},...crew]}
   me=db.users[0]
   quick(new Date(day()).getUTCDay()===0?shiftDate(day(),-1):day())
  }""",role)
  assert p.locator('.fast').count()==80
  p.locator('.fast').first.focus()
  for i in range(80):
   if i%3!=1:
    p.keyboard.insert_text('2.25')
   before=p.evaluate('scrollY')
   p.keyboard.press('Enter')
   if i==79:
    assert p.evaluate("!document.activeElement.matches('.fast')")
    break
   state=p.evaluate("""()=>{
    const next=document.activeElement, row=next.closest('.picker').getBoundingClientRect()
    return [next.id,scrollY,row.top,row.bottom,document.querySelector('.sticky').getBoundingClientRect().top]
   }""")
   assert state[0]=='cafe'+str(101+i) and state[2]>=0 and state[3]<=state[4], (i,state)
   if i<50:
    assert 20<state[1]-before<120,(i,before,state)
  assert p.evaluate("fastList().length===53 && fastList().every(x=>x.q===2.25)")
  print('OK Enter en recuento de 80 personas',role)

  p.evaluate("""()=>{
   tab=0;pending=null;session.queue=[];document.body.classList.remove('wait')
   db.desk195={revision:196,date:day(),start:fortnightStart(day()),min:100,max:50000,limit:2,
    people:{cafe101:{cash:20000,phone:0,open:0},cafe102:{cash:0,phone:0,open:0}}}
   render()
  }""")
  p.get_by_text('Registrar adelanto presencial',exact=True).click()
  p.locator('#handPerson').select_option('cafe102')
  p.locator('#amount').fill('40')
  p.locator('#note').fill('Almuerzo')
  p.locator('#handPerson').select_option('cafe101')
  assert not p.locator('#amount').input_value() and not p.locator('#note').input_value()
  p.locator('#handPhone').click()
  p.locator('#amount').fill('50.25')
  p.locator('#phone').fill('88887777')
  assert '250.25' in p.locator('#handTotal').inner_text()
  p.get_by_text('Confirmar entrega',exact=True).click()
  assert p.locator('#receipt196').is_visible() and p.evaluate('!pending')
  p.locator('#back196').click()
  assert p.locator('#amount').input_value()=='50.25'
  p.get_by_text('Confirmar entrega',exact=True).click()
  p.locator('#ok196').click()
  assert p.evaluate("pending.r.op==='hand195' && pending.r.before===20000 && pending.r.c===5025 && pending.r.target==='cafe101' && pending.r.kind==='Recarga'")
  p.evaluate("""()=>{
   const v=JSON.parse(JSON.stringify(db))
   v.desk195.people.cafe101.phone=5025
   v.desk195.people.cafe101.delivered=[{kind:'Recarga',c:5025}]
   v.sheetStatus='26-27 actualizado'
   receive(JSON.stringify(v))
  }""")
  assert p.locator('#handPerson').input_value()=='cafe101' and not p.locator('#amount').input_value()
  assert '250.25' in p.locator('#handResult').inner_text()
  p.locator('#handPhone').click()
  p.locator('#amount').fill('50.25')
  p.locator('#phone').fill('88887777')
  p.get_by_text('Confirmar entrega',exact=True).click()
  assert p.locator('#ok196').inner_text()=='Es otra entrega'
  p.keyboard.press('Escape')
  assert p.evaluate('!pending')
  p.locator('#handPerson').select_option('cafe102')
  assert not p.locator('#amount').input_value() and not p.locator('#handResult').is_visible()
  print('OK adelanto presencial',role)
