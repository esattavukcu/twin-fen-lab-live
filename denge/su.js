/* Water at a common constant specific heat, with closed mass and energy budgets.
   A transfer carries its source temperature. Never round an intermediate result. */
const Su = (()=>{
 const caps=[300,600,300], clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
 const make=(m,temp,blue)=>({m,e:m*temp,blue})
 const initial=s=>[make(s.a,s.x,s.a),make(0,0,0),make(s.b,s.y,0)]
 const temp=q=>q.m>0?q.e/q.m:null
 function plan(jars,i,j,dose){
   if(i===j||!jars[i]||!jars[j])return 0
   return Math.max(0,Math.min(jars[i].m,caps[j]-jars[j].m,dose||Infinity))
 }
 function transfer(jars,i,j,grams){
   let q=plan(jars,i,j,grams),out=jars.map(a=>({...a}))
   if(!q||grams===0)return out
   let fraction=q/jars[i].m
   for(const k of ['m','blue','e']){
    const value=jars[i][k]*fraction
    out[i][k]-=value;out[j][k]+=value
   }
   if(out[i].m<1e-8)out[i]=make(0,0,0)
   return out
 }
 // Temperature comparison is about net heat flow between the liquids at contact.
 function flow(jars,i,j){
   let a=temp(jars[i]),b=temp(jars[j])
   if(a==null||b==null)return null
   return Math.abs(a-b)<1e-8?0:a>b?1:-1
 }
 // In side view solve for the horizontal free surface of a tilted rectangular
 // section. It clips the glass by area. Only the mass balance sets the readings.
 const tilt=(f,w,h)=>f<=0?Math.PI/2:Math.atan(f>=.5?2*h*(1-f)/w:h/(2*w*f))
 function water(w,h,angle,frac){
   if(frac<=0)return {poly:[],level:h,edge:[]}
   let co=Math.cos(angle),si=Math.sin(angle)
   const vertices=[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([x,y])=>[x*co-y*si,x*si+y*co])
   function cut(y){
    let poly=[],edge=[]
    vertices.forEach((p,i)=>{
     let q=vertices[(i+1)%4],above=p[1]<y
     if(!above)poly.push(p)
     if(above!==(q[1]<y)){
      let point=[p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]),y]
      poly.push(point);edge.push(point[0])
     }
    })
    return {poly,edge,level:y}
   }
   if(!angle)return cut(h*(1-frac))
   let lo=Math.min(...vertices.map(p=>p[1])),hi=Math.max(...vertices.map(p=>p[1]))
   for(let n=0;n<21;n++){
    let mid=(lo+hi)/2,{poly}=cut(mid)
    let area=poly.reduce((s,[x,y],i)=>{let q=poly[(i+1)%poly.length];return s+x*q[1]-y*q[0]},0)/2
    if(area>w*h*frac)lo=mid;else hi=mid
   }
   return cut((lo+hi)/2)
 }
 return {caps,clamp,initial,temp,plan,transfer,flow,tilt,water}
})()
if(typeof module!=='undefined')module.exports=Su
