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
  desktop:true,
  readCounts:()=>vault.ReadCounts(),writeCounts:s=>vault.WriteCounts(s),
  read:()=>'null',takeIntro:()=>true,enable:()=>{},
  hash:(password,salt)=>vault.Hash(password,salt),
  address:()=>state.url||'',cache:()=>state.cache||'null',
  store:cache=>persist(state.url||'',cache),
  configureUrl:url=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(url)&&(!state.url||state.url===url)&&persist(url,state.cache||'null'),
  replaceAddress:(url,cache)=>addressResult(persist(url,cache)),
  call:body=>state.url?post('call:'+body):receive('{"error":"Guarda primero la URL en Nube."}'),
  printPage:()=>post('print'),updates:()=>post('updates'),updateChoice:yes=>post(yes?'installUpdate':'laterUpdate'),notice:text=>post('notice:'+text),
  choose(){
   const input=document.createElement('input')
   input.type='file';input.accept='.json'
   input.onchange=async()=>{if(input.files.length)ingest(await input.files[0].text())}
   input.click()
  }
 }
 bridge.addEventListener('message',e=>receive(e.data))
 document.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return
  // El recuento ya cambió el foco. Mantén la siguiente fila a la misma altura,
  // dejando espacio para la barra de Guardar jornada.
  if(e.target.matches('input.fast')){
   const active=document.activeElement
   if(active===e.target||!active.matches('input.fast'))return
   const previous=e.target.closest('.picker').getBoundingClientRect()
   const next=active.closest('.picker').getBoundingClientRect()
   const bottom=document.querySelector('.sticky').getBoundingClientRect().top
   const top=Math.max(8,Math.min(previous.top,bottom-next.height-12))
   window.scrollBy(0,next.top-top)
   return
  }
  if(e.target.id==='pass')e.target.closest('article')?.querySelector('button')?.click()
 })
 const root=document.querySelector('main')
 // Se reutilizan las acciones autorizadas por la vista de cada perfil.
 const paths={
  Resumen:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  Quincena:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1',
  Cosecha:'M4 16C2 8 10 5 20 3c1 11-3 19-13 16M3 21l12-12',
  Equipo:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a4 4 0 0 1 0 7m1 4q5 0 5 6',
  Revisar:'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 14l3 3 5-6',
  Planillas:'M3 4h18v16H3zM3 10h18M3 15h18M10 10v10',
  Ajustes:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z',
  Adelantos:'M21 7H5a2 2 0 0 1 0-4h13v4M3 5v14q0 2 2 2h16V7M21 12h-5a2 2 0 0 0 0 4h5',
  Cuenta:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 6 0 0 1 16 0',
  'Cerrar sesión':'M9 4H4v16h5M9 12h12m-5-5 5 5-5 5'
 }
 paths.Registro=paths.Equipo
 paths.Recuento=paths.Revisar
 function organizeMenu(nav){
  if(!nav||nav.dataset.grouped)return
  nav.dataset.grouped='true'
  nav.setAttribute('aria-label','Menú principal')
  const items=new Map(Array.from(nav.children,b=>[b.textContent,b]))
  function add(label){
   const b=items.get(label)
   if(!b)return
   if(label==='Quincena')b.classList.add('fortnight')
   if(!b.classList.contains('alt'))b.setAttribute('aria-current','page')
   if(paths[label])b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[label]+'"/></svg>')
   nav.append(b)
  }
  const groups=items.has('Equipo')?
   [['Trabajo diario','Resumen','Quincena','Cosecha'],['Personal y pagos','Equipo','Revisar','Planillas'],['Sistema','Ajustes']]:
   items.has('Recuento')?[['Trabajo diario','Recuento','Registro'],['Sistema','Cuenta']]:
   [['Mi cosecha','Resumen','Quincena'],['Mis pagos','Adelantos','Planillas']]
  for(const [title,...labels] of groups){
   const heading=document.createElement('small')
   heading.textContent=title
   nav.append(heading)
   labels.forEach(add)
  }
  const exit=root.querySelector(':scope > button[onclick="logout()"]')
  if(exit){
   items.set('Cerrar sesión',exit)
   exit.classList.add('sign-out')
   add('Cerrar sesión')
  }
 }
 new MutationObserver(()=>{
  organizeMenu(root.querySelector('nav.dock'))
  root.classList.toggle('access',!!document.getElementById('user')&&!!document.getElementById('cloudUrl'))
  if(root.classList.contains('access')&&!state.url)root.querySelector('details').open=true
 }).observe(root,{childList:true})
})()
