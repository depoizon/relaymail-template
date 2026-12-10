import { createServer } from 'node:http';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const inboxes = new Map();
const domain = process.env.MAIL_DOMAIN || 'mail.example';
const inboundToken = process.env.MAIL_INBOUND_TOKEN;
const hash = value => createHash('sha256').update(value).digest();
const home = await readFile(new URL('./index.html',import.meta.url));
function json(res,status,data) {res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data));}
async function payload(req) {
 let data = '';
 for await (const chunk of req) {
  data += chunk;
  if(data.length>24000) throw Error('Message too long');
 }
 return JSON.parse(data);
}
createServer(async (req,res)=>{
 const path = new URL(req.url,'http://localhost').pathname;
 res.setHeader('X-Content-Type-Options','nosniff');
 try {
  if(req.method==='GET'&&path==='/') {res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(home);return;}
  if(req.method==='POST'&&path==='/api/inboxes') {
   const now=Date.now();
   for(const [id,box] of inboxes) if(box.expiresAt<=now) inboxes.delete(id);
   if(inboxes.size>=1000){json(res,429,{error:'Kapasitas kotak masuk penuh.'});return;}
   const id=randomBytes(24).toString('hex');
   const address=id.slice(0,20)+'@'+domain;
   const expiresAt=now+3600000;
   inboxes.set(id,{address,messages:[],expiresAt});
   json(res,201,{id,address,expiresAt});return;
  }
  if(req.method==='GET'&&path.startsWith('/api/inboxes/')) {
   const box=inboxes.get(path.slice('/api/inboxes/'.length));
   if(!box||box.expiresAt<=Date.now()){json(res,404,{error:'Kotak masuk tidak tersedia.'});return;}
   json(res,200,{messages:box.messages});return;
  }
  if(req.method==='POST'&&path==='/api/inbound') {
   if(!inboundToken||!timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+inboundToken))){json(res,401,{error:'Tidak diizinkan.'});return;}
   const {to,from,subject,text}=await payload(req);
   if(![to,from,subject,text].every(value=>typeof value==='string')){json(res,400,{error:'Data pesan tidak valid.'});return;}
   const box=[...inboxes.values()].find(item=>item.address===to&&item.expiresAt>Date.now());
   if(!box){json(res,404,{error:'Alamat tidak tersedia.'});return;}
   box.messages.unshift({from:from.slice(0,250),subject:subject.slice(0,250),text:text.slice(0,12000),receivedAt:new Date().toISOString()});
   if(box.messages.length>25) box.messages.pop();
   json(res,201,{received:true});return;
  }
  json(res,404,{error:'Endpoint tidak ditemukan.'});
 }catch{json(res,400,{error:'Data permintaan tidak valid.'});}
}).listen(Number(process.env.PORT||8080),'127.0.0.1');
