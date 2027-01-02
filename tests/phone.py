from pathlib import Path
from playwright.sync_api import sync_playwright
import os
# bash android/prepare.sh .build/phone-assets && python tests/phone.py
folder=Path('.build/phone-assets')
shots=os.environ.get('SHOTS')
def capture(name):
 if shots:
  p.wait_for_timeout(210)
  p.screenshot(path=str(Path(shots)/(name+'.png')))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""Date.now=()=>Date.parse('2027-01-02T16:00:00Z');window.Phone={readCounts:()=>window.localCounts||'[]',writeCounts:s=>{window.localCounts=s;return true},address:()=>'https://example.invalid',cache:()=>null,read:()=>null,store:()=>true,takeIntro:()=>false,updates:()=>{},call:s=>window.request=s}""")
 def route(r):
  path=folder/r.request.url.split('/')[-1]
  if path.is_file(): r.fulfill(path=path)
  else: r.abort()
 p.route('**/*',route)
 p.goto('https://finca.invalid/index.html')
 p.set_default_timeout(6000)
 capture('acceso')
 p.evaluate("""()=>{
 session={queue:[],last:'02/01/2027, 9:42 a. m.'}
 const users=Array.from({length:6},(_,i)=>({name:'Persona '+(i+1),id:'cafe00'+(i+1),enabled:true}))
 db={id:'jefe',users:[{id:'jefe',name:'Jefe'},...users],events:[],price:8500,min:100,max:50000,limit:2,topups194:true,audit:[],closes:[],imported:true,release:150,roster:true,rows192:true,retired:{},deputyActive:true}
 const current=period(day(),1)
 db.manual=[current];db.teams={[current]:users.map(u=>u.id)}
 db.calendar={starts:[-42,-35,-28,-21,-14,-7].map(offset=>shiftDate(current,offset)),other:Array(24).fill(0)}
 db.desk195={revision:196,date:day(),start:current,min:100,max:50000,limit:2,people:{cafe001:{cash:0,phone:0,open:0}}}
 db.events=users.map((u,i)=>({id:u.id,q:3+i/4,c:8500*(3+i/4),price:8500,date:current,status:'Confirmado',type:'Corte'}))
 db.events.unshift({id:'cafe001',type:'Adelanto',c:5000,status:'Pendiente',note:'Transporte',date:day()})
 me=db.users[0];render()
 }""")
 assert not errors,errors
 capture('resumen')
 def layout(n):
  result=p.evaluate("""()=>{
   const dock=document.querySelector('.dock'),boxes=[...dock.children].map(b=>b.getBoundingClientRect())
   return [boxes.length,Math.max(...boxes.map(b=>b.top))-Math.min(...boxes.map(b=>b.top)),dock.offsetHeight,document.documentElement.scrollWidth,innerWidth,
    [...dock.querySelectorAll('.tabText')].every(el=>el.offsetWidth<=el.parentElement.offsetWidth),dock.querySelectorAll('[aria-current]').length]
  }""")
  assert result[0]==n and result[1]==0 and result[2]<75 and result[3]<=result[4] and result[5] and result[6]==1,(result,p.evaluate('root.dataset.section'))
 def tab(label):
  p.locator('.dock').get_by_text(label,exact=True).click()
 def menu(label):
  tab('Más')
  p.locator('#phoneMenu').get_by_text(label,exact=True).click()
 layout(5)
 tab('Más'); capture('mas')
 p.evaluate("render()")
 assert p.locator('#phoneMenu').is_visible()
 p.keyboard.press('Escape')
 assert not p.locator('#phoneMenu').is_visible()
 menu('Ajustes')
 layout(5);capture('ajustes')
 p.get_by_text('Vincular existente',exact=True).scroll_into_view_if_needed()
 p.evaluate('window.scrollTo(0,document.body.scrollHeight)')
 assert p.evaluate("document.querySelector('#root>article:last-of-type').getBoundingClientRect().bottom<=document.querySelector('.dock').getBoundingClientRect().top")
 tab('Quincena');layout(5);capture('quincena')
 p.locator('.picker14[data-worker=cafe001] summary').click()
 layout(5)
 p.locator('.picker14[data-worker=cafe001]').scroll_into_view_if_needed()
 capture('detalle')
 for width,height in [(320,568),(360,640),(412,915),(780,360)]:
  p.set_viewport_size({'width':width,'height':height})
  for label in ['Resumen','Equipo','Revisar','Quincena']:
   tab(label);layout(5)
  for label in ['Ajustes','Planillas','Cosecha']:
   menu(label);layout(5)
  print('OK',width,height)
 p.set_viewport_size({'width':360,'height':720})
 tab('Resumen')
 p.get_by_text('Recuento rápido',exact=True).click()
 assert p.locator('.fast').count()==6
 capture('recuento')
 p.get_by_text('Volver',exact=True).click()
 p.evaluate("()=>{db.users.shift();db.id='cafe001';me=db.users[0];db.users=[me];db.events=db.events.filter(e=>e.id===me.id);tab=0;render()}")
 layout(4);capture('trabajador')
 tab('Adelantos');layout(4);capture('adelantos')
 p.evaluate("()=>{db.id='subjefe';me={id:db.id,name:'Subjefe'};db.users.unshift(me);tab=0;render()}")
 layout(3);capture('subjefe')
 tab('Registro');layout(3)
 tab('Cuenta');layout(3)
 assert not errors,errors
 print('OK jefe, subjefe y trabajador')
