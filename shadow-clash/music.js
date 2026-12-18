// Original 32-bar loops. Note tails wrap into the next downbeat.
function compose(){
 const rate=24000,beat=60/144
 const mix=new Float32Array(Math.round(128*beat*rate))
 let seed=12345
 const noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
 const {sin,exp,PI}=Math
 function note(at,key,kind,vol,length){
  const offset=Math.round(at*beat*rate),freq=2*PI*440*2**((key-69)/12)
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
    case 'bow':{
     const q=p+.13*sin(31*t)
     v=(sin(q)+.65*sin(q*1.995)+.36*sin(3*q)+.24*sin(4.01*q)+.57*sin(q*1.006)+.04*noise())*Math.min(1,t*20,(length-t)*9)
     break
    }
    case 'gong':v=(sin(p)+.52*sin(1.47*p)+.37*sin(2.38*p)+.18*sin(4.13*p))*exp(-1.5*t);break
    case 'rim':v=(sin(p)+.6*noise()+.4*sin(p*1.58))*exp(-29*t);break
    case 'bass':v=(sin(p)+.4*sin(2*p)+.16*sin(3*p))*exp(-2.3*t);break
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
 // D minor, 32 bars. Alternate the high flute with plucked responses.
 const phrases=[
  [[0,74,5],[6,75,1],[7,74,2],[10,69,5]],
  [[0,67,3],[3,69,2],[6,74,7],[14,72,2]],
  [[0,70,5],[6,69,2],[9,67,3],[12,65,4]],
  [[0,63,2],[2,65,2],[4,69,6],[11,67,2],[14,65,2]],
  [[0,74,4],[4,77,3],[7,79,2],[9,81,6]],
  [[0,82,2],[2,81,4],[7,77,2],[10,74,5]],
  [[0,75,3],[4,79,4],[8,77,2],[10,75,2],[12,74,3]],
  [[0,69,7],[8,72,2],[10,69,2],[12,67,2],[14,69,2]]
 ]
 for(let bar=0;bar<32;bar++){
  const section=bar>>3,b=bar%8,quiet=section===2&&b<4,full=section===3
  const root=[38,38,34,31,38,34,39,33][b]
  const hit=(s,k,type,v,len)=>note(bar*4+s/4,k,type,v,len*beat)
  for(const k of [root,root+7,root+12])hit(0,k,'bow',quiet ? .055:.081,4.2)
  if(!quiet){
   for(const s of [0,3,6,8,11,14]){
    hit(s,root+(s===6||s===14?7:0),'drum',s===0 ? .49:s===8 ? .34:.21,1.45)
    hit(s,root+12,'bow',.138,.39)
   }
   for(let s=0;s<16;s+=2){
    hit(s,root+12+[0,7,12,7,0,12,7,12][s/2],'pluck',s%4 ? .071:.115,.68)
    if(section>0)hit(s+.04,74,'sand',.033,.22)
   }
   for(const s of [4,12])hit(s,54,'rim',.13,.4)
  }else hit(0,38,'drum',.36,2)
  if(b%4===3||full)for(const s of [9,10,12,13,14,15])
   hit(s,58-s,'drum',.08+(s-9)*.032,.67)
  if(b===0||b===4){
   hit(0,38,'gong',.23,6)
   hit(0,26,'bass',.23,3)
  }
  for(const [s,k,len] of phrases[b]){
   const flute=section===1||quiet||full||b%2
   hit(s,k,flute?'flute':'pluck',flute ? .144:.21,len/4+.06)
   if(full||!flute)hit(s,k-12,'bow',.116,len/4+.12)
   if(full||quiet)hit(s+.08,k-12,'pluck',.11,.85)
  }
 }
 // Wrap early reflections around the loop boundary.
 const dry=mix.slice()
 for(const [seconds,gain] of [[.071,.12],[.137,.1],[beat*.75,.16],[beat*1.5,.085]]){
  const delay=Math.round(seconds*rate)
  for(let i=0;i<mix.length;i++)mix[(i+delay)%mix.length]+=dry[i]*gain
 }
 let peak=.01
 for(let i=0;i<mix.length;i++){
  mix[i]=Math.tanh(mix[i]*1.65)
  peak=Math.max(peak,Math.abs(mix[i]))
 }
 for(let i=0;i<mix.length;i++)mix[i]=.92*mix[i]/peak
 return {mix,rate}
}
if(typeof document==='undefined'){
 self.onmessage=()=>{
  const song=compose()
  self.postMessage(song,[song.mix.buffer])
  self.close()
 }
}else (()=>{
 const script=document.currentScript.src
 const button=document.getElementById('music')
 const key='shadowMusic'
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
   worker.postMessage(null)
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
