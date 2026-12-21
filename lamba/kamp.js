'use strict'
// Gece Kampı. All representations and hidden comparisons use the same series circuit.
const $=id=>document.getElementById(id), camps=Array.from(document.querySelectorAll('.camp'))
const letters=['A','B'],fields=['question','ind','fix','dep','pred','reason','next']
const options={n:'Pil sayısı',b:'Ampul sayısı',p:'Bir ampulün parlaklığı'}
const kStore='twin-lab-3-lamba'
const sound=k=>globalThis.ses?.(k)
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n}
function img(file){let pic=el('img');pic.draggable=false;pic.alt='';pic.src=file+'.webp';return pic}
function btn(cls,label,fn,txt=''){let n=el('button',cls,txt);n.setAttribute('aria-label',label);n.title=label;n.onclick=fn;return n}
const txt=(id,t)=>$(id).textContent=t
const press=(n,v)=>n.setAttribute('aria-pressed',String(!!v))
const copy=(p=pair)=>p.map(x=>({...x}))
const isPair=v=>Array.isArray(v)&&v.length===2&&v.every(Kamp.ok)
const desc=p=>p.map((d,i)=>letters[i]+' · '+Kamp.setup(d)).join('\n')
let pair=Kamp.initial(),historyStack=[],hidden=false,turn=-1,stamped=null,compare='',tool='',pointer=null
let notes=[],draft=null,durable=true
try{let read=JSON.parse(localStorage.getItem(kStore)||'[]');if(Array.isArray(read))notes=read.filter(x=>x&&typeof x==='object')}catch{durable=false}
const announce=t=>{txt('message',t)}
function hint(){
 if(tool)return hidden?'Şimdi B çadırına dokun.':(tool==='n'?'Pili':'Ampulü')+' takacağın çadıra dokun.'
 if(hidden)return equal()?'Aynı parlaklık! A’yı açıp kontrol et.':Kamp.power(pair[1])?'B’deki bir ampulü A’daki kadar parlak yak.':'B’de elektrik yolu nerede kesildi?'
 if(pair.some(d=>d.gap!=null))return pair.some(d=>d.gap!=null&&d.b>1)?'Boş duy varken diğer ampullere ne oldu?':'Ampulü takmak için boş duya dokun.'
 if(pair.some(d=>!d.n))return 'Pil yokken ışık yanıyor mu? Boş yuvaya pil tak.'
 if(pair.some(d=>!d.on))return 'Anahtarı açtığında hangi çadır etkilendi?'
 if(!historyStack.length&&!stamped)return 'B’ye bir pil sürükle. Hangi kitap daha aydınlık?'
 if(stamped)return 'Önceki ampulle şimdikini karşılaştır.'
 if(Kamp.cause(pair)==='both'&&!equal())return 'İki sayı da farklı. Birini eşitleyip dene.'
 if(Kamp.cause(pair)==='b')return 'Birer ampule bak. Hangisi daha parlak?'
 if(Kamp.cause(pair)==='n')return 'Kitaba dokun. İki sayfayı karşılaştır.'
 if(Kamp.cause(pair)==='both'&&equal())return 'Sayılar farklı. Birer ampulü karşılaştır.'
 return ''
}
function equal(){return Kamp.power(pair[0])>0&&Kamp.power(pair[0])===Kamp.power(pair[1])}
function snap(){historyStack.push({pair:copy(),hidden,turn,stamped:stamped&&copy(stamped)});if(historyStack.length>64)historyStack.shift()}
function act(change,effect,notice=''){
 const same=hidden&&equal()
 snap();change();tool='';sound(effect);draw()
 if(hidden&&equal()&&!same)sound('match')
 if(notice)announce(notice)
}
function deny(msg){tool='';select();announce(msg)}
function install(i,part){
 if(hidden&&!i)return deny('Gizemli çadır kapalı. B’de dene.')
 const d=pair[i]
 if(part==='b'&&d.gap!=null)return act(()=>delete d.gap,'lamp')
 if(d[part]===3)return deny(part==='b'?'Bu çadırda üç duy var. Bir ampule dokunarak sökebilirsin.':'Yuva dolu. Bir pile dokunarak çıkarabilirsin.')
 act(()=>d[part]++,part==='b'?'lamp':'cell')
}
function unscrew(i,k){
 const d=pair[i]
 if(d.gap===k)return install(i,'b')
 if(d.gap!=null)return deny('Önce boş duya ampul tak veya boş duyu kaldır.')
 act(()=>d.gap=k,'glass',d.b===1?'Ampulü geri takmak için boş duya dokun.':'Bir ampulü söktün. Diğerine ne oldu?')
}
function reduce(i){
 const d=pair[i]
 if(d.b<=1||d.gap==null)return
 act(()=>{delete d.gap;d.b--},'switch','Boş duy kalktı. Kablo yeniden birleşti.')
}
function styleLight(node,d){
 // A common transfer function for equal single-lamp powers. The page receives all nearby light.
 node.dataset.glow=Kamp.power(d)?'yes':'no'
 const v=Kamp.light(d),total=Kamp.power(d)*d.b
 const a=total?Math.pow(total/9,.51):0
 const set=(key,value)=>node.style.setProperty('--'+key,String(value))
 set('light',v);set('core',v?Math.min(1,.035+1.13*v):0)
 set('lit',a?Math.min(1,1.52*a):0);set('spill',Math.max(0,(a-.35)*1.38))
 set('paper',a);set('focus','50%')
}
function bulbLook(outer,d,empty=false){
 styleLight(outer,empty?{...d,on:false}:d)
 outer.append(img('sarkit'),el('i','glass'))
 outer.dataset.empty=String(empty)
 return outer
}
const one=d=>bulbLook(el('div','tinyLamp'),d)
function makeCamp(c,i){
 const label=letters[i]+' çadırı'
 const plate=el('div','deck'),pack=el('div','pack'),string=el('div','string'),tag=el('div','idTag')
 const labelN=el('span')
 tag.append(el('b','',letters[i]),labelN)
 const sw=btn('switch',label+' anahtarı',()=>act(()=>pair[i].on=!pair[i].on,'switch'))
 sw.append(el('i','lever'),el('span','','Anahtar'))
 const atlas=btn('atlas',label+' yıldız atlasını büyüt',()=>hidden?announce('Önce A çadırını aç.'):toggleView('atlas'))
 atlas.append(img('atlas'))
 const bridge=btn('bridge','Boş duyu kaldırıp teli birleştir',()=>reduce(i),'Boş duyu kaldır')
 const pin=el('div','stamp')
 plate.append(pack,sw)
 c.append(el('div','sky'),el('div','warm'),el('div','shine'),el('div','floorlight'),tag,string,atlas,bridge,plate,pin)
 c.addEventListener('click',e=>{
  if(!tool||hidden&&!i)return
  e.preventDefault();e.stopPropagation();install(i,tool)
 },true)
 c.addEventListener('keydown',e=>{
  if(tool&&e.target===c&&['Enter',' '].includes(e.key)){e.preventDefault();install(i,tool)}
 })
 return {plate,pack,string,tag,labelN,sw,atlas,bridge,pin}
}
const ui=camps.map(makeCamp)
function refreshCamp(c,i){
 const d=pair[i],name=letters[i],mask=hidden&&i===0
 const {plate,pack,string,labelN,sw,atlas,bridge,pin}=ui[i]
 c.dataset.mask=String(mask?'yes':'no')
 for(const n of [plate,string,atlas])n.hidden=mask
 bridge.hidden=mask||d.b<=1||d.gap==null
 pin.hidden=mask||!stamped||hidden
 if(mask)return
 if(!pin.hidden){
  const prev=stamped[i]
  pin.replaceChildren(el('small','','Önceki'),one(prev),el('b','',prev.n+' pil · '+(prev.b-Number(prev.gap!=null))+' ampul'))
  pin.title=Kamp.setup(prev)
 }
 styleLight(c,d)
 labelN.textContent=d.n+' pil · '+(d.b-Number(d.gap!=null))+' ampul'
 sw.title='Anahtar '+(d.on?'kapalı. Aç.':'açık. Kapat.')
 sw.setAttribute('aria-label',name+' · '+sw.title);press(sw,d.on)
 string.dataset.many=d.b>1?'yes':'no'
 if(string.dataset.state!==d.b+'-'+d.gap){
  string.dataset.state=d.b+'-'+d.gap
  string.replaceChildren()
  for(let k=0;k<d.b;k++){
   const gap=d.gap===k
   const bulb=btn('holder',name+' · '+(k+1)+'. '+(gap?'boş duya ampul tak':'ampulü sök'),()=>unscrew(i,k))
   if(!gap)bindPart(bulb,'b',i,k)
   string.append(bulbLook(bulb,d,gap))
  }
 }
 for(const h of string.children)styleLight(h,d)
 if(pack.dataset.state!==String(d.n)){
  pack.dataset.state=String(d.n);pack.replaceChildren()
  for(let k=0;k<d.n;k++){
   const cell=btn('battery',name+' · '+(k+1)+'. pili çıkar',()=>{
    act(()=>pair[i].n--,'uncell')
   })
   bindPart(cell,'n',i,k);cell.append(img('pil'));pack.append(cell)
  }
  if(d.n<3)pack.append(btn('slot',name+' çadırına pil tak',()=>install(i,'n'),'Pil tak'))
 }
}
function select(){
 for(const key of ['cell','bulb'])press($(key),$(key).dataset.part===tool)
 camps.forEach((c,i)=>{let ready=tool&&(!hidden||i);c.dataset.target=ready?'yes':'no';c.tabIndex=ready?0:-1})
}
function draw(){
 const focus=document.activeElement
 const old=ui.map(x=>[x.string,x.pack].map(n=>[n,Array.from(n.children).indexOf(focus)]))
 camps.forEach(refreshCamp)
 for(const items of old)for(const [n,k] of items)if(k>=0&&n.children[k]!==focus)n.children[Math.min(k,n.children.length-1)]?.focus({preventScroll:true})
 $('undo').disabled=!historyStack.length
 $('shadow').hidden=!hidden
 $('pin').disabled=$('diagram').disabled=$('notes').disabled=hidden
 press($('puzzle'),hidden);press($('free'),!hidden)
 txt('puzzle',hidden?'Yeni bilmece':'Gizemli çadır')
 if(hidden){
  $('secretLight').replaceChildren(one(pair[0]))
  $('reveal').dataset.match=String(equal())
  txt('reveal',equal()?'Eşleşti · A’yı aç':'Düzeneği göster')
 }
 press($('pin'),!!stamped);$('pin').querySelector('span').textContent=stamped?'İzi kaldır':'İzi tut'
 $('log').querySelector('span').textContent=hidden?'A’yı göster':draft?'Gözlemim':'Tahmin et'
 txt('count',notes.length)
 select();announce(hint())
 if(compare)comparison()
}
function cancelBox(){compare='';$('box').hidden=true;press($('measure'),false)}
function toggleView(type){
 tool='';select()
 if(compare===type){cancelBox();return}
 compare=type;comparison();sound(type==='atlas'?'book':'ready')
}
function comparison(){
 const paper=compare==='atlas'
 $('box').hidden=false;press($('measure'),!paper);txt('boxTitle',paper?'Yıldız atlası':'Birer ampul')
 const row=$('samples');row.replaceChildren()
 pair.forEach((d,i)=>{
  const box=el('div')
  if(paper){
   const card=el('div','openBook')
   styleLight(card,d);card.append(img('atlas'));box.append(card)
  }else box.append(one(d))
  box.append(el('b','',letters[i]+' çadırı'));row.append(box)
 })
 const r=Kamp.compare(pair)
 txt('result',paper?'Sayfayı çadırdaki tüm ampuller aydınlatır.':r.result)
 txt('hint',paper?'Birer ampule bakınca da aynı farkı görüyor musun?':hidden?'B’de farklı bir düzenekle dene.':r.info)
}
$('dismiss').onclick=cancelBox
$('measure').onclick=()=>toggleView('bulbs')
$('pin').onclick=()=>{stamped=stamped?null:copy();cancelBox();draw();sound('trace')}
$('undo').onclick=()=>{if(!historyStack.length)return;const state=historyStack.pop();pair=state.pair;hidden=state.hidden;turn=state.turn;stamped=state.stamped;tool='';cancelBox();draw()}
$('reset').onclick=()=>{cancelBox();act(()=>{pair=Kamp.initial();stamped=null;hidden=false;turn=-1},'switch',draft?'Düzenek sıfırlandı. Tahminin defterde duruyor.':'İki çadırı yeniden kurabilirsin.')}
$('copy').onclick=()=>{act(()=>pair[1]={...pair[0]},'cell','İki çadır eşitlendi. Şimdi neyi değiştireceksin?');$('wireView').close()}
function openDialog(id){
 cancelBox();tool='';select();txt('heading',id==='about'?'Gece Kampı':id==='choose'?'Arkadaşına bir bilmece bırak':'Deney defterim')
 for(const part of ['about','choose','journal'])$(part).hidden=part!==id
 $('panel').showModal();$('panel').scrollTop=0;sound('book')
}
$('close').onclick=()=>$('panel').close()
$('help').onclick=()=>openDialog('about')
$('puzzle').onclick=()=>{
 $('gift').disabled=hidden||!Kamp.power(pair[0])
 txt('locked',hidden?'Aynı soruya dönmek için bu pencereyi kapat.':!Kamp.power(pair[0])?'Kendi bilmecen için önce A’daki ışığı yak.':'')
 openDialog('choose')
}
function mystery(custom){
 $('panel').close()
 act(()=>{
  if(!custom)pair=Kamp.puzzle(++turn)
  else pair[1]=Kamp.power(pair[0])===1?{n:1,b:2,on:true}:Kamp.initial()[1]
  stamped=null;hidden=true
 },'trace')
}
$('random').onclick=()=>mystery(false)
$('gift').onclick=()=>mystery(true)
function reveal(){cancelBox();act(()=>hidden=false,'book','İki çadırda hangi parçalar farklı?')}
$('free').onclick=()=>{if(hidden)reveal();else{cancelBox();tool='';select();announce(hint())}}
$('reveal').onclick=reveal

