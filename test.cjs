const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os')
const dir=fs.mkdtempSync(os.tmpdir()+'/machalii-'),url='http://127.0.0.1:34657'
const server=require('node:child_process').spawn(process.execPath,['server.cjs'],{env:{...process.env,DATA:dir,PORT:34657}})
async function run(){
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
const p=await browser.newPage({viewport:{width:1300,height:900}})
p.setDefaultTimeout(5000)
p.on('pageerror',console.error)
await p.goto(url)
await p.screenshot({path:dir+'/home.png'})
console.log(dir)
for(const width of [390,320]){
await p.setViewportSize({width,height:850})
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
await p.click('#create');await p.click('dialog .lime')
const key=await p.textContent('code')
await p.click('dialog .lime');await p.click('#add');await p.fill('#name','Test <FBS>');await p.click('dialog .lime')
const pair=await p.textContent('code')
await p.click('dialog .lime')
const post=(route,body={},k=key)=>fetch(url+'/'+route,{method:'POST',headers:{Authorization:k,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json())
const pulse=(login='12345',ready=1)=>fetch(url+'/pulse',{method:'POST',body:pair+'|'+login+'|Broker-1|real|'+ready+'|28|0|0.0500|3'}).then(r=>r.text())
assert.equal(await pulse(),'STOP')
const k=(await post('create')).key
assert.deepEqual(await post('list',{},k),[])
const [a]=await post('list')
assert.ok((await post('set',{id:a.id,active:true},k)).error)
assert.ok((await post('set',{id:a.id,active:true})).error)
await p.reload();await p.click('#cards .outline');await p.check('input[type=checkbox]');await p.click('dialog .lime')
await p.waitForSelector('text=Pause entries')
assert.equal(await pulse(),'GO')
assert.equal(await pulse('56789'),'STOP')
await p.click('#cards .outline');await p.waitForSelector('#cards button:has-text("Activate")')
assert.equal(await pulse(),'STOP')
await post('set',{...a,confirm:a.binding,active:true})
assert.equal(await pulse('12345',0),'STOP')
await post('remove',{id:a.id})
assert.equal(await pulse(),'STOP')
console.log('PASS desktop, mobile, isolation, binding, activation, pause, permissions, revocation')
}finally{await browser.close()}
}
run().finally(()=>server.kill())

