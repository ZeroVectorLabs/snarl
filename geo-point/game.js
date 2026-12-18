const $=s=>document.querySelector(s), tiers=['Easy','Mid','Hard','Expert','Ultra']
let best={}, tier=0, level=0, done=false, player, board=[]

function buttons(selector,labels,action){
 const box=$(selector)
 box.replaceChildren()
 return labels.map((label,i)=>{
  const btn=document.createElement('button')
  btn.innerHTML=label
  btn.onclick=()=>action(i)
  box.append(btn)
  return btn
 })
}
let afula=false, ultimate=false, runScore=0, record=0
try{
 board=JSON.parse(localStorage.pinBoard||'[]')
 // Convert five-turn records from the original 25,000-point scale once.
 for(const p of board){
  if(p.afulaBest!=null && !p.afulaMax){
   p.afulaBest=Math.round(p.afulaBest*10000/25000)
   p.afulaMax=10000
  }
 }
 $('#player').value=localStorage.lastPlayer||''
}catch{}
function total(scores){return Object.values(scores).reduce((a,b)=>a+b,0)}
function profile(){
 const name=$('#player').value.trim()
 player=board.find(p=>p.name.toLowerCase()===name.toLowerCase())||{name,scores:{},record:0}
 best=player.scores
 record=player.record
}
function ready(){
 const input=$('#player')
 input.value=input.value.trim()
 if(!input.reportValidity())return false
 profile()
 try{localStorage.lastPlayer=player.name}catch{}
 return true
}
function save(){
 if(!board.includes(player))board.push(player)
 player.record=record
 try{localStorage.pinBoard=JSON.stringify(board)}catch{alert('Score storage unavailable')}
}
$('#player').oninput=()=>menu()
function leaderboard(){
 const body=$('tbody')
 body.replaceChildren()
 for(const p of [...board].sort((a,b)=>total(b.scores)-total(a.scores)||b.record-a.record)){
 const row=body.insertRow()
 for(const value of [p.name,total(p.scores),p.record,p.afulaBest??'—'])row.insertCell().textContent=value
 }
 if(!board.length)body.insertRow().insertCell().textContent='No scores yet'
}
const minutesByTier=[10,8,5,2,1]
const clocks=document.querySelectorAll('.clock')
let timerId,deadline,expireRound
function stopClock(){
 clearInterval(timerId)
 expireRound=null
}
function tick(){
 if(!expireRound)return
 const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000))
 const display=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 for(const clock of clocks){
  if(clock.textContent!==display)clock.textContent=display
  clock.classList.toggle('urgent',seconds<=30)
 }
 if(seconds===0)expireRound()
}
function startClock(onExpiry){
 stopClock()
 deadline=Date.now()+(afula?3:minutesByTier[tier])*60000
 expireRound=onExpiry
 timerId=setInterval(tick,250)
 tick()
}
document.addEventListener('visibilitychange',tick)
window.addEventListener('pageshow',tick)
function menu(result){
 stopClock()
 $('#atlas').close()
 document.body.classList.remove('playing')
 afula=false
 profile();leaderboard()
 $('#cityBest').textContent='BEST '+(player.afulaBest||0).toLocaleString()+' / 10,000'
 $('main').hidden=true
 $('article').querySelector('iframe')?.remove()
 streetRequest++
 streetView?.setVisible(false)
 $('#menu').hidden=false
 window.scrollTo(0,0)
 $('#menu h2').textContent=result||'Choose your challenge'
 $('#record').textContent='BEST '+record.toLocaleString()+' / 25,000'
 const colors=['#cdfb69','#68e9df','#ffcb70','#ff9473','#d9a4ff']
 buttons('#modes',tiers.map((name,t)=>{
  return '<svg viewBox="0 0 50 32" aria-hidden="true" fill="'+colors[t]+'">'+Array.from({length:5},(_,i)=>'<rect x="'+(3+i*9)+'" y="'+(22-i*5)+'" width="6" height="'+(8+i*5)+'" rx="2" opacity="'+(i<=t?1:.16)+'"/>').join('')+'</svg>'+name+'<small>'+minutesByTier[t]+' min</small>'
 }),t=>{
  if(!ready())return
  ultimate=false
  start(t,Math.max(0,places[t].findIndex((_,i)=>best[t*12+i]==null)))
 })
 ultimate=false
 stats()
}
$('#back').onclick=()=>menu()
$('#afula').onclick=()=>{
 if(!ready())return
 afula=true
 runScore=0
 start(0,0)
}
function nextAfula(){
 if(level+1<afulaStops.length)return start(0,level+1)
 player.afulaMax=10000
 player.afulaBest=Math.max(player.afulaBest||0,runScore)
 save()
 menu('Afula · '+runScore.toLocaleString()+' / 10,000')
}
$('#ultimate').onclick=()=>{
 if(!ready())return
 ultimate=true
 runScore=0
 turn(0)
}
function turn(t){
 if(t<5)return start(t,Math.min(11,2*t+Math.floor(Math.random()*4)))
 record=Math.max(record,runScore)
 save()
 menu('Ultimate Turns · '+runScore+'/25000')
}
function stats(){
 $('#cityRules').hidden=!afula
 $('#worldRules').hidden=afula
 if(afula){
  $('#status').textContent=player.name+' · Afula · Turn '+(level+1)+' of '+afulaStops.length
  $('#score').textContent='★ '+runScore.toLocaleString()+' PTS'
  $('#progress').textContent='Afula'
  return
 }
 $('#status').textContent=player.name+' · '+tiers[tier]+' · Turn '+(ultimate?tier+1:level+1)
 $('#score').textContent='★ '+(ultimate?runScore:total(best)).toLocaleString()+' PTS'
 $('#progress').textContent=ultimate?'ULTIMATE TURNS':'WORLD TOUR'
}
const localGame=location.hostname!=='levi69.org'
$('#settings').hidden=!localGame
// Public browser key restricted to https://levi69.org/* and the Maps JavaScript and Embed APIs.
let mapsKey=localGame?'':'AIzaSyAij73lxs7O3TbG33PU9Nn3AY3FrZWUy30'
if(localGame)try{
 mapsKey=localStorage.mapsKey||sessionStorage.mapsKey||''
 if(mapsKey)localStorage.mapsKey=mapsKey
 sessionStorage.removeItem('mapsKey')
}catch{ $('#storage').textContent='Storage unavailable. Your key may only work until reload.' }
let streetRequest=0, streetView, mapsReady
function loadMaps(key){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://maps.googleapis.com/maps/api/js?'+new URLSearchParams({key,v:'weekly'})
  script.async=true
  script.onload=()=>{
   if(window.google?.maps?.importLibrary)resolve(google.maps.importLibrary('streetView'))
   else reject(new Error('Maps unavailable'))
  }
  script.onerror=reject
  document.head.append(script)
 })
}
// Reuse one panorama per page, including resets and subsequent games.
let authFailed=false
function streetUnavailable(){
 stopClock()
 $('#street').hidden=true
 $('#openMap').disabled=true
 $('#setup').hidden=false
 $('#setup').textContent='Street View unavailable. The daily limit may have been reached. Try again later. Your score is unchanged.'
}
window.gm_authFailure=()=>{
 authFailed=true
 streetRequest++
 streetUnavailable()
}
// Compare credits before displaying a panorama. Leave Google's attribution intact.
function revealsPlace(credit,city,country){
 const compact=text=>text.normalize('NFD').replace(/[\p{M}\s.-]/gu,'').toLowerCase()
 const name=compact(credit||'')
 const aliases={Prague:['Praha'],Hanoi:['Hà Nội','Việt Nam']}
 return [city,country,...(aliases[city]||[])].some(label=>name.includes(compact(label)))
}
let startingStreet
async function findStreet(service,source,request){
 const [city,coords,country]=afula?['Afula',afulaStops[level],'Israel']:places[tier][level]
 const [lat,lng]=coords.split(',').map(Number)
 // Prefer Google street coverage to isolated photo spheres. Some cities
 // only have connected routes from independent outdoor contributors.
 for(const [north,east,official] of [[0,0,true],[0,0],[170,0],[0,-210],[-260,0],[0,320],[340,-250]]){
  const location={lat:lat+north/111320,lng:lng+east/(111320*Math.cos(lat*Math.PI/180))}
  let result
  try{
   result=await service.getPanorama({location,radius:north||east?150:500,
    sources:official?[source.OUTDOOR,source.GOOGLE]:[source.OUTDOOR]})
  }catch(error){
   if(request!==streetRequest)return
   if(error==='ZERO_RESULTS'||error?.code==='ZERO_RESULTS')continue
   throw error
  }
  if(request!==streetRequest)return
  const {data}=result
  const exit=data.links?.find(link=>link?.pano&&link.pano!==data.location.pano)
  if(exit&&!revealsPlace(data.copyright,city,country)){
   return {...data.location,heading:exit.heading??0}
  }
 }
 throw Error('No suitable nearby panorama')
}
async function unlabelledStreet(request){
 const street=$('#street'), notice=$('#setup')
 notice.hidden=false
 notice.textContent='Finding a nearby street…'
 street.hidden=true
 try{
  const {StreetViewService,StreetViewPanorama,StreetViewSource}=await mapsReady
  if(request!==streetRequest)return
  const startLocation=startingStreet||await findStreet(new StreetViewService(),StreetViewSource,request)
  if(request!==streetRequest)return
  startingStreet=startLocation
  notice.hidden=true
  street.hidden=false
  const options={
   pano:startLocation.pano,visible:true,pov:{heading:startLocation.heading,pitch:0},zoom:1,
   addressControl:false,showRoadLabels:false,linksControl:true,
   clickToGo:true,panControl:true,zoomControl:true,fullscreenControl:true
  }
  if(streetView)streetView.setOptions(options)
  else streetView=new StreetViewPanorama(street,options)
  if(request!==streetRequest||authFailed)return false
  return true
 }catch{
  if(request!==streetRequest)return
  streetUnavailable()
  return false
 }
}
function panorama(){
 const request=++streetRequest
 const box=$('article')
 box.querySelector('iframe')?.remove()
 box.classList.toggle('live',!!mapsKey||!!mapsReady)
 if(!localGame){
  if(authFailed){streetUnavailable();return Promise.resolve(false)}
  mapsReady??=loadMaps(mapsKey)
  $('#walk').hidden=false
  return unlabelledStreet(request)
 }
 $('#walk').hidden=!mapsKey
 $('#setup').hidden=!!mapsKey
 if(!mapsKey)$('#settings').open=true
 if(!mapsKey)return
 const frame=document.createElement('iframe')
 frame.title='Google Street View'
 frame.allowFullscreen=true
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.src='https://www.google.com/maps/embed/v1/streetview?'+new URLSearchParams({
  key:mapsKey,location:afula?afulaStops[level]:places[tier][level][1],source:'outdoor',radius:500
 })
 box.append(frame)
}
$('#resetView').onclick=()=>{
 if(!localGame&&$('#openMap').disabled)start(tier,level)
 else panorama()
}
function configure(key){
 mapsKey=key
 try{
 sessionStorage.removeItem('mapsKey')
 if(key)localStorage.mapsKey=key
 else localStorage.removeItem('mapsKey')
 }catch{ $('#storage').textContent='Browser storage unavailable. Check browser settings.' }
 $('form input').value=''
 $('details').open=false
 panorama()
}
$('form').onsubmit=e=>{e.preventDefault();configure($('form input').value.trim())}
$('#forget').onclick=()=>configure('')
function start(t,l){
 $('#atlas').close()
 $('#openMap').textContent='Drop a pin ↗'
 document.body.classList.add('playing')
 $('#menu').hidden=true
 $('main').hidden=false
 tier=t;level=l;done=false;
 const id=t*12+l,[city,coords,country]=afula?['Afula',afulaStops[l],'Israel']:places[t][l]
 stats()
 stopClock()
 $('#next').hidden=true
 $('#openMap').disabled=!localGame
 window.scrollTo(0,0)
 startingStreet=null
 const readyView=panorama()
 if(localGame)return prepareMap(id,city,country,coords)
 const request=streetRequest
 for(const clock of clocks)clock.textContent='--:--'
 readyView.then(loaded=>{
  if(!loaded||request!==streetRequest||authFailed)return
  $('#openMap').disabled=false
  const point=startingStreet.latLng
  prepareMap(id,city,country,point?[point.lat(),point.lng()].join(","):coords)
 })
}
const bands=[[1,5000],[10,4800],[100,4000],[500,3000],[2000,1500],[5000,500],[20000,0]]
const cityBands=[[0.025,2000],[0.1,1800],[0.25,1500],[0.5,1100],[1,700],[2,300],[5,0]]
function scoreFor(km,scale=bands){
 if(km<=scale[0][0])return scale[0][1]
 for(let i=1;i<scale.length;i++){
 const [end,low]=scale[i], [start,high]=scale[i-1]
 if(km<=end)return Math.floor(high-(high-low)*(km-start)/(end-start))
 }
 return 0
}
let map, marks
const atlas=$('#atlas')
$('#closeMap').onclick=()=>atlas.close()
$('#openMap').onclick=()=>{
 atlas.showModal()
 map.invalidateSize({animate:false})
 if(!marks.getLayers().length)resetMap()
}
function resetMap(){
 map.stop()
 if(afula)map.fitBounds([[32.596,35.274],[32.64,35.333]],{padding:[12,12],animate:false})
 else map.setView([16,0],1,{animate:false})
}
function prepareMap(id,city,country,coords){
 if(!map){
 map=L.map('map',{worldCopyJump:true,minZoom:1,maxZoom:19})
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
 attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19
 }).addTo(map)
 marks=L.layerGroup().addTo(map)
 }
 $('#atlas details').open=false
 marks.clearLayers()
 map.off('click')
 const submit=$('#submit'),msg=$('#msg')
 submit.hidden=false
 submit.disabled=true
 msg.textContent='Place a pin before time runs out. No pin scores zero.'
 let guess
 function pin(point,kind){
 return L.marker(point,{icon:L.divIcon({className:'pin',html:'<span class="'+kind+'"></span>',iconSize:[26,32],iconAnchor:[13,31]})}).addTo(marks)
 }
 map.on('click',e=>{
 tick()
 if(done)return
 marks.clearLayers()
 guess=e.latlng
 pin(guess,'guess')
 $('#openMap').textContent='Review pin ↗'
 submit.disabled=false
 msg.textContent='Tap again to move your pin.'
 })
 submit.onclick=()=>{
 tick()
 if(guess&&!done)finish(false)
 }
 startClock(()=>finish(true))
 function finish(expired){
 if(done)return
 done=true
 stopClock()
 if(!atlas.open){
  atlas.showModal()
  map.invalidateSize({animate:false})
 }
 map.stop()
 $('#openMap').textContent='View result ↗'
 const [lat,lng]=coords.split(',').map(Number)
 const target=L.latLng(lat,guess?lng+360*Math.round((guess.lng-lng)/360):lng)
 const km=guess?guess.distanceTo(target)/1000:Infinity
 const points=scoreFor(km,afula?cityBands:bands)
 pin(target,'actual').bindTooltip(city,{permanent:true,direction:'top',offset:[0,-32]})
 if(guess)L.polyline([guess,target],{color:'#33246e',dashArray:'6 7',weight:3}).addTo(marks)
 if(guess)map.fitBounds([guess,target],{padding:[55,65],maxZoom:17})
 else map.setView(target,afula?16:10,{animate:false})
 if(ultimate||afula)runScore+=points
 else{
 best[id]=Math.max(best[id]||0,points)
 save()
 }
 stats()
 const distance=afula||km<1?Math.round(km*1000)+' m':km.toFixed(1)+' km'
 const result=guess?distance+' away':'No pin'
 msg.textContent=(expired?'Time’s up! ':'')+city+', '+country+' · '+result+' · '+points+' / '+(afula?'2,000':'5,000')+' pts'
 submit.hidden=true
 $('#next').hidden=false
 if(afula){
  $('#next').textContent=level===afulaStops.length-1?'See results →':'Next turn →'
  $('#next').onclick=nextAfula
  return
 }
 $('#next').textContent=ultimate?(tier===4?'See results →':'Next turn →'):(level===11?'Menu':'Next turn →')
 $('#next').onclick=()=>ultimate?turn(tier+1):level===11?menu():start(tier,level+1)
 }
}
menu()
