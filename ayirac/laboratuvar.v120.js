'use strict';
(()=>{
'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q)), copy=o=>JSON.parse(JSON.stringify(o));
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pics={"b0":"lab-b0-785a433d.webp","b1":"lab-b1-a38a1ffc.webp","b2":"lab-b2-43e6173b.webp","b3":"lab-b3-1105430d.webp","b4":"lab-b4-b66deb81.webp","b5":"lab-b5-ab27426d.webp","b6":"lab-b6-36cf9014.webp","b7":"secret67.webp","bench":"studio67.webp","g0":"lab-g0-e7740bfc.webp","g1":"lab-g1-764df378.webp","g2":"lab-g2-2377288b.webp","g3":"lab-g3-11fd87dc.webp","g4":"lab-g4-f84cb8d7.webp","p1":"lab-p1-c3716fb6.webp","p2":"lab-p2-d02ef660.webp","rack":"lab-rack-72bef2ad.webp"};
const icons={
 lab:'M9 3h6M10 3v6L3.7 19a1.4 1.4 0 0 0 1.2 2h14.2a1.4 1.4 0 0 0 1.2-2L14 9V3M7 14q3-2 6 0t4 0M5 4h.1M18 7h.1',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4',
 reset:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
 info:'M12 17v-6m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 bottle:'M9 2h6v5l3 3v10q0 2-2 2H8q-2 0-2-2V10l3-3V2m0 3h6M6 13h12',
 rack:'M2 9h20M2 21h20M5 4h4m6 0h4M6 4v12a1 1 0 1 0 2 0V4m8 0v12a1 1 0 1 0 2 0V4',
 pin:'M7 3h10l-1 8 3 4H5l3-4-1-8ZM12 15v7',
 copy:'M4 2h7m-6 0v16a2.5 2.5 0 1 0 5 0V2M5 11h5M14 10h8m-4-4v8',
 idea:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4M12 17v-6m-2-2 2 2 2-2',
 compare:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6M10 7v6',
 close:'M5 5l14 14M19 5 5 19',plus:'M12 5v14m-7-7h14',hand:'M7 12V5a1.5 1.5 0 1 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-12 5l-5-6a1.7 1.7 0 0 1 2-2l3 2z'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const photo=k=>'<img draggable="false" alt="" src="'+pics[k]+'">';
const tests=['Mor lahana','Mavi turnusol','Kırmızı turnusol','Fenolftalein'],art=['g3','p1','p2','g4'];
const color={Pembe:'#ff528a',Mor:'#9553bc','Mavi-yeşil':'#12bdb0',Yeşil:'#7fbe3d',Kırmızı:'#ed3541',Mavi:'#3166dc',Renksiz:'#d7f2fa88','Morumsu':'#9966b0'};
const samples=['Sirke','Saf su','Sabun çözeltisi','Limon suyu','Çamaşır sodası','Şampuan A','Tuzlu su','Şampuan B','Karbonat çözeltisi'];
const names=['Serbest deney','İki pembe','Gizemli şişeler','Tişört'];
// Representative aqueous samples at about 25 °C. Teaching categories, not measurements.
const acidity=[2.9,7,10,2.3,11.2,4.6,7,7,8.1];
const classes=acidity.map(v=>v<7?'Asit':v>7?'Baz':'Nötr');
function indicator(p,t){
 if(t===0)return p<3.5?'Pembe':p<7.5?'Mor':p<9?'Mavi':p<10.6?'Mavi-yeşil':'Yeşil';
 if(t===3)return p<8.3?'Renksiz':'Pembe';
 if(p===7)return t===1?'Mavi':'Kırmızı';
 if(p<=5)return 'Kırmızı';
 if(p>=8)return 'Mavi';
 return 'Morumsu'
}
const results=acidity.map(p=>tests.map((_,t)=>indicator(p,t)));
function randomSet(rng=Math.random){
 const ids=samples.map((_,i)=>i);
 return [0,1,2].map(()=>ids.splice(Math.floor(rng()*ids.length),1)[0])
}
function candidates(logs,id){
 return samples.map((_,i)=>i).filter(i=>logs.every(r=>r.id!==id||results[i][r.t]===r.c))
}
function groups(logs,id){return [...new Set(candidates(logs,id).map(i=>classes[i]))]}
function judge(p,r,logs){
 const pos=groups(logs,r.id),head=p.expect?(p.expect===r.c?'Renk tuttu. ':'Renk farklı. '):'';
 if(['Henüz bilmiyorum','Kanıt yetmiyor'].includes(p.guess))return head+(pos.length>1?'Hangi test ayırır?':'Hangi türü destekliyor?');
 if(!pos.includes(p.guess))return head+p.guess+' tahmini gözlemle çelişiyor. Neden?';
 return head+(pos.length>1?p.guess+' mümkün. Başka türler de var.':p.guess+' tahminini bu örnekler destekliyor.')
}
let known=false;

const dot=c=>'<i class="dot" style="--col:'+color[c]+'"></i>';
const sw=c=>'<span class="swatch">'+dot(c)+c+'</span>';
const ABC='ABCDE',blank=id=>({id,read:null,plan:null});
function setup(m,seq){
 let secret=randomSet();
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[secret[i],secret[j]]=[secret[j],secret[i]]}
 const r={mode:m,seq,secret,tubes:(m===2?[9,10,11]:[0,1,2]).map(blank),pinned:[null,null,null],idx:0,logs:[],notes:{},decisions:[],conclusion:'',changed:'',revealed:false,prepared:false};
 if(m===1)for(const [i,t] of [[0,0],[2,3]]){
  const a={id:r.tubes[i].id,t,c:results[r.tubes[i].id][t],i,preset:true};
  r.tubes[i].read=a;r.logs.push(a)
 }
 return r
}
const key='twin.renk.workbench.3',get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
let db=get(key,null)||{mode:0,states:[setup(0,1),setup(1,1),setup(2,1)],older:[]},s=db.states[db.mode];
let historyByMode=[[],[],[]],armed=null,moveFrom=null,busy=false,drag=null,skipClick=0,localOK=true;
const real=id=>id<9?id:s.secret[id-9],name=id=>id<0?'Boş tüp':samples[id]||'Şişe '+('XYZ'[id-9]),bottle=id=>id>8?'b7':id===7?'b5':id===8?'b1':'b'+id;
const historyNow=()=>historyByMode[s.mode];
function remember(){let h=historyNow();h.push(copy(s));if(h.length>30)h.shift()}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{localOK=false}}
function say(msg,k='idea'){$('hint').innerHTML=icon(k)+'<span>'+esc(msg)+'</span>'}
function paper(t,c){
 const dry=t===1?color.Mavi:color.Kırmızı;
 return '<span class="strip" style="--dry:'+dry+';--wet:'+(color[c]||dry)+'"></span>'
}
const isPaper=t=>t===1||t===2;
function glass(r){
 const ink=r&&!isPaper(r.t)?color[r.c]:'#d7eaf693';
 return '<span class="glass">'+photo('g0')+'<span class="liquid" style="--fill:'+ink+'"></span>'+(r&&isPaper(r.t)?paper(r.t,r.c):'')+'</span>'
}
const desc=r=>name(r.id)+' · '+tests[r.t]+' · '+(isPaper(r.t)?'Uç ':'')+r.c;
const btn=(txt,attr,css='')=>'<button type="button" class="'+css+'" '+attr+'>'+txt+'</button>';
function hintDefault(){
 if(s.mode===1&&!s.prepared)return 'İki pembe, iki farklı ayıraç. Aynı ayıraçla ne olur?';
 if(s.mode===2&&!s.logs.length)return 'X, Y ve Z’yi hangi testle ayırabilirsin?';
 if(s.mode===1&&s.prepared)return 'İlk sonuçları sağda görüyorsun. Taze örneklerde ne değişti?';
 if(!s.logs.length)return 'Hangi sıvı asit, hangisi baz? Mor lahanayı tüplere damlat.';
 return 'Önceki tüpü sakla ya da yeni bir test dene.'
}
function plans(c){return [c.plan,...Object.values(c.pending||{})].filter(Boolean)}
function selectPlan(c,t){
 if(c.plan?.t===t)return
 const rest=c.pending??={}
 if(c.plan)rest[c.plan.t]=c.plan
 c.plan=rest[t]||null
 delete rest[t]
}
function pinned11(id,t){
 return s.pinned.filter(r=>r&&r.id===id&&r.t!==t)
}
function tubeMarkup(c,i){
 const r=c.read,p=r?r.plan:c.plan,tag=p?(!r?'Tahmin · '+tests[p.t]:p.repeat?'Tekrar':'İlk fikrim')+' · '+[p.guess==='Henüz bilmiyorum'?'':p.guess,p.expect].filter(Boolean).join(' / '):'';if(c.id===-1)return btn('<span class="sample">'+ABC[i]+' · Boş tüp</span>'+glass(null).replace('class="liquid"','hidden class="liquid"')+'<span class="res empty">Örnek ekle</span>','aria-label="'+ABC[i]+' · Boş tüp" data-drag="slot" data-idx="'+i+'"','slot'+(s.idx===i?' active':''));
 const text=r?'<span>'+tests[r.t]+'</span><strong>'+dot(r.c)+(isPaper(r.t)?'Uç · ':'')+r.c+'</strong>':pinned11(c.id).length?'Taze · Yeni ayıraç seç':'Taze örnek';
 let cap=ABC[i]+' · '+(r?desc(r):name(c.id)+' · Taze örnek')+(tag?' · '+tag:'')
 for(const other of plans(c))if(other!==p)cap+=' · Bekleyen tahmin · '+tests[other.t]+' '+[other.guess,other.expect].filter(Boolean).join(' ')
 return btn('<span class="sample"><b>'+ABC[i]+'</b>'+photo(bottle(c.id))+name(c.id)+'</span>'+glass(r)+'<span class="res '+(!r?'empty':'')+'">'+text+'</span>'+(tag?'<span class="badge '+(p?'':'done')+'">'+tag+'</span>':''),
 'aria-label="'+cap+'" aria-pressed="'+(i===s.idx)+'" data-drag="slot" data-idx="'+i+'"','slot'+(i===s.idx?' active':''))
}
function pinMarkup(r,i){
 return btn(r?glass(r)+'<span>'+name(r.id)+'<small>'+tests[r.t]+'</small><strong>'+dot(r.c)+(isPaper(r.t)?'Uç · ':'')+r.c+'</strong></span>':'<span class="plus">'+icon('plus')+'</span><span>'+(i===0?'Tüpü buraya bırak':'Boş yer')+'</span>',
 'data-idx="'+i+'" data-pin="'+i+'" '+(r?'data-drag="pin" ':'')+'aria-label="'+(r?'Saklanan · '+desc(r):'Tüpü sakla '+(i+1))+'"',r?'full':'')
}
function tools(){
 $('tools').insertAdjacentHTML('afterbegin',tests.map((n,i)=>btn(photo(art[i])+'<span>'+n+'</span>','aria-pressed="false" data-drag="tool" data-idx="'+i+'"')).join('')+'<div class="separator"></div>')
}
function update(){
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===s.mode));
 const shelf=s.mode===2&&!known?[9,10,11]:samples.map((_,i)=>i);
 $('shelf').classList.toggle('secret',s.mode===2&&!known);
 $('shelfName').textContent=s.mode!==2?'Örnekler':known?'Karşılaştır':'Şişeler';
 $('sources').innerHTML=shelf.map(id=>btn(photo(bottle(id))+'<span>'+name(id)+'</span>','data-drag="source" data-idx="'+id+'" aria-pressed="false"')).join('');
 $('switchShelf').hidden=$('make').hidden=s.mode!==2;
 $('switchShelf').textContent=known?'X • Y • Z':'Örnekler';
 $('slots').classList.toggle('many',s.tubes.length>3);
 $('slots').classList.toggle('five',s.tubes.length===5);

 $('slots').innerHTML=s.tubes.map(tubeMarkup).join('');
 $('kept').innerHTML=s.pinned.map((x,i)=>x?pinMarkup(x,i):'').join('');$('archive').classList.toggle('filled',s.pinned.some(Boolean));$('moreTube').disabled=s.tubes.length>=5;
 $('cnt').textContent=s.logs.length;
 $('undo').disabled=!historyNow().length;
 $('special').hidden=s.mode===0||s.mode===1&&s.prepared;
 $('special').textContent=s.mode===1?'İkisini sakla':s.revealed?'Etiketler':'Karar ver';
 $('stash').disabled=!s.tubes[s.idx].read;
 mark();save()
}
function mark(){
 all('[data-drag]').forEach(b=>{
  const {drag:k,idx:i}=b.dataset;
  if(k==='slot'){
   b.classList.toggle('active',+i===s.idx);b.setAttribute('aria-pressed',+i===s.idx);
   b.classList.toggle('chosen',moveFrom===+i);
  }else{
   let yes=armed?.kind===k&&armed.idx===+i;
   b.classList.toggle('armed',yes);b.setAttribute('aria-pressed',yes)
  }
 });
 $('table').classList.toggle('placing',!!armed||moveFrom!==null||!!drag?.moving);
 $('stash').disabled=!s.tubes[s.idx].read;
}
function clearChoice(){armed=null;moveFrom=null;mark()}
function resetMode(m){
 if(busy)return;known=false; $('app').classList.toggle('dye',m===3);if(m===3){showFabric();return}
 clearChoice();db.mode=m;s=db.states[m];update();say(hintDefault());
}
function freshRound(){
 const m=s.mode;
 if(s.logs.some(x=>!x.preset)||s.decisions.length||s.conclusion||s.changed||s.notes.why||s.tubes.some(c=>plans(c).length))db.older.unshift(copy(s));
 db.older.length=Math.min(30,db.older.length);
 db.states[m]=setup(m,s.seq+1);historyByMode[m]=[];$('sheet').close();resetMode(m);
}
function undo(){
 if(fabricMode()){undoFabric();return}if(busy||!historyNow().length)return;
 const logs=s.logs.slice(),decisions=s.decisions.slice(),notes=s.notes,conclusion=s.conclusion,changed=s.changed;
 s=historyNow().pop();db.states[s.mode]=s;Object.assign(s,{logs,decisions,notes,conclusion,changed})
 for(const c of s.tubes){
   const done=p=>p?.planId&&logs.some(x=>x.plan?.planId===p.planId)
   if(done(c.plan))c.plan=null
   for(const t in c.pending)if(done(c.pending[t]))delete c.pending[t]
 }
 clearChoice();update();say('Tezgâh geri alındı. Yaptığın gözlemler defterde duruyor.')
}
function open(title,html){
 if(busy)return;
 clearChoice();$('heading').textContent=title;$('panel').innerHTML=html;
 if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0
}
function close(){$('sheet').close()}
function feedback(r){
 const p=r.plan;if(p)return judge(p,r,s.logs);
 if(s.mode!==1&&s.logs.some(v=>v.id!==r.id&&v.t!==r.t&&v.c===r.c&&isPaper(v.t)===isPaper(r.t)))return 'Aynı renk, farklı ayıraçlar. İkisi için hangi testi seçersin?';
 if(isPaper(r.t)&&r.c===(r.t===1?'Mavi':'Kırmızı'))return 'Kâğıdın ucu değişmedi. Bu gözlem tek başına yeterli mi?';
 if(r.t===3&&r.c==='Renksiz')return 'Renksiz kaldı. Başka hangi sıvı aynı sonucu verir?';
 if(s.mode===1&&s.prepared&&(r.id===0||r.id===2)){
  const a=s.tubes.find(c=>c.id===0)?.read,b=s.tubes.find(c=>c.id===2)?.read;
  if(a&&b&&a.t===b.t)return 'İki örneği de aynı ayıraçla sınadın. İlk iki pembeyi nasıl açıklarsın?'
 }
 if(s.mode===2)return 'Gözlemini bir başka şişeyle karşılaştır. Hangi olasılıkları eledin?';
 return ABC[r.i]+' · '+tests[r.t]+' ile '+(isPaper(r.t)?'kâğıdın ucu ':'sıvı ')+r.c.toLocaleLowerCase('tr')+'.'
}
const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
async function motion(node,keyframes,ms,ease='ease-in-out'){
 if(reduce||!node?.animate)return;
 await node.animate(keyframes,{duration:ms,easing:ease,fill:'forwards'}).finished.catch(()=>{})
}
let audio;
function note(hz){
 try{
 if(get('twin.renk.silent',false))return;
 audio=audio||new (window.AudioContext||window.webkitAudioContext)();
 if(audio.state==='suspended')audio.resume();
 let osc=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime;
 osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(hz*1.65,at+.075);
 g.gain.setValueAtTime(.034,at);g.gain.exponentialRampToValueAtTime(.0001,at+.15);
 osc.connect(g);g.connect(audio.destination);osc.start();osc.stop(at+.17)
 }catch{}
}
async function run(i,t,dipped=false){
 if(busy)return;
 let c=s.tubes[i],a=plans(c).find(p=>p.t===t)||null;if(c.id===-1){say('Boş tüpe önce raftan bir örnek bırak.');return}if(a){a.repeat=s.logs.some(x=>x.id===c.id&&x.t===t);a.planId??=Date.now()+"-"+Math.random()}
 remember();busy=true;clearChoice();s.idx=i;
 const r={id:c.id,i,t,c:results[real(c.id)][t],plan:a};
 try{
 if(c.read){
  say(name(c.id)+' için temiz tüpe taze örnek alınıyor.','copy');
  await motion(all('.slot .glass')[i],[{opacity:1},{transform:'translate(-50%,-30%)',opacity:0}],290);
  c.read=null;update();await motion(all('.slot .glass')[i],[{opacity:0},{opacity:1}],230)
 }
 const box=all('.slot .glass')[i],liquid=box.querySelector('.liquid');
 box.closest('.slot').classList.add('track');
 const old=box.closest('.slot').querySelector('.badge');if(old)old.hidden=true;
 if(isPaper(t)){
  say('Kâğıdın sıvıya değen ucunu izle.','hand');
  box.insertAdjacentHTML('beforeend',paper(t));let strip=box.lastElementChild;
  if(!dipped)await motion(strip,[{transform:'translateY(-92%) rotate(9deg)'},{transform:'translateY(0) rotate(-4deg)'}],580);
  strip.style.setProperty('--wet',color[r.c]);note(450);if(!reduce)await wait(290)
 }else{
  say('Damlanın sıvıya karışmasını izle.','hand');
  const pip=document.createElement('img');pip.src=pics[t===0?'g1':'g2'];pip.className='pipette';box.append(pip);
  await motion(pip,[{transform:'translate(-78%,-55%) rotate(14deg)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],260);
  const d=document.createElement('span');d.className='drop';d.style.setProperty('--fill',t===0?'#7f1a78':'#baeafa');box.append(d);
  await motion(d,[{top:'0%'},{top:'53%'}],325,'ease-in');d.remove();pip.remove();note(610);
  if(r.c!=='Renksiz'){
   liquid.insertAdjacentHTML('beforeend','<i class="bloom" style="--fill:'+color[r.c]+'"></i>');
   await motion(liquid,[{backgroundColor:'#d7eaf693'},{backgroundColor:color[r.c]}],850)
  }
 }
 c.read=r;if(a){if(c.plan===a)c.plan=null;else delete c.pending[t]}s.logs.push(r);
 }finally{busy=false;update()}
 const first=pinned11(r.id,r.t).at(-1)
 say((first?tests[first.t]+' · '+first.c+' / '+tests[r.t]+' · '+r.c+'. ':'')+feedback(r));focusSlot(i)
}
function focusSlot(i){all('.slot')[i].focus({preventScroll:true})}
async function pour(i,id,confirmed=false){
 if(busy)return
 const old=s.tubes[i],same=old.id===id
 if(!same&&!confirmed&&plans(old).length)return ask('Örnek değişsin mi?','Bu tüpteki bekleyen tahminler silinecek.','Örneği değiştir',()=>pour(i,id,true))
 remember();clearChoice();s.idx=i;s.tubes[i]=same?{...old,read:null}:blank(id);busy=true;update();
 const g=all('.slot .glass')[i],liquid=g.querySelector('.liquid');
 g.closest('.slot').classList.add('track');const vial=document.createElement('img');vial.src=pics.g2;vial.className='pipette';g.append(vial);
 try{
  liquid.style.transformOrigin='center bottom';liquid.style.transform='scaleY(0)';
  await motion(vial,[{transform:'translate(-95%,-20%) rotate(8deg)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],240);
  const stream=document.createElement('span');stream.style.cssText='position:absolute;left:47%;top:-2%;height:95%;width:6%;background:linear-gradient(to right,#789da6,#f1ffff,#99aabb);border-radius:100%;transform-origin:top;z-index:2';g.append(stream);
  await motion(stream,[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],140);
  await Promise.all([motion(stream,[{transform:'scaleY(1)'},{transform:'scaleY(.6)'}],325),motion(liquid,[{transform:'scaleY(.01)'},{transform:'scaleY(1)'}],325)]);note(390)
 }finally{busy=false;update()}
 say(ABC[i]+' · '+name(id)+' hazır. Hangi ayıracı deneyeceksin?');focusSlot(i)
}
function pin(i,j=s.pinned.indexOf(null)){
 const r=s.tubes[i].read;if(!r){say('Önce bu tüpte bir test yap.');return}
 if(j===-1){say('Tüplük dolu. Değiştireceğin yere tüpü bırak.');return}
 function place(){
  remember();s.pinned[j]=copy(r);s.tubes[i].read=null;s.idx=i;
  clearChoice();update();note(480);say('Tüpü sakladın. '+ABC[i]+' konumunda aynı maddeden taze örnek var.','pin')
 }
 if(s.pinned[j])ask('Tüp değişsin mi?',desc(s.pinned[j])+' defterde kalacak.','Yerine koy',place);else place()
}
function swap(i,j){
 if(i===j){clearChoice();return}
 remember();[s.tubes[i],s.tubes[j]]=[s.tubes[j],s.tubes[i]];s.idx=j;clearChoice();update();note(520);
 say(ABC[i]+' ve '+ABC[j]+' yer değiştirdi.');focusSlot(j)
}
function ask(title,info,yes,action){
 open(title,'<p>'+esc(info)+'</p><div class="row">'+btn('Vazgeç','id="no"')+btn(yes,'id="yes"','primary')+'</div>');
 $('yes').onclick=()=>{close();action()};$('no').onclick=close
}
function chooseSource(k,i){
 if(k==='slot'){
  if(armed){const item=armed;clearChoice();applyTo(item,i);return}
  if(moveFrom!==null&&moveFrom!==i){swap(moveFrom,i);return}
  s.idx=i;moveFrom=moveFrom===i?null:i;mark();save();
  const c=s.tubes[i];
  say(moveFrom===null?hintDefault():name(c.id)+' seçildi. Ayıraç seç ya da başka bir tüple yer değiştir.','hand');return
 }
 if(k==='pin'&&!s.pinned[i]){pin(s.idx,i);return}
 if(k==='pin'){pinMenu(i);return}
 if(moveFrom!==null){const dest=moveFrom;clearChoice();applyTo({kind:k,idx:i},dest);return}
 const repeated=armed?.kind===k&&armed.idx===i;clearChoice();
 if(!repeated)armed={kind:k,idx:i};mark();
 say(repeated?hintDefault():(k==='tool'?tests[i]:name(i))+' seçildi. Bir tüpe dokun.','hand')
}
function applyTo(item,i){
 if(item.kind==='slot')swap(item.idx,i);
 else if(item.kind==='tool')run(i,item.idx);
 else pour(i,item.kind==='pin'?s.pinned[item.idx].id:item.idx)
}
const hit=(x,y)=>document.elementFromPoint(x,y)?.closest('.slot,[data-pin],#archive');
const cleanDrag=()=>{all('.aim').forEach(b=>b.classList.remove('aim'));$('ghost').hidden=true;$('ghost').replaceChildren();drag=null;mark()};
$('app').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-drag]');if(!b||busy||drag||e.button!==0)return;
 drag={kind:b.dataset.drag,idx:+b.dataset.idx,x:e.clientX,y:e.clientY,id:e.pointerId,button:b};
 b.setPointerCapture(e.pointerId)
});
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moving&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
 const g=$('ghost'),{idx:i,kind:k}=drag;
 if(!drag.moving){
  drag.moving=true;clearChoice();mark();g.hidden=false;
  const r=k==='pin'?s.pinned[i]:s.tubes[i]?.read;
  g.classList.toggle('dip',k==='tool'&&isPaper(i));g.classList.toggle('pip',k==='tool'&&!isPaper(i));const art=k==='tool'?(isPaper(i)?paper(i):photo(i===0?'g1':'g2')):k==='source'?photo(bottle(i)):glass(r);
  g.innerHTML=art+'<small>'+esc(k==='tool'?tests[i]:k==='source'?name(i):k==='pin'?name(r.id):name(s.tubes[i].id))+'</small>'
 }
 g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';
 all('.aim').forEach(n=>n.classList.remove('aim'));let over=hit(e.clientX,e.clientY);over?.classList.add('aim');if(k==='tool'&&isPaper(i)){const tip=g.querySelector('.strip');let liq=over?.querySelector('.liquid:not([hidden])');let id=+(over?.dataset?.idx),c=s.tubes[id];const b=liq?.getBoundingClientRect();const wet=(drag.immersed===undefined||drag.immersed===id)&&b&&c&&!c.read&&Math.abs(e.clientX-b.left-b.width/2)<b.width*.74&&e.clientY>=b.top&&e.clientY<=b.bottom+12;if(wet){drag.immersed=id;tip.style.setProperty('--wet',color[results[real(c.id)][i]]);tip.style.setProperty('--depth',Math.max(3,Math.min(52,(e.clientY-b.top)/tip.offsetHeight*100))+'%')}else if(drag.immersed===undefined)tip.style.setProperty('--depth','0%')}
},{passive:true});
window.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,target=hit(e.clientX,e.clientY);cleanDrag();
 if(!d.moving||busy)return;
 skipClick=Date.now()+320;
 if(d.kind==='tool'&&d.immersed!==undefined)run(d.immersed,d.idx,true);else if(target?.classList.contains('slot')){const slot=+target.dataset.idx;if(d.kind==='tool'&&isPaper(d.idx)&&d.immersed===slot){run(slot,d.idx,true)}else applyTo(d,slot)}
 else if(d.kind==='slot'&&target)pin(d.idx,target.hasAttribute('data-pin')?+target.dataset.pin:undefined);
 else if(d.kind==='tool'&&d.immersed!==undefined)run(d.immersed,d.idx,true);else say('Tüpe bırak veya önce araca, sonra tüpe dokun.','hand')
});
window.addEventListener('pointercancel',cleanDrag);
$('app').addEventListener('click',e=>{
 const b=e.target.closest('[data-drag],[data-pin]');
 if(!b||busy||drag||e.detail&&Date.now()<skipClick)return;
 chooseSource(b.dataset.drag||'pin',+b.dataset.idx)
});
$('app').addEventListener('click',e=>{if(busy||drag||e.detail&&Date.now()<skipClick)e.stopImmediatePropagation()},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('sheet').open&&!busy){cleanDrag();clearChoice();say(hintDefault())}
});
function pinMenu(j){
 const r=s.pinned[j];
 open('Saklanan tüp','<p>'+desc(r)+'</p><p>Aynı maddeden hangi tüpe taze örnek alalım?</p><div class="row">'+s.tubes.map((c,i)=>btn(ABC[i]+' · '+name(c.id),'data-fill="'+i+'"')).join('')+'</div>'+btn('Raftan kaldır · Defterde kalsın','id="unpin"'));
 all('[data-fill]').forEach(b=>b.onclick=()=>{close();pour(+b.dataset.fill,r.id)});
 $('unpin').onclick=()=>{close();remember();s.pinned[j]=null;update();say('Tüplükte bir yer açıldı.')};
}
function freshMenu(){
 const i=s.idx,c=s.tubes[i];if(c.id<0){say('Tüpe bir şişe sürükle.');return}
 open('Taze örnek','<p>Seçili tüp <b>'+ABC[i]+' · '+name(c.id)+'</b>. Her test için ayrı, temiz bir tüp kullanılır. Eski sonuçlar defterde kalır.</p><div class="row">'+btn('Yalnız '+ABC[i]+' tüpünü yenile','id="newOne"')+btn('Tümüne paylaştır','id="triplicate"','primary')+'</div><h3>Tüpün yerini değiştir</h3><div class="row">'+s.tubes.map((v,j)=>i!==j?btn(ABC[j]+' ile değiştir','data-switch="'+j+'"'):'').join('')+'</div>'+btn('Yeni tur başlat','id="newRound"'));
 $('newOne').onclick=()=>{close();pour(i,c.id)};
 $('triplicate').onclick=()=>{
  close()
  function fill(){remember();s.tubes=s.tubes.map(old=>old.id===c.id?{...old,read:null}:blank(c.id));update();say('Her tüpte '+name(c.id)+' var. Ayıraçları karşılaştırabilirsin.')}
  if(s.tubes.some(old=>old.id!==c.id&&plans(old).length))ask('Örnekler değişsin mi?','Değişen örneklerin bekleyen tahminleri silinecek.','Devam et',fill)
  else fill()
 };
 all('[data-switch]').forEach(b=>b.onclick=()=>{close();swap(i,+b.dataset.switch)});
 $('newRound').onclick=requestReset
}
function twoPink(){
 const pair=[[0,0],[2,3]].map(([id,t])=>s.tubes.find(c=>c.id===id&&c.read?.t===t));
 if(pair.some(c=>!c)||s.pinned.filter(Boolean).length>1){
  ask('İki pembeyi yeniden kur','Sirke ve sabun çözeltisiyle ilk düzenek yeniden kurulacak. Önceki gözlemlerin defterde kalır.','Yeniden kur',freshRound);return
 }
 remember();
 for(const c of pair){
  s.pinned[s.pinned.indexOf(null)]=copy(c.read);c.read=null
 }
 s.prepared=true;clearChoice();update();say('İlk iki pembe sağda. Sirke ve sabun çözeltisine aynı ayıracı uygula.');note(490)
}
const input=(id,label,value,placeholder='')=>'<label>'+label+'<textarea id="'+id+'" rows="2" maxlength="420" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></label>';
const choice=(id,label,arr,i)=>'<label>'+label+'<select id="'+id+'">'+arr.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const guesses=['Henüz bilmiyorum','Asit','Nötr','Baz','Kanıt yetmiyor'];
const responses=t=>['Renk seçmedim',...new Set(results.map(r=>r[t]))];
function groupButtons(i,k){return guesses.slice(1,4).map((g,j)=>btn(g,'data-bottle="'+i+'" data-answer="'+(j+1)+'" aria-pressed="'+(k===j+1)+'"',k===j+1?'selected':'')).join('')}
function prediction(i,t){
 const j=t??0
 for(const c of s.tubes)selectPlan(c,j)
 open('Tahminim','<p>'+tests[j]+' ile ne görmeyi bekliyorsun?</p>'+s.tubes.map((c,k)=>c.id<0?'':'<section class="choice87"><b>'+ABC[k]+' · '+name(c.id)+'</b>'+groupButtons(k,c.plan?.t===j?guesses.indexOf(c.plan.guess):-1)+'<label>Beklediğim renk <select data-expect="'+k+'"><option value="">Seç</option>'+[...new Set(results.map(r=>r[j]))].sort().map(x=>'<option '+(c.plan?.t===j&&c.plan.expect===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>İlk fikrim ve gerekçem<textarea data-idea="'+k+'" maxlength="360">'+esc(c.plan?.t===j?c.plan.why||'':'')+'</textarea></label></section>').join('')+btn('Tezgâha dön','id="return87"','primary'))
 $('return87').onclick=()=>{close();update()}
 all('[data-idea]').forEach(field=>field.oninput=()=>{
  const k=+field.dataset.idea,c=s.tubes[k]
  if(c.plan?.t!==j)c.plan={t:j,repeat:s.logs.some(r=>r.id===c.id&&r.t===j),guess:guesses[0],expect:''}
  c.plan.why=field.value;s.idx=k;armed={kind:'tool',idx:j};save()
 })
 all('[data-expect]').forEach(field=>field.onchange=()=>{
  remember();const k=+field.dataset.expect,c=s.tubes[k]
  c.plan={t:j,repeat:s.logs.some(r=>r.id===c.id&&r.t===j),guess:c.plan?.t===j?c.plan.guess:guesses[0],expect:field.value,why:c.plan?.t===j?c.plan.why||'':''}
  s.idx=k;armed={kind:'tool',idx:j};update();save()
 })
 all('[data-bottle]').forEach(b=>b.onclick=()=>{
  remember();const k=+b.dataset.bottle,c=s.tubes[k]
  c.plan=c.plan?.t===j&&c.plan.guess===guesses[b.dataset.answer]&&!c.plan.expect&&!c.plan.why?null:{t:j,repeat:s.logs.some(r=>r.id===c.id&&r.t===j),guess:guesses[b.dataset.answer],expect:c.plan?.t===j?c.plan.expect:'',why:c.plan?.t===j?c.plan.why||'':''}
  s.idx=k;armed={kind:'tool',idx:j};update();save()
  b.parentElement.querySelectorAll('button').forEach(x=>{const on=x===b&&!!c.plan;x.classList.toggle('selected',on);x.setAttribute('aria-pressed',on)})
 })
}
function table(rows){
 const ids=[...new Set(rows.map(r=>r.id))].sort((a,b)=>a-b);
 if(!ids.length)return '<p>Henüz gözlem yok. Önce bir ayıracı tüpe bırak.</p>';
 return '<table><thead><tr><th>Örnek</th>'+tests.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+ids.map(id=>'<tr><td>'+name(id)+'</td>'+tests.map((t,j)=>{
  const r=rows.find(v=>v.id===id&&v.t===j);
  return '<td>'+(r?sw(r.c):'—')+'</td>'
 }).join('')+'</tr>').join('')+'</tbody></table><small>Turnusolda kâğıdın ıslak ucu, diğer ayıraçlarda sıvının rengi gösterilir. Çizgi henüz denenmemiş bir testi gösterir.</small>'
}
function records(r){
 return r.logs.slice().reverse().map(x=>'<div class="record"><strong>'+ABC[x.i]+' · '+name(x.id)+' · '+tests[x.t]+'</strong> '+sw(x.c)+(x.preset?' <small>Hazır düzenek</small>':'')+(x.plan?'<p>'+(x.plan.repeat?'Tekrar':'İlk tahminim')+' · '+esc(x.plan.guess)+' '+esc(x.plan.expect)+'<br>'+esc(x.plan.why)+'<br>'+esc(judge(x.plan,x,r.logs.slice(0,r.logs.indexOf(x)+1)))+'</p>':'')+'</div>').join('')
}
function explain(id){return candidates(s.logs,id)}
function verdict(id,g){
 const options=explain(id),possible=[...new Set(options.map(i=>classes[i]))];
 if(!s.logs.some(a=>a.id===id))return 'Bu şişe için henüz gözlem yok.';
 if(g==='Kanıt yetmiyor'||g==='Henüz bilmiyorum')return possible.length>1?'Birden çok sınıf bu gözlemlerle uyumlu. Hangi ayıraç onları ayırır?':'Seçili örnekler arasında tek sınıf kaldı. Aynı sonucu veren başka bir madde var mı?';
 if(!possible.includes(g))return 'Tahminin gözlemlerle uyuşmuyor. Aynı ayıracı bilinen bir örnekte dene.';
 return possible.length===1?'Sınıf tahminin gözlemlerle uyumlu. '+(options.length>1?'Birden fazla madde aynı sonuçları verebilir.':'Bu sonuç yalnızca tezgâhtaki örnekler için geçerli.'):'Bu tahmin mümkün. Başka sınıflar da aynı gözlemi verebilir.'
}
function review(){open('Kanıtlar · '+names[s.mode],table(s.logs)+btn('Tezgâha dön','id="backLab"'));$('backLab').onclick=close}
function newSet(ids){
 if(s.mode!==2)return;
 if(s.logs.length||s.tubes.some(x=>plans(x).length))db.older.unshift(copy(s));
 db.older.length=Math.min(30,db.older.length);
 const fresh=setup(2,s.seq+1);fresh.secret=ids.slice();fresh.custom=true;
 db.states[2]=s=fresh;historyByMode[2]=[];close();resetMode(2);
 say('Sıra arkadaşında. Aynı ayıracı üçüne de dene.')
}
function prepare(){
 const draft=[null,null,null];let idx=0;
 open('Arkadaşına hazırla','<p>Arkadaşın bakmasın. Üç şişeyi doldur. Aynı örneği iki kez de seçebilirsin.</p><div id="target" class="row"></div><div class="choices">'+samples.map((n,i)=>btn(photo(bottle(i))+n,'data-option="'+i+'"')).join('')+'</div><button id="cover" class="primary" disabled>Şişeleri kapat</button>');
 function draw(){
  $('target').innerHTML=draft.map((id,i)=>btn('XYZ'[i]+' · '+(id===null?'Seç':name(id)),'data-jar="'+i+'"',idx===i?'selected':'')).join('');
  all('[data-jar]').forEach(b=>b.onclick=()=>{idx=+b.dataset.jar;draw()});
  $('cover').disabled=draft.includes(null)
 }
 draw();all('[data-option]').forEach(b=>b.onclick=()=>{draft[idx]=+b.dataset.option;idx=draft.includes(null)?draft.indexOf(null):(idx+1)%3;draw()});
 $('cover').onclick=()=>{
  open('Sıra arkadaşında','<div class="row">'+[0,1,2].map(i=>'<div class="jar">'+photo('b7')+'XYZ'[i]+'</div>').join('')+'</div><p>Şişeler kapalı. Tahtayı arkadaşına bırak. Sıvılar aynı da olabilir. Hangi testi önce deneyecek?</p>'+btn('Deneye başla','id="hand"','primary'));
  $('hand').onclick=()=>newSet(draft)
 }
}
function drawMystery(){
 const ids=[9,10,11];
 if(s.revealed){showLabels();return}
 open('Şişelerin kanıtları',table(s.logs.filter(r=>r.id>=9))+'<div class="row">'+ids.map((id,j)=>'<section class="choice87"><b>'+name(id)+'</b>'+groupButtons(j,s.notes[j]||0)+'</section>').join('')+'</div>'+btn('Kanıtımla karşılaştır','id="assess"','primary')+'<div id="feedback" class="callout" hidden></div><div id="reveal"></div>'+btn('Tezgâha dön','id="again"'));
 $('again').onclick=close;
 all('[data-bottle]').forEach(b=>b.onclick=()=>{
  s.notes[b.dataset.bottle]=+b.dataset.answer;save();$('feedback').hidden=true;$('reveal').innerHTML=''
  b.parentElement.querySelectorAll('button').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b)})
 })
 $('assess').onclick=()=>{
  const out=$('feedback');let ok=true;const lines=[];
  for(let j=0;j<ids.length;j++){
    const id=ids[j],g=guesses[s.notes[j]||0],possible=groups(s.logs,id),tried=s.logs.filter(r=>r.id===id),pass=tried.length&&possible.length===1&&g===possible[0];
    if(!pass)ok=false;
    let reply=!tried.length?'Henüz gözlem yok.':possible.length>1?'Tek sınıfa inemedik. Başka bir ayıraç dene.':g==='Henüz bilmiyorum'||g==='Kanıt yetmiyor'?'Bu rafta tek sınıf kaldı. Hangisi?':pass?'Gözlemlerle uyumlu.':'Tahmininle çelişen sonucu bul.';
    const used=[...new Set(tried.map(r=>r.t))]
    if(tried.length&&possible.length>1){
      const options=candidates(s.logs,id)
      const next=tests.findIndex((_,t)=>!used.includes(t)&&new Set(options.map(i=>results[i][t])).size>1)
      if(next>=0)reply='Birden çok sınıf mümkün. '+tests[next]+' ile hangi renkleri ayırabilirsin?'
    }
    const evidence=used.map(t=>tests[t]+' → '+tried.find(r=>r.t===t).c).join(' · ')
    lines.push(name(id)+' · '+reply+(evidence?'\n'+evidence:''));
    if(tried.length)s.decisions.push({id,g,val:reply,why:s.notes.why||'',count:s.logs.length});
  }
  out.hidden=false;out.textContent=lines.join('\n');save();
  $('reveal').innerHTML=ok?btn('Şişelerin etiketlerini aç','id="unlock"','primary'):'';
  if(ok)$('unlock').onclick=()=>{s.revealed=true;save();$('special').textContent='Etiketler';showLabels()};
  $('again').scrollIntoView({block:'nearest'})
 }
}
function showLabels(){
 open('Şişelerin etiketleri',[9,10,11].map(id=>'<div class="record"><h3>'+name(id)+' · '+name(real(id))+' · '+classes[real(id)]+'</h3><p>Gözlemlerine uyan örnekler · '+explain(id).map(name).join(', ')+'</p></div>').join('')+'<p>Etiketi hazırlayan kişi maddeyi biliyor. Ayıraç tek başına adını kanıtlamaz.</p>'+btn('Arkadaşına hazırla','id="newFriend"','primary')+btn('Yeni rastgele tur','id="nextRandom"'));
 $('newFriend').onclick=prepare;$('nextRandom').onclick=freshRound
}

function report(r){
 const pending=(r.tubes||[]).map((c,i)=>plans(c).map(p=>{
   if(!p||c.id<0)return ''
   return '<p>'+ABC[i]+' · '+esc(name(c.id))+' · '+esc(tests[p.t]||'')+' · '+esc([p.guess,p.expect,p.why].filter(Boolean).join(' / '))+'</p>'
 }).join('')).join('')
 return '<h3>'+names[r.mode]+' · Tur '+r.seq+'</h3>'+(pending?'<h4>Henüz sınamadım</h4>'+pending:'')+table(r.logs)+
 (r.conclusion?'<div class="callout">'+esc(r.conclusion)+'\n'+esc(r.changed)+'</div>':r.changed?'<p>'+esc(r.changed)+'</p>':'')+
 (r.decisions.length?'<details><summary>Çıkarımlarım ('+r.decisions.length+')</summary>'+r.decisions.slice().reverse().map(d=>'<div class="record">'+name(d.id)+' · '+esc(d.g)+'<p>'+d.count+' gözlem sonrası · '+esc(d.why)+'</p><p>'+esc(d.review)+'</p><p>'+esc(d.val)+'</p></div>').join('')+'</details>':'')+records(r)
}
function journal(){
 const past=get('twin.renk.workbench.2',{});const old=get('renk47',{}),legacy=Array.isArray(old.log)?old.log.flat().filter(Boolean):[];
 const archived=[...db.states.filter(r=>r.mode!==s.mode&&r.logs.length),...db.older];
 open('Defterim',report(s)+'<small>'+(localOK?'Kayıtlar bu tarayıcıda tutulur. Son 30 tamamlanmış tur ayrıca saklanır.':'Tarayıcı kayıt izni vermedi. Gözlemler yalnızca bu oturumda kalacak.')+'</small>'+
 (archived.length?'<h3>Diğer düzenekler ve önceki turlar</h3>'+archived.map((r,i)=>'<details data-past="'+i+'"><summary>'+names[r.mode]+' · Tur '+r.seq+' · '+r.logs.length+' gözlem</summary><section></section></details>').join(''):'')+
 (past.states?.some(x=>x.logs?.length)?'<details><summary>Önceki tezgâh · V66</summary>'+[...past.states,...past.older].map(r=>r.logs.map(x=>'<p>'+esc(x.id<7?name(x.id):'Şişe '+'XYZ'[x.id-7])+' · '+esc(tests[x.t])+' · '+esc(x.c)+'</p>').join('')).join('')+'</details>':'')+
 (legacy.length?'<details><summary>Eski sürümün gözlemleri</summary>'+legacy.map(r=>'<p>'+esc(r.name)+' · '+esc(tests[r.test])+' · '+esc(r.color)+'</p>').join('')+'</details>':'')+btn('Bu turun kanıtlarını incele','id="goEvidence"','primary'));
 all('[data-past]').forEach(d=>d.ontoggle=()=>{if(d.open)d.querySelector('section').innerHTML=report(archived[+d.dataset.past])});
 $('goEvidence').onclick=review
}
const limits="Renkler yaklaşık ve yalnız bu sanal sulu örnekler için geçerli. Oda sıcaklığında saf su ile saf sodyum klorür çözeltisi nötr kabul edilir. Şampuan A asidik, B nötr seçilmiştir. Karbonat çözeltisi örneği hafif bazik, sabun ve çamaşır sodası çözeltileri daha baziktir. Turnusolun ara tonu tek başına sınıfı belirlemez. Fenolftalein hafif bazda renksiz kalabilir. Formül, derişim ve özüt rengi etkiler. Sıvılar berrak gösterilir. Kesin pH ve madde kimliği çıkarılamaz. Her test ayrı tüpte yapılır. Kumaştaki son iz önceki izin üzerine çizilir, karışım modellenmez.";
const lesson={"id":"ayirac","title":"Renk Dedektifi","name":"Ayıraçlarla asit ve bazları belirleme","code":"FB.8.5.6","minutes":8,"lead":"İki tüp de pembe. Aynı ayıraçla tekrar dene, sonra arkadaşına gizemli şişeler hazırla.","question":"Aynı renk her ayıraçta aynı anlama gelir mi?","goal":"Günlük örneklerle ilgili bir fikir kur, gözlemini karşılaştır ve yeni bir örnekte tahminini sına.","steps":["2 dk · Serbest deneyde “Berrak bir sıvı nötrdür” iddiasını tartışın. Bir taze örnek ve ayıraç seçin. Tahminim ile türü ve rengi kaydedin. Aynı ayıracı ayrı bir tüpte saf suya da ekleyin. İki tüpteki renkleri karşılaştırın.","3 dk · İki pembe düzeneğinde ilk gözlemleri saklayın. Aynı ayıracı sirke ve sabun çözeltisinde deneyin. Kanıtlar’da iddia ile gözlemi ayırın. Hangi kanıt ilk fikri değiştirir?","3 dk · Gizemli şişelerde bir öğrenci üç örnek hazırlasın. Diğeri türü tahmin etsin, tek bir testi üçünde de denesin. Sonuçlar aynıysa yeni bir test seçsin. Kararını ve neyi kesin bilemediğini açıklasın."],"evidence":"Kanıtlar bölümünde öğrencinin ilk fikrini, neyi gözlediğini, henüz sınamadığı iddiayı ve fikrini hangi veriyle değiştirdiğini dinle. Defterim bölümünde gözlemleri tur tur karşılaştır.","mis":"Aynı pembe, farklı ayıraçlarda farklı anlama gelebilir. Mavi turnusolun değişmemesi tek başına baz kanıtı değildir. Fenolftalein renksiz kaldığında kesin olarak asit denemez.","kit":"Sanal laboratuvar, ayrı tüpler, dokuz sulu örnek, dört ayıraç ve mor lahana özütlü tişört. Gerçek maddeleri karıştırmayın, koklamayın veya tatmayın.","activity":["Ek deney · Önceki bir gözleme dayanarak mor lahana özütlü kumaşta limon suyunun bırakacağı rengi tahmin et.","Tişört sekmesinde damlat ve desen çiz. Aynı tonu bırakan iki farklı örnek bul. Bu iki maddenin aynı olduğunu söyleyebilir misin?","İki şampuanı ayırmayı dene. Saf su ile tuzlu su için aynı testler yeterli mi? Az önceki çıkarımın her örnek için geçerli mi?"],"result":"Öğrenci yeni örnek için tahminini gerekçelendirir, gözlemini yorumundan ayırır ve kanıtın sınırını söyler.","caption":"Etiketsiz bir sıvı. Sanal örnek için bir ayıraç seç ve renk değişimini karşılaştır. Önce tahminini yaz. Sonra bir koşulu değiştir. Tek bir renk her ayıraçta aynı anlama mı gelir?","proof":[["FB.8.5.6 a","Önerme kur","Bir günlük madde için ön bilgini ve ilk fikrini Tahminim bölümüne yaz."],["FB.8.5.6 b","Önermeleri karşılaştır","“Berrak olan her şey nötrdür” iddiasını, sirke ve suyun aynı ayıraçla verdiği gözlemlerle karşılaştır."],["FB.8.5.6 c","Veriden çıkarım yap","Ayıracı sabit tutarak taze örnekleri karşılaştır."],["FB.8.5.6 ç","Yeni bir durum tahmin et","Daha önce denemediğin madde için testten önce renk tahmini kaydet."],["FB.8.5.6 d","Geçerliği sorgula","Yeni gözlem ilk fikrini destekliyor mu? Başka hangi açıklama kaldı?"]],"science":"Renkler yaklaşık ve yalnız bu sanal sulu örnekler için geçerli. Oda sıcaklığında saf su ile saf sodyum klorür çözeltisi nötr kabul edilir. Şampuan A asidik, B nötr seçilmiştir. Karbonat çözeltisi örneği hafif bazik, sabun ve çamaşır sodası çözeltileri daha baziktir. Turnusolun ara tonu tek başına sınıfı belirlemez. Fenolftalein hafif bazda renksiz kalabilir. Formül, derişim ve özüt rengi etkiler. Sıvılar berrak gösterilir. Kesin pH ve madde kimliği çıkarılamaz. Her test ayrı tüpte yapılır. Kumaştaki son iz önceki izin üzerine çizilir, karışım modellenmez.","reference":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/439"};
function colorChart(back){
 open('Renk rehberi','<p>Bu tezgâhtaki gözlemler için genel karşılaştırma. Mor lahana özütü yakın tonlar verebilir.</p><table><tr><th>Ayıraç</th><th>Asit</th><th>Nötr</th><th>Baz</th></tr>'+[['Pembe veya mor','Mor','Mavi, mavi-yeşil veya yeşil'],['Kırmızı','Mavi','Mavi veya morumsu'],['Kırmızı','Kırmızı','Mavi veya morumsu'],['Renksiz','Renksiz','Pembe veya renksiz']].map((r,i)=>'<tr><td>'+tests[i]+'</td>'+r.map(v=>'<td>'+(color[v]?sw(v):v)+'</td>').join('')+'</tr>').join('')+'</table><p>'+limits+'</p><p>Gerçek çözeltilerde, özellikle nötre yakın koşullarda, turnusolun ara tonları olabilir. Fenolftalein zayıf bazik koşullarda da renksiz kalabilir. Renk tek başına kesin pH veya madde kimliği vermez.</p>'+btn('Geri dön','id="goBack"'));
 $('goBack').onclick=back
}
function manual(){
 open('Deney rehberi','<h3>Gizemli şişeler</h3><p>Arkadaşına hazırla ile X, Y ve Z için örnek seç. Şişeleri kapat ve tahtayı devret. Her birinin sınıfını kanıtla. Gözlemin yetmezse ikinci bir ayıraç dene. Etiketler tek sınıf kaldığında ve kararın uyduğunda açılır.</p><h3>Tişört</h3><p>Mor lahana özütlü kumaşa damlat veya çiz. Oklarla gezin, boşlukla iz bırak. Aynı tona dönüşen iki farklı madde bul. Her iz ayrı bir denemeyi temsil eder.</p>'+'<h3>Bir şişe, üç deneme</h3><p>Soldan bir örneği tüpe sürükle. Taze örnek menüsünden üç tüpe paylaştır. Her birine başka bir ayıraç uygula. Turnusolda yalnızca ıslak uca bak.</p><h3>Deneyi sen kur</h3><p>Tüpü sağa taşıyarak ilk gözlemini sakla. Aynı konuma taze bir pay gelir. Tüpleri birbirinin üzerine bırakarak yer değiştir. Her yeni testte temiz tüp kullanılır. Ayıraçlar karıştırılmaz.</p><p>Dokunarak ya da Tab ve Enter ile önce aracı, ardından tüpü seç. Seçimi Esc ile kaldır. Tüpü seçip Tüpü sakla düğmesini de kullanabilirsin. Yeni tur diğer düzenekleri etkilemez.</p><div class="row">'+btn('Renk rehberi','id="guide"')+btn('Ders planı','id="lesson"','primary')+'</div><p class="callout">Bu bir simülasyon. Gerçek maddeleri tatma, koklama veya karıştırma. Laboratuvarda öğretmeninin güvenlik kurallarına uy.</p>'+btn(get('twin.renk.silent',false)?'Sesi aç':'Sesi kapat','id="sound"'));
 $('sound').onclick=()=>{try{localStorage.setItem('twin.renk.silent',JSON.stringify(!get('twin.renk.silent',false)));manual()}catch{$('sound').textContent='Ayar kaydedilemedi'}};
 $('guide').onclick=()=>colorChart(manual);$('lesson').onclick=teacher
}
function teacher(){
 open('Ders planı · 8 dakika','<h3>'+lesson.code+' · '+lesson.name+'</h3><p>'+lesson.goal+'</p><ol>'+lesson.steps.map(z=>'<li>'+z+'</li>').join('')+'</ol><div class="callout">'+lesson.mis+'</div><p>'+lesson.evidence+'</p><details><summary>Kazanımın beş adımı</summary>'+lesson.proof.map(p=>'<p><b>'+p[1]+'</b> · '+p[2]+'</p>').join('')+'</details><details><summary>Model ve kaynaklar</summary><p>'+lesson.science+'</p><p><a target="_blank" rel="noopener" href="'+lesson.reference+'">MEB · Fen bilimleri</a> · <a target="_blank" rel="noopener" href="https://www.acs.org/education/activities/red-cabbage-indicator.html">ACS · Mor lahana</a> · <a target="_blank" rel="noopener" href="https://web.stanford.edu/~ajspakow/downloads/outreach/ph-teacher-9-30-09.pdf">Stanford · Renkler</a></p></details>'+btn('Deney rehberi','id="returnGuide"'));
 $('returnGuide').onclick=manual
}
const fabricMode=()=>$('app').classList.contains('dye');
const fab=db.fabric||(db.fabric={pen:0,width:21,lines:[],x:.5,y:.47});
const pattern=$('cloth'),ctx=pattern.getContext('2d'),fimg=new Image();
const mask=document.createElement('canvas');mask.width=800;mask.height=720;
let fready=false,stroke=null,fx=null;
fimg.onload=()=>{mask.getContext('2d').drawImage(fimg,0,0,800,720);fready=true;renderFabric()};
fimg.src='shirt67.webp';
function showFabric(){
 clearChoice();all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===3));
 $('inks').innerHTML=[0,3,5,1,8,2,4].map(id=>btn(photo(bottle(id))+'<span>'+name(id)+'</span>','data-ink="'+id+'" aria-pressed="'+(fab.pen===id)+'"')).join('');
 all('[data-ink]').forEach(b=>b.onclick=()=>{fab.pen=+b.dataset.ink;showFabric();$('dyeHint').textContent=name(fab.pen)+' seçildi. Önce küçük bir damla dene.';save()});
 $('width').value=fab.width;renderFabric()
}
function renderFabric(){
 if(!fready)return;
 ctx.clearRect(0,0,800,720);ctx.drawImage(mask,0,0);
 ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#9562d666';ctx.fillRect(0,0,800,720);
 for(const ln of fab.lines){
  const c=color[results[ln.id][0]];
  ctx.beginPath();ctx.lineWidth=ln.w*2;ctx.strokeStyle=c;ctx.lineJoin='round';ctx.lineCap='round';
  ln.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(ln.pts.length===1)ctx.lineTo(ln.pts[0][0]+.2,ln.pts[0][1]);ctx.stroke()
 }
 ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.28;ctx.drawImage(mask,0,0);ctx.globalAlpha=1;
 ctx.globalCompositeOperation='source-over';
 $('cross').style.left=fab.x*100+'%';$('cross').style.top=fab.y*100+'%';
 $('swatches').innerHTML=[...new Set(fab.lines.map(l=>l.id))].map(i=>'<div>'+name(i)+' '+sw(results[i][0])+'</div>').join('')||'<p>Örneği seç, kumaşa dokun veya bir desen çiz.</p>';
 if(fabricMode()){$('cnt').textContent=fab.lines.length;$('undo').disabled=!fab.lines.length}
}
function dye(x,y,begin){
 if(!fready||x<0||y<0||x>=800||y>=720||mask.getContext('2d').getImageData(x,y,1,1).data[3]<165){stroke=null;return}
 fab.x=x/800;fab.y=y/720;
 if(begin||!stroke){
  if(fab.lines.length>=160){$('dyeHint').textContent='Deseni kaydet ve yeni bir tişört aç.';return}
  stroke={id:fab.pen,w:+fab.width,pts:[]};fab.lines.push(stroke);note(595);
  $('dyeHint').textContent=name(fab.pen)+' · '+results[fab.pen][0]+'. Aynı tonu başka hangi örnek verir?'
 }
 const prev=stroke.pts.at(-1);if(prev&&Math.hypot(prev[0]-x,prev[1]-y)<5)return;
 if(stroke.pts.length<450)stroke.pts.push([Math.round(x),Math.round(y)]);
 renderFabric()
}
function markCloth(e,begin){let b=pattern.getBoundingClientRect();dye(800*(e.clientX-b.left)/b.width,720*(e.clientY-b.top)/b.height,begin)}
pattern.onpointerdown=e=>{if(fx!==null||e.button!==0)return;fx=e.pointerId;pattern.setPointerCapture(fx);markCloth(e,true)};
pattern.onpointermove=e=>{if(e.pointerId===fx)markCloth(e,false)};
pattern.onlostpointercapture=pattern.onpointercancel=pattern.onpointerup=e=>{if(e.pointerId===fx){stroke=null;fx=null;save()}};
pattern.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(delta){e.preventDefault();fab.x=Math.min(.98,Math.max(.02,fab.x+.025*delta[0]));fab.y=Math.min(.98,Math.max(.02,fab.y+.025*delta[1]));renderFabric()}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();dye(fab.x*800,fab.y*720,true);stroke=null;save()}
};
$('width').oninput=()=>{fab.width=+$('width').value;save()};
function undoFabric(){fab.lines.pop();renderFabric();$('dyeHint').textContent='Son iz kaldırıldı. Yeni bir örnek dene.';save()}
function clearFabric(){ask('Tişörtü yenile','Deseni saklamak istiyorsan önce indir. Tüplerin korunur.','Temiz tişört',()=>{fab.lines=[];renderFabric();save();$('dyeHint').textContent='Mor lahana özütüne batırılmış kumaş. İlk damla nerede olsun?'})}
$('clearFabric').onclick=clearFabric;
$('export').onclick=()=>{const link=document.createElement('a');link.download='Renk-Dedektifi-Tisort.png';link.href=pattern.toDataURL();link.click()};
function fabricNotes(){open('Desen defterim',$('swatches').innerHTML+'<p>Kumaşın her yeni bölgesi mor lahana özütü içeriyor. Hangi iki sıvı aynı tonu bıraktı? Bu, aynı madde olduklarını gösterir mi?</p><p>Üst üste çizimde son renk gösterilir. Karışım ve kalıcılık modellenmez. Islak kumaştaki tonlar temsilîdir.</p><p>Bu deney sadece ekranda yapılır.</p>')}

