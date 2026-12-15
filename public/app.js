const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let key=sessionStorage.getItem('access')||'',accounts=[],version=0
let svg='',line='',ema=247,prev=248
for(let x=0;x<=520;x+=52)svg+='<path stroke="#29403e" stroke-width=".7" d="M'+x+' 0v310 M0 '+x+'h520"/>'
svg+='<path d="M100 157H497" stroke="#97b9ac" stroke-dasharray="4 5"/><rect x="269" y="148" width="227" height="24" fill="#bbfb62" fill-opacity=".13" stroke="#a2db59" stroke-opacity=".6"/>'
;[240,211,219,189,176,158,180,196,222,208,238,256,229,218,203,216,179,168,135,104,119,134,145,155,136,110,122,95,71,90,69,42].forEach((v,i)=>{
 const x=12+i*15,c=v<prev?'#c6fd64':'#f08b79'
 svg+='<path stroke="'+c+'" d="M'+x+' '+(Math.min(v,prev)-6-i%6)+'V'+(Math.max(v,prev)+7+i%8)+'"/><rect fill="'+c+'" x="'+(x-4.5)+'" y="'+Math.min(v,prev)+'" width="9" height="'+Math.abs(v-prev)+'" rx="1"/>'
 prev=v;ema+=.2*(v-ema);line+=(i?'L':'M')+x+' '+ema
})
$('plot').innerHTML=svg+'<path stroke="#6cd5ed" stroke-width="2" fill="none" d="'+line+'"/><g fill="#c7ded6" font-family="monospace" font-size="13"><text x="146" y="145">CHoCH</text><text x="390" y="165">FLIP ZONE</text><text x="304" y="217" fill="#ceff65">▲ RETEST</text><path d="M357 197v-22" stroke="#ceff65"/></g>'
async function api(path,data={},auth=key){
 const res=await fetch('/'+path,{method:'POST',headers:{Authorization:auth,'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(res.status===500)throw Error('Server unavailable')
 const r=await res.json()
 if(!res.ok)throw Error(r.error||'Try again')
 return r
}
function modal(title,html,label,fn){
 $('content').innerHTML='<h2>'+title+'</h2>'+html+(label?'<button class="lime">'+label+'</button>':'')
 $('error').textContent=''
 $('form').onsubmit=async e=>{
 e.preventDefault();if(!fn)return
 const b=e.submitter;if(b)b.disabled=true
 try{await fn()}catch(err){$('error').textContent=err.message}finally{if(b)b.disabled=false}
 }
 if(!dlg.open)dlg.showModal()
}
$('close').onclick=()=>dlg.close()
function guide(){modal('Connect desktop MT5','<ol><li>Open a workspace and choose Connect account. Copy the pairing key.</li><li><a href="/Machalii.ex5" download>Download Machalii.ex5</a>. In MT5 choose File → Open Data Folder. Place the file in MQL5 → Experts and refresh Navigator.</li><li>In Tools → Options → Expert Advisors, allow WebRequest for <code>'+esc(location.origin)+'</code></li><li>Attach Machalii to one forex chart. Paste the key into PairingKey. Check Portal matches the URL above. SignalsOnly is the default.</li><li>For orders, review Lots and MaxPositions. Choose DemoOnly or IncludeLive and allow algorithmic trading in the EA and MT5. The toolbar affects other EAs too.</li><li>Verify your account here, then activate. Use a separate running MT5 installation for each simultaneous account.</li></ol><p>Check your firm permits automated trading. Test on demo first. Never share a broker password here.</p>')}
$('help').onclick=$('how').onclick=guide
function secret(title,value,copy){
 modal(title,'<p>'+copy+'</p><code>'+value+'</code><button type="button" class="outline" id="copy">Copy key</button> ','Done',()=>dlg.close())
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(value);$('copy').textContent='Copied'}catch{$('error').textContent='Select the key and copy it manually.'}}
}
$('backup').onclick=()=>secret('Workspace key',key,'Save privately. This key controls every account in your workspace. There is no password reset.')
function screen(){
 $('home').hidden=!!key;$('desk').hidden=!key;$('login').textContent=key?'Sign out':'Sign in'
 if(key)sessionStorage.setItem('access',key);else sessionStorage.removeItem('access')
}
$('login').onclick=()=>{
 if(key){key='';version++;accounts=[];$('cards').replaceChildren();$('notice').textContent='';screen();return}
 modal('Welcome back','<label>Workspace key<input id="pass" type="password" required autocomplete="off"></label>','Sign in',async()=>{
 const k=$('pass').value.trim();accounts=await api('list',{},k);key=k;screen();render();dlg.close()
 })
}
$('create').onclick=()=>modal('Private workspace','<p>We’ll generate a private key for signing in. Save it securely. Anyone with this key can control your paired accounts.</p><br>','Generate my key',async()=>{
 key=(await api('create')).key;screen();render();$('backup').click()
})
$('add').onclick=()=>modal('Connect account','<label>Account name<input id="name" placeholder="e.g. FBS personal" required maxlength="48"></label><label>Account type<select id="type"><option>Broker</option><option>Prop firm</option></select></label><p>Use a nickname. Never enter login details or passwords.</p><br>','Generate pairing key',async()=>{
 const x=await api('add',{name:$('name').value,type:$('type').value})
 secret('Pair your EA',x.key,'Copy into PairingKey in the Machalii EA within 15 minutes. Save this key privately for reconnecting the same account. See Setup guide for installation.')
 refresh()
})
async function refresh(){
 if(!key)return
 const v=++version
 try{const a=await api('list');if(v!==version)return;accounts=a;render();$('notice').textContent=''}
 catch{if(v===version){$('notice').textContent='Connection lost. Status unknown. Retrying…';$('cards').replaceChildren();$('stats').replaceChildren()}}
}
function render(){
 $('stats').innerHTML=['Accounts','Online','Enabled'].map((x,i)=>'<div>'+x+'<b>'+accounts.filter(a=>!i||a.online&&(i===1||a.active)).length+'</b></div>').join('')
 $('cards').innerHTML=accounts.length?'':'<article><h3>Connect your first MT5 account</h3><p>Use Connect account to generate a pairing key, then follow the Setup guide.</p></article>'
 for(const a of accounts){
 const el=document.createElement('article'),state=!a.last?a.expired?'Key expired':'Waiting for MT5':!a.online?'Offline':a.active?'Entries enabled':a.ready?'Paused':'Check MT5 permissions or mode'
 el.innerHTML='<div class="row"><div><small>'+esc(a.type)+' · '+state+'</small><h3>'+esc(a.name)+'</h3><p>'+(a.last?esc(a.server)+' · ••••'+a.number+' · '+a.kind.toUpperCase()+' · '+a.pairs+' pairs · '+a.lots+' lots · '+a.positions+'/'+a.limit+' positions':'Use the pairing key in your EA inputs.')+'</p></div><div><button class="outline">'+(a.active?'Pause entries':'Activate')+'</button><button class="danger">Remove</button></div></div>'
 const [toggle,remove]=el.querySelectorAll('button')
 toggle.disabled=!a.active&&(!a.online||!a.ready)
 toggle.onclick=()=>{if(a.active)return change('set',{id:a.id,active:false}).catch(e=>$('notice').textContent=e.message)
 modal('Enable '+a.kind+' trading?','<p>'+esc(a.name)+' · '+esc(a.server)+' · ••••'+a.number+'</p><h3>'+a.lots+' lots per trade · '+a.limit+' positions max</h3><p>New orders can open automatically across '+a.pairs+' pairs. Losses can exceed your planned risk. Pausing blocks new entries after the next sync and leaves positions open.</p><label><input type="checkbox" required>I authorize these orders and have checked my account rules.</label>','Enable new entries',()=>change('set',{...a,active:true,confirm:a.binding}))
 }
 remove.disabled=a.active
 remove.onclick=()=>modal('Remove account?','<p>This revokes the pairing key. It does not close open positions or remove the EA from MT5.</p><br>','Remove account',()=>change('remove',{id:a.id}))
 $('cards').append(el)
 }
}
async function change(path,b){await api(path,b);dlg.close();await refresh()}
screen();refresh();setInterval(refresh,8000)


