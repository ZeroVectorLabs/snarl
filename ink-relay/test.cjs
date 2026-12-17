const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('node:http').createServer((req,res)=>{
  if(req.url==="/favicon.ico")return res.writeHead(204).end()
  const file=req.url.split('?')[0].split('/').pop()||'index.html'
  if(!['index.html','play.js','peerjs.min.js','card.svg'].includes(file))return res.writeHead(404).end()
  res.setHeader('Content-Type',file.endsWith('js')?'application/javascript':file.endsWith('svg')?'image/svg+xml':'text/html')
  res.end(require('node:fs').readFileSync(__dirname+'/'+file))
}).listen(0,'127.0.0.1',run)
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const url='http://127.0.0.1:'+server.address().port+'/'
 async function open(mobile=false){
  const p=await browser.newPage(mobile?{viewport:{width:375,height:812},hasTouch:true,isMobile:true}:{})
  p.setDefaultTimeout(18000)
  p.on('pageerror',console.error)
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  await p.goto(url)
  return p
 }
 const click=(p,s)=>p.getByText(s,{exact:true}).click()
 const h=await open()
 await click(h,'Host on shared screen')
 const code=await h.locator('#code').innerText()
 console.log('Host ready')
 const phones=[]
 for(const name of ['Ada','Bo','Cy']){
  const p=await open(true)
  phones.push(p)
  await p.getByPlaceholder('Room code').fill(code)
  await p.getByPlaceholder('Your name').fill(name)
  await click(p,'Join on phone')
  await p.getByText('You’re in!').waitFor()
 }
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
 console.log('PASS three chains, 12 reveals, replay lobby')
 }finally{await browser.close();server.close()}
}
