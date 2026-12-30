;(()=>{
 const bridge=chrome.webview, vault=bridge.hostObjects.sync.vault
 const post=value=>bridge.postMessage(value)
 let state=JSON.parse(vault.Read())
 function persist(url,cache){
  if(!vault.Save(JSON.stringify({url,cache})))return false
  state={url,cache}
  return true
 }
 window.Phone={
  read:()=>'null',takeIntro:()=>true,enable:()=>{},
  hash:(password,salt)=>vault.Hash(password,salt),
  address:()=>state.url||'',cache:()=>state.cache||'null',
  store:cache=>persist(state.url||'',cache),
  configureUrl:url=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(url)&&(!state.url||state.url===url)&&persist(url,state.cache||'null'),
  replaceAddress:(url,cache)=>addressResult(persist(url,cache)),
  call:body=>state.url?post('call:'+body):receive('{"error":"Guarda primero la URL en Nube."}'),
  printPage:()=>post('print'),updates:()=>post('updates'),notice:text=>post('notice:'+text),
  choose(){
   const input=document.createElement('input')
   input.type='file';input.accept='.json'
   input.onchange=async()=>{if(input.files.length)ingest(await input.files[0].text())}
   input.click()
  }
 }
 bridge.addEventListener('message',e=>receive(e.data))
 document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='pass')e.target.closest('article')?.querySelector('button')?.click()
 })
 const root=document.querySelector('main')
 new MutationObserver(()=>{
  root.classList.toggle('access',!!document.getElementById('user')&&!!document.getElementById('cloudUrl'))
  if(root.classList.contains('access')&&!state.url)root.querySelector('details').open=true
 }).observe(root,{childList:true})
})()
