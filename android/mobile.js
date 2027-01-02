// Presentación exclusiva del WebView de Android. Reutiliza los controles de cada perfil.
;(()=>{
 const root=document.querySelector('#root')
 const paths={
  Resumen:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  Equipo:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m4-3a3.5 3.5 0 0 1 0 7m2 4a4 4 0 0 1 4 4v2',
  Quincena:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18m-14 5 3 3 6-5',
  Revisar:'M8 5H6q-2 0-2 2v12q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2M8 3h8v4H8zM8 14l3 3 5-6',
  Más:'M4 6h16M4 12h16M4 18h16',
  Planillas:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 9h18M3 15h18M10 9v12',
  Cosecha:'M4 18C0 8 11 3 21 3c0 12-6 20-15 16M3 21l12-12',
  Ajustes:'M3 6h3m5 0h10M3 12h10m5 0h3M3 18h3m5 0h10M6 4h5v4H6zM13 10h5v4h-5zM6 16h5v4H6z',
  Adelantos:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h15V8m0 4h-5a2 2 0 0 0 0 4h5',
  Cuenta:'M3 21a9 8 0 0 1 18 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  Salir:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
  Sync:'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
  Nube:'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9Z',
  Cerrar:'M6 6l12 12M18 6 6 18',
  Ir:'M9 6l6 6-6 6',
  Recuento:'M5 3h14v18H5zM8 7h8M9 11h.5m5 0h.5M9 15h.5m5 0h.5M9 18h.5m5 0h.5'
 }
 paths.Registro=paths.Equipo
 const icon=k=>'<svg class="mi" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
 function addIcon(el,k){
  if(el&&paths[k])el.insertAdjacentHTML('afterbegin',icon(k))
 }
 function node(tag,cls,text){
  const el=document.createElement(tag)
  el.className=cls
  if(text)el.textContent=text
  return el
 }
 function dock(nav){
  const items=new Map(Array.from(nav.children,b=>[b.textContent,b]))
  const more=items.has('Equipo')
  const chosen=Array.from(items).find(([,b])=>!b.classList.contains('alt'))?.[0]
  root.dataset.section=chosen||''
  const keys=more?['Resumen','Equipo','Quincena','Revisar','Más']:[...items.keys()]
  nav.setAttribute('aria-label','Navegación principal')
  nav.style.setProperty('--count',keys.length)
  for(const title of keys){
   const b=items.get(title)||node('button','alt')
   const current=title===chosen||(title==='Más'&&!keys.includes(chosen))
   b.className=title==='Quincena'?'periodTab':''
   b.replaceChildren(node('span','tabText',title))
   b.insertAdjacentHTML('afterbegin','<span class="tabIcon">'+icon(title)+'</span>')
   if(current)b.setAttribute('aria-current','page')
   if(title==='Revisar'){
    const n=(db.review196?.length||0)+db.events.filter(e=>['Pendiente','Aprobado'].includes(e.status)).length
    if(n){
     b.querySelector('.tabIcon').append(node('span','count',n>99?'99+':String(n)))
     b.setAttribute('aria-label','Revisar, '+n+' pendientes')
    }
   }
   if(title==='Más'){
    b.setAttribute('aria-haspopup','dialog')
    b.setAttribute('aria-controls','phoneMenu')
    b.onclick=()=>$id('phoneMenu').showModal()
   }
   nav.append(b)
  }
  if(!more)return
  const menu=node('dialog','morePanel')
  menu.id='phoneMenu'
  menu.setAttribute('aria-label','Más opciones')
  menu.innerHTML='<div class="menuTitle"><h2>Más opciones</h2><button aria-label="Cerrar menú">'+icon('Cerrar')+'</button></div>'
  menu.querySelector('button').onclick=()=>menu.close()
  menu.onclick=e=>{if(e.target===menu&&e.clientY<menu.getBoundingClientRect().top)menu.close()}
  const exit=root.querySelector(':scope > button[onclick="logout()"]')
  if(exit)items.set('Salir',exit)
  for(const [name,b] of items){
   if(keys.includes(name))continue
   b.className=name==='Salir'?'signOut':''
   if(name===chosen)b.setAttribute('aria-current','page')
   addIcon(b,name)
   b.insertAdjacentHTML('beforeend',icon('Ir'))
   b.addEventListener('click',()=>menu.close(),{capture:true})
   menu.append(b)
  }
  root.append(menu)
 }
 const $id=id=>document.getElementById(id)
 // No se recalculan importes ni se duplican los campos de la aplicación.
 function home(){
  const hero=root.querySelector(':scope > .hero')
  if(!hero)return
  hero.classList.add('balance')
  const progress=root.querySelector('progress')?.parentElement
  if(progress)progress.classList.add('periods')
  const hand=root.querySelector(':scope > button[onclick="openHand()"]')
  if(hand){
   const actions=node('div','shortcuts')
   const count=node('button','alt','Recuento rápido')
   count.onclick=()=>quick()
   addIcon(count,'Recuento')
   hand.setAttribute('aria-label','Registrar adelanto presencial')
   hand.textContent='Adelanto'
   addIcon(hand,'Adelantos')
   actions.append(count,hand)
   hero.after(actions)
  }
  const scope=root.querySelector(':scope > select')
  if(scope)scope.setAttribute('aria-label','Resumen por trabajador')
 }
 function fields(){
  const manual=$id('manualStart')
  if(manual){
   const group=node('div','paired')
   const actions=manual.closest('article').querySelectorAll('button')
   actions[0].before(group)
   group.append(...actions)
  }
  const weeks=root.querySelectorAll('.sub14')
  if(weeks.length===2){
   const pair=node('div','paired weeklyTotals')
   weeks[0].before(pair)
   pair.append(...weeks)
   for(const total of pair.querySelectorAll('b')){
    total.textContent=total.textContent.replace(' · ','\n')
   }
  }
  for(const heading of root.querySelectorAll('article > h2')){
   const t=heading.textContent
   const k=t.startsWith('Quincena')?'Quincena':t.startsWith('Registro')?'Equipo':
    t.includes('adelanto')||t.includes('Adelanto')?'Adelantos':t.startsWith('Recuento')?'Recuento':
    t==='Condiciones'?'Ajustes':t==='Subjefe'?'Cuenta':t.includes('planilla')||t.startsWith('Planillas')?'Planillas':t
   addIcon(heading,k)
  }
  const cloud=$id('cloudUrl')?.closest('article')
  if(cloud){
   const updates=cloud.querySelector('button[onclick="Phone.updates()"]')
   if(updates)cloud.append(updates)
  }
 }
 function decorate(){
  const nav=root.querySelector(':scope > nav.dock')
  const identity=root.querySelector(':scope > small')
  root.dataset.section=''
  document.body.classList.toggle('withDock',!!nav)
  document.body.classList.toggle('accessPhone',!!$id('pass')&&!!$id('cloudUrl'))
  if(nav){
   dock(nav)
   const bar=node('div','phoneContext')
   const section=node('div','phoneIdentity')
   section.append(node('h2','currentPage',root.dataset.section))
   if(identity)section.append(identity)
   const last=root.querySelector(':scope > aside')
   const sync=root.querySelector(':scope > button[onclick="flush(true)"]')
   if(last&&last.textContent.includes('Última conexión'))section.append(last)
   bar.append(section)
   if(sync){
    if(sync.textContent==='Sincronizar ahora'){
     sync.setAttribute('aria-label',sync.textContent)
     sync.innerHTML=icon('Sync')+'<span>Sincronizar</span>'
    }
    bar.append(sync)
   }
   root.prepend(bar)
   if(root.dataset.section==='Resumen')home()
  }
  fields()
 }
 // Un único cambio por renderizado, también al volver de una sincronización.
 const observer=new MutationObserver(changes=>{
  const reopen=changes.some(c=>[...c.removedNodes].some(n=>n.id==='phoneMenu'&&n.open))
  observer.disconnect()
  try{
   decorate()
   if(reopen)$id('phoneMenu')?.showModal()
  }finally{observer.observe(root,{childList:true})}
 })
 observer.observe(root,{childList:true})
 const status=$id('status')
 status.setAttribute('role','status')
 const baseHeight=()=>window.visualViewport?.height||innerHeight
 let full=baseHeight()
 function keyboard(){
  const editing=/INPUT|TEXTAREA/.test(document.activeElement?.tagName)
  if(!editing)full=baseHeight()
  document.body.classList.toggle('keyboard',editing&&(full-baseHeight()>110||baseHeight()<430))
 }
 addEventListener('resize',keyboard)
 window.visualViewport?.addEventListener('resize',keyboard)
 document.addEventListener('focusin',keyboard)
 document.addEventListener('focusout',()=>requestAnimationFrame(keyboard))
})()
