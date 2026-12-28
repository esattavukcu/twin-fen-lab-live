'use strict'
const Scene=(()=>{
 const {read,groups,letters,names,fmt}=Ag
 const pos=(x,y)=>`left:${x/10}%;top:${y/5.5}%;`
 const btn=(label,attr,body)=>`<button title="${label}" aria-label="${label}" ${attr}>${body}</button>`
 const img=(p,css='')=>`<img draggable="false" alt="" src="${p}.webp" ${css}>`
 const path=(d,cls='')=>`<path class="${cls}" d="${d}"/>`
 const text=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`
 function geometry(m,scheme){
  const width=[0,321,300,272,220][m],gap=[0,0,420,310,234][m],x=[],points=[]
  for(let i=0;i<m;i++){
   const center=500+(i-(m-1)*.5)*gap,dx=scheme?76:width*.297
   x.push(center)
   points.push([center-dx,scheme?340:420],[center+dx,scheme?340:420])
  }
  points[8]=scheme?[150,89]:[169,90];points[9]=scheme?[850,89]:[795,84]
  return {width,x,points}
 }
 function glow(p){
  const level=Math.sqrt(p)
  return `--glow:${p?Math.min(.99,.62*level+.015):0};--power:${p?Math.min(1,.47+.5*level):0};--spread:${.34+Math.min(1.37,level*.88)};`
 }
 // Round corners without ever moving the actual endpoints.
 function line(P){
  let d='M'+P[0]
  for(let i=1;i<P.length-1;i++){
   let [x,y]=P[i]
   const near=([a,b])=>{const t=Math.min(.48,28/(Math.hypot(a-x,b-y)||1));return [x+t*(a-x),y+t*(b-y)]}
   d+=' L'+near(P[i-1])+' Q'+x+' '+y+' '+near(P[i+1])
  }
  return d+' L'+P.at(-1)
 }
 const colors=[['#111217','#252932','#484b4d','#868988'],['#65140c','#af2216','#e6391f','#ff9572'],['#673916','#a6571d','#e28a22','#ffdc85']]
 function leads(s,r,geo,schem,trace,allow){
  let wires='',clips='',targets='',junctions=''
  const g=groups(s.w),{points:P}=geo
  function cable(d,k,c,active){
   if(schem)wires+=path(d,'wire')
   else for(const [col,w,dy] of [['#35170339',17,6],['#391a0750',14,3],[colors[c][0],12,0],[colors[c][1],10,0],[colors[c][2],6,-1],[colors[c][3],1.7,-3]])
    wires+=`<path d="${d}" stroke="${col}" stroke-width="${w}" transform="translate(0 ${dy})"/>`
   if(trace&&active)wires+=path(d,'running')
   if(k>=0&&allow)targets+=`<path d="${d}" class="wireTap" data-cut="${k}"/>`
  }
  function clip(i,angle,c,k,dim){
   let [x,y]=P[i];if(schem)return P[i]
   const a=angle*Math.PI/180
   clips+=img('../lamba/'+(c?'kirmizi':'siyah'),`class="${c===2?'amber':''}" style="${pos(x-.94*dim,y-.213*dim)}width:${dim/10}%;transform:rotate(${angle}deg)"`)
   if(allow){
    const [u,v]=s.w[k]
    clips+=btn(names[u]+' ile '+names[v]+' arasındaki kabloyu sök',`class="clipTarget" data-cut="${k}" style="${pos(x-Math.cos(a)*dim*.67,y-Math.sin(a)*dim*.67)}" ${u===i?'':'tabindex="-1" aria-hidden="true"'}`,'')
   }
   return [x-Math.cos(a)*dim*.72,y-Math.sin(a)*dim*.72]
  }
  if(!schem){
   cable('M410 90 C500 101 544 84 609 90',-1,1,r.live.length>0)
   clips+=img('../lamba/kirmizi','style="'+pos(570,68)+'"')
  }
  let lower=0
  s.w.forEach(([u,v],k)=>{
   const a=Math.min(u,v),b=Math.max(u,v),c=g[a]===g[8]?0:g[a]===g[9]?1:2
   const jaw=(i,rot,len=65)=>clip(i,rot,c,k,len)
   let d=''
   if(b>=8){
    const left=b===8,outer=left?a===0:a===2*r.m-1,sign=left?1:-1
    const ends=s.w.filter(e=>e.includes(b)).map(e=>e.find(t=>t!==b)).sort((a,b)=>sign*(a-b))
    const rank=ends.indexOf(a),ang=rank*19
    const start=jaw(b,left?-ang:180+ang,73)
    const rx=left?23+rank*24:977-rank*24
    if(outer){
     const end=jaw(a,left?0:180,r.m>=4?44:72)
     d=line([start,[rx,start[1]],[rx,end[1]],end])
    }else{
     const end=jaw(a,a%2?125:55,59)
     const yy=(schem?159:186)+(left?0:20)+rank*16
     d=line([start,[rx,start[1]],[rx,yy],[end[0],yy],end])
    }
   }else if(a%2===1&&b===a+1){
    const size=Math.min(70,(P[b][0]-P[a][0])*.43)
    const start=jaw(a,180,size),end=jaw(b,0,size)
    d=schem?'M'+start+' L'+end:`M${start} Q${(start[0]+end[0])/2} ${start[1]+8} ${end}`
   }else{
    const y=schem?(c===1?221:c===0?460:482+(lower++%3)*20):(c===1?490:c===0?535:484+(lower++%3)*25)
    const sides=i=>s.w.filter(e=>e.includes(i)&&Math.max(...e)<8&&!(Math.min(...e)%2===1&&Math.abs(e[0]-e[1])===1))
    const offset=(i,side)=>sides(i).length>1?side*27:0
    const start=jaw(a,-90-offset(a,1),51),end=jaw(b,-90-offset(b,-1),51)
    d=line([start,[start[0],y],[end[0],y],end])
   }
   cable(d,k,c,r.segments.has(k))
  })
  if(schem)P.forEach(([x,y],i)=>{junctions+=`<circle cx="${x}" cy="${y}" r="8" fill="currentColor"/>`})
  return {wires:wires+junctions,clips,targets}
 }
 function lampSymbol(x,y,p,installed,r=35){
  return installed?`<circle cx="${x}" cy="${y}" r="${r}" class="symbol" fill="${p?'#ffd06b':'#f1f7fb'}" fill-opacity="${p?Math.min(1,.23+Math.sqrt(p)*.48):1}"/>`+path(`M${x-r*.7} ${y-r*.7}l${r*1.4} ${r*1.4}m0 ${-r*1.4}l${-r*1.4} ${r*1.4}`,'symbol')
   :`<circle class="symbol" cx="${x-r}" cy="${y}" r="6"/><circle class="symbol" cx="${x+r}" cy="${y}" r="6"/>`
 }
 function source(s){
  let a=s.n===1?335:300,body=''
  for(let j=0;j<s.n;j++){
   const x=a+j*70
   body+=path(`M${x} 65v48M${x+24} 45v88`,'symbol')
   if(j)body+=path(`M${x-46} 89h46`,'wire')
  }
  const end=a+24+70*(s.n-1)
  return body+path(`M150 89H${a}M${end} 89H636M736 89H850M636 89L736 ${s.on?89:31}`,'wire')+
   '<circle cx="636" cy="89" r="7" fill="currentColor"/><circle cx="736" cy="89" r="7" fill="currentColor"/>'+text(a-26,60,'−')+text(end+26,54,'+')+text(348,162,s.n+' pil')+text(686,150,s.on?'Kapalı':'Açık')
 }
 function schematic(s,r,geo,canonical,trace,interactive=true){
  let content=source(s),buttons='',route='',hints=''
  if(canonical&&r.type===1){
   // Equivalent schematic arranged as horizontal branches on common rails.
   for(let i=0;i<r.m;i++){
    const y=224+i*266/(r.m-1),prev=i?224+(i-1)*266/(r.m-1):89
    const rail=`M150 ${prev}V${y}M850 ${prev}V${y}`
    const lead=`M150 ${y}H469M531 ${y}H850`
    route+=path(rail+lead,'wire')+`<circle cx="150" cy="${y}" r="8" fill="currentColor"/><circle cx="850" cy="${y}" r="8" fill="currentColor"/>`
    if(trace){if(r.power.slice(i).some(Boolean))route+=path(rail,'running');if(r.power[i])route+=path(lead,'running')}
    content+=lampSymbol(500,y,r.power[i],s.inPlace[i],31)+text(420,y-14,letters[i])
    buttons+=btn(letters[i]+' ampulünü '+(s.inPlace[i]?'sök':'tak'),`class="symbolBtn" data-lamp="${i}" style="${pos(500,y)}"`,'')
    if(!s.inPlace[i])content+=text(500,y+40,interactive?'Tak':'Boş')
   }
  }else{
   const series=canonical&&r.type===0
   const order=series?r.all[0].filter(t=>typeof t==='string').reverse().map(t=>letters.indexOf(t)):null
   if(series){
    const ends='M150 89H50V340H'+(geo.x[0]-76)+'M850 89H950V340H'+(geo.x.at(-1)+76)
    const links=geo.x.slice(1).map((x,j)=>'M'+(geo.x[j]+76)+' 340H'+(x-76)).join('')
    route+=path(ends+links,'wire')
    if(trace&&r.live.length)route+=path(ends+links,'running')
   }
   geo.x.forEach((x,j)=>{
    const i=series?order[j]:j
    const d=`M${x-76} 340h41M${x+35} 340h41`
    content+=path(d,'wire')+lampSymbol(x,340,r.power[i],s.inPlace[i])+text(x,279,letters[i])
    if(trace&&r.power[i])content+=path(d,'running')
    if(!s.inPlace[i])content+=text(x,381,interactive?'Tak':'Boş')
    buttons+=btn(letters[i]+' ampulünü '+(s.inPlace[i]?'sök':'tak'),`class="symbolBtn" data-lamp="${i}" style="${pos(x,340)}"`,'')
   })
  }
  if(trace&&r.live.length)content+=path(`M150 89H${s.n===1?335:300}M${s.n===1?359:394} 89H850`,'running')
  buttons+=btn('Anahtarı '+(s.on?'aç':'kapat'),'class="symbolBtn symbolKey" data-op="switch"','')
  return {svg:route+content,buttons}
 }


 function contents(s,index,ui){
  const r=read(s),m=r.m,{scheme,manual,trace,broken,picked,sensor,guide}=ui
  const geo=geometry(m,scheme)
  const canonical=scheme&&!manual&&r.complete&&r.m>1
  const {wires,clips,targets}=canonical?{wires:'',clips:'',targets:''}:leads(s,r,geo,scheme,trace,!ui.dual&&!ui.storm&&!sensor)
  let objs='',pins='',diag=''
  if(!scheme){
   objs+=btn(s.n===1?'İkinci pili tak':'İkinci pili çıkar','class="pack" data-op="pack"',img('../lamba/'+(s.n===1?'tek':'iki'))+'<b>−</b><b>+</b>')
   objs+=btn(s.on?'Anahtarı aç':'Anahtarı kapat',`class="key ${s.on?'':'open'}" data-op="switch"`,img('../lamba/'+(s.on?'kapali':'acik')))
   geo.x.forEach((x,i)=>{
    const p=r.power[i],ok=s.inPlace[i],a=ok?'sök':broken===i?'onar':'tak',w=geo.width
    const y=420-.27*w,focus=picked===i
    const operation=sensor?'ışığını ölç':a
    objs+=btn(sensor&&!ok?letters[i]+' duyu boş. Önce ampul tak.':letters[i]+(sensor?' ampulünün ':' ampulünü ')+operation,`class="tower ${ok?'':'missing'} ${focus?'sampled':''}" data-lamp="${i}" data-power="${p}" style="${pos(x,y)}width:${w/10}%;${glow(p)}"`,
     img(ok?'fener':'duy')+`<i></i><b>${letters[i]}</b><span>${broken===i?'Onar':'Tak'}</span>`)
   })
  }else{
   const out=schematic(s,r,geo,canonical,trace);objs=out.buttons;diag=out.svg
  }
  if(manual&&!sensor)geo.points.forEach(([x,y],i)=>{
   pins+=btn(names[i],`class="pin" data-pin="${i}" style="${pos(x,y)}"`,'')
  })
  return `<svg class="cables" viewBox="0 0 1000 550" aria-hidden="true">${wires}${diag}${targets}<path d="" class="preview"/></svg>${objs}<div class="clips">${clips}</div><div class="pins">${pins}</div>`
 }
 function mini(s){
  const r=read(s),geo=geometry(r.m,true),canonical=r.complete&&r.m>1
  return `<svg class="mini" viewBox="0 0 1000 550" aria-label="${r.label} devre şeması" role="img">${canonical?'':leads(s,r,geo,true,false,false).wires}${schematic(s,r,geo,canonical,false,false).svg}</svg>`
 }
 return {contents,mini,geometry,glow,btn}
})()
