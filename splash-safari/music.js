// Original 16-bar score. Render once, wrapping note tails over the loop boundary.
function compose(summer){
 const rate=24000,beat=60/(summer?104:88)
 const mix=new Float32Array(Math.round(64*beat*rate))
 let seed=12345
 const noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
 const sin=Math.sin
 function note(at,key,kind,vol,length){
  const offset=Math.round(at*beat*rate),freq=2*Math.PI*440*2**((key-69)/12)
  for(let i=0;i<length*rate;i++){
   const t=i/rate,p=t*freq
   let v
   switch(kind){
    case 'drum':
     v=sin(p+7*(1-Math.exp(-46*t)))*Math.exp(-8*t)+.24*noise()*Math.exp(-98*t)
     break
    case 'sand':v=(noise()-noise())*Math.exp(-31*t);break
    case 'rim':v=(sin(p)+.6*noise()+.4*sin(p*1.58))*Math.exp(-29*t);break
    case 'pad':v=(sin(p)+sin(p*1.003)+.38*sin(p*2))*.4*sin(Math.PI*t/length);break
    case 'bass':v=(sin(p)+.32*sin(2*p)+.09*sin(3*p))*Math.exp(-2.3*t);break
    case 'bell':v=sin(p+.93*sin(2.01*p)*Math.exp(-10*t))*Math.exp(-4*t)+.23*sin(3.99*p)*Math.exp(-12*t);break
    default:v=(sin(p)+.46*sin(2.005*p)+.23*sin(3.01*p)+.35*sin(5*p)*Math.exp(-16*t))*Math.exp(-3.5*t)
   }
   mix[(offset+i)%mix.length]+=vol*v*Math.min(1,i/72,(length*rate-i)/900)
  }
 }
 const chords=summer?[[41,57,60,64,67],[43,55,59,62,69],[40,55,59,62,67],[45,57,60,64,67]]:
 [[38,50,57,65],[34,50,53,57],[36,48,55,62],[33,45,52,62]]
 const theme=summer?[
 [69,0,72,76,0,74,72,0],[0,67,0,69,71,0,74,0],[71,0,67,0,64,67,0,71],[72,0,0,69,0,0,64,67],
 [69,72,0,76,79,0,76,0],[74,0,71,69,0,67,0,0],[0,64,67,0,71,74,0,71],[69,0,0,0,72,0,67,0]]:
 [[62,0,69,0,0,65,64,0],[62,0,0,0,57,0,58,0],[60,0,67,0,69,70,0,67],[64,0,0,0,0,57,60,0],
 [62,0,65,69,0,74,0,0],[77,0,76,0,74,0,69,0],[67,0,0,70,69,0,65,0],[64,0,0,0,0,0,0,0]]
 for(let bar=0;bar<16;bar++){
  const a=4*bar,[root,...harmony]=chords[bar%4]
  harmony.forEach((n,i)=>{
   note(a+i*.025,n,'pad',summer?.046:.076,beat*4.3)
   if(summer)for(const j of [.5,1.5,2.75,3.5])note(a+j+i*.009,n,'pluck',.036,.32)
  })
  for(const j of (summer?[0,1.75,2.5,3.5]:[0,2.5])){
   note(a+j,root+(j===2.5?7:0),'bass',.21,beat*(summer?.79:1.45))
  }
  for(const j of (summer?[0,2,2.75]:[0,1.5,3]))note(a+j,summer?36:39,'drum',j===0?.32:.18,.65)
  for(const j of (summer?[1,3]:[2]))note(a+j,summer?78:70,'rim',.083,.25)
  for(let i=0;i<8;i++){
   const at=a+i*.5+(summer&&i%2?.035:0)
   if(summer||bar>=4)note(at,0,'sand',i%2?.036:.014,.2)
   const n=theme[bar%8][i]
   if(n){
    note(at,n,summer?'bell':'pluck',.15,1.4)
    note(at+.75,n,summer?'bell':'pluck',.035,1.2)
    if(bar>=8&&i%2===0)note(at+.015,n-12,'pluck',.055,1)
   }else if(bar>=8)note(at,harmony[(bar+i)%harmony.length]+12,'bell',.044,1)
  }
 }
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
