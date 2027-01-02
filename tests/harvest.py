"""Preparar antes con bash android/prepare.sh .build/phone-assets"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mobile in [True,False]:
  page=b.new_page(viewport={'width':390 if mobile else 1260,'height':850 if mobile else 845},is_mobile=mobile,has_touch=mobile)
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
  def shot(name):
   if os.getenv("SHOTS"):
    page.wait_for_timeout(350)
    page.screenshot(path=os.environ['SHOTS']+'/'+name+('-movil' if mobile else '-pc')+'.png')
  q=page.locator
  page.evaluate("""()=>{
   const start='2026-12-28',a='cafe001',b='cafe002'
   const events=[]
   for(const [i,total] of [11.75,15,12.25,10,9.50,15.75,14.25,13].entries()){
    const date=shiftDate(start,i+(i>=6?1:0))
    for(const [id,q] of [[a,total-5],[b,5]])events.push({id,type:'Corte',date,q,c:q*8500,status:'Confirmado'})
   }
   events.push({id:b,type:'Corte',date:start,q:55,c:467500,status:'Corregido'},{id:a,type:'Adelanto',date:start,c:10000,status:'Confirmado'})
   const days=[0,341.25,368.25,420.50,351.50,346.50,341.25,328.25,384.25,275,0,0,0,0]
   const past=Array(24).fill(0),other=Array(24).fill(0)
   past[3]=23.75;other[3]=1.25;past[13]=3
   db={id:'jefe',users:[{id:'jefe'},{name:'Persona 1',id:a,days,past,history:[23.75,3,3156.75]},{name:'Persona 2',id:b}],
    manual:[start],teams:{[start]:[b,a]},calendar:{starts:['2026-10-05','2026-10-12','2026-11-16','2026-11-23','2026-12-07','2026-12-14'],other},
    lots:{lote0:10,'2026-12-28':0.5,'2026-12-29':0.25},events,price:8500,release:150,roster:true,format:130,desk195:{revision:196}}
   me=db.users[0];session.last='Prueba local';tab=5;render()
  }""")
  assert not errors,errors
  assert q('.cutWeek').count()==2
  assert q('.cutWeek summary b').all_text_contents()==['11.75','15.00','12.25','10.00','9.50','15.75','14.25','13.00']
  assert q('.cutFoot b').all_text_contents()==['74.25','27.25']
  assert '101.50' in q('.cutTotal').inner_text()
  assert q('.cutEmpty').count()==4
  shot('cortadas')
  q('.cutDay summary').first.click()
  assert 'C$ 998.75' in q('.cutInside').first.inner_text()
  assert q('.cutInside').first.locator('.cutPerson span:first-child').all_text_contents()==['Persona 2','Persona 1']
  shot('detalle')
  q('.cutSwitch button').last.click()
  assert q('.washDay').count()==6
  assert q('.washDay summary b').all_text_contents()==['26.75','22.25','25.25','27.25','—','—']
  assert '0.75 QQ' in q('.cutTotal').inner_text()
  shot('lavadas')
  q('#cutPeriod').select_option('2026-12-07')
  assert q('.washDay summary b').all_text_contents()==['709.50','772.00','687.75','712.50','275.00','—']
  assert '70.95' in q('.washDay').first.text_content()
  q('.cutSwitch button').first.click()
  assert q('.cutDay summary b').first.inner_text()=='341.25'
  assert q('.cutDay summary b').nth(6).inner_text()=='328.25'
  assert q('.cutFoot b').all_text_contents()==['2169.25','987.50']
  assert '3156.75' in q('.cutTotal').inner_text()
  for w in ([320,360,412,780] if mobile else [900,1440]):
   page.set_viewport_size({'width':w,'height':720})
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),w
  q('#cutPeriod').select_option('2026-10-05')
  assert q('.cutDay summary b').first.inner_text()=='25.00'
  q('#cutPeriod').select_option('2026-11-16')
  assert q('.cutDay summary b').first.inner_text()=='3.00'
  page.evaluate("""()=>{db.teams['2026-12-28']=['cafe001'];db.retired={'2026-12-28':['cafe002']};harvestPeriod='';render()}""")
  assert q('.cutDay summary b').first.inner_text()=='11.75'
  assert page.evaluate("calls.length===0")
  assert not errors,errors
  print('OK', 'Android' if mobile else 'Windows', 'fechas, lotes, históricos, retiros, salarios y totales')
  page.close()
