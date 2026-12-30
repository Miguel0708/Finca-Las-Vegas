from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':375,'height':800})
 p.on('pageerror',lambda e: print(e))
 p.add_init_script("""window.Phone={read:()=>null,save:()=>true,enable:()=>{},notice:()=>{},hash:(p,s)=>p+s}; window.alert=x=>window.msg=x;window.confirm=()=>true;window.prompt=()=>''""")
 p.goto('http://127.0.0.1:8872/local.html')
 ev=p.evaluate
 ev("pass.value='12345678';enter();tab=2;render()")
 data=[[str(i),0,0,0] for i in range(3)]
 data[0][1:]=[1,2.5,3.75]
 import sys
 if len(sys.argv)>1:data=json.loads(Path(sys.argv[1]).read_text())
 ev("x=>ingest(x)",json.dumps(data))
 assert ev("db.users.length")==len(data)+1
 ev("issue(1);window.pwd=msg.split('temporal: ')[1].split('\\n')[0];login();user.value='cafe001';pass.value=pwd;enter();newpass.value='abcdefgh';changePass()")
 assert ev("!document.getElementById('q') && !document.body.innerText.includes('Registrar corte')")
 ev("record('Corte')")
 assert ev("db.events.length")==0
 ev("db.events.push({id:me.id,type:'Corte',q:3.25,c:27625,status:'Confirmado',date:day(),price:8500});tab=1;render();amount.value=100;record('Adelanto')")
 assert ev("db.events.length")==1
 ev("note.value='Transporte';record('Adelanto');login();user.value='Miguel R';pass.value='12345678';enter();db.price=9000;decide(0,true)")
 assert ev("totals(db.events).net")==27625
 ev("decide(0,true)")
 assert ev("totals(db.events).net")==17625
 assert ev("document.body.scrollWidth")<=375
 print('OK')
