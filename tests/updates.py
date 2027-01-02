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
  page.evaluate("""() => {
    window.decisions=[]
    Phone.updateChoice=yes=>decisions.push(yes)
    window.sample={state:'offer',version:'2.0.0',current:'2.0.0',patch:true,revision:Phone.desktop?1:20001,platform:Phone.desktop?'Windows':'Android',size:Phone.desktop?58600000:260000,notes:'Mejoras en el recuento de latas.\\nConsulta el total diario y el acumulado por cada dos días.\\nBusca movimientos por nombre o fecha.'}
    fincaUpdate(sample)
  }""")
  page.wait_for_timeout(650)
  path=os.environ.get('SHOTS')
  if path:page.screenshot(path=path+('/Telefono.png' if mobile else '/Windows.png'))
  page.get_by_text('Más tarde',exact=True).click()
  page.evaluate("fincaUpdate({...sample,patch:false,current:'1.9.7'})")
  page.get_by_text('Actualizar ahora',exact=True).click()
  page.evaluate("fincaUpdate({state:'progress',pct:65})")
  assert page.locator('progress').last.evaluate('e=>e.value')==65
  assert page.evaluate('decisions')==[False,True]
  page.evaluate("fincaUpdate({state:'close'})")
  page.evaluate("fincaUpdate({state:'ok',message:'Versión instalada 2.0.0'})")
  page.get_by_text('Entendido',exact=True).click()
  assert not errors,errors
  print('OK aviso y progreso',mobile)
  page.close()
