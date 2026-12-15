const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const dir=process.env.DATA||'data',port=Number(process.env.PORT||3647)
fs.mkdirSync(dir,{recursive:true,mode:0o700})
const path=dir+'/accounts.json',db=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),token=()=>crypto.randomBytes(24).toString('hex')
function save(){fs.writeFileSync(path+'.new',JSON.stringify(db),{mode:0o600});fs.renameSync(path+'.new',path)}
const files={'/':['public/index.html','text/html; charset=utf-8'],'/app.js':['public/app.js','text/javascript; charset=utf-8'],'/style.css':['public/style.css','text/css'],'/Machalii.ex5':['ea/Machalii.ex5','application/octet-stream']}
const counts=new Map()
setInterval(()=>counts.clear(),60000).unref()
http.createServer(async(req,res)=>{
 const url=req.url,now=Date.now()
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 function send(data,status=200){res.writeHead(status,{'Content-Type':typeof data==='string'?'text/plain':'application/json'});res.end(typeof data==='string'?data:JSON.stringify(data))}
 const fail=(message='Invalid access key',status=403)=>send({error:message},status)
 try{
 if(req.method==='GET' && Object.hasOwn(files,url)){
 const [file,type]=files[url];res.setHeader('Content-Type',type);return res.end(fs.readFileSync(file))}
 if(req.method!=='POST')return fail('Not found',404)
 const agent=url==='/pulse',create=url==='/create'
 const ip=(req.headers['x-real-ip']||req.socket.remoteAddress)+(create?'create':agent?'mt':'web')
 counts.set(ip,(counts.get(ip)||0)+1)
 if(counts.get(ip)>(create?5:agent?600:180))return fail('Please wait one minute',429)
 let body='';req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>4096)return fail('Too large',413)}
 if(agent){
 const [key,login,server,kind,ready,pairs,positions,lots,limit]=body.split('|')
 if(!/^\d{1,18}$/.test(login)||!server||server.length>100||!['real','demo','contest'].includes(kind)||![pairs,positions,lots,limit].every(x=>Number.isFinite(Number(x))))return send('STOP')
 const digest=hash(key)
 const a=Object.values(db).flat().find(x=>x.digest===digest)
 if(!a||(!a.binding && now-a.created>900000))return send('STOP')
 const binding=hash([login,server,kind].join('|'))
 if(a.binding && a.binding!==binding)return send('STOP')
 if(now-a.last>60000 || a.lots!==lots || a.limit!==limit || ready!=='1')a.active=false
 Object.assign(a,{binding,server,kind,number:login.slice(-4),ready:ready==='1',pairs,positions,lots,limit,last:now})
 save();return send(a.active?'GO':'STOP')
 }
 if(req.headers['content-type']!=='application/json')return fail('JSON required',415)
 if(create){
 if(Object.keys(db).length>=1000)return fail('Workspace limit reached')
 const key=token();db[hash(key)]=[];save();return send({key})}
 const id=hash(req.headers.authorization||''),list=db[id]
 if(!list)return fail()
 const b=JSON.parse(body)
 if(url==='/add'){
 if(list.length>=12 || typeof b.name!=='string'|| !b.name.trim() || b.name.length>48||!['Broker','Prop firm'].includes(b.type))return fail('Check account name and 12-account limit',400)
 const key=token();list.push({id:token(),name:b.name.trim(),type:b.type,digest:hash(key),created:now,last:0,active:false});save();return send({key})}
 if(url==='/set'||url==='/remove'){
 const a=list.find(x=>x.id===b.id)
 if(!a)return fail('Account missing',404)
 if(url==='/remove'){if(a.active)return fail('Pause before removing');list.splice(list.indexOf(a),1)}
 else{
 if(b.active===true && (!a.ready || now-a.last>25000 || b.confirm!==a.binding || b.lots!==a.lots || b.limit!==a.limit))return fail('Refresh and verify the connected terminal',409)
 a.active=b.active===true}
 save()
 }else if(url!=='/list')return fail('Not found',404)
 send(list.map(({digest,...a})=>({...a,online:now-a.last<=25000,expired:!a.last&&now-a.created>900000})))
 }catch(e){console.error(e.code||'request failed');send('STOP',500)}
}).listen(port,'127.0.0.1')

