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
let ultimate=false, runScore=0, record=0
try{
 board=JSON.parse(localStorage.pinBoard||'[]')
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
 for(const value of [p.name,total(p.scores),p.record])row.insertCell().textContent=value
 }
 if(!board.length)body.insertRow().insertCell().textContent='No scores yet'
}
function menu(result){
 profile();leaderboard()
 $('main').hidden=true
 $('article').querySelector('iframe')?.remove()
 $('#menu').hidden=false
 window.scrollTo(0,0)
 $('#menu h2').textContent=result||'Choose your difficulty'
 $('#record').textContent='BEST '+record+'/25000'
 const colors=['#cdfb69','#68e9df','#ffcb70','#ff9473','#d9a4ff']
 buttons('#modes',tiers.map((name,t)=>{
  return '<i style="--tone:'+colors[t]+'">'+ '◆'.repeat(t+1)+'◇'.repeat(4-t)+'</i>'+name
 }),t=>{
  if(!ready())return
  ultimate=false
  start(t,Math.max(0,places[t].findIndex((_,i)=>best[t*12+i]==null)))
 })
 ultimate=false
 stats()
}
$('#back').onclick=()=>menu()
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
 $('#status').textContent=player.name+' · '+tiers[tier]+' · Turn '+(ultimate?tier+1:level+1)
 $('#score').textContent='★ '+(ultimate?runScore:total(best)).toLocaleString()+' PTS'
 $('#progress').textContent=ultimate?'ULTIMATE TURNS':'WORLD TOUR'
}
const localGame=location.hostname!=='levi69.org'
$('#settings').hidden=!localGame
// Public browser key restricted to https://levi69.org/* and Maps Embed API.
let mapsKey=localGame?'':'AIzaSyAij73lxs7O3TbG33PU9Nn3AY3FrZWUy30'
if(localGame)try{
 mapsKey=localStorage.mapsKey||sessionStorage.mapsKey||''
 if(mapsKey)localStorage.mapsKey=mapsKey
 sessionStorage.removeItem('mapsKey')
}catch{ $('#storage').textContent='Storage unavailable. Your key may only work until reload.' }
function panorama(){
 const box=$('article')
 box.querySelector('iframe')?.remove()
 box.classList.toggle('live',!!mapsKey)
 $('#walk').hidden=!mapsKey
 $('#setup').hidden=!!mapsKey
 if(!mapsKey)$('#settings').open=true
 if(!mapsKey)return
 const frame=document.createElement('iframe')
 frame.title='Google Street View'
 frame.allowFullscreen=true
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.src='https://www.google.com/maps/embed/v1/streetview?'+new URLSearchParams({
  key:mapsKey,location:places[tier][level][1],source:'outdoor',radius:500
 })
 box.append(frame)
}
$('#resetView').onclick=panorama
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
 $('#menu').hidden=true
 $('main').hidden=false
 tier=t;level=l;done=false;
 const id=t*12+l,[city,coords,country]=places[t][l]
 stats()
 panorama()

 $('#next').hidden=true

 prepareMap(id,city,country,coords)
 window.scrollTo(0,0)
}
const bands=[[1,5000],[10,4800],[100,4000],[500,3000],[2000,1500],[5000,500],[20000,0]]
function scoreFor(km){
 if(km<=1)return 5000
 for(let i=1;i<bands.length;i++){
 const [end,low]=bands[i], [start,high]=bands[i-1]
 if(km<=end)return Math.floor(high-(high-low)*(km-start)/(end-start))
 }
 return 0
}
let map, marks
function prepareMap(id,city,country,coords){
 if(!map){
 map=L.map('map',{worldCopyJump:true,minZoom:1,maxZoom:19})
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
 attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19
 }).addTo(map)
 marks=L.layerGroup().addTo(map)
 }
 map.invalidateSize()
 map.setView([16,0],1,{animate:false})
 marks.clearLayers()
 map.off('click')
 const submit=$('#submit'),msg=$('#msg')
 submit.hidden=false
 submit.disabled=true
 msg.textContent='Zoom in and tap the map to place your pin.'
 let guess
 function pin(point,kind){
 return L.marker(point,{icon:L.divIcon({className:'pin',html:'<span class="'+kind+'"></span>',iconSize:[26,32],iconAnchor:[13,31]})}).addTo(marks)
 }
 map.on('click',e=>{
 if(done)return
 marks.clearLayers()
 guess=e.latlng
 pin(guess,'guess')
 submit.disabled=false
 msg.textContent='Tap again to move your pin.'
 })
 submit.onclick=()=>{
 if(done||!guess)return
 done=true
 const [lat,lng]=coords.split(',').map(Number)
 const target=L.latLng(lat,lng+360*Math.round((guess.lng-lng)/360))
 const km=guess.distanceTo(target)/1000
 const points=scoreFor(km)
 pin(target,'actual').bindTooltip(city,{permanent:true,direction:'top',offset:[0,-32]})
 L.polyline([guess,target],{color:'#33246e',dashArray:'6 7',weight:3}).addTo(marks)
 map.fitBounds([guess,target],{padding:[55,65],maxZoom:17})
 if(ultimate)runScore+=points
 else{
 best[id]=Math.max(best[id]||0,points)
 save()
 }
 stats()
 const distance=km<1?Math.round(km*1000)+' m':km.toFixed(1)+' km'
 msg.textContent=city+', '+country+' · '+distance+' away · '+points+' / 5,000 pts'
 submit.hidden=true
 $('#next').hidden=false
 $('#next').textContent=ultimate?(tier===4?'See results →':'Next turn →'):(level===11?'Menu':'Next turn →')
 $('#next').onclick=()=>ultimate?turn(tier+1):level===11?menu():start(tier,level+1)
 }
}
menu()
