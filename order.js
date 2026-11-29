(()=>{const form=document.getElementById('order-form');if(!form)return;
const params=new URLSearchParams(location.search),out=document.getElementById('order-result'),btn=form.querySelector('button[type=submit]');
form.elements.workCode.value=params.get('work')||params.get('stone')||'';
if(params.get('material'))form.elements.material.value=params.get('material');
if(params.get('service'))form.elements.service.value=params.get('service');
const label=n=>{const el=form.elements[n];return el&&el.tagName==='SELECT'&&el.value?el.options[el.selectedIndex].text:(el?el.value:'')};
const fields=()=>({name:form.elements.name.value.trim(),phone:form.elements.phone.value.trim(),email:form.elements.email.value.trim(),service:label('service'),material:label('material'),dimensions:form.elements.dimensions.value.trim(),workCode:form.elements.workCode.value.trim(),description:form.elements.description.value.trim()});
const LABELS={name:'Անուն',phone:'Հեռախոս',email:'Էլ. փոստ',service:'Ծառայություն',material:'Նյութ / քար',dimensions:'Չափսեր',workCode:'Աշխատանքի կոդ',description:'Նկարագրություն'};
const readB64=f=>new Promise((res,rej)=>{const r=new FileReader;r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
async function sendEmail(d,file){const fd=new FormData();for(const k in LABELS)fd.append(LABELS[k],d[k]||'—');if(d.email)fd.append('_replyto',d.email);if(file)fd.append('attachment',file);fd.append('_subject','HushArt նոր պատվեր՝ '+d.name+' '+d.phone);fd.append('_template','table');fd.append('_captcha','false');fd.append('_honey','');
const r=await fetch('https://formsubmit.co/ajax/Hushart@mail.ru',{method:'POST',headers:{Accept:'application/json'},body:fd});const j=await r.json().catch(()=>({}));if(!r.ok||(j.success!==true&&j.success!=='true'))throw Error(j.message||'send')}
function fallback(d){const body=Object.keys(LABELS).map(k=>LABELS[k]+'՝ '+(d[k]||'')).join('\n');const href='mailto:Hushart@mail.ru?subject='+encodeURIComponent('HushArt պատվեր')+'&body='+encodeURIComponent(body);out.innerHTML='Չհաջողվեց ուղարկել։ <a href="'+href+'">Ուղարկել էլ. փոստով</a> կամ զանգահարել՝ <a href="tel:+37477238767">+374 77 238767</a>'}
form.addEventListener('submit',async e=>{e.preventDefault();out.textContent='Ուղարկվում է…';btn.disabled=true;
const file=document.getElementById('order-file').files[0];
if(file&&(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))){out.textContent=file.size>5*1024*1024?'Ֆայլը պետք է լինի մինչև 5 ՄԲ':'Ֆայլի տեսակը չի թույլատրվում';btn.disabled=false;return}
const d=fields();
try{
 // 1) own server (Node) - order goes straight to the admin panel
 try{const data=Object.fromEntries(new FormData(form));if(file)data.file={name:file.name,mime:file.type,base64:await readB64(file)};const result=await HS.api('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});out.textContent='Հարցումն ընդունված է։ Համար՝ '+result.id;form.reset();return}catch(err){if(!HS.static)throw err}
 // 2) static hosting + optional Apps Script
 const ordersUrl=(window.HS_CONFIG||{}).ordersUrl;if(ordersUrl){const r=await fetch(ordersUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)});const j=await r.json();if(!j.id)throw Error(j.error||'send');out.textContent='Հարցումն ընդունված է։ Համար՝ '+j.id;form.reset();return}
 // 3) static hosting: e-mail only (name, phone, stone/material, size, description, photo)
 await sendEmail(d,file);out.textContent='Շնորհակալություն։ Հարցումն ուղարկվել է, կկապվենք ձեզ հետ։';form.reset()
}catch(err){if(HS.static)fallback(d);else out.textContent='Չհաջողվեց ուղարկել. '+err.message}
finally{btn.disabled=false}})})();
