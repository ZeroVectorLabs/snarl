const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('node:http').createServer((req,res)=>{
  if(req.url==="/favicon.ico")return res.writeHead(204).end()
  const file=req.url.split('?')[0].split('/').pop()||'index.html'
  if(!['index.html','controller.css','play.js','qr.js','peerjs.min.js','card.svg'].includes(file))return res.writeHead(404).end()
  res.setHeader('Content-Type',file.endsWith('css')?'text/css':file.endsWith('js')?'application/javascript':file.endsWith('svg')?'image/svg+xml':'text/html')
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
 const sizes=[{width:568,height:320},{width:740,height:360},{width:844,height:390}]
 async function checkLayout(p,stage){
  const clipped=await p.locator('.task canvas,.task button,.task input,.task article').evaluateAll(nodes=>nodes.filter(n=>{
    const r=n.getBoundingClientRect()
    return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1
  }).map(n=>[n.tagName,n.innerText,n.getBoundingClientRect().toJSON()]))
  if(process.env.PHONE_SHOTS)await p.screenshot({path:process.env.PHONE_SHOTS+stage+p.viewportSize().width+'.png'})
  assert.deepEqual(clipped,[])
 }
 async function rotate(p,i,portraitCheck){
  const {width,height}=sizes[i%3]
  await p.setViewportSize({width:height,height:width})
  await p.locator('.turn-phone').waitFor()
  if(portraitCheck)await portraitCheck()
  await p.setViewportSize({width,height})
  await p.locator('.turn-phone').waitFor({state:'hidden'})
 }
 for(const name of ['Ada','Bo','Cy']){
  const p=await open(true,name==='Ada'?invite:url)
  phones.push(p)
  if(name!=='Ada')await p.setViewportSize(sizes[phones.length-1])
  if(process.env.PHONE_SHOTS)await p.screenshot({path:process.env.PHONE_SHOTS+'join'+p.viewportSize().width+'.png'})
  const field=p.getByPlaceholder('Room code')
  assert.equal(await field.inputValue(),name==='Ada'?code:'')
  if(name!=='Ada')await field.fill(code)
  await p.getByPlaceholder('Your name').fill(name)
  await click(p,'Join on phone')
  await p.getByText('You’re in!').waitFor()
  await p.setViewportSize(sizes[phones.length-1])
 }
 assert.equal(await scan(),invite)
 console.log('PASS prefilled and manual join, stable QR')
 await click(h,'Start round')
 const art=async p=>p.locator('canvas').evaluate(c=>c.toDataURL())
 const prompts=[],first=[],last=[],guesses=['guess 0','guess 1','A purple elephant balancing on roller skates while holding a balloon over a giant pancake']
 async function draw(p,i){
  const c=p.locator('canvas')
  await c.waitFor()
  await checkLayout(p,'draw')
  const blank=await art(p)
  const touch=await p.context().newCDPSession(p)
  const r=await c.boundingBox()
  const point=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+x*r.width,y:r.y+y*r.height}]})
  await p.getByLabel('Blue').tap()
  await point('touchStart',.15,.2)
  for(let j=1;j<=8;j++)await point('touchMove',.15+j*.08,.2+j*(.025+i*.01))
  await point('touchEnd')
  await touch.detach()
  const result=await art(p)
  assert.ok(result!==blank)
  await rotate(p,i,async()=>{
    if(i!==0)return
    if(process.env.PHONE_SHOTS)await p.screenshot({path:process.env.PHONE_SHOTS+"portrait.png"})
    await c.scrollIntoViewIfNeeded()
    const box=await c.boundingBox()
    await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
    assert.ok(await art(p)!==result)
    await p.getByText('Undo',{exact:true}).tap()
  })
  assert.ok(await art(p)===result)
  await click(p,'Send drawing')
  return result
 }
 for(const [i,p] of phones.entries()){
  prompts.push(await p.locator('article h2').innerText())
  first.push(await draw(p,i))
 }
 assert.equal(new Set(first).size,3)
 for(const [i,p] of phones.entries()){
  const field=p.getByPlaceholder('Your description')
  await field.waitFor()
  await checkLayout(p,'guess')
  await field.fill(guesses[i])
  await rotate(p,i)
  assert.equal(await field.inputValue(),guesses[i])
  assert.ok(await art(p)===first[(i+2)%3])
  if(i===0)await field.press('Enter')
  else await p.getByText('Send guess').tap()
 }
 for(const [i,p] of phones.entries()){
  assert.equal(await p.locator('article h2').innerText(),guesses[(i+2)%3])
  last.push(await draw(p,i+3))
 }
 for(let i=0;i<3;i++){
  assert.equal(await h.locator('article h2').innerText(),prompts[i])
  await click(h,'Reveal next')
  assert.ok(await art(h)===first[i])
  await click(h,'Reveal next')
  assert.equal(await h.locator('article h2').innerText(),guesses[(i+1)%3])
  await click(h,'Reveal next')
  assert.ok(await art(h)===last[(i+2)%3])
  await click(h,i===2?'Play again':'Next chain')
 }
 await h.getByText('Start round').waitFor()
 assert.equal(await scan(),invite)
 console.log('PASS three chains, 12 reveals, replay lobby')
 }finally{await browser.close();server.close()}
}
