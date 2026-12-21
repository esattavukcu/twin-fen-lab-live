const Tarti={
 masses:[2,4,5], standards:[1,2,2,5], gravity:[9.78,9.83,1.62],
 read(item,plus,place,mask){
 const m=this.masses[item]+plus,right=this.standards.reduce((a,v,i)=>a+((mask>>i)&1)*v,0)
 const N=Math.round(m*this.gravity[place]*100)/100
 return {m,right,N,equal:right===m,tilt:Math.sign(right-m)*Math.min(6,2+Math.abs(right-m))}
 }
}
if(typeof module==='object')module.exports=Tarti
