'use strict'
const g=id=>document.getElementById(id),el=t=>document.createElement(t),txt=(id,t)=>g(id).textContent=t
const press=(id,v)=>g(id).setAttribute('aria-pressed',v)
const massText=v=>(v/10).toFixed(1).replace('.',',')+' g'
const key='twin-atom-41'
function get(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{txt('pair','Kayıtlar yalnızca bu oturumda tutuluyor.')}}
let mode=0,rows=get(key),memo=get(key+'-not'),white=2,red=1,tracking=true,chosen=[],groups=Boncuk.make(white,red),past=[]
let bottle={vent:false,portion:1},done=false,animation=0,paused=false,elapsed=0
g('reason').value=typeof memo==='string'?memo:''
g('reason').oninput=()=>put(key+'-not',g('reason').value)
function status(){
 for(const id of ['tray','inventory','parts'])g(id).hidden=!!mode
 for(const id of ['lab','scale','reagents'])g(id).hidden=!mode
 press('beads',!mode);press('mass',!!mode);txt('count',rows.length)
 g('save').disabled=!!mode&&!done
 txt('save',mode&&done&&bottle.vent&&collected&&!bareSaved11?'İki tartımı kaydet':'Kaydet')
 txt('action',mode?animation?'Durdur':paused?'Sürdür':done?'Yeniden kur':'Karıştır':'Kendim kurayım')
}
function redraw(message){
 status();press('track',tracking)
 txt('whites',white);txt('reds',red)
 for(const [k,val,max] of [['h',white,6],['o',red,3]]){
  g(k+'Less').disabled=val===0;g(k+'More').disabled=val===max
 }
 const n=Boncuk.scan(groups),possible=n.white>=2&&n.red>=1
 txt('h1',white*2);txt('h2',n.h);txt('o1',red*2);txt('o2',n.o);txt('w2',n.water)
 txt('left','Henüz bağları değişmeyenler · '+n.white+' hidrojen çifti ve '+n.red+' oksijen çifti.')
 g('undo').disabled=!past.length;g('example').disabled=!possible;g('clearChoice').disabled=!chosen.length
 const grid=g('groups');grid.replaceChildren()
 groups.forEach((m,i)=>{
  const tile=el('button'),type=Boncuk.kind(m),orb=el('span')
  tile.className=type==='su'?'water':'pair';orb.className='orbital'
  const label=type==='su'?'Su molekülü':type==='beyaz'?'Hidrojen çifti':'Oksijen çifti'
  tile.setAttribute('aria-label',label+' '+m.map(Math.abs).join(', '));tile.setAttribute('aria-pressed',chosen.includes(i))
  m.forEach((v,j)=>{
   const dot=el('i');dot.className=v>0?'white':'red'
   dot.textContent=tracking?Math.abs(v):''
   dot.style.left=(m.length===3?[50,23,77][j]:j?74:26)+'%'
   if(m.length===3)dot.style.top=(j?65:32)+'%'
   orb.append(dot)
  })
  tile.append(orb);grid.append(tile)
  tile.onclick=()=>{
   if(type==='su')return txt('hint','Bir su molekülünde iki hidrojen ve bir oksijen atomu var.')
   if(chosen.includes(i))chosen=chosen.filter(k=>k!==i)
   else if(chosen.length<3)chosen.push(i)
   else return txt('hint','Seçimini değiştirmek için seçili çiftlerden birine dokun.')
   redraw();grid.children[i].focus({preventScroll:true})
  }
 })
 const selection=Boncuk.scan(chosen.map(i=>groups[i]))
 txt('hint',message||(!possible?n.water?'Yeni bir tam grup kurulamıyor. Artan çiftleri de say.':'Başlangıç miktarını artır. En az iki hidrojen çifti ve bir oksijen çifti gerekli.':chosen.length?'Seçilen · '+selection.white+' beyaz çift ve '+selection.red+' kırmızı çift.'+(chosen.length===3?' Şimdi “Kendim kurayım”a dokun.':''):'Hangi çiftlerle su yapabilirsin? Tezgâhtan üç çift seç.'))
}
function fresh(a,b){
 white=a;red=b;past=[];chosen=[];groups=Boncuk.make(a,b)
 redraw('Yeni başlangıç. Neyi değiştirdin? Artan çift olacak mı?')
}
g('hLess').onclick=()=>fresh(white-1,red);g('hMore').onclick=()=>fresh(white+1,red)
g('oLess').onclick=()=>fresh(white,red-1);g('oMore').onclick=()=>fresh(white,red+1)
g('track').onclick=()=>{tracking=!tracking;redraw(tracking?'Numaralar aynı renkteki atomları ayırt eder. Kütle göstermez.':'')}
g('example').onclick=()=>txt('hint','Her su molekülünde iki hidrojen ve bir oksijen var. İki molekül için kaç çift gerekir?')
g('clearChoice').onclick=()=>{chosen=[];redraw()}
g('undo').onclick=()=>{groups=past.pop();chosen=[];redraw()}
let bareSaved11=false,predicted88='',collected=false;g('bag').onclick=()=>{if(done&&bottle.vent){collected=!collected;weigh(1)}}
function weigh(t){
 const r=Boncuk.weigh(bottle,t)
 txt('start',massText(r.start));const both=done&&bottle.vent&&collected
 txt('screen',massText(r.left+(both?r.escaped:0)))
 g('pouch').hidden=!done||!bottle.vent
 g('pouch').classList.toggle('onPan',both)
 txt('pouchMass',massText(r.escaped))
 g('bag').hidden=!done||!bottle.vent;press('bag',both);txt('bag',both?'Torbayı kefeden al':'Gaz torbasını kefeye koy')
 g('scale').classList.toggle('included',both)
 txt('end',done?massText(r.left):'—');txt('lost',done?massText(r.escaped):'—')
 for(const id of ['end','lost'])g(id).parentElement.hidden=!done
 g('gas').hidden=!done
 g('predict').hidden=!!(done||animation||paused)
 for(const b of g('predict').children)b.onclick=()=>{for(const v of g('predict').children)v.setAttribute('aria-pressed',v===b)}
 txt('gas',both?'Kap + gaz torbası':bottle.vent?'Gaz çıkışı açık':'Gaz içeride')
 g('port').hidden=bottle.vent
 txt('amount','Karbonat · '+bottle.portion+' ölçek')
 press('closed',!bottle.vent);press('vent',bottle.vent)
 txt('explain',done?both?'İkisini birlikte tarttın. İlk değerden farkı ne?':bottle.vent?'Gaz ayrı bir sanal torbada. Boş torbanın darası alındı.':'Gaz da terazinin üzerinde. Aynı miktarla çıkışı açıp dene.':animation?'Kabarcıkları ve göstergeyi izle.':'Karışınca kefedeki kütle nasıl değişir?')
 status()
}
function clear(){bareSaved11=false;elapsed=0;paused=false;collected=false;predicted88='';
 cancelAnimationFrame(animation);animation=0;done=false;g('foam').replaceChildren()
}
function setup(fields){clear();for(const b of g('predict').children)b.setAttribute('aria-pressed','false');Object.assign(bottle,fields);weigh(0)}
function mix(){
 if(done)return setup({})
 if(animation){cancelAnimationFrame(animation);animation=0;paused=true;txt('action','Sürdür');txt('explain','Tartım duraklatıldı. Devam etmek için Sürdür’e dokun.');return}
 if(!paused)elapsed=0
 paused=false
 predicted88=g('predict').querySelector('[aria-pressed=true]')?.textContent||''
 let start=null
 const foam=g('foam');foam.replaceChildren()
 for(let i=0;i<bottle.portion*8;i++){
  const dot=el('i');dot.style.left=(7+i*37%84)+'%';dot.style.width=(3+i%5)+'%';foam.append(dot)
 }
 function step(t){
  if(start===null)start=t-elapsed;elapsed=t-start
  const u=Math.min(1,(t-start)/2950)
  Array.from(foam.children).forEach((dot,i)=>{
   const phase=(u*4+i*.336)%1
   dot.style.bottom=phase*34+'%';dot.style.opacity=Math.sin(phase*Math.PI)*Math.min(1,6*u,6*(1-u))
  })
  if(u===1){animation=0;done=true;foam.replaceChildren()}
  else animation=requestAnimationFrame(step)
  weigh(u*u*(3-2*u))
 }
 animation=requestAnimationFrame(step);const part=elapsed/2950;weigh(part*part*(3-2*part))
}
g('mass').onclick=()=>{if(mode)return;mode=1;weigh(done?1:0)}
g('beads').onclick=()=>{if(animation||paused)clear();mode=0;redraw()}
g('closed').onclick=()=>setup({vent:false});g('vent').onclick=()=>setup({vent:true})
g('amount').onclick=()=>setup({portion:bottle.portion%3+1})
g('reset').onclick=()=>{if(mode)setup({portion:1,vent:false});else{tracking=true;fresh(2,1);g('startSix').onclick()}}
g('info').onclick=()=>g('guide').showModal()
g('save').onclick=()=>{
 if(mode&&!done)return
 const reading=Boncuk.weigh(bottle)
 const withBag=!!(bottle.vent&&collected)
 if(mode&&withBag&&!bareSaved11){
   rows.push({mode,predicted:predicted88,bottle:{...bottle},withBag:false,display:reading.left})
   bareSaved11=true
 }
 if(mode&&bottle.vent&&!withBag)bareSaved11=true
 rows.push(mode?{mode,predicted:predicted88,bottle:{...bottle},withBag,display:reading.left+(withBag?reading.escaped:0)}:{mode,white,red,groups,past:past.slice()})
 put(key,rows);status();txt(mode?'explain':'hint','Veriler defterde. Aynı koşullarda tek bir değişkeni değiştir.')
}
function summary(o){
 if(!o.mode){const n=Boncuk.scan(o.groups);return 'Su modeli · Hidrojen atomu '+2*o.white+' → '+n.h+' · Oksijen atomu '+2*o.red+' → '+n.o+' · Su molekülü 0 → '+n.water+' · Kalan çiftler '+n.white+' beyaz, '+n.red+' kırmızı'}
 const r=Boncuk.weigh(o.bottle)
 const legacy=o.bottle.vent&&o.withBag==null
 const detail=legacy?'Önceki kayıt · Torbanın yeri bilinmiyor':(o.bottle.vent?(o.withBag?'Kap + gaz torbası':'Yalnız kap'):'Kapalı kap')+' · Terazi '+massText(o.display??r.left)
 return detail+' · '+o.bottle.portion+' ölçek · Başlangıç '+massText(r.start)+' · Kapta kalan '+massText(r.left)+' · Çıkan gaz '+massText(r.escaped)
}
function table(){
 const list=g('entries');list.replaceChildren()
 const pair=rows.find(o=>o.mode&&o.bottle.vent&&rows.some(u=>u.mode&&!u.bottle.vent&&u.bottle.portion===o.bottle.portion))
 txt('pair',pair?pair.bottle.portion+' ölçek için iki deneyin var. Çıkan gazı da hesaba kattığında ne buluyorsun?':'Aynı miktarla bir kapalı ve bir açık tartım kaydet.')
 const chart=el('table')
 chart.style.cssText='width:100%;text-align:center'
 chart.innerHTML='<thead><tr><th>Kefede</th><th>İlk tahmin</th><th>Önce</th><th>Kapta</th><th>Çıkan gaz</th><th>Terazi</th><th>Toplam</th><th></th></tr></thead><tbody></tbody>'
 if(rows.some(o=>o.mode))list.append(chart)
 for(const o of [...rows].reverse()){
  const div=el('div'),restore=el('button'),del=el('button')
  div.className='entry';restore.textContent=summary(o)
  restore.onclick=()=>{
   g('book').close();if(animation||paused)clear();mode=o.mode
   if(mode){bottle={...o.bottle};predicted88=o.predicted||'';collected=!!o.withBag;bareSaved11=!collected;done=true;weigh(1)
    if(bottle.vent&&o.withBag==null)txt('explain','Eski kayıtta torbanın yeri bilinmiyor. Şimdi yalnız kap kefede.')}
   else{white=o.white;red=o.red;groups=o.groups;past=o.past.slice();chosen=[];redraw()}
  }
  del.textContent='Sil';del.onclick=()=>{rows=rows.filter(v=>v!==o);put(key,rows);status();table()}
  if(o.mode){
   const r=Boncuk.weigh(o.bottle),line=chart.tBodies[0].insertRow()
   restore.textContent=(o.bottle.vent?'Açık':'Kapalı')+(o.withBag?' + torba':'')+' · '+o.bottle.portion+' ölçek'
   line.insertCell().append(restore)
   line.insertCell().textContent=o.predicted||'—'
   for(const v of [r.start,r.left,r.escaped,o.display,r.left+r.escaped])line.insertCell().textContent=Number.isFinite(v)?massText(v):'—'
   line.insertCell().append(del)
  }else{div.append(restore,del);list.append(div)}
 }
 for(const o of get('twin-lab-3-tepkime')){let p=el('p');p.textContent=['Önceki kayıt',o.params,o.observation,o.note].filter(Boolean).join(' · ');list.append(p)}
}
g('notes').onclick=()=>{table();g('book').showModal()}
redraw()

window.readPair11=()=>{
 if(mode)return [bottle.portion+' ölçek',bottle.vent?(collected?'Kap + torba':'Açık kap'):'Kapalı kap',done?'Son':animation||paused?'Ara':'İlk',g('screen').textContent].join(' · ')
 const n=Boncuk.scan(groups)
 return 'Atom · H '+n.h+' · O '+n.o+' / Molekül · H₂ '+n.white+' · O₂ '+n.red+' · H₂O '+n.water
}
