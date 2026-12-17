const popup=$('popup'),teams=['Sunshine','Coral']
let difficulty='Medium'
let mode='solo',side=0,units,aim,moving,over,turn,me=0,sound=true,audio,peer,conn,timeout,cpuTimer,simTimer,pending
let layoutSeed,rescue=true,preference=true
function tone(freq){
 if(!sound)return
 try{
 audio??=new AudioContext();audio.resume()
 const osc=audio.createOscillator(),amp=audio.createGain()
 osc.connect(amp).connect(audio.destination)
 osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(freq*.44,audio.currentTime+.18)
 amp.gain.value=.075;amp.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.2)
 osc.start();osc.stop(audio.currentTime+.21)
 }catch{}
}
function count(t){return units.filter(p=>p.team===t&&p.alive).length}
function mine(){return mode==='local'||side===me}
function label(t){return mode==='local'?teams[t]:t===me?'Your':mode==='solo'?'CPU':'Rival'}
function drawUI(){
 $('solo').textContent=mode==='solo'?'Solo ▾':'Solo'
 $('seals').title=mode==='solo'?'CPU difficulty: '+difficulty:''
 $('rescue').setAttribute('aria-pressed',rescue)
 $('rescue').textContent='Rescue '+(rescue?'on':'off')

 $('penguins').textContent='Sunshine · '+count(0)
 $('seals').textContent=(mode==='solo'?difficulty:'Coral')+' · '+count(1)
 $('turn').textContent=over?'Finished':moving?'Sliding…':label(side)+(mode==='local'?' to shoot':side===me?' turn':'’s turn')
 $('message').textContent=over?'Choose restart to play again':moving?'Making waves!':mine()?'Pull back a '+(side?'pink':'yellow')+' float and release!':mode==='solo'?'Coral is lining up a shot…':'Waiting for your friend…'
 for(let name of ['solo','local','online'])$(name).classList.toggle('active',mode===name)
}
function btn(name,fn,active=false){
 const b=document.createElement('button');b.textContent=name;b.onclick=fn
 if(active)b.className='active'
 return b
}
function dialog(title,body,...buttons){
 popup.innerHTML='<h2>'+title+'</h2>'+body;popup.append(...buttons)
 if(!popup.open)popup.showModal()
}
function disconnect(){
 clearTimeout(timeout);const old=peer;peer=conn=null;old?.destroy()
}
function start(m='solo',t=0,rule=preference,seed=crypto.getRandomValues(new Uint32Array(1))[0]){
 layoutSeed=seed
 rescue=rule
 if(m!=='online')disconnect()
 clearTimeout(cpuTimer);clearTimeout(simTimer)
 mode=m;me=t;units=lineup(layoutSeed);side=turn=0;pending=aim=null;moving=over=false;fx=[]
 popup.close();drawUI()
}
function settle(shooter){
 const revived=resolveRescues(units,shooter,rescue)
 for(const p of revived)effect('rescue',p.x,p.y,p.id)

 moving=false;turn++;side=1-side
 over=!count(0)||!count(1)||turn>=120
 drawUI()
 if(revived.length)$('message').textContent=revived.length===1?species[revived[0].id%8]+' is back!':revived.length+' animals rescued!'
 else if(rescue&&units.some(p=>p.team===side&&p.heldBy!=null))$('message').textContent='Knock out a marked float to rescue your team!'
 if(over){
 let winner=count(0)>count(1)?0:1
 dialog(count(0)===count(1)?'Draw!':teams[winner]+' win!', '<p>'+count(0)+' yellow and '+count(1)+' pink floats remain.</p>',btn('View pool',()=>popup.close()),btn(mode==='online'?'New room':'Play again',()=>mode==='online'?lobby():start(mode),true))
 }else if(mode==='solo'&&side){
 cpuTimer=setTimeout(()=>{
  aim=plan(units,rescue,difficulty)
  $('message').textContent='CPU · '+species[aim.id%8]+' · '+powerPercent(aim.x,aim.y)+'% power'
  cpuTimer=setTimeout(()=>fire(aim),680)
 },550)
 }else if(pending){
 const shot=pending;pending=null;receive(shot)
 }
}
function fire(shot){
 const {id,x,y}=shot
 if(mode==='online'&&mine())conn.send({id,x,y,turn})
 aim=null;moving=true;launch(units[id],x,y);tone(660);drawUI()
 let time=performance.now(),steps=0
 function advance(){
  const now=performance.now()
  while(time<=now){
   time+=1000/120
   if(!tick(units,effect)||++steps>=320){settle(units[id]);return}
  }
  simTimer=setTimeout(advance,8)
 }
 advance()
}
function receive(s){
 if(moving&&s?.turn===turn+1&&side===me){pending=s;return}
 if(over||moving||mine()||s?.turn!==turn||!Number.isInteger(s.id)||!units[s.id]?.alive||units[s.id].team!==side||![s.x,s.y].every(Number.isFinite)||Math.hypot(s.x,s.y)>5000)return
 fire(s)
}
function point(e){
 const r=ice.getBoundingClientRect()
 const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
 return portrait?[v*960,(1-u)*620]:[u*960,v*620]
}
ice.onpointerdown=e=>{
 if(e.button!==0||!mine()||moving||aim||over)return
 const [x,y]=point(e)
 const p=units.find(p=>p.alive&&p.team===side&&Math.hypot(p.x-x,p.y-y)<p.r+14)
 if(!p)return
 ice.setPointerCapture(e.pointerId)
 $('message').textContent=species[p.id%8]+' · Pull to aim';aim={id:p.id,x:0,y:0,pointer:e.pointerId,startX:x,startY:y,sx:e.clientX,sy:e.clientY}
 tone(530)
}
ice.onpointermove=e=>{
 if(aim?.pointer!==e.pointerId)return
 const [x,y]=point(e)
 const dx=e.clientX-aim.sx,dy=e.clientY-aim.sy
 // Distance along the pull ray before the pointer would leave the viewport.
 const roomX=dx?(dx>0?innerWidth-aim.sx:-aim.sx)/dx:Infinity
 const roomY=dy?(dy>0?innerHeight-aim.sy:-aim.sy)/dy:Infinity
 const distance=Math.hypot(aim.startX-x,aim.startY-y)
 const room=distance?distance*Math.min(roomX,roomY):96
 Object.assign(aim,pullShot(aim.startX-x,aim.startY-y,room))
 $('message').textContent=species[aim.id%8]+' · '+powerPercent(aim.x,aim.y)+'% power'
}
ice.onpointerup=e=>{
 if(aim?.pointer!==e.pointerId)return
 ice.onpointermove(e)
 if(Math.hypot(aim.x,aim.y)>0)fire(aim)
 else{aim=null;drawUI()}
}
ice.onpointercancel=e=>{if(aim?.pointer===e.pointerId){aim=null;drawUI()}}
$('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'FX':'×';tone(750)}
const back=()=>btn('Back',()=>popup.close())
$('help').onclick=()=>{dialog('How to play','<p>Take turns launching one animal. Pull it away from your target and release. The arrow shows direction and strength. Return to your starting point to cancel. You can reach 100% power. In solo mode the CPU tops out at 85%.</p><p>Small animals slide farther. Big ones hit harder. Bounce off the striped rails. Knock the other team out through an open gap while keeping yours safe. After 120 shots, the larger team wins.</p>'+rescueInfo,back());const home=document.createElement('a')
 home.className='world-home'
 home.href='../#games'
 home.textContent="← Levi's World"
 popup.append(home)
}
function change(fn){
 if(over||(!moving&&!turn&&mode!=='online'))return fn()
 dialog('Leave match?','<p>This ends the current game.</p>',back(),btn('Continue',fn,true))
}
const rescueInfo='<p>Life rings count captives on both teams. Knock out an opposing float marked with a life ring to bring back every teammate it eliminated. The number shows how many will return. If a marked float falls in on its own, its captives also return.</p>'
$('rescue').onclick=()=>{
 const toggle=()=>{preference=!rescue;start(mode)}
 if(mode==='online')return dialog('Rescue '+(rescue?'on':'off'),rescueInfo+'<p>The host sets this rule before creating the room.</p>',back())
 if(!over&&(moving||turn))return dialog('Change the rules?',rescueInfo+'<p>This starts a new match.</p>',back(),btn('Turn rescue '+(rescue?'off':'on'),toggle,true))
 toggle()
}
$('solo').onclick=()=>change(()=>dialog('Solo difficulty','<p>Choose a level to start a new match.</p>',
 ...['Easy','Medium','Hard'].map(level=>btn(level,()=>{
  difficulty=level
  start()
 },level===difficulty)),back()))
$('local').onclick=()=>change(()=>start('local'))
$('online').onclick=()=>change(lobby)
$('reset').onclick=()=>change(()=>mode==='online'?lobby():start(mode))
function lobby(){
 start()
 dialog('Play a friend','<p>Rescue '+(rescue?'on':'off')+' · Host sets the rules</p><div id="create"></div><p>Or enter a room code</p><input id="join" maxlength="6" placeholder="CODE" aria-label="Room code"><span id="go"></span><p id="error"></p>',back())
 $('create').append(btn('Create room',()=>connect(),true))
 function join(){
  const code=$('join').value.trim().toUpperCase()
  if(/^[A-Z0-9]{6}$/.test(code))connect(code)
  else $('error').textContent='Enter six letters or numbers.'
 }
 $('go').append(btn('Join',join));$('join').onkeydown=e=>{if(e.key==='Enter')join()}
}
function connect(code){
 const host=!code
 if(host)code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')
 const id='pool-zvl-4-'+code,local=peer=host?new Peer(id):new Peer()
 let busy=false
 const cancel=()=>btn('Cancel',()=>start())
 dialog('Connecting…','',cancel())
 function fail(){
  if(local!==peer||over)return
  start();dialog('Room closed','<p>Check your code and connection. Both players need to keep this page open.</p>',back(),btn('Retry',lobby,true))
 }
 function wait(){clearTimeout(timeout);timeout=setTimeout(fail,25000)}
 wait()
 local.on('error',()=>{if(!conn)fail()})
 local.on('open',()=>{
  if(local!==peer)return
  if(!host)return accept(local.connect(id,{reliable:true}))
  clearTimeout(timeout)
  dialog('Room code','<div id="code">'+code+'</div><p>Send this code to your friend.<br>Waiting for them to join…</p>',btn('Copy code',async e=>{try{await navigator.clipboard.writeText(code);e.target.textContent='Copied'}catch{e.target.textContent='Select code above'}},true),cancel())
 })
 local.on('connection',c=>host?accept(c):c.close())
 function accept(c){
  if(busy||local!==peer)return c.close()
  busy=true;wait()
  c.on('open',()=>{
   if(local!==peer)return
   conn=c
   if(host){
    clearTimeout(timeout);start('online',0)
    c.send({rule:rescue,seed:layoutSeed})
   }
  })
  c.on('data',s=>{
   if(c!==conn)return
   if(!host&&mode!=='online'&&typeof s?.rule==='boolean'&&Number.isInteger(s.seed)){
    clearTimeout(timeout);start('online',1,s.rule,s.seed)
   }else if(mode==='online')receive(s)
  })
  c.on('close',fail);c.on('error',fail)
 }
}
popup.oncancel=()=>{if(peer&&mode!=='online')start()}
start();requestAnimationFrame(frame)
