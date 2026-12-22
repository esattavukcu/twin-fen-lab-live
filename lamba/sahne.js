'use strict'
const Sahne=(()=>{
 const clamp=(x,a,b)=>Math.min(Math.max(x,a),b)
 const pack=['bos','tek','iki','uc'], fmt=d=>Masa.signal(d).toFixed(2).replace('.',',')
 const img=(src,rev=false)=>'<img alt="" draggable="false" src="'+src+'.webp"'+(rev?' class="rev"':'')+'>'
 const box=(x,y,w,h)=>`left:${x}px;top:${y}px;width:${w}px;height:${h}px;`
 function draw(el,d,{dual,hidden,active,meter,night,slots}) {
  const w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  const tight=w<505||h<270
  const W=w*(meter&&!tight?.815:1), usable=h-Math.max(33,Math.min(h*.115,49))
  const num=hidden?1:d.lamps.length,P=Masa.power(d),level=Math.sqrt(P)
  const scale=Math.min(W/850,usable/350)
  const wire=clamp(10.3*scale,4,18), realClip=clamp(83*scale,24,146)
  const pw=Math.min(W*.293,usable*.61),kw=Math.min(W*.241,usable*.493)
  const lw=Math.min(W*(slots===1?.348:slots===2?.268:.2),usable*.463)
  const body=[],lines=[],clips=[],positions={}
  const pos=(id,x,y,x1,x2,y1,y2)=>{
   const c=d.pos[id]
   const a=clamp(c?c[0]*W:x*W,x1*W,x2*W), b=clamp(c?c[1]*usable:y*usable,y1*usable,y2*usable)
   positions[id]={x:a,y:b,W,usable}
   return [a,b]
  }
  const add=(id,title,src,x,y,width,height,extra='',rev=false,cls='',style='')=>{
   const tag=hidden&&id!=='meter'?'div':'button'
   body.push(`<${tag} class="piece ${cls}" style="${box(x,y,width,height)}${style}" ${tag==='button'?'data-obj="'+id+'" aria-label="'+title+'" title="'+title+'"':''}>${img(src,rev)}${extra}</${tag}>`)
  }
  function path(id,line){
   const red=id!==0
   const strokes=[['#331d1060',1.3,.32],['#32180145',1.57,.49],[red?'#771611':'#0e1216',1.08,0],[red?'#c5291b':'#282931',.87,-.035],[red?'#e33f2c':'#3c4047',.51,-.15],[red?'#ff9b72':'#757a82',.13,-.24]]
   lines.push(strokes.map(([col,size,dy])=>`<path d="${line}" fill="none" stroke="${col}" stroke-width="${wire*size}" transform="translate(0 ${dy*wire})"/>`).join(''))
  }
  // Each wire can be lifted at one end. Its metal jaw, not its rubber sleeve, contacts the screw.
  function terminal(id,anchor,side,max,unplug=true){
   let [x,y]=anchor
   let out=!hidden&&unplug&&d.open.includes(id)
   const len=Math.min(realClip,Math.max(11,max))
   if(out)y+=y>usable/2?-Math.min(usable*.135,len*.65):Math.min(usable*.135,len*.65)
   const l=x-(side<0?len*.94:len*.06), t=y-len*.216
   const tag=hidden||!unplug?'span':'button'
   const desc=(id===0?'Siyah':id===1?'Anahtardaki kırmızı':id===2?'Ampuldeki kırmızı':(id-1)+'. duydaki kırmızı')+' kıskacı '+(out?'tak':'çıkar')
   clips.push(`<${tag} class="clip ${out?'disconnected':''}" style="${box(l,t,len,len*.30)}${side>0?'transform:scaleX(-1)':''}" ${tag==='button'?'data-obj="clip'+id+'" title="'+desc+'" aria-label="'+desc+'"':''}>${img(id?'kirmizi':'siyah')}</${tag}>`)
   return [x+side*len*.79,y]
  }
  let low=[], neg, plus, out
  if(hidden){
   const bw=Math.min(W*.4,usable*.59), x=W*.5,y=usable*.252
   add('secret','','kutu',x-bw/2,y-bw*.27,bw,bw*.54)
   neg=[x-bw*.476,y];out=[x+bw*.476,y]
  }else{
   let [x,y]=pos('pack',.295,.255,.259,.34,.222,.285)
   let bh=pw*[.260,.267,.464,.66][d.n]
   add('pack',d.n===3?'Bir pil çıkar':'Yuvaya pil ekle',pack[d.n],x-pw/2,y-bh/2,pw,bh,
    d.n&&pw>110?'<i class="sign negative">−</i><i class="sign positive">+</i>':'',!!d.n)
   neg=[x-pw*.453,y];plus=[x+pw*.453,y]
   const [kx,ky]=pos('key',.712,.256,.634,.757,.245,.313),kh=kw*(d.on?.516:.708)
   add('key',d.on?'Anahtarı aç':'Anahtarı kapat',d.on?'kapali':'acik',kx-kw*.5,ky-kh*(d.on?.524:.64),kw,kh)
   const left=[kx-kw*.362,ky]
   out=[kx+kw*.36,ky]
   const [tx,ty]=terminal(1,left,-1,left[0]-plus[0]-wire)
   path(1,`M${plus} C${plus[0]+(tx-plus[0])*.45} ${plus[1]+wire*.7},${tx-(tx-plus[0])*.42} ${ty+wire*.7},${tx} ${ty}`)
  }
  for(let j=0;j<num;j++){
   const full=hidden||d.lamps[j],cx=.5+(j-(num-1)/2)*(num===2?.375:.275)
   const drift=num===1?.152:num===2?.041:.024
   const [x,y]=hidden?[W*.5,usable*.722]:pos('l'+j,cx,.718,cx-drift,cx+drift,.674,.746)
   const th=lw*(full?1.109:.917), t=y-th*(full?.5:.405)
   const lit=full&&P>0, g=lw*(1.48+level*.77), intensity=lit?clamp(.065+.54*level,0,1):0
   if(lit)body.push(`<div class="lampLight" style="${box(x-g/2,t+th*.255-g/2,g,g)}opacity:${clamp((night?.85:.79)*level,0,1)}"></div>`)
   add('l'+j,(j+1)+'. '+(full?'ampulü sök':'duya ampul tak'),full?'takili':'duy',x-lw/2,t,lw,th,lit?'<i class="glass"></i><svg class="filament" viewBox="0 0 40 12"><path d="M1 2 L5 8 8 3 11 9 14 4 17 10 20 5 23 10 26 4 29 9 32 3 35 8 39 2"/></svg><i class="lightCore"></i>':'',false,lit?'glowing':'',
    `--shade:${clamp(.52+level*.48,.54,1)};--heat:${clamp(level*.44,0,1)};--lit:${intensity};--hot:${lit?Math.min(1,.33+level*.9):0};--spread:${lw*(.055+.159*level)}px;--bloom:${lw*.064*level}px;`)
   low.push([[x-lw*.362,y],[x+lw*.362,y]])
  }
  for(let i=1;i<num;i++){
   const first=low[i-1][1],b=low[i][0],gap=b[0]-first[0],end=terminal(i+2,b,-1,gap*.49),a=terminal(i+2,first,1,gap*.40,false)
   path(i+2,`M${a} C${a[0]+wire} ${a[1]+wire*.76},${end[0]-wire} ${end[1]+wire*.76},${end}`)
  }
  function wrap(id,top,base,side){
   const margin=side===1?W-top[0]:top[0]
   let edge=(side<0?1:-1)*Math.min(.087*W,margin*.58,side<0?base[0]*.43:(W-base[0])*.43)+(side<0?0:W)
   const [x,y]=id===2&&!hidden?terminal(id,top,1,Math.abs(edge-top[0])*.7,false):top, [u,v]=terminal(id,base,side,Math.abs(base[0]-edge)*.68)
   const r=Math.max(2,Math.min(wire*4.1,(v-y)*.36,Math.abs(x-edge)*.75,Math.abs(u-edge)*.82))
   const bend=wire*.77*side
   path(id,`M${x} ${y} H${edge-side*r} Q${edge} ${y} ${edge} ${y+r} C${edge+bend} ${y+r*2},${edge+bend} ${v-r*2},${edge} ${v-r} Q${edge} ${v} ${edge-side*r} ${v} C${edge-side*r*1.5} ${v},${(edge+2*u)/3} ${v+wire*.84},${u} ${v}`)
  }
  wrap(0,neg,low[0][0],-1);wrap(2,out,low[num-1][1],1)
  const measured=fmt(d)
  if(meter&&!tight){
   const mw=Math.min(.138*w,usable*.361)
   add('meter','Işıkölçeri kaldır','olcer',w*.892-mw/2,usable*.5-mw*1.144,mw,mw*2.288,'<strong class="lcd">'+measured+'</strong>',false,'probe','--dig:'+(mw*.223)+'px;')
  }
  let caption=hidden?'Kutunun ışığı':Masa.desc(d)
  el.classList.toggle('active',active)
  el.innerHTML=`<svg class="wires" viewBox="0 0 ${w} ${h}" aria-hidden="true">${lines.join('')}</svg>${body.join('')}${clips.join('')}`+
   (dual?`<button class="mark" aria-label="${el.id} devresini seç" aria-pressed="${active}" data-obj="select" ${hidden?'disabled':''}>${el.id}</button>`:'')+
   `<div class="config"><span>${caption}</span>${meter?'<span class="focus">Parlaklık puanı '+measured+'</span>':''}</div>`
  el.parts=positions
 }
 return {draw,fmt,pack}
})()
