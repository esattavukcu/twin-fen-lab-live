const Tunnel={
 x:[200,420,640,860,1080],y:250,
 trace(h,r,k){
 let i=1
 while(i<=3&&Math.abs(i*k-h[i-1])<r)i++
 return {i,x:this.x[i],y:250-k*i}
 },
 window(h,r,n=3){
 const low=Math.max(...h.slice(0,n).map((v,j)=>(v-r)/(j+1)))
 const high=Math.min(...h.slice(0,n).map((v,j)=>(v+r)/(j+1)))
 return high-low>1e-8?[low,high]:null
 },
 ray(h,r,a){
 const u=Math.cos(a),v=Math.sin(a)
 let length=Math.min(Math.abs(u)<1e-12?Infinity:u>0?880/u:-195/u,Math.abs(v)<1e-12?Infinity:232/Math.abs(v))
 if(u>0)for(let i=1;i<=3;i++){
 const l=i*220/u
 if(l<=length&&Math.abs(l*v+h[i-1])>=r){length=l;break}
 }
 return [200+u*length,250+v*length]
 }
}
if(typeof module!=='undefined')module.exports=Tunnel
