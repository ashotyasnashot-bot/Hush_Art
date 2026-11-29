(()=>{if(/admin\.html$/.test(location.pathname)||!window.HS_AUTH)return;
const A=window.HS_AUTH;const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');const unhex=h=>Uint8Array.from(h.match(/../g).map(x=>parseInt(x,16)));
async function check(pw){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(A.salt),iterations:A.iter},k,256);return hex(b)===A.hash}
function open(){if(document.getElementById('hs-gate'))return document.getElementById('hs-gate').showModal();
const d=document.createElement('dialog');d.id='hs-gate';d.className='hs-gate';
d.innerHTML='<form autocomplete="off"><h2>Մուտք</h2><input type="password" name="p" placeholder="Գաղտնաբառ" autocomplete="current-password" required><button class="btn primary">Մուտք</button><button type="button" class="hs-gate-close" aria-label="Փակել">×</button><p role="status"></p></form>';
document.body.appendChild(d);const f=d.querySelector('form'),st=d.querySelector('p');
d.querySelector('.hs-gate-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
f.onsubmit=async e=>{e.preventDefault();st.textContent='…';try{if(await check(f.p.value)){sessionStorage.setItem('hs_admin','1');sessionStorage.setItem('hs_k',f.p.value);location.href='admin.html'}else{st.textContent='Սխալ գաղտնաբառ';f.p.select()}}catch{st.textContent='Պահանջվում է HTTPS'}};
d.showModal();f.p.focus()}
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&!e.shiftKey&&(e.key==='a'||e.key==='A'||e.code==='KeyA')){e.preventDefault();open()}});
let n=0,t;document.addEventListener('click',e=>{if(!e.target.closest('.footer'))return;n++;clearTimeout(t);t=setTimeout(()=>n=0,3500);if(n>=5){n=0;open()}});
})();
