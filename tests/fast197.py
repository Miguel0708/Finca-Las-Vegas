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
  page.add_init_script("""Date.now=()=>Date.parse('2027-01-05T16:00:00Z')
   window.calls=[]
   window.Phone={address:()=>'https://example.invalid',cache:()=>null,read:()=>'null',store:()=>true,takeIntro:()=>false,updates:()=>{},call:s=>calls.push(JSON.parse(s)),hash:()=> 'a'.repeat(43)+'='}
   window.chrome.webview={hostObjects:{sync:{vault:{Read:()=>JSON.stringify({url:'https://example.invalid'}),Save:()=>true,Hash:()=>Phone.hash()}}},postMessage:v=>{if(v.startsWith('call:'))calls.push(JSON.parse(v.slice(5)))},addEventListener:()=>{}}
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
   db={id:role,users:[{id:role},{name:'Persona 1',id:'cafe001'},{name:'Persona 2',id:'cafe002'}],manual:[start],
   teams:{[start]:role==='jefe'?['cafe001']:[]},calendar:{starts:['','','','','2026-12-07','2026-12-14']},
   events:[],price:8500,release:150,next197:3}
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
  q('#ok196').click()
  q('.sticky button').click()
  assert page.evaluate('calls[0].key===calls[1].key')
  assert not errors,errors
  print('OK',role,'Android' if mobile else 'Windows','un solo envío, reintento y fecha bloqueada')
  page.close()
