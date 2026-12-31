'use strict'
;(()=>{
 const q=(s,r=document)=>r.querySelector(s)
 const all=(s,r=document)=>Array.from(r.querySelectorAll(s))
 const shops={
  coffee:{photos:['coffee-s','dark','milk'],title:'喫茶 凪',head:'どんな一杯が飲みたいですか？',lead:'今の気分に近いものをひとつ。',ex:'初めての方も、味の好みから飲みたい一杯を探せます。',options:[
   ['すっきり','浅煎りのアイスコーヒー','柑橘のような軽い酸味。氷が少しずつ溶けると、白い花の香りが広がります。'],
   ['ほろ苦い','深煎りの凪ブレンド','焦がしたカラメルのようなほろ苦さ。温かいうちに、ひと口目はそのままで。'],
   ['まろやか','ミルクたっぷりのカフェオレ','じっくりと淹れたコーヒーに温めたミルクを。口に残るのは、やさしい甘みです。']
  ]},
  flowers:{photos:['flowers-s','butter','peach'],title:'Pétale!',head:'どんな日に贈りますか？',lead:'その日に似合う花をご提案します。',ex:'花に詳しくなくても、贈る場面から花を選べます。',options:[
   ['お祝い','赤とピンクのアレンジメント','華やかなガーベラに、つやのあるアンスリウム。食卓をぱっと明るくする色を束ねます。'],
   ['ありがとう','やわらかな黄色のブーケ','クリーム色の小花と黄色いバラを束ねた、片手に収まる小さな花束です。'],
   ['何気ない日','一輪と、すこしの緑','淡いオレンジのガーベラに、線の細い葉をひとすじ。小さなグラスにも飾れます。']
  ]}
 }
 if(typeof document.getElementById("demo").showModal!=="function")return
 function pick(key){
  for(let b of all('[data-pick]'))b.setAttribute('aria-pressed',String(b.dataset.pick===key))
  for(let p of all('.piece'))p.hidden=p.id!=='piece-'+key
  q('.benefit').textContent=shops[key].ex
 }
 for(let b of all('[data-pick]'))b.addEventListener('click',()=>pick(b.dataset.pick))
 const dialog=q('#demo'), options=q('.choose'), cover=q('.cover img')
 const close=()=>{dialog.close()}
 function show(key){
  const d=shops[key]
  dialog.className=key
  q('.badge span').textContent=d.title
  q('#shop-title').textContent=d.head
  q('.dintro').textContent=d.lead
  options.replaceChildren()
  function select(i){
   all('button',options).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   cover.dataset.flavor=d.photos[i]
   cover.src='assets/'+d.photos[i]+'.webp'
   cover.alt=d.options[i][1]+'のイメージ'
   q('.result h3').textContent=d.options[i][1]
   q('.result p').textContent=d.options[i][2]
  }
  d.options.forEach(([choice],i)=>{
   const btn=document.createElement('button')
   btn.type='button'
   btn.textContent=choice
   btn.addEventListener('click',()=>select(i))
   options.append(btn)
  })
  select(0)
  dialog.showModal()
  dialog.scrollTop=0
 }
 for(let btn of all('button[data-shop]'))btn.addEventListener('click',()=>show(btn.dataset.shop))
 for(let btn of all('button[data-close]'))btn.addEventListener('click',close)
 q('[data-contact]').addEventListener('click',close)
 document.body.classList.remove("no-demo")
 // Instagram sometimes appends tracking parameters after the fragment.
 if (location.hash.startsWith('#work?') && window.scrollY === 0) {
  const params = new URLSearchParams(location.hash.slice('#work?'.length))
  if (params.get('utm_source') === 'ig' || params.has('fbclid')) {
   document.getElementById('work')?.scrollIntoView({block:'start'})
  }
 }
 dialog.addEventListener('click',ev=>{
  if(ev.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close()
 })
})()