function where(e){
 return camps.findIndex((c,i)=>{
  const r=c.getBoundingClientRect()
  return (!hidden||i===1)&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
 })
}
function endDrag(){
 pointer?.ghost?.remove();pointer=null
 for(const c of camps)c.dataset.over='no'
}
function transfer(from,to,type,k){
 const a=pair[from],b=pair[to]
 if(from===to)return
 if(to<0){
  if(type==='b')return unscrew(from,k)
  return act(()=>a.n--,'uncell')
 }
 if(type==='b'&&a.gap!=null)return deny('Önce boş duyu tamamla veya kaldır.')
 if(b[type]===3&&!(type==='b'&&b.gap!=null))return deny('Çadır dolu. Önce bir parça çıkar.')
 act(()=>{
  if(type==='n'){a.n--;b.n++}
  else{a.gap=k;if(b.gap!=null)delete b.gap;else b.b++}
 },type==='n'?'cell':'lamp')
}
function bindPart(part,type,from=-1,k=-1){
 const original=part.onclick
 let suppress=false
 part.onpointerdown=e=>{
  if(pointer||!e.isPrimary||e.button!==0||(from>=0&&tool))return
  suppress=false;cancelBox();part.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 part.onpointermove=e=>{
  if(pointer?.id!==e.pointerId)return
  if(!pointer.ghost){
   if(Math.hypot(pointer.x-e.clientX,pointer.y-e.clientY)<7)return
   tool='';select()
   pointer.ghost=img(type==='n'?'pil':'sarkit')
   pointer.ghost.className='ghost';document.body.append(pointer.ghost)
  }
  pointer.ghost.style.left=e.clientX+'px';pointer.ghost.style.top=e.clientY+'px'
  const over=where(e);camps.forEach((c,i)=>c.dataset.over=over===i?'yes':'no')
 }
 part.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return
  suppress=!!pointer.ghost;endDrag()
  if(!suppress)return
  const i=where(e)
  if(from>=0){
   const r=$('parts').getBoundingClientRect()
   if(i!==-1||(e.clientY>=r.top&&e.clientY<=r.bottom&&e.clientX>=r.left&&e.clientX<=r.right))transfer(from,i,type,k)
   return
  }
  if(i!==-1)install(i,type)
  else announce(hidden?'Parçayı B çadırına bırak.':'Parçayı çadırın içine bırak.')
 }
 part.onlostpointercapture=part.onpointercancel=e=>{if(pointer?.id===e.pointerId)endDrag()}
 part.onclick=e=>{
  if(suppress&&e?.detail){suppress=false;return}
  if(from>=0)return original(e)
  cancelBox();tool=tool===type?'':type;select();announce(hint())
 }
}
for(const key of ['cell','bulb'])bindPart($(key),$(key).dataset.part)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){endDrag();cancelBox();tool='';select();announce(hint())}
})
function series(d){
 const path=x=>'<path d="'+x+'"/>',circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 let s=path('M26 38V133M260 38V70M260 101V133')+circle(260,73,3)+circle(260,98,3)+path(d.on?'M260 76V95':'M260 95L279 74')
 let last=26
 for(let k=0;k<d.b;k++){
  const x=143+(k-(d.b-1)/2)*70
  s+=path('M'+last+' 38H'+(x-18))
  if(d.gap===k)s+=circle(x-15,38,3)+circle(x+15,38,3)
  else{
   s+='<circle class="lampSymbol" cx="'+x+'" cy="38" r="17" fill="#ffbf42" fill-opacity="'+Kamp.light(d)+'"/>'
   s+=circle(x,38,18)+path('M'+(x-13)+' 25l26 26m0-26l-26 26')
  }
  last=x+18
 }
 s+=path('M'+last+' 38H260');last=26
 for(let k=0;k<d.n;k++){
  const x=143+(k-(d.n-1)/2)*49
  s+=path('M'+last+' 133H'+(x-6)+'m0-10v20m12-28v36');last=x+6
 }
 if(!d.n){s+=path('M26 133H124')+circle(127,133,3)+circle(159,133,3);last=162}
 s+=path('M'+last+' 133H260')
 return '<svg viewBox="0 0 300 168" aria-hidden="true" stroke="currentColor" fill="none">'+s+'</svg>'
}
$('diagram').onclick=()=>{
 cancelBox();tool='';select();$('maps').replaceChildren()
 pair.forEach((d,i)=>{
  const m=el('div'),svg=el('div')
  svg.innerHTML=series(d)
  const ratio=Number(Kamp.power(d).toFixed(2)).toLocaleString('tr-TR')
  m.append(el('h3','',letters[i]+' çadırı'),svg,el('p','',Kamp.setup(d)+(d.on?' · anahtar kapalı':'')),el('small','',d.b===1&&d.gap!=null?'Takılı ampul yok.':'Bir ampulün göreli gücü · '+ratio+'×'));$('maps').append(m)
 })
 txt('wireHint',Kamp.compare(pair).info+' Her çadırda tek yol var. Güç için 1 pil ve 1 ampulü 1× aldık.')
 $('wireView').showModal();sound('ready')
}
$('hideWire').onclick=()=>$('wireView').close()
for(const k of ['ind','fix','dep']){
 $(k).append(new Option('Seç…',''))
 for(const [v,t] of Object.entries(options))$(k).append(new Option(t,v))
}
const form=()=>Object.fromEntries(fields.map(k=>[k,$(k).value.trim()]))
function fill(f={}){for(const k of fields)$(k).value=f[k]||''}
function proposal(f){
 const variables=['ind','fix','dep'].map((k,i)=>options[f[k]]?['Değişen','Sabit','Gözlenen'][i]+' · '+options[f[k]]:'')
 return [f.question,...variables,f.pred&&'Tahminim · '+f.pred].filter(Boolean).join('\n')
}
function records(){
 const list=$('records');list.replaceChildren()
 txt('memory',!durable?'Tarayıcıya yazılamadı. Kayıtlar sadece bu oturumda.':!notes.length?'Henüz kayıt yok. Bir gözlem yapıp kaydet.':'Deneylerin bu tarayıcıda saklanıyor.')
 notes.forEach((entry,i)=>{
  const card=el('article')
  const p=entry.pair||[entry.v,entry.v].map(v=>v&&({n:v.n,b:v.b,on:!!v.on}))
  const before=entry.draft
  card.append(el('h3','','Deney '+(notes.length-i)),el('p','',[entry.params,entry.values&&proposal(entry.values),entry.observation,entry.note].filter(Boolean).join('\n')))
  if(isPair(p))card.append(btn('','Deneyi yeniden kur',()=>{
   $('panel').close();fill(entry.values||{})
   act(()=>{pair=copy(p);hidden=false;turn=-1;draft=isPair(before?.pair)?before:null;stamped=draft&&copy(draft.pair)},'book','Kayıttaki düzenek geri geldi.')
  },'Yeniden kur'))
  list.append(card)
 })
}
function page(which){
 for(const [s,tab] of [['plan','planTab'],['observation','obsTab'],['savedPage','savedTab']]){
  $(s).hidden=s!==which;press($(tab),s===which)
 }
 txt('conditions',which==='savedPage'?'':(which==='observation'&&draft?'Önce\n'+desc(draft.pair)+'\nŞimdi\n':'')+desc(pair))
 if(which==='observation'){
  txt('prior',proposal(draft?.values||form()))
  txt('feedback',Kamp.compare(pair).result+' '+Kamp.grade(pair,draft?.values||form()))
 }
 if(which==='savedPage')records()
 $('panel').scrollTop=0
}
$('planTab').onclick=()=>page('plan')
$('obsTab').onclick=()=>page('observation')
$('savedTab').onclick=()=>page('savedPage')
$('try').onclick=()=>{
 draft={pair:copy(),values:form()};stamped=copy();$('panel').close()
 draw();sound('trace');announce('Tahminin hazır. Bir parçayı değiştirip gözlemini kaydet.')
}
$('save').onclick=()=>{
 const f={...(draft?.values||form()),reason:$('reason').value.trim(),next:$('next').value.trim()}
 notes.unshift({pair:copy(),values:f,draft,params:(draft?'Önce\n'+desc(draft.pair)+'\nSonra\n':'')+desc(pair),observation:$('feedback').textContent,note:[f.reason,f.next].filter(Boolean).join('\n')})
 try{localStorage.setItem(kStore,JSON.stringify(notes))}catch{durable=false}
 draft=null;fill();draw();page('savedPage');sound('done')
}
$('notes').onclick=()=>{openDialog('journal');page(notes.length?'savedPage':draft?'observation':'plan')}
$('log').onclick=()=>{if(hidden)return reveal();openDialog('journal');page(draft?'observation':'plan')}
draw()
