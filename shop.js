const $=s=>document.querySelector(s)
const modal=$('dialog'), input=$('#query'), sort=$('#sort')
const paths={
 search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
 heart:'M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z',
 bag:'M4 7H20L21 22H3Z M8 9V6a4 4 0 0 1 8 0v3',
 sort:'M6 21V3L2 7M18 3V21L22 17M2 7M6 3L10 7M18 21L14 17',
 arrow:'M2 12H21M15 6L21 12L15 18'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
let bag={},saved=[],group='',type='',wishlist=false,timer
const key='pinkqueen.store.1'
try{
 const data=JSON.parse(localStorage.getItem(key)||'{}')
 for(const {id} of products){
  if(Number.isSafeInteger(data.bag?.[id])&&data.bag[id]>0&&data.bag[id]<=999)bag[id]=data.bag[id]
  if(data.saved?.includes(id))saved.push(id)
 }
}catch{}
const money=n=>'LKR '+n.toLocaleString('en-US')
const item=id=>products.find(p=>p.id===id)
const pack=p=>p.id+' · '+p.contents
const quantity=()=>Object.values(bag).reduce((a,b)=>a+b,0)
function counts(){
 $('#likes').textContent=saved.length||''
 $('#total').textContent=quantity()
 $('.dock').hidden=!quantity()
 $('.dock b').textContent=quantity()+' · '+money(subtotal())
}
function persist(){
 counts()
 try{localStorage.setItem(key,JSON.stringify({bag,saved}))}catch{toast('Storage unavailable. Changes are temporary.')}
}
function toast(message){
 clearTimeout(timer)
 $('#toast').textContent=message
 timer=setTimeout(()=>$('#toast').textContent='',2300)
}
function slide(i){
 const [tag,title,accent,audience]=[
 ['Pink Queen  /  Sri Lanka','Be cute. Be stylish.','Be you.',''],
 ['The kids edit','Little clips,','big smiles.','Kids'],
 ['The ladies edit','Finishing','touches.','Ladies']
 ][i]
 $('.art').innerHTML=i?photo(item(i===1?'PQ03':'PQ06')):'<img src="assets/logo.png" alt="Pink Queen Ladies Accessories">'
 $('.copy').innerHTML=`<small>✧ &nbsp; ${tag}</small><h1>${title}<br><em>${accent}</em></h1><p>${['Hair accessories, jewellery, makeup & watches.','School hair pins and colourful pairs of clips.','Discover jewellery, beauty and accessories.'][i]}</p><button class="primary" data-group="${audience}">Shop ${audience||'all products'} ${icon('arrow')}</button>`
 document.querySelectorAll('[data-slide]').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
}
function photo(p){
 return `<img class="photo" src="${p.photo}" alt="${p.name} · ${money(p.price)} per ${p.unit}">`
}
function heart(p){return `<button class="heart" aria-pressed="${saved.includes(p.id)}" aria-label="Wishlist ${p.name}" data-like="${p.id}">${icon('heart')}</button>`}
function card(p){
 return `<article><button class="product" data-view="${p.id}">${photo(p)}<small>${p.id} · ${p.type}</small><strong>${p.name}</strong>${money(p.price)} <span>/ ${p.unit}</span></button>${heart(p)}<button class="add" data-add="${p.id}" aria-label="Add ${p.name} to bag">＋ Quick add</button></article>`
}
function render(){
 $('#heading').textContent=wishlist?'Wishlist':'Shop the collection'
 $('#groups').innerHTML=['','Ladies','Kids'].map(g=>`<button data-filter="${g}" aria-pressed="${group===g}">${g||'All'}</button>`).join('')
 $('#types').innerHTML=['',...new Set(products.map(p=>p.type))].map(t=>`<button data-kind="${t}" aria-pressed="${type===t}">${t||'All types'}</button>`).join('')
 const rows=products.filter(p=>(!group||group===p.group)&&(!type||type===p.type)&&(!wishlist||saved.includes(p.id))&&input.value.toLowerCase().trim().split(/\s+/).every(q=>[p.id,p.keywords,p.name,p.type,p.group,p.contents].join(' ').toLowerCase().includes(q)))
 rows.sort((a,b)=>sort.value==='az'?a.name.localeCompare(b.name):(a.price-b.price)*Number(sort.value))
 $('#status').innerHTML=rows.length+' product'+(rows.length===1?'':'s')+((group||type||input.value||wishlist)?' <button data-group="">Show all products</button>':'')
 $('#grid').innerHTML=rows.map(card).join('')||'<p>'+(wishlist&&!saved.length?'Tap a heart to save an item.':'No matching products. Try another style.')+'</p>'
}
function browse(g='',t='',wish=false,search=false){
 group=g;type=t;wishlist=wish;input.value='';$('#find').hidden=!search
 render()
 $('#shop').scrollIntoView()
 if(search)input.focus()
}
function show(title,body){
 modal.innerHTML=`<div class="row"><h2 id="title" tabindex="-1">${title}</h2><button aria-label="Close" data-do="close">×</button></div>`+body
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('#title').focus({preventScroll:true})
}
function detail(p){
 const related=products.filter(r=>r.id!==p.id&&(r.type===p.type||r.group===p.group)).sort((a,b)=>Number(b.type===p.type)-Number(a.type===p.type)).slice(0,2)
 show(p.name,`<article>${photo(p)}${heart(p)}</article><small>${p.group} · ${p.type}</small><h3>${money(p.price)} / ${p.unit}</h3><p>${pack(p)}</p><button class="primary" data-add="${p.id}">Add to bag</button><h3>Pairs well with</h3><div class="related">${related.map(card).join('')}</div>`)
}
function summary(edit=false){
 let sum=0
 const rows=products.filter(p=>bag[p.id]).map(p=>{
  const n=bag[p.id],cost=p.price*n
  sum+=cost
  return `<div class="line">${photo(p)}<div><strong>${p.name}</strong>${n} × ${money(p.price)} / ${p.unit}<br>${pack(p)}
  ${edit?`<div class="qty"><button aria-label="Decrease ${p.name}" data-minus="${p.id}">−</button>${n}<button aria-label="Increase ${p.name}" data-plus="${p.id}">+</button><button data-remove="${p.id}">Remove</button></div>`:''}</div><b>${money(cost)}</b></div>`
 }).join('')
 return rows+`<h3>Subtotal (${quantity()} ${quantity()===1?"item":"items"}) &nbsp; ${money(sum)}</h3>`
}
function subtotal(){return products.reduce((sum,p)=>sum+(bag[p.id]||0)*p.price,0)}
function orderLink(){
 const lines=products.filter(p=>bag[p.id]).map(p=>`${p.id} ${p.name} | ${bag[p.id]} x ${money(p.price)} per ${p.unit} = ${money(p.price*bag[p.id])}`)
 return 'https://wa.me/94706408211?text='+encodeURIComponent(['Hi Pink Queen! I would like to order:',...lines,'Subtotal: '+money(subtotal())+' (before delivery)','Please confirm availability, colour options and delivery charges.'].join('\n'))
}
function cart(){
 show('Shopping bag',quantity()?summary(true)+`<p>Delivery is extra if applicable. Add your colour or design preferences in WhatsApp, then tap Send to request confirmation.</p><a class="primary order" target="_blank" rel="noopener noreferrer" href="${orderLink()}">Order via WhatsApp ${icon('arrow')}</a><button data-do="close">Continue shopping</button>`:'<p>Your bag is empty.</p><button class="primary" data-do="shop">Browse products</button>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if('slide'in d)slide(+d.slide)
 if('group'in d)browse(d.group)
 if('type'in d)browse('',d.type)
 if('filter'in d){group=d.filter;render();$('#groups [aria-pressed=true]').focus({preventScroll:true})}
 if('kind'in d){type=d.kind;render();$('#types [aria-pressed=true]').focus({preventScroll:true})}
 if(d.like){
  const id=d.like
  saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
  persist()
  document.querySelectorAll('[data-like="'+id+'"]').forEach(btn=>btn.setAttribute('aria-pressed',saved.includes(id)))
  if(wishlist)render()
 }
 if(d.view)detail(item(d.view))
 if(d.add||d.plus||d.minus||d.remove){
  const id=d.add||d.plus||d.minus||d.remove
  bag[id]=Math.min(999,(bag[id]||0)+(d.minus?-1:1))
  if(d.remove||!bag[id])delete bag[id]
  persist()
  if(modal.open)cart()
  else toast(item(id).name+" added to bag")
 }
 switch(d.do){
  case 'search':browse('','',false,true);break
  case 'endSearch':input.value='';$('#find').hidden=true;render();break
  case 'saved':browse('','',true);break
  case 'bag':cart();break
  case 'close':modal.close();break
  case 'shop':modal.close();browse();break
 }
})
input.oninput=sort.onchange=render
counts();slide(0);render()

