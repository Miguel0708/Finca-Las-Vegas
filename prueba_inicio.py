from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for fresh in (True,False):
  page=b.new_page(viewport={'width':360,'height':800},offline=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("window.Phone={takeIntro:()=>"+str(fresh).lower()+",cache:()=>'null',store:()=>true,read:()=>'null',address:()=>''}")
  page.route('**/*',lambda route:route.fulfill(path=Path('assets')/route.request.url.split('/')[-1]))
  page.goto('http://localhost/index.html')
  assert page.locator('canvas').count()==int(fresh)
  if fresh:
   page.wait_for_timeout(1650)
   assert page.evaluate("document.querySelector('canvas').getContext('2d').getImageData(360,555,1,1).data[3]===255")
   page.wait_for_timeout(1350)
  page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
  assert not errors,errors
  assert page.locator('canvas').count()==0 and page.locator('#user').is_visible()
 print('OK inicio y regreso sin conexión')
