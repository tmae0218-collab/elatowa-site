'use strict';
;(()=>{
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
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),tabs=all('[data-pick]'),info=$('.sampleInfo'),gallery=$('.gallery'),dialog=$('#demo'),label=$('.badge span'),cover=$('.cover img'),choices=$('.choose')
const captions={
 flowers:'架空の花店の見本です。写真はAIで作成しています。',
 coffee:'架空の喫茶店の見本です。写真はAIで作成しています。',
 soda:'架空の制作例です。3D演出と箱選びは個別相談です。'
}
let current='flowers',returnTo,gesture
function keys(list){
 list.forEach((b,i)=>b.addEventListener('keydown',e=>{
 let index={ArrowRight:(i+1)%list.length,ArrowLeft:(i+list.length-1)%list.length,Home:0,End:list.length-1}[e.key]
 if(index==null)return
 e.preventDefault();list[index].focus({preventScroll:true});list[index].click()
 }))
}
function animate(el,frames,ms){
 if(!el||reduced.matches||!el.animate)return
 el.getAnimations().forEach(a=>a.cancel())
 el.animate(frames,{duration:ms,easing:'cubic-bezier(.15,.79,.32,1)'})
}
function pick(k,move=true){
 if(!Object.hasOwn(captions,k))return
 let changed=k!==current,direction=tabs.findIndex(t=>t.dataset.pick===k)>tabs.findIndex(t=>t.dataset.pick===current)?1:-1
 current=k
 for(let b of tabs)b.setAttribute('aria-pressed',String(b.dataset.pick===k))
 for(let f of all('.picture'))f.hidden=f.id!=='piece-'+k
 let el=$('#piece-'+k)
 info.textContent=captions[k]
 document.body.dataset.show=k
 if(move&&changed){
 animate($('.phone',el),[{transform:'perspective(870px) translateX('+(direction*16)+'%) rotateY('+(-direction*65)+'deg) scale(.92)'},{transform:'perspective(870px) translateX(0) rotateY(0) scale(1)'}],490)
 animate($('.burst',el),[{transform:'scale(.84) rotate(-13deg)',opacity:.6},{transform:'scale(1) rotate(0deg)',opacity:1}],480)
 animate($('.backProp',el),[{translate:'16% 10%',opacity:.1},{translate:'0 0',opacity:1}],470)
 animate($('.frontProp',el),[{translate:'-19% 9%',opacity:.45},{translate:'0 0',opacity:1}],560)
 }
}
tabs.forEach(b=>b.addEventListener('click',()=>pick(b.dataset.pick)))
keys(tabs)
let suppress=false
gallery.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY};suppress=false
})
gallery.addEventListener('pointercancel',()=>gesture=null)
gallery.addEventListener('pointerup',e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 gesture=null
 if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.6){
 suppress=true
 let index=tabs.findIndex(t=>t.dataset.pick===current)
 pick(tabs[(index+tabs.length+(dx<0?1:-1))%tabs.length].dataset.pick)
 }
})
gallery.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false}},true)
function show(b){
 const k=b.dataset.shop,s=shops[k]
 if(!s||!dialog.showModal)return
 returnTo=b
 dialog.className=k
 label.textContent=s.title
 $('#shop-title').textContent=s.head
 $('.dintro').textContent=s.lead
 choices.replaceChildren()
 function see(i){
 all('button',choices).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
 cover.src='assets/'+s.photos[i]+'.webp';cover.alt=s.options[i][1]+'のイメージ'
 $('.result h3').textContent=s.options[i][1]
 $('.result p').textContent=s.options[i][2]
 if(dialog.open)animate($('.result'),[{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0px)'}],225)
 }
 s.options.forEach((v,i)=>{
 let btn=document.createElement('button');btn.type='button';btn.textContent=v[0]
 btn.addEventListener('click',()=>see(i));choices.append(btn)
 })
 keys(all('button',choices))
 see(0);dialog.showModal();dialog.scrollTop=0
}
if(typeof dialog.showModal==='function'){
 all('[data-shop]').forEach(b=>b.onclick=()=>show(b))
 all('[data-close]').forEach(b=>b.onclick=()=>dialog.close())
 $('[data-contact]').addEventListener('click',()=>{returnTo=null;dialog.close()})
 dialog.addEventListener('close',()=>{returnTo?.focus({preventScroll:true})})
 dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 let r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
}
const formats=all('.switch button')
formats.forEach((b,i)=>b.onclick=()=>{
 formats.forEach((t,j)=>{t.setAttribute('aria-pressed',String(i===j));document.getElementById(t.getAttribute('aria-controls')).hidden=i!==j})
 animate($('.phrases'),[{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],240)
})
keys(formats)
document.body.classList.remove('still')
function direct(){
 const hash=location.hash
 if(hash==='#work-soda'||hash==='#piece-soda'){pick('soda',false);$('#work').scrollIntoView({block:'start'})}
 if(hash==='#piece-coffee'||hash==='#piece-flowers'){pick(hash.slice(7),false);$('#work').scrollIntoView({block:'start'})}
 if(hash.startsWith('#work?')&&window.scrollY<2){
 let params=new URLSearchParams(hash.slice('#work?'.length))
 if(params.get('utm_source')==='ig'||params.has('fbclid'))$('#work').scrollIntoView({block:'start'})
 }
 if(hash==='#update-days'||hash==='#seo'){let el=$(hash);el.open=true;el.scrollIntoView({block:'start'})}
}
direct();window.addEventListener('hashchange',direct)
reduced.addEventListener?.('change',()=>{if(reduced.matches)document.getAnimations().forEach(a=>a.cancel())})
})()
