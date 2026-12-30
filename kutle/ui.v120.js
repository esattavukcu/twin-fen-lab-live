const $=id=>document.getElementById(id),press=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
const names=['Ay taşı','Kask','Keşif aracı'],src=['tas.webp','kask.webp','arac.webp'],places=['Ekvator','Kutup','Ay']
const key='twin-kutle-45',get=(name,f)=>{try{return JSON.parse(localStorage.getItem(name))||f}catch{return f}}
const memo=get(key,{rows:[],similar:'',different:''})
let item=0,plus=0,place=0,mask=0,dyn=false,hung=true
function persist(){try{localStorage.setItem(key,JSON.stringify(memo))}catch{$('book').title='Yalnız bu oturumda saklanıyor'}}
let reference=null
$('rememberForce').onclick=()=>{
 if(!dyn||!hung||hiddenPlace)return
 reference=reference?null:{...Tarti.read(item,plus,place,mask),place}
 paint()
}
let hiddenPlace=false, pending={},messageTimer
$('secret').onclick=()=>{hiddenPlace=!hiddenPlace;if(hiddenPlace){dyn=false;place=(place+1+Math.floor(2*Math.random()))%3}paint()}
function paint(){
 $('secret').textContent=hiddenPlace?'Konumu aç':'Gizli konum'
 $('world').style.visibility=hiddenPlace?'hidden':''
 for(let k=0;k<3;k++)$('p'+k).hidden=hiddenPlace
 for(const id of ['s0','s1','s2','w0','w1','w2','w3','clear'])$(id).disabled=hiddenPlace
 const {right,m,N,equal,tilt}=Tarti.read(item,plus,place,mask)
 $('world').hidden=place!==2||hiddenPlace
 document.querySelector('main').dataset.place=hiddenPlace?'?':String(place)
 $('hint').hidden=equal||hiddenPlace
 $('question').textContent=hiddenPlace?'Ölçtüğün ağırlığa göre neredesin?':['Taşı','Kaskı','Aracı'][item]+' Ay’a götürürsek kütlesi mi değişir, ağırlığı mı?'

 for(let i=0;i<3;i++){press('s'+i,item===i);press('p'+i,place===i)}
 press('bal',!dyn);press('dyn',dyn)
 $('balance').hidden=$('weights').hidden=dyn
 $('force').hidden=$('hook').hidden=!dyn
 $('object').src=$('cargo').src=src[item]
 $('object').alt=$('cargo').alt=names[item]
 $('balance').style.setProperty('--tilt',tilt+'deg')
 $('loupe').hidden=!dyn||!hung
 const base=Math.floor(N)
 $('fineFrom').textContent=base+' N'
 $('fineTo').textContent=(base+1)+' N'
 $('finePoint').style.left=(Math.round(N*100)-base*100)+'%'
 $('rememberForce').hidden=hiddenPlace||!hung
 $('rememberForce').textContent=reference?'İzi sil':'Yay izini tut'
 $('rememberForce').setAttribute('aria-label',$('rememberForce').textContent)
 $('oldMark').hidden=$('ghostTip').hidden=hiddenPlace||!reference||!hung
 if(reference&&!hiddenPlace){
   $('oldMark').style.top=(15+75*reference.N/100)+'%'
   $('ghostTip').textContent=places[reference.place]+' · '+reference.m+' kg · '+reference.N.toFixed(2).replace('.',',')+' N'
 }
 $('fineNumber').textContent=N.toFixed(2).replace('.',',')+' N'
 $('force').style.setProperty('--ext',hung?N/100:0)
 $('attach').textContent=hung?'Yükü çıkar':'Yükü as'
 $('hanging').hidden=!hung
 $('added').hidden=$('added2').hidden=!plus
 $('added').textContent=$('added2').textContent='+ '+plus+' kg'
 $('less').disabled=!plus;$('more').disabled=m===10
 $('extra').textContent='Ek yük · '+plus+' kg'
 $('rhs').replaceChildren()
 for(let b of ['string','string b']){let e=document.createElement('i');e.className=b;$('rhs').append(e)}
 Tarti.standards.forEach((v,i)=>{
 const on=!!(mask&(1<<i));press('w'+i,on)
 $('w'+i).onclick=()=>{if(hiddenPlace)return;mask^=1<<i;paint()}
 if(!on)return
 let e=document.createElement('button');e.className='brass';e.textContent=v;e.setAttribute('aria-label',v+' kg kaldır')
 e.disabled=hiddenPlace;e.style.height=(26+v*6)+'%';e.onclick=$('w'+i).onclick;$('rhs').append(e)
 })
 $('read').textContent=dyn?(hung?'Ağırlık ≈ '+N.toFixed(2).replace('.',',')+' N':'0 N · Yükü as'):(equal?'Dengede · Kütle '+m+' kg':(right>m?'Sağ kefe aşağıda':'Sol kefe aşağıda')+' · Sağda '+right+' kg')
 $('secret').disabled=!equal&&!hiddenPlace
 if(hiddenPlace){$('less').disabled=$('more').disabled=true;for(let k=0;k<4;k++)$('w'+k).disabled=true}
 $('save').disabled=hiddenPlace||(dyn?!hung:!equal)
 const keyNow=names[item]+(plus?' + '+plus+' kg':'')+' · '+places[place]
 const part=pending[keyNow]
 clearTimeout(messageTimer)
 $('save').textContent=part&&!hiddenPlace?(part.force?(dyn?'Teraziye geç':'Kütleyi kaydet'):(dyn?'Ağırlığı kaydet':'Dinamometreye geç')):'Ölçümü al'
 if(part&&!hiddenPlace&&(dyn?part.force:part.mass))$('save').disabled=false
 $('book').textContent='Defterim · '+memo.rows.length+(Object.keys(pending).length?' · '+Object.keys(pending).length+' eksik':'')
}
for(let i=0;i<=5;i++){
 let e=document.createElement('span');e.className='tick';e.style.top=(15+15*i)+'%';e.textContent='– '+20*i+' N';$('scale').append(e)
}
for(let i=0;i<3;i++){
 $('p'+i).onclick=()=>{place=i;paint()}
 $('s'+i).onclick=()=>{item=i;plus=0;paint()}
}
$('bal').onclick=()=>{dyn=false;paint()};$('dyn').onclick=()=>{dyn=true;paint()}
$('clear').onclick=()=>{mask=0;paint()};$('attach').onclick=()=>{hung=!hung;paint()}
$('more').onclick=()=>{if(plus+Tarti.masses[item]<10)plus++;paint()};$('less').onclick=()=>{plus=Math.max(0,plus-1);paint()}
$('save').onclick=()=>{
 if($('save').disabled)return
 const title=names[item]+(plus?' + '+plus+' kg':'')+' · '+places[place]
 if(pending[title]?.force&&dyn){$('bal').click();return}
 if(pending[title]?.mass&&!dyn){$('dyn').click();return}
 if(dyn?!hung:!Tarti.read(item,plus,place,mask).equal)return
 const entry=pending[title]??={title,item,plus,place,mask}
 entry[dyn?'force':'mass']=dyn?Tarti.read(item,plus,place,mask).N.toFixed(2).replace('.',','):Tarti.read(item,plus,place,mask).m
 if(entry.force&&entry.mass){
  memo.rows=memo.rows.filter(r=>r.title!==title)
  memo.rows.unshift(entry);delete pending[title];persist();paint()
  $('save').textContent='Kaydedildi'
 }else return paint()
 clearTimeout(messageTimer);messageTimer=setTimeout(paint,1800)
}
$('book').onclick=()=>{
 const t=document.createElement('table')
 t.innerHTML='<thead><tr><th>Yük</th><th>Yer</th><th>Kütle (kg)</th><th>Ağırlık (N)</th></tr></thead>'
 for(const r of memo.rows){
  const row=t.insertRow()
  for(const c of [...r.title.split(' · '),r.mass,r.force])row.insertCell().textContent=String(c||'—').replace(/[^0-9,]/g,'') && [r.mass,r.force].includes(c)?String(c).replace(/[^0-9,]/g,''):c||'—'
 }
 $('rows').replaceChildren(t)
 for(const part of Object.values(pending)){
  const p=document.createElement('p')
  p.textContent=part.title+' · '+(part.force?part.force+' N · Teraziyle ölçüm bekliyor':part.mass+' kg · Dinamometreyle ölçüm bekliyor')
  const next=document.createElement('button')
  next.textContent=part.force?'Terazide tamamla':'Dinamometrede tamamla'
  next.onclick=()=>{
   hiddenPlace=false;item=part.item;plus=part.plus;place=part.place;mask=part.mask
   dyn=!!part.mass;hung=true
   $('notebook').close();paint()
  }
  p.append(' ',next);$('rows').append(p)
 }
 if(!memo.rows.length)$('rows').append('Aynı yükü aynı yerde iki aletle ölç. İlk değer için Ölçümü al’a dokun. Diğer alete geçince Kütleyi kaydet veya Ağırlığı kaydet’i seç.')
 $('notebook').showModal()
}
$('close').onclick=()=>$('notebook').close()
for(let r of get('twin-lab-3-kutle',[])){let d=document.createElement('p');d.textContent='Önceki kayıt · '+[r.params,r.observation,r.note].filter(Boolean).join(' · ');$('past').append(d)}
$('reset').onclick=()=>{pending={};reference=null;hiddenPlace=false;item=plus=place=mask=0;dyn=false;hung=true;paint()}
paint()

window.readPair11=()=>[names[item],plus?'+'+plus+' kg':'',hiddenPlace?'Gizli konum':places[place],dyn?'Dinamometre':'Terazi',$('read').textContent].filter(Boolean).join(' · ')
