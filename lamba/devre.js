'use strict'
const Kamp=(()=>{
 const initial=()=>[{n:1,b:1,on:true},{n:1,b:1,on:true}]
 const ok=d=>d&&Number.isInteger(d.n)&&d.n>=0&&d.n<=3&&Number.isInteger(d.b)&&d.b>=1&&d.b<=3&&typeof d.on==='boolean'&&(d.gap==null||Number.isInteger(d.gap)&&d.gap>=0&&d.gap<d.b)
 // P_lamp / P_11. Identical ideal sources in series, identical fixed resistors.
 function power(d){if(!ok(d))throw Error('Geçersiz devre');return d.on&&d.gap==null?(d.n/d.b)**2:0}
 function light(d){const p=power(d);return p?Math.pow(p/9,.34):0}
 function cause([a,b]){
   if(a.gap!=null||b.gap!=null)return 'empty'
   if(!a.n||!b.n)return 'missing'
   if(!a.on||!b.on)return 'off'
   if(a.n!==b.n)return a.b===b.b?'n':'both'
   return a.b===b.b?'same':'b'
 }
 function repair(pair){
   const tasks=[]
   pair.forEach((d,i)=>{
     if(!d.n)tasks.push('AB'[i]+' çadırına pil tak.')
     if(d.gap!=null)tasks.push('AB'[i]+' çadırında ampulü tak'+(d.b>1?' veya boş duyu çıkarıp teli tamamla.':'.'))
   })
   const open=pair.map((d,i)=>d.on?'':'AB'[i]).filter(Boolean)
   if(open.length)tasks.push(open.length===2?'İki anahtarı da kapat.':open[0]+' çadırının anahtarını kapat.')
   return tasks.join(' ')
 }
 const why={empty:'Boş duy elektrik yolunu keser.',off:'Anahtar açık.',both:'İki sayı da değişti. Hangisinin etkisini gördüğünü anlamak için birini eşitle.',same:'İki devre aynı. Birinde sadece pil ya da sadece ampul sayısını değiştir.',n:'Ampul sayıları eşit. Yalnızca pil sayısını değiştirdin.',b:'Pil sayıları eşit. Yalnızca ampul sayısını değiştirdin.'}
 function compare(pair){
   const [a,b]=pair,delta=power(a)-power(b)
   const result=!power(a)&&!power(b)?'İki çadırda da ışık yok.':!power(a)?'A’da ışık yok.':!power(b)?'B’de ışık yok.':delta===0?'Birer ampul aynı parlaklıkta.':(delta>0?'A':'B')+(delta>0?'’daki':'’deki')+' her ampul daha parlak.'
   return {result,info:repair(pair)||why[cause(pair)]}
 }
 function setup(d){return d.n+' pil · '+(d.b-(d.gap!=null?1:0))+' ampul'+(d.gap==null?'':' · '+(d.gap+1)+'. duy boş')+(d.on?'':' · anahtar açık')}
 function change(d,key,inc){
   if(!['n','b'].includes(key)||Math.abs(inc)!==1)return d
   const next={...d,[key]:d[key]+inc}
   return ok(next)?next:d
 }
 const puzzles=[[2,2],[1,2],[2,1],[3,2],[1,3],[3,1],[2,3],[3,3],[1,1]]
 function puzzle(i){const [n,b]=puzzles[i%puzzles.length];return [{n,b,on:true},{n:n===3&&b===1?1:3,b:1,on:true}]}
 function grade(pair,f){
   const variable=cause(pair)
   if(!['n','b'].includes(variable))return repair(pair)||why[variable]
   if(!f.ind||!f.fix||!f.dep)return 'Değiştirdiğin, sabit tuttuğun ve gözlediğin özellikleri belirle.'
   if(f.ind!==variable||f.fix!==(variable==='n'?'b':'n')||f.dep!=='p')return 'Planını kontrol et. İki kamptaki sayıları tek tek karşılaştır. Hangi özelliği gözlüyorsun?'
   return 'Planın bu düzeneğe uyuyor. Tahmininle gözlemini karşılaştır.'
 }
 return {initial,ok,power,light,cause,compare,setup,change,puzzle,grade}
})()
if(typeof module!=='undefined')module.exports=Kamp
