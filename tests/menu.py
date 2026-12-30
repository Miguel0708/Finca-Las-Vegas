from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1152,'height':680})
 p.on('pageerror',lambda e: print('ERROR',e))
 p.on('dialog',lambda d:d.accept())
 p.add_init_script("""window.saved=JSON.stringify({url:'https://example.invalid'});window.chrome.webview={hostObjects:{sync:{vault:{Read:()=>saved,Save:v=>{saved=v;return true},Hash:()=>''}}},postMessage:v=>window.last=v,addEventListener:()=>{}}""")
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
