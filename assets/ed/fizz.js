;(()=>{
const flavors=[{"name":"レモン","en":"LEMON","jp":"キュッとすっぱく、後味に皮のほろ苦さ。","ground":"#ffe749","ink":"#133ccb","paper":"#ffeb3b","blue":"#0a35cb","fruit":"#ffd635","pulp":"#ffba11","wave":"#9ae3eb","accent":"#ff5d33","leaf":"#329638","angle":-1},{"name":"みかん","en":"MIKAN","jp":"完熟みかんをほおばるような、濃い甘み。","ground":"#ff9e58","ink":"#991e0f","paper":"#ff822f","blue":"#ae210f","fruit":"#ffa41a","pulp":"#f95a0d","wave":"#ffb57a","accent":"#ffda30","leaf":"#148234","angle":1},{"name":"すだち","en":"SUDACHI","jp":"鼻に抜ける青い香り。甘さはひかえめ。","ground":"#b4ef72","ink":"#005636","paper":"#a8eb54","blue":"#005f3b","fruit":"#85c92d","pulp":"#d8eb51","wave":"#62d6b0","accent":"#f45e34","leaf":"#05a961","angle":-1}],PRINTS=[0,1,2].map(i=>"assets/ed/print"+i+".webp"),CANS=[0,1,2].map(i=>"assets/ed/soda"+i+".webp"),VERT="#version 300 es\nprecision highp float;\nin vec3 p;\nin vec3 normal;\nin vec2 st;\nin float part;\nout vec3 vNormal;\nout vec3 vPos;\nout vec3 vRaw;\nout vec2 uv;\nflat out float mat;\nuniform vec2 angles;\nvoid main(){\n float c=cos(angles.x),s=sin(angles.x),a=cos(angles.y),b=sin(angles.y);\n mat3 upright=mat3(c,0.,-s, 0.,1.,0., s,0.,c);\n mat3 nod=mat3(1.,0.,0., 0.,a,b, 0.,-b,a);\n vRaw=p;\n vPos=nod*upright*p;\n vNormal=nod*upright*normal;\n uv=st; mat=part;\n float near=1.-vPos.z*.033;\n gl_Position=vec4(vPos.x/.565, vPos.y/1.356,-vPos.z*.74,near);\n}",FRAG="#version 300 es\nprecision highp float;\nin vec3 vNormal;\nin vec3 vPos;\nin vec3 vRaw;\nin vec2 uv;\nflat in float mat;\nout vec4 pixel;\nuniform sampler2D printMap;\nuniform vec3 warm;\nfloat noise(vec2 p){\n vec3 m=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));\n m+=dot(m,m.yzx+33.33);\n return fract((m.x+m.y)*m.z);\n}\nfloat lobe(float x,float s){float u=x/s; return exp2(-u*u);}\nvec3 beads(vec2 p,float factor,float threshold,vec3 paint){\n vec2 q=p*factor;\n float n=noise(floor(q)+31.);\n if(n<threshold)return paint;\n vec2 center=vec2(noise(floor(q)+1.7),noise(floor(q)-2.3));\n float r=.045+.202*pow(max(.0,(n-threshold)/(1.-threshold)),1.55);\n vec2 rel=(fract(q)-.5-.48*(center-.5))/r;\n rel.y*=.86;\n float d=length(rel);\n float soft=clamp(factor*.00135/r,.033,.65);\n if(d>1.7)return paint;\n float shadow=length(rel-vec2(.09,-.32));\n float t=1.-smoothstep(.61,1.39,shadow);\n paint*=1.-.24*t;\n vec3 drop=paint;\n drop*=1.-.36*(1.-smoothstep(.12,1.3,length(rel-vec2(-.25,.71))));\n drop*=1.-.30*smoothstep(.75,1.0,d);\n float glow=lobe(length(rel-vec2(.22,-.57)),.47);\n float catchlight=lobe(length(rel-vec2(-.32,.45)),.23+soft*.2)+.5*lobe(length(rel-vec2(.56,.32)),.18);\n drop=mix(drop,vec3(1.,.99,.94),.52*glow);\n drop+=vec3(.99)*catchlight+.1*glow;\n return mix(paint,drop,1.-smoothstep(1.-soft,1.+soft,d));\n}\nvec3 silver(vec3 n,vec3 V){\n vec3 r=reflect(-V,n);\n float u=atan(r.x, r.z);\n float f=abs(n.y);\n float bright=.46+.06*sin(5.*u)+.13*cos(8.*u+.35)+.06*cos(14.*u)+.025*sin(43.*u);\n bright+=.49*lobe(u+.97,.46)+.58*lobe(u-1.63,.28)+.31*lobe(u-.21,.53)+.49*lobe(u+2.59,.17)-.19*lobe(u-.84,.18)-.14*lobe(u+1.84,.25);\n bright+=.08*sin(7.*r.y+1.2)+.34*lobe(r.y-.42,.25)-.27*lobe(r.y+.52,.21);\n float g=noise(vec2(floor(uv.x*2400.),floor(vRaw.y*2300.)))-.5;\n vec3 c=mix(vec3(.57,.6,.635)*1.7,vec3(1.),clamp(bright,0.,1.))*bright+.072*g;\n return mix(c,warm,.21*max(-n.y,0.));\n}\nvoid main(){\n vec3 n=normalize(vNormal), V=normalize(vec3(0.,0.,30.)-vPos);\n float x=n.x;\n vec3 c;\n float grain=noise(gl_FragCoord.xy)-.5;\n if(mat<.5){\n vec3 ink=texture(printMap,uv).rgb;\n float neck=smoothstep(1.11,1.223,vRaw.y);\n float rim=smoothstep(1.197,1.224,vRaw.y);\n float shade=.48+.56*max(.0,dot(n,normalize(vec3(-.25,.11,.96))));\n shade+=.09*lobe(x+.63,.29)-.074*lobe(x-.47,.22);\n shade+=.1*lobe(x-.91,.085);\n shade-=.154*lobe(x-.643,.21);\n shade+=.12*n.y-.28*rim-.105*smoothstep(1.11,1.19,-vRaw.y);\n c=ink*shade;\n c+=warm*pow(1.-clamp(dot(V,n),0.,1.),3.)*.31;\n c=mix(c, c*vec3(1.0,.88,.66),.5*smoothstep(.01,.86,x));\n float high= .16*lobe(x+.49,.20)+.093*lobe(x+.405,.10)+.039*lobe(x+.343,.031)+.07*lobe(x+.694,.018)+.076*lobe(x+.79,.05)+.071*lobe(x+.944,.017)+.18*lobe(x-.815,.05)+.19*lobe(x-.902,.018)+.06*lobe(x-.108,.34);\n high*=1.-.34*smoothstep(-1.,1.,-vRaw.y);\n high+=smoothstep(.13,.43,n.y)*(.4*lobe(x+.43,.3)+.13*lobe(x+.803,.11)+.27*lobe(x-.66,.15));\n c=mix(c,vec3(1.,1.,.995),min(.96,high));\n c+=.25*high;\n c+=.045*(noise(uv*vec2(3900.,4400.))-.5)+.013*(noise(vec2(uv.x,floor(uv.y*1000.)))-.5);\n vec2 flatSurface=vec2(uv.x*3.141593,(1.-uv.y)*2.4);\n float density=.76-.27*abs(uv.x-.5)+.032*sin(vRaw.y*8.);\n vec3 wet=beads(flatSurface,66.,density-.17,c);\n wet=beads(flatSurface,27.,density-.035,wet);\n wet=beads(flatSurface,13.,density+.02,wet);\n wet=beads(flatSurface+vec2(2.,.16),9.2,density+.14,wet);\n c=mix(c,wet,(1.-neck*.45)*smoothstep(.01,.33,n.z));\n }else{\n c=silver(n,V);\n if(mat>1.5){\n float r=length(vRaw.xz);\n float a=atan(vRaw.x,vRaw.z);\n float t=.72+.14*cos(a*2.+.35)+.07*cos(a*5.)+.016*cos(588.*r)+.037*grain;\n t+=.19*lobe(r-.415,.012)-.37*lobe(r-.372,.015)+.28*lobe(r-.365,.009);\n vec2 tpos=vRaw.xz; tpos.y-=.12;\n float groove=length(tpos*vec2(1.,1.3));\n t+=.21*lobe(groove-.231,.009)-.27*lobe(groove-.218,.009);\n c=vec3(.98,.99,1.)*t;\n tpos.y+=.218;\n float ring=length(tpos*vec2(1.,.6));\n c=mix(c,vec3(.27),1.-smoothstep(.134,.154,ring));\n if(ring<.125){\n c=mix(vec3(.93),c,.38)+.17*lobe(tpos.x+.062,.022)-.28*lobe(ring-.123,.012);\n c-=.25*(1.-smoothstep(.06,.075,length(tpos+vec2(0.,.066))));\n }\n }\n }\n pixel=vec4(clamp(c+.026*grain,vec3(.0),vec3(1.)),1.);\n}\n";
async function renderCan(canvas,sources,options={}){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false,powerPreference:'low-power',preserveDrawingBuffer:true})
 if(!gl)throw Error('fallback')
 const prog=gl.createProgram()
 for(let [kind,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
 let sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 const rings=[
 [-1.272,.402,1],[-1.272,.42,1],[-1.270,.432,1],[-1.267,.437,1],[-1.260,.443,1],[-1.253,.445,1],[-1.24,.446,1],[-1.235,.448,1],[-1.23,.4485,1],[-1.226,.45,1],[-1.218,.457,1],[-1.211,.464,0],[-1.181,.492,0],[-1.17,.497,0],[-1.158,.499,0],[-1.142,.50,0],[1.083,.50,0],[1.105,.499,0],[1.122,.496,0],[1.137,.49,0],[1.150,.481,0],[1.183,.458,0],[1.197,.45,0],[1.21,.446,0],[1.223,.446,1],[1.225,.45,1],[1.228,.454,1],[1.232,.457,1],[1.237,.46,1],[1.243,.461,1],[1.255,.461,1],[1.261,.46,1],[1.267,.457,1],[1.271,.452,1],[1.273,.447,1],[1.273,.441,1],[1.271,.437,1],[1.267,.433,1],[1.263,.432,1],[1.251,.429,1],[1.229,.428,1],[1.219,.421,1],[1.218,.417,2],[1.217,0,2]]
 let vertices=[],indices=[],segments=224
 function ring(j,part){
 let [y,r]=rings[j],a=rings[Math.max(j-1,0)],b=rings[Math.min(j+1,rings.length-1)]
 let ny=-(b[1]-a[1]),nr=b[0]-a[0],len=Math.hypot(ny,nr)
 if(part===2){ny=1;nr=0;len=1}
 for(let k=0;k<=segments;k++){
 let u=k/segments,angle=(u-.5)*2*Math.PI,s=Math.sin(angle),c=Math.cos(angle)
 vertices.push(s*r,y,c*r,nr*s/len,ny/len,nr*c/len,u,Math.max(0,Math.min(1,(1.224-y)/2.445)),part)
 }
 }
 for(let j=0;j<rings.length-1;j++){
 let n=vertices.length/9
 ring(j,rings[j][2]);ring(j+1,rings[j][2])
 for(let k=0;k<segments;k++){let a=n+k,b=n+k+segments+1;indices.push(a,a+1,b+1,a,b+1,b)}
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 for(let [attr,count,off] of [['p',3,0],['normal',3,3],['st',2,6],['part',1,8]]){
 let i=gl.getAttribLocation(prog,attr)
 gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,count,gl.FLOAT,false,36,off*4)
 }
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 const texList=await Promise.all(sources.map(async src=>{
 let im=new Image();im.src=src;await im.decode()
 let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
 gl.generateMipmap(gl.TEXTURE_2D)
 return tex
 }))
 let a=gl.getUniformLocation(prog,'angles'),warm=gl.getUniformLocation(prog,'warm')
 gl.uniform1i(gl.getUniformLocation(prog,'printMap'),0)
 return function draw(flavor,spin=0,nod=.135){
 gl.viewport(0,0,canvas.width,canvas.height)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.bindTexture(gl.TEXTURE_2D,texList[flavor])
 gl.uniform2f(a,spin,nod)
 gl.uniform3fv(warm,[[1,.85,.2],[1,.51,.22],[.56,1,.42]][flavor])
 gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
}
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const tabs=all('nav button'),headings=all('.word'),product=$('#product'),notes=$('#notes'),stage=$('.shelf'),tin=$('#can'),picture=$('#fallback'),action=$('#add'),act=$('#act'),announce=$('#announce'),drawer=$('#box'),panel=$('#panelTitle'),decision=$('#decision'),msg=$('#report'),slots=$('#slots'),help=$('#help'),fields=all('.item'),ticket=$('.onMemo'),copyField=$('#copyField'),saved=$('.saved');
let now=0,qty=[0,0,0],before=null,receipt=false,draw=null,raf=0


const total=()=>qty.reduce((a,b)=>a+b,0)
const description=()=>qty.map((n,i)=>flavors[i].name+n+'本').join('、')
const askFull='6本そろいました。入れ替えるときは先に1本減らしてください。'
const mobile=matchMedia('(max-width: 800px)'),compactWide=matchMedia('(min-width:550px) and (max-width:1024px) and (max-height:530px)')
const arrows=all('.go')
function arrange(){let focus=document.activeElement;for(let el of arrows)(mobile.matches&&!compactWide.matches?$('.tasteLine'):stage).append(el);if(arrows.includes(focus))focus.focus({preventScroll:true})}
arrange()
mobile.addEventListener('change',arrange);compactWide.addEventListener('change',arrange)
let badGL=false,started=false
function glOff(){
 cancelAnimationFrame(raf);badGL=true;draw=null;tin.hidden=true;picture.hidden=false
}
tin.addEventListener('webglcontextlost',glOff)
async function init(){
 if(started||badGL||reduce.matches)return
 started=true
 try{
 let render=await renderCan(tin,PRINTS)
 if(!badGL){draw=render;tin.dataset.live='ready'}
 }catch{glOff()}
}
reduce.addEventListener('change',()=>{if(reduce.matches){cancelAnimationFrame(raf);picture.hidden=false;tin.hidden=true;document.getAnimations().forEach(a=>a.cancel())}else init()})
const animate=(el,frames,time,easing='cubic-bezier(.21,.74,.24,1)')=>{
 if(reduce.matches||!el.animate)return
 el.getAnimations().forEach(a=>a.cancel())
 el.animate(frames,{duration:time,easing,fill:'none'})
}
function swing(dir){
 cancelAnimationFrame(raf);tin.hidden=true;picture.hidden=false
 if(reduce.matches)return
 animate(headings[now],[{opacity:.12,transform:'translateX('+dir*8+'%) skewX(-2deg)'},{opacity:1,transform:'none'}],420)
 animate($('.roll'),[{transform:'translateY(-5%) rotate('+dir*12+'deg)'},{transform:'translateY(1%) rotate('+dir*-2+'deg)',offset:.65},{transform:'none'}],610)
 for(let [i,fruit] of all('.fruit').entries()){
 let sign=(i===0?-1:1)
 animate(fruit,[{opacity:.24,transform:'translate('+sign*21+'%,-19%) rotate('+sign*25+'deg)'},{opacity:1,transform:'translate(0,1.5%) rotate(0)',offset:.68},{transform:'none'}],570+i*74)
 }
 animate($('.story h2'),[{opacity:.1,transform:'translateY(5px)'},{opacity:1,transform:'none'}],280)
 if(!draw)return
 const anchor=performance.now(),which=now
 function frame(t){
 if(which!==now||!draw)return
 let pct=Math.max(0,Math.min(1,(t-anchor)/612))
 let angle=-dir*(.98*Math.pow(1-pct,3)-.12*Math.sin(Math.PI*pct))
 try{
 draw(which,angle,.135+.105*Math.sin(Math.PI*pct))
 if(pct<1){
 picture.hidden=true;tin.hidden=false;raf=requestAnimationFrame(frame)
 }else{tin.hidden=true;picture.hidden=false}
 }catch{glOff()}
 }
 frame(anchor)
}
function choose(index,direction=0){
 const i=(index+3)%3
 if(now===i||drawer.open)return
 let dir=direction|| (now===2&&i===0?1:now===0&&i===2?-1:Math.sign(i-now))
 now=i
arrows.forEach((b,j)=>{const other=(i+(j?1:2))%3;b.setAttribute("aria-label",flavors[other].name+"を見る");b.querySelector("img").src="assets/ed/mini"+other+".webp"})
 tabs.forEach((b,k)=>{
 b.tabIndex=k===i?0:-1;b.setAttribute('aria-selected',String(k===i))
 headings[k].hidden=k!==i
 })
 document.body.dataset.taste=String(i)
 $('meta[name=theme-color]').content=flavors[i].ground
 $('#flavor').setAttribute('aria-labelledby',tabs[i].id)
 product.textContent=flavors[i].name+'ソーダ';notes.textContent=flavors[i].jp
 picture.src=CANS[i]
 update()
 swing(dir)
 announce.textContent=product.textContent+'。'+notes.textContent+' '+act.textContent
}
for(let [i,b] of tabs.entries()){
 b.onclick=()=>choose(i)
 b.onkeydown=e=>{
 const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
 if(next==null)return
 e.preventDefault();choose(next);tabs[next].focus({preventScroll:true})
 }
}
arrows.forEach((b,i)=>b.onclick=()=>choose(now+(i===0?-1:1),i===0?-1:1))
let swipe=null
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY}
 stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('pointercancel',()=>swipe=null)
stage.addEventListener('pointerup',e=>{
 if(!swipe||e.pointerId!==swipe.id)return
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y
 swipe=null
 if(Math.abs(dx)>45&&Math.abs(dx)>1.65*Math.abs(dy))choose(now+(dx<0?1:-1))
})
function update(){
 const n=total(),full=n===6
 $('#count').textContent=n
 $('#show').setAttribute('aria-label','6本箱を見る。現在'+n+'本')
 slots.replaceChildren()
 qty.forEach((amount,i)=>{
 for(let j=0;j<amount;j++){
 let img=new Image();img.src=fields[i].querySelector('img').getAttribute('src')
 img.alt=flavors[i].name;slots.append(img)
 }
 })
 for(let x=n;x<6;x++)slots.append($('#one').content.cloneNode(true))
 help.textContent=full?'6本そろいました':n?'あと'+(6-n)+'本選ぼう':'好きな味を6本選ぼう'
 $('#packed').setAttribute('aria-label',help.textContent+'。箱の中身を見る。'+description())
 act.textContent=full?'6本の内訳を見る':flavors[now].name+'を1本入れる'
 action.classList.toggle('full',full)
 if(full)action.setAttribute('aria-haspopup','dialog');else action.removeAttribute('aria-haspopup')
 fields.forEach((row,i)=>{
 row.querySelector('.sub').setAttribute('aria-disabled',String(qty[i]===0))
 row.querySelector('.inc').setAttribute('aria-disabled',String(full))
 row.querySelector('.amount').textContent=qty[i]+'本'
 })
 $('#equal').hidden=!!n;$('#clear').hidden=!n;$('#undo').hidden=!before
 panel.textContent=receipt?'店頭で見せるメモ':'選べる6本箱'
 $('#left').textContent=receipt?'国産かんきつソーダ　計6本':full?'6本そろいました。':'あと'+(6-n)+'本選べます。'
 decision.textContent=full?'店頭で見せるメモを作る':'味を選びに戻る'
 decision.hidden=receipt;ticket.hidden=!receipt
 drawer.classList.toggle('receipt',receipt)
}
function resetMemo(){
 msg.textContent='';copyField.hidden=true;saved.hidden=true
}
function change(i,d){
 if(d>0&&total()>=6){if(drawer.open){msg.textContent=askFull;$('#left').textContent='先に1本減らすと、味を入れ替えられます。'}return}
 if(d<0&&qty[i]===0){msg.textContent=flavors[i].name+'はまだ入っていません。';return}
 resetMemo();before=qty.slice();qty[i]+=d;update()
 let detail=flavors[i].name+'を1本'+(d>0?'入れました。':'減らしました。')
 if(drawer.open)msg.textContent=detail+'現在、合計'+total()+'本。'
 else{
 announce.textContent=detail+help.textContent
 let idx=qty.slice(0,i+1).reduce((a,b)=>a+b,0)-1
 animate(slots.children[idx],[{transform:'translateY(-16px) scale(1.45) rotate(11deg)'},{transform:'translateY(2px) scale(1.06)',offset:.67},{transform:'scale(1.13)'}],360)
 animate($('#count'),[{opacity:0},{opacity:1}],290)
 }
}
let returnTo
function show(){
 if(drawer.open)return
 returnTo=document.activeElement;receipt=false;resetMemo();update()
 drawer.showModal();drawer.scrollTop=0
}
function back(){
 drawer.close()
}
$('#show').onclick=show;$('#packed').onclick=show
action.onclick=()=>{if(total()===6)show();else change(now,1)}
$('#close').onclick=back
drawer.addEventListener('close',()=>{if(returnTo?.focus)returnTo.focus({preventScroll:true});receipt=false;update()})
drawer.addEventListener('click',e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)back()})
for(let b of all('.inc,.sub'))b.onclick=()=>change(Number(b.dataset.id),b.classList.contains('inc')?1:-1)
function bulk(next,notice){
 if(next===before)before=null;else before=qty.slice()
 qty=next.slice();resetMemo();update()
 msg.textContent=notice
 panel.focus();drawer.scrollTop=0
}
$('#equal').onclick=()=>bulk([2,2,2],'3種類を2本ずつ入れました。')
$('#clear').onclick=()=>bulk([0,0,0],'箱を空にしました。')
$('#undo').onclick=()=>{if(before)bulk(before,'前の本数に戻しました。')}
decision.onclick=()=>{
 if(total()<6)return back()
 receipt=true;resetMemo();update();panel.focus();drawer.scrollTop=0
}
$('#revise').onclick=()=>{receipt=false;resetMemo();update();panel.focus();drawer.scrollTop=0}

