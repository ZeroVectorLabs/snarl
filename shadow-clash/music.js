// Original 32-bar loops. Note tails wrap into the next downbeat.
function compose(summer){
 const rate=24000,beat=60/(summer?132:126)
 const mix=new Float32Array(Math.round(128*beat*rate))
 let seed=12345
 const noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
 const {sin,exp,PI}=Math
 function note(at,key,kind,vol,length){
  const offset=Math.round(at*beat*rate),freq=2*PI*440*2**((key-69)/12)
  let last=0
  for(let i=0;i<length*rate;i++){
   const t=i/rate,p=t*freq
   let v
   switch(kind){
    case 'drum':{
     const phase=p+5*(1-exp(-45*t))
     v=(sin(phase)+.4*sin(1.52*phase)+.23*sin(2.04*phase))*exp(-7*t)+.3*noise()*exp(-80*t)
     break
    }
    case 'sand':v=(noise()-noise())*exp(-33*t);break
    case 'snare':last=.42*last+.58*noise();v=(last+sin(p)*.37)*exp(-21*t);break
    case 'rim':v=(sin(p)+.6*noise()+.4*sin(p*1.58))*exp(-29*t);break
    case 'bass':v=(sin(p)+.4*sin(2*p)+.16*sin(3*p))*exp(-2.3*t);break
    case 'bell':v=sin(p+1.5*sin(2.61*p)*exp(-10*t))*exp(-10*t);break
    case 'brass':{
     const q=p+.12*sin(34*t)-.95*(1-exp(-95*t))
     v=(sin(q)+.63*sin(2*q)+.37*sin(3*q)+.22*sin(4*q)+.12*sin(5*q))*Math.min(1,t*47)*(.7+.3*exp(-11*t))
     break
    }
    case 'flute':{
     const q=p+.22*sin(33*t)+1.6*exp(-39*t)
     v=(sin(q)+.24*sin(2*q)+.05*noise())*Math.min(1,t*24)
     break
    }
    default:v=(sin(p)+.52*sin(2.005*p)+.31*sin(3.01*p)+.52*sin(5*p)*exp(-16*t)+.25*noise()*exp(-100*t))*exp(-4*t)
   }
   mix[(offset+i)%mix.length]+=vol*v*Math.min(1,i/42,(length*rate-i)/820)
  }
 }
 // Two syncopated melodies, each in sixteenth-note positions.
 const melody=summer?[
 [[0,76,2],[3,79,2],[6,81,4],[11,79,2],[14,76,2]],
 [[2,73,2],[5,76,2],[8,79,3],[12,76,2],[14,73,2]],
 [[0,74,4],[6,77,2],[9,81,2],[12,84,3]],
 [[0,83,2],[3,81,2],[6,79,5],[14,74,2]],
 [[0,76,3],[4,79,2],[7,84,4],[12,83,2],[14,81,2]],
 [[0,79,3],[6,76,3],[10,73,2],[13,76,2]],
 [[0,77,2],[3,74,2],[6,72,3],[10,71,2],[13,74,2]],
 [[0,72,6],[8,67,2],[11,69,2],[14,71,2]]
 ]:[
 [[0,62,2],[2,69,2],[5,74,3],[9,72,2],[12,69,3]],
 [[0,65,4],[6,62,2],[8,65,2],[11,69,2],[14,72,2]],
 [[0,79,4],[5,77,2],[8,72,2],[10,74,2],[13,67,2]],
 [[0,69,5],[6,65,2],[8,64,4],[13,60,2]],
 [[0,62,2],[3,65,2],[6,69,2],[8,74,3],[12,77,3]],
 [[0,81,4],[5,77,2],[8,74,4],[14,72,2]],
 [[0,67,2],[2,69,2],[4,72,2],[7,74,2],[10,77,2],[12,79,3]],
 [[0,76,3],[4,72,2],[7,69,4],[12,64,2],[14,65,2]]
 ]
 const chords=summer?[[36,64,67,69,72],[33,61,67,69,76],[38,62,65,69,72],[31,62,65,71,76]]:
 [[38,50,57,62,65],[34,46,53,57,62],[36,48,55,60,67],[33,45,52,57,64]]
 for(let bar=0;bar<32;bar++){
  const [root,...h]=chords[bar%4],a=bar*4
  const fill=bar%4===3,breakdown=bar>=16&&bar<20,finale=bar>=24
  const hit=(i,n,k,v,d)=>note(a+i/4,n,k,v,d)
  if(summer){
   // Surdo call and answer, chocalho, caixa, two agogo bells.
   for(let i=0;i<16;i++){
    hit(i+(i%2?.05:0),0,'sand',[.026,.039,.022,.059][i%4],.12)
    hit(i,57,'snare',[0,3,6,10,12,15].includes(i)?.14:.041,.15)
   }
   for(const i of [0,4,8,12])hit(i,i%8?35:42,'drum',i%8?.31:.18,.43)
   for(const i of (bar%2?[2,5,8,11,14]:[0,3,6,10,13]))hit(i,i%3?78:73,'bell',.065,.24)
   for(const i of [0,3,7,10,12,15])h.forEach((n,j)=>hit(i+j*.033,n,'pluck',i%2?.049:.034,.145))
   for(const i of [0,6,8,11,14])hit(i,root+({6:7,11:12,14:7}[i]||0),'bass',.19,.26)
  }else{
   for(const i of [0,3,6,8,11,14]){
    hit(i,i%4?46:37,'drum',i%4?.17:.32,.54)
    hit(i,root+(i===6||i===14?12:0),'bass',.19,.23)
   }
   for(const i of [4,12]){hit(i,56,'snare',.21,.25);hit(i,73,'rim',.095,.17)}
   for(let i=0;i<16;i++){
    if(i%2===0||finale)hit(i,0,'sand',i%4===2?.059:.029,.17)
    if(i%2===0||bar%2&&i%4===3)hit(i,h[[0,1,2,1,3,1,2,1][i>>1]],'pluck',.086,.29)
   }
   if(bar%4===0)hit(0,58,'bell',.12,.7)
  }
  if(fill)for(let i=0;i<6;i++)hit(12+i*.65,55-i*3,'drum',.09+i*.016,.27)
  if(breakdown){
   for(const i of [2,5,9,14])hit(i,summer?89:81,'flute',.067,.14)
   continue
  }
  for(const [i,n,d] of melody[bar%8]){
   const lead=summer?'brass':bar%2||bar>=8&&!finale?'flute':'pluck'
   const length=beat*d*.245
   hit(i,n,lead,summer?.098:.158,lead==='pluck'?.54:length)
   hit(i+3,n,lead,.029,length)
   if(finale||bar>=8&&i%2===0)hit(i+.05,n-12,summer?'brass':'pluck',.079,length)
   if(summer&&finale&&d>=3)hit(i,n-5,'brass',.046,length)
  }
 }
 const peak=mix.reduce((n,x)=>Math.max(n,Math.abs(x)),0)
 for(let i=0;i<mix.length;i++)mix[i]=.92*mix[i]/peak
 return {mix,rate}
}
if(typeof document==='undefined'){
 self.onmessage=e=>{
  const song=compose(e.data)
  self.postMessage(song,[song.mix.buffer])
  self.close()
 }
}else (()=>{
 const script=document.currentScript.src
 const button=document.getElementById('music')
 const summer=!!document.getElementById('ice'),key=summer?'safariMusic':'shadowMusic'
 let enabled=true,ctx
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 function update(){
  button.setAttribute('aria-pressed',enabled)
  button.title=enabled?'Mute music':'Play music'
  button.textContent=enabled?'♫':'–'
  if(ctx){
   if(enabled&&!document.hidden)ctx.resume()
   else ctx.suspend()
  }
 }
 function play(){
  if(!enabled||document.hidden)return
  if(!ctx){
   ctx=new AudioContext()
   const worker=new Worker(script)
   worker.onmessage=({data:{mix,rate}})=>{
   const buffer=ctx.createBuffer(1,mix.length,rate)
   buffer.copyToChannel(mix,0)
   const source=ctx.createBufferSource(),volume=ctx.createGain()
   source.buffer=buffer;source.loop=true;source.connect(volume).connect(ctx.destination)
   volume.gain.value=.21;source.start()
   }
   worker.postMessage(summer)
  }
  ctx.resume()
 }
 button.onclick=()=>{
  enabled=!enabled
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  update();play()
 }
 function unlock(e){
  if(e.target.closest('#music,#sound,#audio')||e.key==='Tab'||!enabled||ctx)return
  play()
 }
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('visibilitychange',update)
 update()
})()
