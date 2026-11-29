// HushArt orders backend (Google Apps Script) - no Google Sheets needed, orders live in Script Properties.
// Paste into script.google.com, set SECRET = the admin password, Deploy as Web app.
const SECRET = 'SET_THE_ADMIN_PASSWORD_HERE';   // must equal the admin password (do NOT commit the real one)
const EMAIL  = 'Hushart@mail.ru';

function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function t_(v,max){return String(v==null?'':v).trim().slice(0,max)}

function doGet(){return out_({ok:true,service:'HushArt orders'})}

function doPost(e){
  try{
    const P=PropertiesService.getScriptProperties();
    const d=JSON.parse(e.postData.contents||'{}');
    if(d.action==='list'||d.action==='status'||d.action==='delete'){
      if(d.key!==SECRET)return out_({error:'Unauthorized'});
      if(d.action==='list'){
        const all=P.getProperties(),orders=[];
        Object.keys(all).forEach(k=>{if(k.indexOf('o_')===0){try{orders.push(JSON.parse(all[k]))}catch(x){}}});
        orders.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
        return out_({orders:orders});
      }
      const key='o_'+t_(d.id,40),raw=P.getProperty(key);
      if(!raw)return out_({error:'Not found'});
      if(d.action==='delete'){P.deleteProperty(key);return out_({ok:true})}
      if(['new','contacted','completed'].indexOf(d.status)<0)return out_({error:'Bad status'});
      const o=JSON.parse(raw);o.status=d.status;P.setProperty(key,JSON.stringify(o));
      return out_({ok:true});
    }
    const name=t_(d.name,100),phone=t_(d.phone,30);
    if(name.length<2||!/^[+\d()\s-]{7,30}$/.test(phone))return out_({error:'Լրացրեք անունն ու ճիշտ հեռախոսահամարը'});
    const em=t_(d.email,120),email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)?em:'';
    const id='HS-'+Date.now().toString(36).toUpperCase()+Math.floor(Math.random()*36).toString(36).toUpperCase();
    const o={id:id,createdAt:new Date().toISOString(),name:name,phone:phone,email:email,service:t_(d.service,50),material:t_(d.material,100),dimensions:t_(d.dimensions,120),workCode:t_(d.workCode,80),description:t_(d.description,2000),status:'new'};
    P.setProperty('o_'+id,JSON.stringify(o));
    MailApp.sendEmail(EMAIL,'HushArt նոր պատվեր '+id,
      'Համար: '+id+'\nԱնուն: '+o.name+'\nՀեռախոս: '+o.phone+(email?'\nԷլ. փոստ: '+email:'')+'\nԾառայություն: '+o.service+'\nՆյութ: '+o.material+'\nՉափսեր: '+o.dimensions+'\nԱշխատանքի կոդ: '+o.workCode+'\n\n'+o.description);
    return out_({id:id});
  }catch(err){return out_({error:'Սերվերի սխալ'})}
}

function testAuthorize(){
  MailApp.sendEmail(EMAIL,'HushArt test','Apps Script ashkhatum e');
}