function lines(){
 return ['ZABU!  店頭で見せるメモ','国産かんきつソーダ 250 mL', ...qty.map((n,i)=>flavors[i].name+'　'+n+'本'),'合計 6本　2,280円（税込）','架空の店舗見本です。注文・取り置きはされません。'].join('\n')
}
$('#copy').onclick=async()=>{
 if(!receipt||total()!==6)return
 resetMemo()
 let s=lines()
 try{
 await navigator.clipboard.writeText(s)
 if(receipt)msg.textContent='内訳をコピーしました。'
 }catch{
 if(!receipt)return
 msg.textContent='下の文章を選択してコピーできます。'
 copyField.hidden=false;copyField.value=s;copyField.focus();copyField.select()
 }
}
function card(){
 const c=document.createElement('canvas');c.width=960;c.height=1270
 const g=c.getContext('2d'),blue='#103ac4'
 function put(txt,x,y,size,align='left',color=blue){
  g.font='900 '+size+'px "Hiragino Sans","Yu Gothic",Meiryo,sans-serif'
  g.fillStyle=color;g.textAlign=align;g.fillText(txt,x,y)
 }
 function band(y,h){g.fillStyle=blue;g.fillRect(60,y,840,h)}
 g.fillStyle='#fffdef';g.fillRect(0,0,c.width,c.height)
 g.fillStyle='#ffe643';g.fillRect(0,0,c.width,264)
 g.save();g.fillStyle=blue;g.translate(54,16);g.scale(.585,.585)
 const mark=$('h1 svg g'),matrix=mark.transform.baseVal
 for(let i=0;i<matrix.numberOfItems;i++){
 const m=matrix.getItem(i).matrix;g.transform(m.a,m.b,m.c,m.d,m.e,m.f)
 }
 for(let path of mark.querySelectorAll('path'))g.fill(new Path2D(path.getAttribute('d')),'evenodd')
 g.restore()
 put('店頭で見せるメモ',63,208,52)
 put('国産かんきつソーダ　250 mL',60,350,40)
 qty.forEach((n,i)=>{
 let h=393+i*181;band(h,3)
 let img=fields[i].querySelector('img')
 if(img.naturalWidth)g.drawImage(img,84,h+14,64,154)
 put(flavors[i].name,198,h+110,57)
 put(n+'本',879,h+110,60,'right')
 })
 band(936,4)
 put('6本箱（税込）',65,1034,43)
 put('2,280円',885,1035,64,'right')
 band(1095,3)
 put('架空の店舗見本です。',480,1161,32,'center')
 put('注文・取り置き・お支払いは発生しません。',480,1210,32,'center')
 return c.toDataURL('image/png')
}
$('#save').onclick=()=>{
 if(!receipt||total()!==6)return
 resetMemo()
 try{
 const src=card()
 saved.querySelector('img').src=src;saved.hidden=false
 if(!mobile.matches&&!matchMedia('(pointer:coarse)').matches){
 const a=document.createElement('a');a.href=src;a.download='ZABU-'+qty.join('-')+'.png'
 document.body.append(a);a.click();a.remove()
 saved.querySelector('p').textContent='保存できない場合は画像を右クリックして保存してください。'
 }else saved.querySelector('p').textContent='画像を長押しして保存できます。'
 saved.scrollIntoView({block:'nearest'})
 }catch{
 saved.hidden=true;msg.textContent='画像を作れませんでした。内訳をコピーしてください。'
 }
}
update()
CANS.forEach(src=>{let im=new Image();im.src=src})
init()

document.body.classList.remove("before")
})();