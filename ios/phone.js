(()=>{
 const native=(...args)=>window.prompt('__finca_ios__',JSON.stringify(args))
 window.Phone={
  cache:()=>native('cache')||'null',read:()=>'null',address:()=>native('address')||'',
  store:s=>native('store',s)==='1',takeIntro:()=>native('intro')==='1',
  configureUrl:s=>native('configureUrl',s)==='1',
  replaceAddress:(url,state)=>{const ok=native('replaceAddress',url,state)==='1';setTimeout(()=>addressResult(ok),0)},
  call:s=>native('call',s),hash:(pass,salt)=>native('hash',pass,salt),
  printPage:()=>native('print'),enable:()=>native('enable'),notice:msg=>setTimeout(()=>document.getElementById('status').textContent=msg,0),
  choose:()=>{
   const file=document.createElement('input')
   file.type='file';file.accept='.json,application/json'
   file.onchange=async()=>{const f=file.files[0];if(f&&f.size<200000)ingest(await f.text());else alert('Archivo inválido')}
   file.click()
  }
 }
})()
