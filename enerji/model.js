// q is horizontal distance for a track, arc length for the pendulum (m).
// The constrained bead has no spin. Its centre defines the height datum.
const Energy=(()=>{
 const G=10, L=5, steps=1400
 function track(mode=0,rise=2){
  const limit=mode===2?L*Math.PI/2:9, bend=4.5
  const h=q=>mode===2?L*(1-Math.cos(q/L)):mode===1&&Math.abs(q)<bend?rise*Math.cos(Math.PI*q/9)**2:5*((Math.abs(q)-(mode===1?bend:0))/(mode===1?bend:9))**2
  const x=q=>mode===2?L*Math.sin(q/L):q
  const slope=q=>mode===2?Math.sin(q/L):mode===1&&Math.abs(q)<bend?-rise*Math.PI/9*Math.sin(2*Math.PI*q/9):10*(q-(mode===1?Math.sign(q)*bend:0))/(mode===1?bend:9)**2
  const scale=q=>mode===2?1:Math.hypot(1,slope(q))
  const outer=y=>mode===2?L*Math.acos(1-y/L):mode===1?bend*(1+Math.sqrt(y/5)):9*Math.sqrt(y/5)
  const inner=y=>9/Math.PI*Math.acos(Math.sqrt(Math.min(1,y/rise)))
  return {mode,rise,limit,bend,h,x,slope,scale,outer,inner}
 }
 function run(T,start,mass,drag=false){
  const {mode,rise,h,x,outer,inner,slope,scale,bend}=T
  const h0=h(start), E=mass*G*h0, stopped=h0<1e-10||(mode===1&&Math.abs(start)<1e-10)
  const edge=mode===1&&Math.abs(h0-rise)<1e-10
  let a=-outer(h0),b=-a
  if(mode===1&&(h0<rise||edge)){
   if(start<0)b=edge?0:-inner(h0)
   else a=edge?0:inner(h0)
  }
  const end=Math.abs(start-a)<Math.abs(start-b)?b:a
  const ts=[0],qs=[start],losses=[0],bottom=mode===1?Math.sign(start)*bend:0
  let low=0,apex=0,dir=Math.sign(end-start),turn=false
  function push(dt,q,d){
   ts.push(ts.at(-1)+dt);qs.push(q);losses.push(d)
   if(!low&&(q-bottom)*dir>=-1e-10)low=ts.at(-2)+dt*(bottom-qs.at(-2))/(q-qs.at(-2))
  }
  if(!stopped&&!drag){
   // Integrate travel time in arc length. Cluster samples at each turning point.
   const dest=edge?Math.sign(start)*1e-6:end
   for(let i=1;i<=steps;i++){
    const q=i===steps?dest:start+(dest-start)*Math.sin(Math.PI*i/(2*steps))**2
    const prev=qs.at(-1),mid=(prev+q)/2
    // Evaluate speed at the midpoint in the integration parameter.
    const at=start+(dest-start)*Math.sin(Math.PI*(i-.5)/(2*steps))**2
    const dt=Math.abs(q-prev)*scale(mid)/Math.sqrt(2*G*Math.max(1e-14,h0-h(at)))
    push(dt,q,0)
   }
   apex=edge?0:ts.at(-1)
  }else if(!stopped){
   // Damping force opposes tangential velocity. Integrate signed arc speed,
   // using dq/ds to project gravity. No work is done by the constraint.
   const dt=1/240,k=0.10/mass
   let q=start,v=0
   function rate(q,v){const f=1/scale(q);return [v*f,-G*slope(q)*f-k*v]}
   for(let i=0;i<240*100;i++){
    const prevV=v, prevQ=q
    const [u1,v1]=rate(q,v),[u2,v2]=rate(q+u1*dt/2,v+v1*dt/2)
    const [u3,v3]=rate(q+u2*dt/2,v+v2*dt/2),[u4,v4]=rate(q+u3*dt,v+v3*dt)
    q+=dt*(u1+2*u2+2*u3+u4)/6
    v+=dt*(v1+2*v2+2*v3+v4)/6
    const work=Math.max(losses.at(-1),E-mass*(G*h(q)+v*v/2))
    if(!turn&&v*dir<0){
     // Resolve the point of zero speed inside this integration step.
     const f=prevV/(prevV-v),delta=dt*f
     const peak=prevQ+prevV*delta*.5/scale(prevQ)
     const dissipation=Math.max(losses.at(-1),E-mass*G*h(peak))
     if(f>0)push(delta,peak,dissipation)
     apex=ts.at(-1);turn=true
     if(f<1)push(dt-delta,q,Math.min(E,Math.max(dissipation,work)))
    }else push(dt,q,Math.min(E,work))
    if(E-work<.00001&&Math.abs(q-(mode===1?Math.sign(q)*bend:0))<.003)break
   }
   // Stop at the last integrated sample without forcing a jump to the minimum.
  }
  const half=ts.at(-1),repeat=!drag&&!edge&&!stopped
  function read(time){
   let t=Math.max(0,time)
   if(repeat){t%=2*half;if(t>half)t=2*half-t}
   else t=Math.min(half,t)
   let i=0,j=ts.length-1
   while(j-i>1){const k=(i+j)>>1;if(ts[k]<=t)i=k;else j=k}
   const frac=i===j?0:(t-ts[i])/(ts[j]-ts[i])
   const q=qs[i]+(qs[j]-qs[i])*frac,y=Math.min(h0,h(q)),U=mass*G*y
   const heat=Math.min(E-U,losses[i]+(losses[j]-losses[i])*frac)
   const K=Math.max(0,E-U-heat)
   return {q,x:x(q),y,U,K,heat,E,v:Math.sqrt(2*K/mass),done:!repeat&&t>=half}
  }
  // Find two crossings of the same height around the FIRST minimum.
  // In two valleys, the next local maximum can precede the turning point.
  let crest=apex||half
  if(low>0&&mode===1&&read(crest).q*start<0){
   let left=low,right=crest
   for(let j=0;j<45;j++){
    const t=(left+right)/2
    if(read(t).q*start>0)left=t
    else right=t
   }
   crest=right
  }
  function crossing(left,right,rising){
   const top=Math.min(h0,read(crest).y),target=top>=1?1:top/2
   for(let i=0;i<44;i++){
    const t=(left+right)/2
    if((read(t).y<target)===rising)left=t
    else right=t
   }
   return right
  }
  const down=low?crossing(0,low,false):0,up=low?crossing(low,crest,true):0
  return {read,half,repeat,apex,low,stopped,h0,edge,down,up}
 }
 return {track,run}
})()
if(typeof module==='object')module.exports=Energy;
