(()=>{
// Static-hosting admin (GitHub Pages). The password is NOT stored here, only a salted PBKDF2 hash.
// The password only opens the panel; real write protection is the GitHub token entered by the owner.
const AUTH={"salt":"e1f33b864a7cf8b541c674e65c6ba244","iter":310000,"hash":"59e6c2add500763d513beabc075102610f42aa5aa5d241e4092562a390661273"};
const $=s=>document.querySelector(s),esc=HS.escape;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>Uint8Array.from(h.match(/../g).map(x=>parseInt(x,16)));
async function check(pw){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(AUTH.salt),iterations:AUTH.iter},key,256);return hex(bits)===AUTH.hash}
const cfg=()=>{try{return JSON.parse(localStorage.getItem('hs_gh')||'null')}catch{return null}};
const b64=s=>btoa(unescape(encodeURIComponent(s)));
const main=document.querySelector('main');
let works=[];
function showLogin(){main.innerHTML='<h1>HushArt · Կառավարման բաժին</h1><section class="panel"><h2>Մուտք</h2><form id="lf"><label>Գաղտնաբառ<input type="password" name="password" required autocomplete="current-password"></label><button class="btn primary">Մուտք</button><p id="ls" role="status"></p></form></section>';
$('#lf').onsubmit=async e=>{e.preventDefault();const out=$('#ls');out.textContent='Ստուգվում է…';try{if(await check(e.target.password.value)){sessionStorage.setItem('hs_admin','1');showDash()}else out.textContent='Սխալ գաղտնաբառ'}catch{out.textContent='Բրաուզերը չի աջակցում (պետք է HTTPS)'}}}
async function loadWorks(){try{const r=await fetch('works.json?'+Date.now());works=r.ok?await r.json():[]}catch{works=[]}if(!Array.isArray(works))works=[]}
async function gh(path,opt={}){const c=cfg();if(!c||!c.token)throw Error('Նախ լրացրեք GitHub կարգավորումները');const base=`https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}`;const r=await fetch(opt.method==='PUT'?base:base+'?ref='+encodeURIComponent(c.branch),{...opt,headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json','Content-Type':'application/json'}});if(r.status===404&&!opt.method)return null;const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.message||('GitHub '+r.status));return j}
async function put(path,content,msg){const c=cfg();const old=await gh(path);return gh(path,{method:'PUT',body:JSON.stringify({message:msg,content,branch:c.branch,...(old?{sha:old.sha}:{})})})}
const readB64=f=>new Promise((res,rej)=>{const r=new FileReader;r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
async function publish(msg){await put('works.json',b64(JSON.stringify(works,null,2)),msg)}
function list(){$('#wl').innerHTML=works.length?works.map(w=>`<p><strong>${esc(w.title)}</strong> · ${esc(w.code||'')} <button data-del="${esc(w.id)}">Ջնջել</button></p>`).join(''):'Աշխատանքներ դեռ չկան';
$('#wl').querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Ջնջե՞լ աշխատանքը'))return;const prev=works;works=works.filter(x=>x.id!==b.dataset.del);try{await publish('Remove work');list()}catch(e){works=prev;alert(e.message)}})}
async function showDash(){await loadWorks();const c=cfg()||{owner:'',repo:'',branch:'main',token:''};
main.innerHTML=`<h1>HushArt · Կառավարման բաժին</h1><button id="lo">Դուրս գալ</button>
<div class="admin-grid"><div class="panel"><h2>GitHub կապ (մեկ անգամ)</h2><p>Տվյալները պահվում են միայն այս բրաուզերում։ Token-ը՝ GitHub → Settings → Developer settings → Fine-grained token (միայն այս repository, Contents: Read and write)։</p><form id="cf"><label>GitHub օգտանուն<input name="owner" value="${esc(c.owner)}" required></label><label>Repository<input name="repo" value="${esc(c.repo)}" required></label><label>Branch<input name="branch" value="${esc(c.branch)}" required></label><label>Token<input name="token" type="password" value="${esc(c.token)}" required autocomplete="off"></label><button class="btn primary">Պահպանել</button><p id="cs" role="status"></p></form></div>
<div class="panel"><h2>Ավելացնել աշխատանք</h2><form id="wf"><label>Անվանում<input name="title" required maxlength="160"></label><label>Կոդ<input name="code" maxlength="60"></label><label>Կատեգորիա<select name="category"><option value="monuments">Հուշարձաններ</option><option value="khachkars">Խաչքարեր</option><option value="engraving">Փորագրություն</option><option value="sculptures">Քանդակներ</option><option value="graves">Գերեզմանների կառուցում</option><option value="restoration">Վերականգնում</option></select></label><label>Նյութ<input name="material"></label><label>Չափսեր<input name="dimensions"></label><label>Նկարագրություն<textarea name="description"></textarea></label><label>Լուսանկարներ (մինչև 5, յուրաքանչյուրը մինչև 5 ՄԲ)<input id="wfiles" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><button class="btn primary">Հրապարակել</button><p id="ws" role="status"></p></form></div></div>
<div class="panel" style="margin-top:20px"><h2>Աշխատանքներ</h2><div id="wl" class="scroll"></div></div>
<div class="panel" style="margin-top:20px"><h2>Պատվերներ</h2><p>Պատվերները գալիս են Hushart@mail.ru էլ. փոստին։ Փոփոխությունները կայքում երևում են ~1 րոպեից։</p></div>`;
list();
$('#lo').onclick=()=>{sessionStorage.removeItem('hs_admin');showLogin()};
$('#cf').onsubmit=e=>{e.preventDefault();localStorage.setItem('hs_gh',JSON.stringify(Object.fromEntries(new FormData(e.target))));$('#cs').textContent='Պահպանված է'};
$('#wf').onsubmit=async e=>{e.preventDefault();const f=e.target,out=$('#ws');out.textContent='Հրապարակվում է…';try{const files=[...$('#wfiles').files];if(files.length>5)throw Error('Առավելագույնը 5 լուսանկար');const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};const images=[];for(const file of files){if(file.size>5*1024*1024)throw Error('Լուսանկարը մեծ է');if(!ext[file.type])throw Error('Սխալ նկարի տեսակ');const name=crypto.randomUUID()+'.'+ext[file.type];await put('assets/images/works/'+name,await readB64(file),'Add work image');images.push('assets/images/works/'+name)}
const d=Object.fromEntries(new FormData(f));const w={id:crypto.randomUUID(),title:d.title.trim(),category:d.category,code:(d.code||'').trim(),material:(d.material||'').trim(),dimensions:(d.dimensions||'').trim(),description:(d.description||'').trim(),featured:false,images};const prev=works;works=[...works,w];try{await publish('Add work: '+w.title)}catch(err){works=prev;throw err}f.reset();out.textContent='Հրապարակված է (կայքը կթարմանա ~1 րոպեից)';list()}catch(err){out.textContent=err.message}};}
if(sessionStorage.getItem('hs_admin')==='1')showDash();else showLogin();
})();
