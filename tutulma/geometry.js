// Kilometres throughout. x along sunlight, y perpendicular to the ecliptic.
// Sun and terrestrial / lunar volumetric radii: NASA Sun & Moon Fact Sheets.
// The reference separation is exactly one astronomical unit (IAU 2012 B2).
const Eclipse=(()=>{
 const AU=149597870.7, sun={x:-AU,y:0,r:695700}, earth={x:0,y:0,r:6371}, radius=1737.4
 const distances=[363300,384400,405500], limit=11000, tilt=5.145
 const solarAngle=Math.asin(sun.r/(AU-earth.r))
 const km=n=>Number(n).toLocaleString('tr-TR',{maximumFractionDigits:1})+' km'
 // Tangent to an extended source and a spherical occulter. The sign of
 // the central half-width distinguishes the umbra from the antumbra.
 function tangent(body,side,outer){
   const dx=body.x+AU,dy=body.y
   const r=outer?-body.r:body.r
   const a=Math.atan2(dy,dx)+side*Math.asin((r-sun.r)/Math.hypot(dx,dy))
   const nx=-side*Math.sin(a),ny=side*Math.cos(a)
   const x=sun.x+nx*sun.r,y=ny*sun.r,m=Math.tan(a)
   return {x,y,bx:body.x+nx*r,by:dy+ny*r,m,at:X=>y+(X-x)*m}
 }
 function cone(body,outer){
   const up=tangent(body,outer?-1:1,outer),down=tangent(body,outer?1:-1,outer)
   function clearance(x,y){
    return Math.min((up.at(x)-y)/Math.hypot(up.m,1),(y-down.at(x))/Math.hypot(down.m,1))
   }
   return {up,down,clearance,width:x=>(up.at(x)-down.at(x))/2}
 }
 function observe(far,y,index=0,site=0){
   if(far)site=0
   if(![0,15,-15,45,-45].includes(site))throw new RangeError('Gözlem noktası')
   const d=distances[index]
   if(!d||!Number.isFinite(y)||Math.abs(y)>limit)throw new RangeError('Konum modelin dışında')
   const moon={x:(far?1:-1)*Math.sqrt(d*d-y*y),y,r:radius}
   const angle=site*Math.PI/180,eye=earth.r*Math.sin(angle)
   const observer=far?earth.r:-earth.r*Math.cos(angle)
   const apparent=site?Math.asin(sun.r/Math.hypot(observer+AU,eye)):solarAngle
   const occulter=far?earth:moon
   const inner=cone(occulter,false),outer=cone(occulter,true)
   const md=Math.hypot(moon.x-observer,y-eye),beta=Math.asin(radius/md)
   const ratio=beta/apparent
   const g={earth,sun,moon,far,y,observer,d,index,inner,outer,ratio,solarAngle:apparent,beta,eye,site}
   if(far){
     const u=inner.clearance(moon.x,y),p=outer.clearance(moon.x,y)
     const kind=u>=radius?'total':u>-radius?'partial':p>-radius?'pale':'miss'
     return {...g,kind,umbra:inner.width(moon.x),penumbra:outer.width(moon.x),
       result:({total:'Tam Ay tutulması',partial:'Parçalı Ay tutulması',pale:'Yarı gölgeli Ay tutulması',miss:'Ay tutulması yok'})[kind],
       detail:({total:'Ay’ın tamamı Dünya’nın tam gölgesinde.',partial:'Ay’ın bir bölümü Dünya’nın tam gölgesinde.',pale:'Ay’a yalnızca Dünya’nın yarı gölgesi düşüyor.',miss:'Ay, Dünya’nın gölgesinin dışından geçiyor.'})[kind]}
   }
   // Compare apparent angular radii at the selected day-side surface point.
   const offset=Math.atan2(y-eye,observer-moon.x)-Math.atan2(-eye,observer+AU),sep=Math.abs(offset)
   const kind=sep>=apparent+beta?'miss':sep>Math.abs(beta-apparent)?'partial':beta>=apparent?'total':'ring'
   const elsewhere=outer.clearance(0,0)>-earth.r
   return {...g,kind,shift:offset/apparent,elsewhere,
    result:({total:'Tam Güneş tutulması',ring:'Halkalı Güneş tutulması',partial:'Parçalı Güneş tutulması',miss:elsewhere?'Burada tutulma yok':'Güneş tutulması yok'})[kind],
    detail:({total:'Buradan bakınca Ay, Güneş diskinin tamamını örter.',ring:'Ay daha küçük görünür. Güneş’in kenarı halka gibi kalır.',partial:'Ay, Güneş’in bir bölümünü örtüyor.',miss:elsewhere?'Ay’ın gölgesi Dünya’da başka bir bölgeye düşüyor.':'Ay’ın gölgesi Dünya’ya ulaşmıyor.'})[kind]}
 }
 // Same isotropic transform for all three bodies, all labels excluded.
 function project(body,x0,mid,base,scale){
   return {x:mid+(body.x-x0)*scale,y:base-body.y*scale,r:body.r*scale}
 }
 return {sun,earth,AU,distances,radius,limit,tilt,solarAngle,km,project,observe,tangent}
})()
if(typeof module!=='undefined')module.exports=Eclipse