const requestReset=()=>fabricMode()?clearFabric():ask('Yeni tur','Yalnızca bu düzenek yenilenecek. Gözlemlerin önceki turlar bölümünde kalır.','Yeni tur başlat',freshRound);
$('close').onclick=close;
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')){const r=$('sheet').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
$('reset').onclick=requestReset;$('help').onclick=manual;$('undo').onclick=undo;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Tarayıcının tam ekran seçeneğini kullanabilirsin.')}};
$('special').onclick=()=>s.mode===1?twoPink():drawMystery();
$('stash').onclick=()=>pin(s.idx);
$('fresh').onclick=freshMenu;$('predict').onclick=()=>prediction(s.idx,armed?.kind==='tool'?armed.idx:undefined);
$('book').onclick=()=>fabricMode()?fabricNotes():journal();$('evidence').onclick=review;
all('[data-mode]').forEach(b=>b.onclick=()=>resetMode(+b.dataset.mode));
for(const id of ['g1','g2']){const preload=new Image();preload.src=pics[id]}
$('make').onclick=prepare;
$('switchShelf').onclick=()=>{clearChoice();known=!known;update()};
$('moreTube').onclick=()=>{if(s.tubes.length<5){clearChoice();remember();s.idx=s.tubes.push(blank(-1))-1;update();say('Şişeyi boş tüpe sürükle.')}};
$('shelfToggle').onclick=()=>{$('work').classList.toggle('collapsed');$('shelfToggle').lastChild.textContent=$('work').classList.contains('collapsed')?'Şişeler':'Rafı gizle'};
$('shelfToggle').lastChild.textContent='Rafı gizle';
$('app').addEventListener('click',e=>{if(e.target.closest('[data-mode]')){$('work').classList.remove('collapsed');$('shelfToggle').lastChild.textContent='Rafı gizle'}},true);
window.readPair11=()=>{
 if(fabricMode())return 'Tişört · '+fab.lines.slice(-2).map(l=>name(l.id)+' · '+results[l.id][0]).join(' / ')
 const c=s.tubes[s.idx]
 if(c.id<0)return ABC[s.idx]+' · Boş tüp'
 const prev=pinned11(c.id,c.read?.t).at(-1)
 return [ABC[s.idx],name(c.id),prev?'Rafta '+tests[prev.t]+' · '+prev.c:'',c.read?tests[c.read.t]+' · '+c.read.c:'Taze örnek'].filter(Boolean).join(' · ')
}
tools();resetMode(db.mode);

const aux87=document.createElement('div');aux87.id='aux87';aux87.hidden=true
const tool87=el87()
function el87(){const e=document.createElement('button');e.textContent='Araçlar';e.className='action';e.onclick=()=>{aux87.hidden=!aux87.hidden;e.setAttribute('aria-expanded',!aux87.hidden)};return e}
$('fresh').before(tool87);$('tools').append(aux87)
for(const id of ['fresh','moreTube','shelfToggle','stash'])aux87.append($(id))
aux87.addEventListener('click',()=>{aux87.hidden=true;tool87.setAttribute('aria-expanded',false)})

})();
