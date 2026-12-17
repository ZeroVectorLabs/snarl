const $=id=>document.getElementById(id),ice=$('ice'),g=ice.getContext('2d')
g.scale(2,2)
const ink='#172440',colors=['#ffcb19','#ff3977']
function paint(fill,stroke,width=3){
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function oval(x,y,r,h,c,s,w){
 g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);paint(c,s,w)
}
function poly(points,c,s,w){
 g.beginPath();points.forEach(v=>g.lineTo(...v));if(c)g.closePath();paint(c,s,w)
}
function round(x,y,w,h,r,c,s,l){
 g.beginPath();g.roundRect(x,y,w,h,r);paint(c,s,l)
}
function gradient(x,y,a,b,...stops){
 const gr=g.createLinearGradient(x,y,a,b)
 stops.forEach((col,i)=>gr.addColorStop(i/(stops.length-1),col));return gr
}
function shine(x,y,r,top,bottom){
 const gr=g.createRadialGradient(x-r*.28,y-r*.44,0,x,y,r)
 gr.addColorStop(0,top);gr.addColorStop(.62,top);gr.addColorStop(1,bottom);return gr
}
function arc(x,y,r,a,b,c,w){
 g.beginPath();g.arc(x,y,r,a,b);paint(null,c,w)
}
let seed=123
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function pool(){
 g.lineCap=g.lineJoin='round'
 round(0,0,960,620,68,gradient(0,0,0,620,'#fffffa','#fff4d8','#efca9b'))
 round(12,12,936,596,58,'#0478aa','#e9ffff',6)
 round(21,21,918,578,48,gradient(0,0,300,600,'#078eb9','#16bed0','#19dcdb','#079ac7'))
 g.save();g.clip()
 for(let i=0;i<960;i+=34)poly([[i,0],[i,620]],null,'#035d941c',1.7)
 for(let i=0;i<620;i+=34)poly([[0,i],[960,i]],null,'#035d941c',1.7)
 for(let j=0;j<12;j++)round(20+j*2,19+j*2,920-j*4,582-j*4,48,null,'#0342850c',4)
 // Sunlit ripples on the pool floor
 for(let i=0;i<360;i++){
 const x=rand()*960,y=rand()*620
 g.beginPath();g.moveTo(x,y)
 g.bezierCurveTo(x+27,y-17,x+26,y+17,x+54,y-7)
 paint(null,'#caffff33',1+rand()*3)
 }
 for(let i=0;i<10;i++)poly([[i*137-320,0],[i*137-286,0],[i*137+90,620],[i*137-40,620]],'#ffffff0b')
 g.restore()
 for(let i=80;i<920;i+=40)for(let y of [16,604])round(i-10,y-3,20,6,2,i%80?'#48c6dc':'#f2fcff')
 for(let i=72;i<560;i+=40)for(let x of [16,944])round(x-3,i,6,20,2,i%80===32?'#48c6dc':'#f2fcff')
}
pool()
const tiles=document.createElement('canvas');tiles.width=1920;tiles.height=1240;tiles.getContext('2d').drawImage(ice,0,0)
let portrait
function orient(){
 portrait=matchMedia('(max-aspect-ratio:4/5)').matches
 ice.width=portrait?1240:1920
 ice.height=portrait?1920:1240
 if(portrait)g.setTransform(0,2,-2,0,1240,0)
 else g.setTransform(2,0,0,2,0,0)
 g.lineCap=g.lineJoin='round'
}
orient();addEventListener('resize',orient)
function island(){
 g.drawImage(tiles,0,0,960,620)
 const t=performance.now()/1200
 for(const {x,y,w,h} of rails){
  g.save();g.translate(x,y);if(h)g.rotate(Math.PI/2)
  const length=w+h
  round(-10,-7,length+20,22,11,'#00597988')
  round(-10,-10,length+20,20,10,'#fff4db','#17436a',2.5)
  for(let z=6;z<length-8;z+=32)round(z,-9,17,18,3,gradient(0,-9,0,9,'#ffa581','#ff5f55','#c73540'))
  poly([[1,-5],[length-1,-5]],null,'#ffffff99',3)
  g.restore()
 }
 for(let i=0;i<58;i++){
 const x=55+(i*217)%837+Math.sin(i+t)*11,y=46+(i*147)%528
 const r=1+3*Math.max(0,Math.sin(t*2+i*3.8))**6
 poly([[x-r,y],[x,y-r*1.7],[x+r,y],[x,y+r*1.7]],'#ffffffaf')
 }
}
const species=['Tiger','Panda','Lion','Pig','Koala','Frog','Monkey','Cat']
function animal(p,time){
 const k=p.id%8,c=colors[p.team],dark=p.team?'#b51953':'#d27906'
 const [fur,shade]=[['#ffb132','#e26b18'],['#fffefa','#b6c5dc'],['#ffcd51','#ed8b2d'],['#ffbbbc','#ed7990'],['#c1cce3','#778cae'],['#abed58','#42af4c'],['#af6133','#6e351d'],['#fff3cd','#eaa668']][k]
 const coat=shine(0,-6,27,fur,shade)
 g.save();g.translate(p.x,p.y);g.scale(p.r/44,p.r/44);if(portrait)g.rotate(-Math.PI/2)
 oval(2,7,48,46,'#07577844')
 oval(0,1,48,46,null,'#efffff77',1.5)
 g.rotate(Math.sin(time*.002+p.id*7)*.067+Math.max(-.3,Math.min(.3,p.vx*.052)))
 g.translate(0,Math.sin(time*.003+p.id)*1.3)
 oval(0,3,44,43,dark,'#14415e88',1.5)
 oval(0,0,44,43,gradient(0,-43,0,42,p.team?'#ffabcd':'#fff599',c,c,dark))
 for(let n=0;n<4;n++){
 let a=n*Math.PI/2+.45
 arc(0,0,35,a,a+.38,'#fff8ef',17)
 }
 arc(0,0,40,-2.95,-1.77,'#ffffffac',3)
 arc(0,0,40,-1.64,-1.45,'#fff',3)
 oval(0,0,29,28,dark)
 oval(0,2,27,25,'#006d96')
 g.translate(0,-4)
 function pair(fn){for(const s of [1,-1]){g.save();g.scale(s,1);fn();g.restore()}}
 pair(()=>{
 oval(16,24,8,7,shade,'#54291f66',1)
 oval(16,22,7,6,k===1?ink:fur)
 poly([[14,24],[14,26]],null,'#52221655',1.2)
 })
 if(k===2)for(let i=0;i<14;i++)oval(Math.cos(i*.449)*23,Math.sin(i*.449)*23-3,10,10,shine(Math.cos(i*.449)*23,Math.sin(i*.449)*23-3,11,'#d9671a','#8e3718'))
 pair(()=>{
 if([7,3].includes(k)){
 poly([[8,-21],[24,-32],[24,-9]],fur,shade,2)
 poly([[14,-20],[22,-27],[22,-13]],'#fa8680')
 }else if(k===5){
 oval(13,-19,12,13,fur,shade,1.5)
 }else{
 const x=k===6?24:18,y=k===6?-6:-20,r=k===4?13:9
 oval(x,y,r,r,k===1?ink:shade)
 oval(x,y,r*.66,r*.66,k===1?'#394164':k===2?'#974619':'#ffab99')
 }
 })
 oval(0,-3,26,24,'#52201b50')
 oval(0,-5,26,24,coat)
 if(k===6){pair(()=>oval(9,-6,13,14,'#ffc887'));oval(0,6,17,11,'#ffcd92')}
 if(k===5)oval(0,5,21,12,'#eaff9c')
 if(k===0||k===7){
 for(let i=-1;i<2;i++)poly([[i*7-2,-26+Math.abs(i)*2],[i*7+2,-26+Math.abs(i)*2],[i*6,-14]],k===0?'#633425':'#dc8034')
 pair(()=>{for(let i=0;i<2;i++)poly([[25,-9+i*7],[18,-6+i*6],[25,-4+i*6]],k===0?'#633425':'#d97b31')})
 }
 if(k===1)pair(()=>{g.translate(11,-7);g.rotate(-.42);oval(0,0,8,10,'#21233a')})
 if([0,2,7].includes(k))pair(()=>oval(5,5,8,7,'#fff3d5'))
 pair(()=>{
 const y=k===5?-18:-7,x=k===5?13:11
 if(k===5)oval(x,y,8,9,'#fff')
 if(Math.sin(time*.0025+p.id*2)>.992)arc(x,y,3,Math.PI,2*Math.PI,ink,2)
 else{
 oval(x,y,3.9,5,'#23182b')
 oval(x-1.2,y-2,1.55,1.65,'white')
 }
 oval(17,2,4.5,2.3,'#ff777987')
 if(k===7)for(let i=0;i<2;i++)poly([[13,5+i*3],[28,3+i*6]],null,'#793528',1.2)
 })
 if(k===3){
 oval(0,4,10,7,'#ec6a84');oval(0,3,10,6,'#ff8c9f')
 pair(()=>oval(4,3,1.8,2.5,'#9b3849'))
 }else if(k===4)oval(0,0,6,8,ink)
 else if(k===5)arc(0,-2,11,.3,Math.PI-.3,ink,2)
 else{
 oval(0,0,4.3,3.1,'#341e24')
 pair(()=>arc(4,3,4,0,Math.PI,'#341e24',1.7))
 }
 if(k===2||k===6){
 round(-23,-15,46,4,2,ink)
 pair(()=>{
 round(2,-15,18,14,6,gradient(0,-15,0,-1,'#036995','#142142'),ink,2)
 poly([[6,-6],[11,-12]],null,'#95f2fd',2)
 })
 }
 g.restore()
}
let fx=[]
function effect(type,x,y,value){
 fx.push({x,y,type,value,t:performance.now(),duration:type==='rescue'?1500:type==='splash'?1050:420})
 tone(type==='rescue'?960:type==='hit'?240+value*34:125)
 if(type==='splash'&&audio&&sound){
  const length=Math.floor(audio.sampleRate*.45)
  const buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length)**3
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  source.buffer=buffer;filter.frequency.value=2900;filter.frequency.exponentialRampToValueAtTime(350,audio.currentTime+.42)
  gain.gain.value=.29;source.connect(filter).connect(gain).connect(audio.destination);source.start()
 }
}
function wake(p,time){
 const speed=Math.hypot(p.vx,p.vy)
 if(speed<.4)return
 g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.vy,p.vx))
 for(let i=0;i<20;i++){
  const u=(i*.173+time/450)%1
  g.globalAlpha=(1-u)*Math.min(1,speed/4)
  const x=-p.r*.48-u*speed*13,y=(i%2?1:-1)*(p.r*(.59+u*.66)+Math.sin(i)*6)
  oval(x,y,4+i%4,2+i%3,'#dfffff',i%3?'#ffffff':'#3fbddd',1)
 }
 arc(0,0,p.r+3,-1.2,1.2,'#ffffffc9',4);g.restore()
}
function rescueMarker(p,n,time){
 g.save();g.translate(p.x,p.y)
 if(portrait)g.rotate(-Math.PI/2)
 g.translate(p.r*.68,-p.r*.68+Math.sin(time/210)*2)
 oval(0,2,20,20,'#123455')
 oval(0,0,18,18,'#ff493c','#fff',2)
 for(let i=0;i<4;i++)arc(0,0,15,i*1.571-.3,i*1.571+.3,'white',6)
 oval(0,0,11,11,'#113659')
 g.font='900 17px Arial';g.fillStyle='white';g.textAlign='center';g.fillText(n,0,6)
 g.restore()
}
function spray(o,time){
 const u=Math.max(0,(time-o.t)/o.duration),hit=o.type==='hit',back=o.type==='rescue'
 const x=Math.min(910,Math.max(50,o.x)),y=Math.min(570,Math.max(50,o.y))
 g.save();g.translate(x,y)
 if(portrait)g.rotate(-Math.PI/2)
 g.globalAlpha=1-u*u
 if(!hit){
  for(let i=0;i<3;i++){
   const r=12+Math.max(0,u-i*.12)*102
   oval(0,0,r,r*.68,null,i===0?'#ecffff':'#9ff8ff',6*(1-u)+1)
  }
  const h=Math.sin(Math.PI*Math.min(1,u*1.6))
  if(h>0){
   g.save();g.scale(.5+.7*h,h)
   g.beginPath();g.moveTo(-55,10)
   g.quadraticCurveTo(-46,-17,-72,-46)
   g.bezierCurveTo(-38,-43,-38,-9,-31,-32)
   g.bezierCurveTo(-18,-66,-46,-76,-33,-84)
   g.bezierCurveTo(-14,-89,-12,-24,0,-44)
   g.bezierCurveTo(14,-69,9,-108,26,-99)
   g.bezierCurveTo(41,-90,7,-25,31,-31)
   g.bezierCurveTo(55,-42,58,-72,72,-58)
   g.quadraticCurveTo(47,-20,57,9)
   g.quadraticCurveTo(0,33,-55,10)
   paint(gradient(0,-92,0,18,'#fff','#8ef3ff','#23bdf0','#119eea55'),'#ecffff',4)
   g.restore()
  }
 }
 for(let i=0;i<(hit?15:36);i++){
  const a=i*2.4,r=(hit?58:95+i%5*13)*u,dx=r*Math.cos(a),dy=r*Math.sin(a)*.7-Math.sin(u*Math.PI)*(hit?15:45+i%8*7)
  const size=(hit?5:8)*(1-u)*(.6+i%3*.3)
  oval(dx,dy,size,size*1.25,hit?'#ffdf54':back?'#8effbe':'#59dfff','white',1.5)
 }
 if(!hit){
  g.translate(0,-26-38*u)
  g.rotate(-.1)
  g.textAlign='center';g.lineWidth=7;g.strokeStyle=ink;g.font='italic 1000 27px Arial'
  const text=back?'+1 RESCUE!':'SPLASH!'
  g.strokeText(text,0,0);g.fillStyle=back?'#91ffb7':'white';g.fillText(text,0,0)
 }
 g.restore()
}
function frame(time){
 g.clearRect(0,0,960,620);island()
 for(const p of units)if(p.alive)wake(p,time)
 for(let p of units)if(p.alive){
 if(!moving&&!over&&p.team===side){
 oval(p.x,p.y,p.r+6+Math.sin(time/300)*2,p.r+6+Math.sin(time/300)*2,null,'#fff',3)
 }
 const revived=fx.find(o=>o.type==='rescue'&&o.value===p.id)
 const jump=revived?Math.sin(Math.PI*Math.min(1,Math.max(0,time-revived.t)/600)):0
 g.save()
 g.translate(portrait?-jump*40:0,portrait?0:-jump*40)
 animal({...p,r:p.r*(1+jump*.24)},time)
 g.restore()
 }
 if(rescue)for(const p of units)if(p.alive&&p.team!==(mode==='local'?side:me)){
  const n=units.filter(q=>q.heldBy===p.id).length
  if(n)rescueMarker(p,n,time)
 }
 if(aim){
 const {id,x,y}=aim,p=units[id],len=Math.hypot(x,y),power=Math.min(1,len/FULL_POWER)
 if(len>4){
 g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(y,x))
 g.setLineDash([5,10]);poly([[0,0],[-Math.min(len,FULL_POWER),0]],null,ink,4);g.setLineDash([])
 const l=42+power*134
 poly([[p.r,-8],[l,-8],[l,-20],[l+28,0],[l,20],[l,8],[p.r,8]],power>.8?'#ff7956':'#ffda44',ink,4)
 g.restore()
 }
 }
 fx=fx.filter(o=>time-o.t<o.duration)
 for(const o of fx)spray(o,time)
 requestAnimationFrame(frame)
}
