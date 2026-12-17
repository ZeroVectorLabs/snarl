const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('node:http').createServer((req,res)=>{
  if(req.url==="/favicon.ico")return res.writeHead(204).end()
  const file=req.url.split('?')[0].split('/').pop()||'index.html'
  if(!['index.html','play.js','qr.js','peerjs.min.js','card.svg'].includes(file))return res.writeHead(404).end()
  res.setHeader('Content-Type',file.endsWith('js')?'application/javascript':file.endsWith('svg')?'image/svg+xml':'text/html')
  res.end(require('node:fs').readFileSync(__dirname+'/'+file))
}).listen(0,'127.0.0.1',run)
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const local='http://127.0.0.1:'+server.address().port+'/ink-relay/'
 const url=process.env.TEST_LEVI_URL?'https://levi69.org/ink-relay/':local
 async function open(mobile=false,destination=url){
  const p=await browser.newPage(mobile?{viewport:{width:375,height:812},hasTouch:true,isMobile:true}:{})
  p.setDefaultTimeout(18000)
  p.on('pageerror',console.error)
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  // Exercise the published URL shape using only the local game files.
  if(url!==local)await p.route(url+'**',async route=>{
   const response=await p.request.get(route.request().url().replace(url,local))
   await route.fulfill({response})
  })
  await p.goto(destination)
  return p
 }
 const click=(p,s)=>p.getByText(s,{exact:true}).click()
 const h=await open()
 await click(h,'Host on shared screen')
 const code=await h.locator('#code').innerText()
 const scan=()=>h.locator('#invite canvas').evaluate(async canvas=>{
  const detector=new BarcodeDetector({formats:['qr_code']})
  const [result]=await detector.detect(canvas)
  return result?.rawValue
 })
 const invite=await scan()
 assert.equal(invite,url+'?room='+code)
 console.log('PASS decoded QR destination')
 if(process.env.LOBBY_SCREENSHOT)await h.screenshot({path:process.env.LOBBY_SCREENSHOT})
 const phones=[]
 for(const name of ['Ada','Bo','Cy']){
  const p=await open(true,name==='Ada'?invite:url)
  phones.push(p)
  const field=p.getByPlaceholder('Room code')
  assert.equal(await field.inputValue(),name==='Ada'?code:'')
  if(name!=='Ada')await field.fill(code)
  await p.getByPlaceholder('Your name').fill(name)
  await click(p,'Join on phone')
  await p.getByText('You’re in!').waitFor()
 }
 assert.equal(await scan(),invite)
 console.log('PASS prefilled and manual join, stable QR')
 await click(h,'Start round')
 const art=async p=>p.locator('canvas').evaluate(c=>c.toDataURL())
 const prompts=[],first=[],last=[]
 async function draw(p,i){
  const c=p.locator('canvas')
  await c.waitFor()
  await c.scrollIntoViewIfNeeded()
  const r=await c.boundingBox()
  await p.mouse.move(r.x+30,r.y+40)
  await p.mouse.down()
  await p.mouse.move(r.x+160,r.y+60+i*24,{steps:12})
  await p.mouse.up()
  const result=await art(p)
  await click(p,'Send drawing')
  return result
 }
 for(const [i,p] of phones.entries()){
  prompts.push(await p.locator('article h2').innerText())
  first.push(await draw(p,i))
 }
 assert.equal(new Set(first).size,3)
 for(const [i,p] of phones.entries()){
  await p.getByPlaceholder('Your description').fill('guess '+i)
  assert.ok(await art(p)===first[(i+2)%3])
  await click(p,'Send guess')
 }
 for(const [i,p] of phones.entries()){
  assert.equal(await p.locator('article h2').innerText(),'guess '+(i+2)%3)
  last.push(await draw(p,i+3))
 }
 for(let i=0;i<3;i++){
  assert.equal(await h.locator('article h2').innerText(),prompts[i])
  await click(h,'Reveal next')
  assert.ok(await art(h)===first[i])
  await click(h,'Reveal next')
  assert.equal(await h.locator('article h2').innerText(),'guess '+(i+1)%3)
  await click(h,'Reveal next')
  assert.ok(await art(h)===last[(i+2)%3])
  await click(h,i===2?'Play again':'Next chain')
 }
 await h.getByText('Start round').waitFor()
 assert.equal(await scan(),invite)
 console.log('PASS three chains, 12 reveals, replay lobby')
 }finally{await browser.close();server.close()}
}
