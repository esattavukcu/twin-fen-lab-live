'use strict'
// Two existing storage formats, one timeline. Do not recalculate archived measurements.
window.stationBook=(()=>{
 const freeKey='twin.devremi-kur.measurements.v1'
   const valid=r=>{
    const o=r?.scene;
    return Number.isSafeInteger(r?.id)&&r.id>0&&Number.isInteger(o?.cells)&&o.cells>=1&&o.cells<=5&&
      Array.isArray(o.lamps)&&o.lamps.length>=1&&o.lamps.length<=3&&o.lamps.every(x=>typeof x==='boolean')&&
      Array.isArray(o.wires)&&o.wires.every(w=>Array.isArray(w)&&w.length===2&&w.every(k=>typeof k==='string'))&&
      ['pack','key','meter',...o.lamps.map((_,i)=>'lamp'+i)].every(k=>Number.isFinite(o.loc?.[k]?.x)&&Number.isFinite(o.loc[k].y))&&
      Array.isArray(o.probes)&&o.probes.length===2&&o.probes.every(p=>p&&(typeof p.key==='string'||(Number.isFinite(p.x)&&Number.isFinite(p.y))))&&
      Number.isFinite(r.volts)&&Number.isFinite(r.current)&&typeof r.target==='string';
  };

 let records=[],pending=null
 try{
  const stored=JSON.parse(localStorage.getItem(freeKey)||'[]')
  if(Array.isArray(stored))records=stored.filter(valid)
 }catch{}
 const desk=()=>document.getElementById('workbench').contentWindow
 const size=()=>rows.length+records.length
 function sync(){
   put('count',size())
   desk()?.syncJournal?.()
 }
 function set(list){
   records=list.slice()
   const ok=store(freeKey,records)||store(freeKey,records.map(({picture,...r})=>r))
   sync()
   return ok
 }
 function ready(){
   if(pending!=null&&desk()?.compareSaved){
     const id=pending;pending=null;desk().compareSaved(id)
   }
 }
 function compare(id){
   pending=id;closePanel();window.openStation('kur');ready()
 }
 return {get:()=>records.slice(),set,size,sync,ready,compare,open:()=>notebook()}
})()
function ratioControl(table,values,after){
 const cells=table.querySelectorAll('[data-ratio]')
 let show=false
 const btn=button('Oranı göster',()=>{
   show=!show
   cells.forEach((cell,i)=>cell.textContent=show?values[i]:'?')
   btn.textContent=show?'Oranı gizle':'Oranı göster';pressed(btn,show)
   after?.(show)
 },'ratioBtn')
 pressed(btn,false)
 return btn
}
function notebook(){
 dialog('Ölçüm defterim')
 const host=$('content'),free=stationBook.get()
 const all=rows.concat(free).reverse().sort((a,b)=>(b.at||0)-(a.at||0))
 if(all.length){
  const bar=elem('div',null,'bookbar')
  const wrap=elem('div',null,'bookscroll'), t=elem('table',null,'measureBook'),values=[]
  t.innerHTML='<thead><tr><th>Düzenek</th><th>Gerilim</th><th>Akım</th><th>|U| / |I|</th><th>Not</th><th></th></tr></thead>'
  const body=elem('tbody');t.append(body)
  for(const row of all){
   const tr=elem('tr')
   const cell=v=>{const c=elem('td');if(typeof v==='string')c.textContent=v;else c.append(v);tr.append(c);return c}
   let u,i,meaningful=true,desc,info,restore,remove
   if(row.scene){
    // Meter probes may be on different branches. Pair only source U with total I.
    u=row.volts;i=row.current
    desc='Devremi kur · '+row.scene.cells+' pil'
    info=(row.lampOhms===12?'':'Önceki model · ')+'Pil grubu ve toplam akım · '+row.scene.lamps.filter(Boolean).length+' ampul'
    restore=()=>stationBook.compare(row.id)
    remove=()=>stationBook.set(free.filter(m=>m.id!==row.id))
   }else{
    const r=Masa.calc(row.d)
    u=r.V;i=r.A;meaningful=r.valid||(row.total&&r.whole)
    desc=(row.lab==='pil'?'Pil deneyi':row.lab==='sir'?'Ampul değiştir':'Adım adım')+' · '+(row.d.dc?'Kaynak':row.d.cells.length+' pil')
    info=[row.total&&r.whole?'Toplam akım':r.lamps.length>1?(r.selected+1)+'. duy':row.lab==='sir'?['Turuncu etiket','Mavi etiket','Yeşil etiket'][row.d.kind]:'',row.note].filter(Boolean).join(' · ')
    restore=()=>{closePanel();window.notebookReturn(row)}
    remove=()=>{rows=rows.filter(a=>a!==row);store(key,rows);window.notebookDelete(row);draw();stationBook.sync()}
   }
   cell(button(desc,restore))
   cell(val(u,'V'));cell(val(i,'A'))
   cell('?').setAttribute('data-ratio','')
   values.push(meaningful&&Number.isFinite(u)&&i?val(Math.abs(u/i),'Ω'):'Tanımsız')
   const infoCell=cell(info||'—');infoCell.className='bookNote'
   if(!row.scene){const field=elem('textarea');field.placeholder='Bu ölçüme ait gözlemim';field.setAttribute('aria-label',desc+' gözlemim');field.value=row.observation||'';field.oninput=()=>{row.observation=field.value;store(key,rows)};infoCell.append(field)}
   const del=button('Sil',()=>{remove();notebook()})
   del.setAttribute('aria-label',desc+' kaydını sil')
   cell(del);body.append(tr)
  }
  bar.append(elem('span',free.length?'Devremi kur kayıtlarını karşılaştırmak için birine dokun.':'Bir düzeneği yeniden açmak için adına dokun.'),ratioControl(t,values))
  wrap.append(t);host.append(bar,wrap)
 }else text('Ölçüm aldığında dört sekmedeki kayıtlarını burada görebilirsin.')
 const lbl=elem('label','Genel kuralım · tüm ölçümler','bookComment')
 const input=elem('textarea');input.maxLength=600;input.value=note;input.placeholder='Gerilim iki katına çıkınca akım nasıl değişti?'
 input.oninput=()=>{note=input.value;store(key+'-note',note)}
 lbl.append(input);host.append(lbl)
 const old=load('twin-lab-3-akim',[])
 if(Array.isArray(old))for(const r of old)text(['Önceki defter',r?.params,r?.observation,r?.note].filter(Boolean).join(' · '))
 const actions=choices(),page=document.body.dataset.lab
 if(page!=='serbest')actions.append(button(page==='sir'?'Karşılaştır':'Grafik',()=>window.notebookGraph()))
 actions.append(button('Masaya dön',closePanel,'gold'))
}
