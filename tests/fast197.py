"""Preparar antes con bash android/prepare.sh .build/phone-assets"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mobile,role in [(True,'jefe'),(False,'subjefe')]:
  page=b.new_page(viewport={'width':360 if mobile else 1024,'height':740 if mobile else 720},is_mobile=mobile,has_touch=mobile)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_default_timeout(4500)
  page.add_init_script("""Object.defineProperty(window,'localCounts',{get:()=>localStorage.counts,set:v=>localStorage.counts=v})
   Object.defineProperty(navigator,'onLine',{get:()=>window.connected===true})
   Date.now=()=>Date.parse('2027-01-05T16:00:00Z')
   window.calls=[]
   window.Phone={readCounts:()=>window.localCounts||'[]',writeCounts:s=>{window.localCounts=s;return true},address:()=>'https://example.invalid',cache:()=>null,read:()=>'null',store:()=>true,takeIntro:()=>false,updates:()=>{},call:s=>calls.push(JSON.parse(s)),hash:()=> 'a'.repeat(43)+'='}
   window.chrome.webview={hostObjects:{sync:{vault:{ReadCounts:()=>window.localCounts||'[]',WriteCounts:s=>{window.localCounts=s;return true},Read:()=>JSON.stringify({url:'https://example.invalid'}),Save:()=>true,Hash:()=>Phone.hash()}}},postMessage:v=>{if(v.startsWith('call:'))calls.push(JSON.parse(v.slice(5)))},addEventListener:()=>{}}
   window.chrome.webview.hostObjects.sync.vault.Hash=Phone.hash
  """)
  def route(r):
   n=r.request.url.split('/')[-1]
   base=Path('.build/phone-assets' if mobile else 'windows' if n.startswith('desktop') else 'assets')
   if not mobile and n=='index.html':
    r.fulfill(content_type='text/html',body=(base/n).read_text().replace("style-src 'unsafe-inline'","style-src 'self' 'unsafe-inline'").replace('<script src="intro.js"','<link rel=stylesheet href=desktop.css><script src=desktop.js></script><script src="intro.js"'))
   elif (base/n).is_file():r.fulfill(path=base/n)
   else:r.abort()
  page.route('**/*',route)
  page.goto('https://finca.invalid/index.html')
  page.evaluate("""role=>{
   const start='2026-12-28'
   window.connected=true;db={id:role,users:[{id:role},{name:'Persona 1',id:'cafe001'},{name:'Persona 2',id:'cafe002'}],manual:[start],
   teams:{[start]:role==='jefe'?['cafe001']:[]},calendar:{starts:['2026-10-05','2026-10-12','2026-11-16','2026-11-23','2026-12-07','2026-12-14'],other:Array(24).fill(0)},
   events:[],price:8500,release:150,next197:3}
   me=db.users[0]
   session.last='Prueba'
   localStorage.fixture=JSON.stringify(db)
   quick()
  }""",role)
  q=page.locator
  if mobile:q('#cafe001').fill('4.75')
  for i,name in enumerate(['persona 2','Persona nueva']):
   q('#open197').click()
   q('#query197').fill(name)
   q('#results197 button').first.click()
   assert page.evaluate("document.activeElement.matches('.amount197')")
   q('.amount197').nth(i).fill(['3.25','5.50'][i])
  assert not errors,errors
  assert page.evaluate('calls.length===0 && innerWidth>=document.documentElement.scrollWidth')
  page.evaluate("window.scrollTo(0,document.body.scrollHeight); document.activeElement.blur()")
  if os.getenv('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/'+role+'.png')
  q('#open197').click()
  q('#query197').fill('persona nueva')
  assert not q('#results197 button').count()
  page.get_by_text('Cancelar',exact=True).click()
  q('#fastdate').fill('2027-01-04')
  assert q('#fastdate').input_value()=='2027-01-05'
  q('.amount197').last.fill('1.3')
  q('.sticky button').click()
  assert page.evaluate('calls.length===0')
  q('.amount197').last.fill('5.5')
  q('.sticky button').click()
  assert page.evaluate('calls.length===1'),errors
  r=page.evaluate('calls[0]')
  assert r['op']=='fast197' and r['start']=='2026-12-28' and r['date']=='2027-01-05'
  assert [x['q'] for x in r['add']]==[3.25,5.5]
  assert [x['id'] for x in r['add']]==['cafe002','cafe003']
  assert [x['q'] for x in r['list']]==([4.75] if mobile else [])
  page.evaluate("""receive(JSON.stringify({error:'Prueba',retry:true}))""")
  assert q('.localCount').count()==1
  page.get_by_text('Reintentar ahora').click()
  assert page.evaluate('calls[0].key===calls[1].key')
  assert not errors,errors
  print('OK',role,'Android' if mobile else 'Windows','un solo envío, reintento y fecha bloqueada')
  def restart():
   page.reload()
   page.evaluate("""()=>{db=JSON.parse(localStorage.fixture);me=db.users[0];session.last='Prueba';render()}""")
   assert not errors,errors
  page.evaluate("receive(JSON.stringify({...db,sheetStatus:'26-27 actualizado'}))")
  assert page.evaluate('countBook.length===0')
  page.evaluate("""()=>{db.teams['2026-12-28']=['cafe001'];localStorage.fixture=JSON.stringify(db);window.connected=false;quick()}""")
  q('#cafe001').fill('29.75')
  assert not q('.highCans').count()
  q('.sticky button').click()
  assert page.evaluate("!$('receipt196')&&myCounts()[0].state==='ready'&&calls.length===2")
  restart()
  assert q('.localCount').count()==1
  page.evaluate("window.connected=true;dispatchEvent(new Event('online'))")
  assert page.evaluate("calls.length===1&&calls[0].list[0].q===29.75&&calls[0].op==='fast'")
  page.evaluate("receive(JSON.stringify({...db,sheetStatus:'26-27 actualizado'}));window.connected=false;quick()")
  q('#cafe001').fill('30')
  assert q('.highCans').count()==1
  q('#open197').click()
  q('#query197').fill('Persona alta')
  q('#results197 button').first.click()
  q('.amount197').fill('55')
  restart()
  assert page.evaluate("myCounts()[0].state==='draft'&&calls.length===0")
  page.get_by_text('Continuar recuento',exact=True).click()
  assert q('#cafe001').input_value()=='30' and q('.amount197').input_value()=='55'
  q('.sticky button').click()
  assert q('.receiptLine').count()==2 and page.evaluate('calls.length===0')
  page.wait_for_timeout(330)
  if os.getenv('SHOTS'):page.screenshot(path=os.environ['SHOTS']+'/alerta-'+role+'.png')
  q('#back196').click()
  q('.amount197').fill('5.5')
  q('.sticky button').click()
  assert q('.receiptLine').count()==1 and '30.00' in q('.receiptLine').inner_text()
  q('#ok196').click()
  assert page.evaluate("myCounts()[0].state==='ready'&&!localCounts.includes('temporary')&&!localCounts.includes('token')&&!localCounts.includes('pass')")
  page.evaluate("window.connected=true;dispatchEvent(new Event('online'))")
  assert page.evaluate("calls.length===1&&calls[0].op==='fast197'&&calls[0].list[0].q===30&&calls[0].add[0].q===5.5")
  ref=page.evaluate('calls[0].key')
  restart()
  page.evaluate("window.connected=true;auto()")
  assert page.evaluate('calls[0].key')==ref
  page.evaluate("receive(JSON.stringify({error:'La cantidad cambió. Sincroniza.'}))")
  assert page.evaluate("myCounts()[0].state==='review'")
  page.evaluate("window.connected=false;db.id='cafe001';render()")
  assert page.evaluate('myCounts().length===0') and not q('.localCount').count()
  restart()
  page.get_by_text('Revisar datos',exact=True).click()
  page.get_by_text('Abrir para corregir',exact=True).click()
  assert q('#cafe001').input_value()=='30'
  assert not errors,errors
  print('OK',role,'29.75, 30.00, 55, corregir, cierre sin conexión, reconexión, privacidad y conflictos')
  if mobile:
   page.evaluate("""()=>{render();weekStart='2027-01-04';weekMode='date';window.prompt=()=> '30';editCell(1,1)}""")
   assert q('#receipt196').is_visible() and not page.evaluate("pending")
   q('#back196').click()
   page.evaluate("window.prompt=()=> '29.75';editCell(1,1)")
   assert page.evaluate("pending.r.op==='correct'&&pending.r.q===29.75")
  page.close()
