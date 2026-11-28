// HushArt orders backend (Google Apps Script). Paste into script.google.com, set SECRET, Deploy as Web app.
const SECRET = 'PUT_A_LONG_RANDOM_KEY_HERE';   // admin key (do NOT share, do NOT commit the real one)
const EMAIL  = 'Hushart@mail.ru';

function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function s_(v,max){v=String(v==null?'':v).slice(0,max||200);return /^[=+\-@]/.test(v)?"'"+v:v}
function sheet_(){const ss=SpreadsheetApp.getActiveSpreadsheet();let sh=ss.getSheetByName('Orders');if(!sh){sh=ss.insertSheet('Orders');sh.appendRow(['id','createdAt','name','phone','service','material','dimensions','workCode','description','status'])}return sh}

function doPost(e){
  try{
    const d=JSON.parse(e.postData.contents||'{}');
    if(d.action==='list'||d.action==='status'){
      if(d.key!==SECRET)return out_({error:'Unauthorized'});
      const sh=sheet_(),rows=sh.getDataRange().getValues();
      if(d.action==='status'){
        if(['new','contacted','completed'].indexOf(d.status)<0)return out_({error:'Bad status'});
        for(let i=1;i<rows.length;i++)if(rows[i][0]===d.id){sh.getRange(i+1,10).setValue(d.status);return out_({ok:true})}
        return out_({error:'Not found'});
      }
      const keys=rows[0];
      return out_({orders:rows.slice(1).reverse().map(r=>{const o={};keys.forEach((k,i)=>o[k]=r[i]);return o})});
    }
    const name=s_(d.name,100),phone=s_(d.phone,30);
    if(name.length<2||!/^[+\d()\s-]{7,30}$/.test(phone))return out_({error:'Լրացրեք անունն ու ճիշտ հեռախոսահամարը'});
    const lock=LockService.getScriptLock();lock.waitLock(10000);
    const id='HS-'+Date.now().toString(36).toUpperCase();
    sheet_().appendRow([id,new Date(),name,phone,s_(d.service,50),s_(d.material,100),s_(d.dimensions,120),s_(d.workCode,80),s_(d.description,3000),'new']);
    lock.releaseLock();
    MailApp.sendEmail(EMAIL,'HushArt նոր պատվեր '+id,
      'Համար: '+id+'\nԱնուն: '+name+'\nՀեռախոս: '+phone+'\nԾառայություն: '+s_(d.service,50)+'\nՆյութ: '+s_(d.material,100)+'\nՉափսեր: '+s_(d.dimensions,120)+'\nԱշխատանքի կոդ: '+s_(d.workCode,80)+'\n\n'+s_(d.description,3000));
    return out_({id:id});
  }catch(err){return out_({error:'Սերվերի սխալ'})}
}
