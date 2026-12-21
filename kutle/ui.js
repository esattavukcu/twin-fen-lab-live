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
let hiddenPlace=false
$('secret').onclick=()=>{hiddenPlace=!hiddenPlace;if(hiddenPlace){dyn=false;place=(place+1+Math.floor(2*Math.random()))%3}paint()}
function paint(){
 $('secret').textContent=hiddenPlace?'Konumu aç':'Gizli konum'
 $('world').style.visibility=hiddenPlace?'hidden':''
 for(let k=0;k<3;k++)$('p'+k).hidden=hiddenPlace
 for(const id of ['s0','s1','s2','w0','w1','w2','w3','clear'])$(id).disabled=hiddenPlace
 const {right,m,N,equal,tilt}=Tarti.read(item,plus,place,mask)
 $('world').src=place===2?'../ay/moon.jpg':'../ay/earth.webp'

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
 $('read').textContent=dyn?(hung?'Ağırlık ≈ '+N.toFixed(2).replace('.',',')+' N':'0 N · Yükü as'):(equal?'Dengede · Kütle '+m+' kg':(right>m?'Sağ kefe ağır':'Sol kefe ağır')+' · Sağda '+right+' kg')
 $('secret').disabled=!equal&&!hiddenPlace
 if(hiddenPlace){$('less').disabled=$('more').disabled=true;for(let k=0;k<4;k++)$('w'+k).disabled=true}
 $('save').disabled=hiddenPlace||(dyn?!hung:!equal)
 $('book').textContent='Defterim · '+memo.rows.length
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
 let row=memo.rows.find(r=>r.title===title)
 if(!row){row={title};memo.rows.unshift(row)}
 row[dyn?'force':'mass']=$('read').textContent.split(' · ').pop()
 persist();paint();$('book').onclick()
}
$('book').onclick=()=>{
 $('rows').replaceChildren()
 if(!memo.rows.length)$('rows').textContent='Bir ölçüm al. Aynı yükü diğer aletle ölçerek satırı tamamla.'
 else $('rows').textContent=''
 for(let r of memo.rows){let d=document.createElement('div');d.textContent=[r.title+(r.mass&&r.force?'':' · Eksik ölçüm'),r.mass||'Teraziyi dengele',r.force||'Dinamometreye as'].join('  ·  ');$('rows').append(d)}
 $('notebook').showModal()
}
$('close').onclick=()=>$('notebook').close()
for(let id of ['similar','different']){$(id).value=memo[id];$(id).oninput=()=>{memo[id]=$(id).value;persist()}}
for(let r of get('twin-lab-3-kutle',[])){let d=document.createElement('p');d.textContent='Önceki kayıt · '+[r.params,r.observation,r.note].filter(Boolean).join(' · ');$('past').append(d)}
$('reset').onclick=()=>{reference=null;hiddenPlace=false;item=plus=place=mask=0;dyn=false;hung=true;paint()}
paint()
