'use strict'
const $=k=>document.getElementById(k),el=(tag,text='',cls='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x}
const pct=x=>(Math.abs(100*x-Math.round(100*x))>1e-8?'≈ %':'%')+Math.round(100*x)
const B=Bezelye,pressed=(el,b)=>el.setAttribute('aria-pressed',String(b)),key='twin-bezelye-2'
let guided=true
let pinned=null,d=B.start(),picks=[],show=false,odds=false,undo=[],rows=[],notes=[],choice=[],durable=true,old=[]
try{
 const prev=JSON.parse(localStorage.getItem(key)||'{}')
 if(Array.isArray(prev.rows))rows=prev.rows.filter(r=>B.valid(r.d))
 if(Array.isArray(prev.notes))notes=prev.notes
 const l=JSON.parse(localStorage.getItem('twin-lab-3-bezelye')||'[]')
 if(Array.isArray(l))old=l
}catch{durable=false}
function store(){try{localStorage.setItem(key,JSON.stringify({rows,notes}))}catch{durable=false}}
function image(k,x){return 'tane'+(x===2?k+1:0)+'.webp'}
function name(k,x){const tr=B.traits[k];return tr.G[x]+' · '+tr.F[Number(x===2)]}
function title(v){const tr=B.traits[v.k];return tr.label+' · '+tr.G[v.a]+' × '+tr.G[v.b]+' → '+B.gen(v)}
function archive(){undo.push({prediction:$('guess').value,pinned,d,picks,show,odds,n:$('number').value});if(undo.length>50)undo.shift()}
function go(v,keep=false){archive();$('guess').value='';if(!keep)pinned=null;d=v;picks=[];odds=false;draw()}
function row(name,v,n,color){
 const r=el('div','','line'),b=el('i'),fill=el('em')
 fill.style.width=(100*v/n)+'%';fill.style.background=color
 b.append(fill);r.append(el('span',name),b,el('b',odds?pct(v/n):v+' · '+pct(v/n)));$('data').append(r)
}
function data(){
 const tr=B.traits[d.k],board=$('data'),all=B.cross(d.a,d.b),items=odds?all:d.seeds,N=items.length
 board.replaceChildren();pressed($('seen'),!odds);pressed($('odds'),odds)
 if(odds){
  const sq=el('div');sq.id='square';sq.append(el('b','×'))
  for(const a of tr.G[d.a])sq.append(el('b',a))
  for(let i=0;i<2;i++){
   sq.append(el('b',tr.G[d.b][i]))
   for(let j=0;j<2;j++){
    const n=all[i*2+j],s=el('span'),img=el('img')
    img.src=image(d.k,n);img.alt=tr.F[Number(n===2)]
    s.append(img,el('b',tr.G[n]));sq.append(s)
   }
  }
  board.append(sq)
 }
 if(!N){
  board.append(el('h3','Bir grup yetiştir'),el('p','İki ebeveyn seç. Kaç tohumda hangi özelliği görmeyi bekliyorsun?'))
 }else{
  const counts=B.counts(items)
  board.append(el('h3',(odds?'Beklenen':'Gözlenen')+' fenotip'))
  tr.F.forEach((f,i)=>row(f,counts.F[i],N,i?(d.k?'#e6a254':'#a5db6a'):'#ffdb7d'))
  board.append(el('h3',(odds?'Beklenen':'Gözlenen')+' genotip'))
  tr.G.forEach((g,i)=>row(g,counts.G[i],N,'#77efdc'))
 }
 $('prompt').textContent=odds?'Her kutu eş olasılıklı. Dört tohumun dört farklı kutuya denk gelmesi gerekmez.':d.parent?'Bu kuşağı birinci kuşakla karşılaştır. Hangi özellik yeniden ortaya çıktı?':d.k?'Düz tohum veren iki bitkinin yavruları buruşuk tohumlu olabilir mi?':'İki sarı tohumlu bitkiden yeşil tohum oluşabilir mi?'
}
$('pin').onclick=()=>{archive();pinned=pinned?null:{a:d.a,b:d.b,seeds:d.seeds.slice()};draw()}
window.readPair11=()=>{
 const tr=B.traits[d.k]
 return title(d)+' · '+(odds?'Beklenen':d.seeds.length?'Gözlenen':'Henüz tohum yok')+
 (odds||d.seeds.length?' · '+B.counts(odds?B.cross(d.a,d.b):d.seeds).F.map((n,i)=>tr.F[i]+' '+n+'/'+(odds?4:d.seeds.length)).join(' · '):'')
}
function compareSeeds(){
 const v=$('pairView'),n=d.seeds.length
 $('pin').hidden=!n&&!pinned;$('pin').textContent=pinned?'Grubu bırak':'Grubu tut'
 v.hidden=!pinned;v.replaceChildren()
 if(!pinned)return
 const tr=B.traits[d.k],count=list=>B.counts(list).F[1]+'/'+list.length
 const strip=el('span')
 for(const x of pinned.seeds){const img=el('img');img.alt=tr.F[Number(x===2)];img.src=image(d.k,x);strip.append(img)}
 v.append(el('b','İlk · '+tr.G[pinned.a]+' × '+tr.G[pinned.b]),strip,el('span',tr.F[1]+' · İlk '+count(pinned.seeds)+' · Şimdi '+(n?count(d.seeds):'—')))
}
function mark(){
 compareSeeds()
 $('ratios').hidden=true;if(!pinned)showPod()
 const n=picks.length
 $('next').disabled=!d.parent&&!n
 $('next').textContent=d.parent?'F₁’e dön':n===1?'Kendiyle çaprazla':'F₂’ye geç'
 const names=picks.map(i=>name(d.k,d.seeds[i])).join(' ve ')
 $('selection').textContent=!d.seeds.length?'Bir bakla aç veya Yetiştir ile bir grup oluştur.':d.parent?(n?'İncelediğin tohum · '+names:'Tohuma dokunarak genotipini incele.'):(n?names+(n===1?' · Bir eş seç veya kendiyle çaprazla.':' · F₂ için iki ebeveyn seçtin.'):'F₂ için bir ya da iki tohum seç.')
 if(pinned&&!n)$('selection').textContent=!d.seeds.length?'İlk grup duruyor. Yeni çiftten bir grup yetiştir.':d.pod?'Bakla açmak tepsiye ekler. Yenile ayrı bir grup oluşturur.':'Yenile ile ayrı bir grup oluşturabilirsin.'
 if(guided){
  $('pin').hidden=true
  $('next').disabled=!d.parent&&n!==2
  $('next').textContent=d.parent?'İlk kuşağa dön':n===2?'İkinci kuşağı yetiştir':'İki tohum seç · '+n+'/2'
  $('selection').textContent=d.parent?(d.seeds.length?'Bir bakla daha aç. Yeşil sayısı nasıl değişiyor?':'Bir bakla aç. Yeşil geri gelebilir mi?'):!d.seeds.length?'Sarı ve yeşil tohumlu bitkileri çaprazladık. Baklayı aç.':n===2?'Seçtiğin iki tohumdan yetişen bitkileri çaprazla.':'Yeşil kayboldu mu? İki sarı tohuma dokun.'
 }
 Array.from($('tray').children).forEach((b,i)=>{
  if(!d.seeds.length)return
  const selected=picks.includes(i)
  pressed(b,selected)
  const s=b.querySelector('span')
  s.className=selected?'picked':''
  s.hidden=!selected&&!show
  b.setAttribute('aria-label',(i+1)+'. tohum · '+(selected||show?name(d.k,d.seeds[i]):B.traits[d.k].F[Number(d.seeds[i]===2)]))
 })
}
function draw(animate=false){
 const tr=B.traits[d.k],tray=$('tray'),n=d.seeds.length
 for(const id of ['tabs','garden','options']){
  $(id).classList.toggle('simple',guided);$(id).classList.toggle('second',!!d.parent&&!!n)
 }
 $('number').parentElement.hidden=guided;$('grow').hidden=guided
 $('explore').textContent=guided?'Serbest deney':'İki kuşak'
 pressed($('color'),!d.k);pressed($('shape'),!!d.k)
 for(const k of ['a','b']){
  const s=$(k);s.replaceChildren()
  tr.G.forEach((g,i)=>s.add(new Option(name(d.k,i),String(i))))
  s.value=d[k];s.disabled=guided||!!d.parent
  $('p'+k).src=image(d.k,d[k])
 }
 $('hide').textContent=show?'Genotipi gizle':'Genotipi göster'
 $('back').disabled=!undo.length;$('log').disabled=!n
 $('title').textContent=title(d)+(n?' · '+n+' tohum':'')
 $('grow').textContent=n?'Yenile':'Yetiştir'
 $('total').textContent=rows.length+old.length
 tray.replaceChildren()
 $('pod').disabled=n>=32||guided&&!d.parent&&!!n
 $('pod').querySelector('img').src='bakla.webp'
 tray.classList.toggle('onepod',n===4)
 const col=n>=16?8:n>8?6:n>=4?4:2
 tray.style.setProperty('--cols',col);tray.style.setProperty('--rows',Math.max(1,Math.ceil(n/col)))
 if(!n){
  const card=el('div','','empty'),img=el('strong','?','unknownSeed')
  card.append(img,el('b',d.parent?'İkinci kuşakta ne bekliyorsun?':'İlk kuşağın tohumlarını tahmin et.'))
  const guesses=el('div','','pickSeed')
  for(const word of ['Hepsi '+tr.F[0].toLocaleLowerCase('tr'),'Hepsi '+tr.F[1].toLocaleLowerCase('tr'),'Karışık']){
   const choice=el('button',word)
   choice.onclick=()=>{for(const b of guesses.children)pressed(b,b===choice);$('guess').value=word}
   guesses.append(choice)
  }
  card.append(guesses);tray.append(card)
 }
 d.seeds.forEach((x,i)=>{
  const b=el('button'),img=el('img')
  img.alt='';img.src=image(d.k,x);img.style.setProperty('--wait',animate==='pod'?(i<n-4?'-.3s':(i-n+4)*.12+'s'):animate?i*.018+'s':'-.3s')
  b.append(img,el('span',tr.G[x]))
  b.onclick=()=>{picks=picks.includes(i)?picks.filter(j=>i!==j):[...(d.parent?[]:picks.slice(-1)),i];mark()}
  tray.append(b)
 })
 data();mark()
}
function showPod(){
 if(guided&&!d.parent||!d.pod||d.seeds.length<4)return
 const freq=a=>B.counts(a).F[1]+'/'+a.length
 const first=d.seeds.slice(0,-4)
 $('ratios').hidden=false;$('ratios').textContent=B.traits[d.k].F[1]+' · '+(first.length?'Önceki '+freq(first)+' · ':'')+'Son bakla '+freq(d.seeds.slice(-4))+' · Toplam '+freq(d.seeds)
}
function remember(v){
 rows.unshift({d:v,guess:$('guess').value.trim()})
 choice=rows.slice(0,2).map((_,i)=>i);store();$('total').textContent=rows.length+old.length
}
$('next').onclick=()=>{
 if(d.parent){const {picks:savedPicks,...v}=d.parent;go(v);picks=savedPicks.slice();mark()}
 else if(picks.length){
  if(!rows.some(r=>JSON.stringify(r.d)===JSON.stringify(d)&&r.guess===$('guess').value.trim()))remember(d)
  const v=B.children(d,picks);go(v);$('selection').textContent='F₁ kaydedildi. İkinci kuşağı görmek için baklayı aç.'
 }
}
$('pod').onclick=()=>{
 if(d.seeds.length>28)return
 archive()
 const four=B.observe(d.a,d.b,4),grown=[...d.seeds,...four]
 d={...d,pod:true,seeds:grown};odds=false;draw('pod')
 showPod()
}
$('grow').onclick=()=>{archive();d={...d,pod:false,seeds:B.observe(d.a,d.b,Number($('number').value))};picks=[];odds=false;draw(true)}
$('color').onclick=()=>{if(d.k)go(B.start(0))}
$('shape').onclick=()=>{if(!d.k)go(B.start(1))}
$('explore').onclick=()=>{guided=!guided;undo=[];if(guided){show=false;go(B.start(0));undo=[];draw()}else draw()}
$('reset').onclick=()=>go(B.start(d.k))
$('back').onclick=()=>{if(undo.length){const prev=undo.pop();({d,picks,show,odds,pinned}=prev);$('number').value=prev.n;$('guess').value=prev.prediction;draw()}}
for(const k of ['a','b'])$(k).onchange=e=>{if(!d.parent)go({...d,[k]:Number(e.target.value),seeds:[],pod:false},true)}
$('hide').onclick=()=>{show=!show;draw()}
$('seen').onclick=()=>{odds=false;data()};$('odds').onclick=()=>{odds=true;data()}
$('log').onclick=()=>{if(d.seeds.length){remember(d);$('selection').textContent=durable?'Bu grup defterine eklendi.':'Grup yalnızca bu oturumda saklanıyor.'}}
function describe(v){
 const tr=B.traits[v.k],n=v.seeds.length
 function stats(arr){
  const counts=B.counts(arr)
  return ['G','F'].map(k=>tr[k].map((name,i)=>name+' '+counts[k][i]+'/'+arr.length+' ('+pct(counts[k][i]/arr.length)+')').join(' · ')).join('\n')
 }
 return title(v)+' · '+n+' tohum\nBeklenen\n'+stats(B.cross(v.a,v.b))+'\nGözlenen\n'+stats(v.seeds)
}
function list(){
 const div=$('records');div.replaceChildren()
 rows.forEach(({d:v,guess},i)=>{
  const row=el('div','','entry'),b=el('button',String(rows.length-i)),bring=el('button','Kur')
  pressed(b,choice.includes(i));b.setAttribute('aria-label','Grup '+(rows.length-i)+' seç')
  b.onclick=()=>{choice=choice.includes(i)?choice.filter(x=>x!==i):[...choice.slice(-1),i];list();div.children[i].firstChild.focus({preventScroll:true})}
  bring.onclick=()=>{guided=false;go(v);$('number').value=[4,8,16,32].includes(v.seeds.length)?v.seeds.length:4;$('guess').value=guess;$('panel').close()}
  row.append(b,el('span',describe(v)+(guess?'\nTahminim · '+guess:'')),bring);div.append(row)
 })
 $('advice').textContent='Karşılaştırmak için iki grup seç.'
 if(choice.length===2){
  const [x,y]=choice.map(i=>rows[i].d)
  const trait=B.traits[x.k].F[1]
  const countOf=q=>B.counts(q.seeds).F[1]+'/'+q.seeds.length
  $('advice').textContent=x.k!==y.k?'İki farklı karakteri inceliyorsun. Aynı karakterden iki grup seç.':B.same(x,y)?trait+' · '+countOf(x)+' ve '+countOf(y)+' gözlendi. Aynı çaprazlamada beklenen oran neden değişmedi?':'Ebeveynlerde hangi aleller var? İki kuşağın fenotip ve genotip oranlarını karşılaştır.'
 }
 $('memory').textContent=durable?'Bu tarayıcıdaki grup kayıtların korunur.':'Kayıtlar yalnızca bu oturumda saklanır.'
 $('notes').replaceChildren()
 for(const n of notes)$('notes').append(el('p',n))
 for(const o of old)$('notes').append(el('p',['Eski grup',o.params,o.observation,o.note].filter(Boolean).join('\n')))
}
$('write').onclick=()=>{
 const v=$('answer').value.trim()
 if(!v){$('answer').focus();return}
 notes.unshift([choice.map(i=>'Grup '+(rows.length-i)).join(' ve '),v].filter(Boolean).join('\n'))
 store();$('answer').value='';list();$('notes').scrollIntoView({block:'nearest'})
}
function panel(h){$('heading').textContent=h?'İki kuşak, tek karakter':'Deney defterim';$('guide').hidden=!h;$('journal').hidden=h;if(!h)list();$('panel').showModal();$('panel').scrollTop=0}
$('book').onclick=()=>panel(false);$('help').onclick=()=>panel(true);$('close').onclick=$('resume').onclick=()=>$('panel').close()
draw()
