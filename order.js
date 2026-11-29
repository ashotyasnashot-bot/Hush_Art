(()=>{const form=document.getElementById('order-form');if(!form)return;
const params=new URLSearchParams(location.search),out=document.getElementById('order-result'),btn=form.querySelector('button[type=submit]');
const TO='Hushart@mail.ru',PHONE='+374 77 238767';
form.elements.workCode.value=params.get('work')||params.get('stone')||'';
if(params.get('material'))form.elements.material.value=params.get('material');
if(params.get('service'))form.elements.service.value=params.get('service');
const label=n=>{const el=form.elements[n];return el&&el.tagName==='SELECT'&&el.value?el.options[el.selectedIndex].text:(el?el.value:'')};
const fields=()=>({name:form.elements.name.value.trim(),phone:form.elements.phone.value.trim(),email:form.elements.email.value.trim(),service:label('service'),material:label('material'),dimensions:form.elements.dimensions.value.trim(),workCode:form.elements.workCode.value.trim(),description:form.elements.description.value.trim()});
const LABELS={name:'Անուն',phone:'Հեռախոս',email:'Էլ. փոստ',service:'Ծառայություն',material:'Նյութ / քար',dimensions:'Չափսեր',workCode:'Աշխատանքի կոդ',description:'Նկարագրություն'};
const readB64=f=>new Promise((res,rej)=>{const r=new FileReader;r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
// ---- e-mail composed in the customer's own mail app / Gmail / Outlook ----
function compose(d){const subject='HushArt պատվեր՝ '+d.name+' '+d.phone;
 const build=desc=>{const lines=['Բարև, HushArt։ Ցանկանում եմ պատվիրել։',''];for(const k in LABELS){const v=k==='description'?desc:d[k];if(v||k==='name'||k==='phone')lines.push(LABELS[k]+'՝ '+(v||''));}return lines.join('\r\n')};
 let desc=d.description,body=build(desc),cut=false;
 const mailto=b=>'mailto:'+TO+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(b);
 while(mailto(body).length>1900&&desc.length>0){desc=desc.slice(0,Math.max(0,desc.length-40));cut=true;body=build(desc+'…')}
 return{subject,body,mailto:mailto(body),cut,full:build(d.description)}}
const enc=encodeURIComponent;
const gmail=c=>'https://mail.google.com/mail/?view=cm&fs=1&to='+enc(TO)+'&su='+enc(c.subject)+'&body='+enc(c.full);
const outlook=c=>'https://outlook.live.com/mail/0/deeplink/compose?to='+enc(TO)+'&subject='+enc(c.subject)+'&body='+enc(c.full);
const wa=c=>'https://wa.me/37477238767?text='+enc(c.full);
function link(text,href,newTab){const a=document.createElement('a');a.textContent=text;a.href=href;if(newTab){a.target='_blank';a.rel='noopener'}a.className='btn outline';a.style.margin='4px 6px 0 0';return a}
function showChoices(c,hasFile){out.textContent='';
 const p=document.createElement('p');p.textContent='Բացվեց ձեր էլ. փոստի ծրագիրը՝ նամակն արդեն լրացված է։ Մնում է սեղմել «Send / Ուղարկել»։ Եթե ոչինչ չբացվեց՝ ընտրեք.';out.appendChild(p);
 [['Gmail',gmail(c),1],['Outlook',outlook(c),1],['Փոստի ծրագիր',c.mailto,0],['WhatsApp',wa(c),1]].forEach(([t,h,n])=>out.appendChild(link(t,h,n)));
 if(c.cut||hasFile){const n=document.createElement('p');n.style.fontSize='13px';n.textContent=(c.cut?'Նկարագրությունը երկար էր և կրճատվեց փոստի հղումում (Gmail/Outlook/WhatsApp-ում՝ ամբողջությամբ)։ ':'')+(hasFile?'Լուսանկարը կցեք նամակին ձեռքով կամ ուղարկեք WhatsApp-ով։':'');out.appendChild(n)}}
const STATIC_HOST=location.protocol==='file:'||/github\.io$/i.test(location.hostname);
form.addEventListener('submit',async e=>{e.preventDefault();
 const file=document.getElementById('order-file').files[0],d=fields(),cfg=window.HS_CONFIG||{};
 if(file&&(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))){out.textContent=file.size>5*1024*1024?'Ֆայլը պետք է լինի մինչև 5 ՄԲ':'Ֆայլի տեսակը չի թույլատրվում';return}
 // Mail flow runs synchronously inside the click so the browser allows opening the mail app
 if(STATIC_HOST&&!cfg.ordersUrl){const c=compose(d);location.href=c.mailto;showChoices(c,!!file);return}
 btn.disabled=true;out.textContent='Ուղարկվում է…';
 try{
  try{const data=Object.fromEntries(new FormData(form));if(file)data.file={name:file.name,mime:file.type,base64:await readB64(file)};const result=await HS.api('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});out.textContent='Հարցումն ընդունված է։ Համար՝ '+result.id;form.reset();return}catch(err){if(!HS.static)throw err}
  if(cfg.ordersUrl){const r=await fetch(cfg.ordersUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)});const j=await r.json();if(!j.id)throw Error(j.error||'send');out.textContent='Հարցումն ընդունված է։ Համար՝ '+j.id;form.reset();return}
  const c=compose(d);location.href=c.mailto;showChoices(c,!!file)
 }catch(err){if(HS.static){const c=compose(d);showChoices(c,!!file)}else out.textContent='Չհաջողվեց ուղարկել. '+err.message}
 finally{btn.disabled=false}})})();
