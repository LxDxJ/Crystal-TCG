import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
import {timingSafeEqual,createHash} from 'node:crypto';
const dir=path.resolve(process.env.CARD_DATA_DIR||'card-data');
const file=path.join(dir,'cards.json');
const elements='Fire Water Nature Lightning Ice Wind Earth Physical Metal Light Dark Poison Arcane Spirit Blood Psychic Death Time Void Cosmic'.split(' ');
const hash=s=>createHash('sha256').update(s).digest();
const auth=req=>!!process.env.STUDIO_PASSWORD&&timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+process.env.STUDIO_PASSWORD));
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
async function read(){try{return JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code==='ENOENT')return {};throw e}}
async function body(req){let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>3000000)throw Error('Upload too large');parts.push(chunk)}return JSON.parse(Buffer.concat(parts).toString())}
let queue=Promise.resolve();
export async function studio(req,res){const url=new URL(req.url,'http://localhost');if(url.pathname!=='/api/cards'&&url.pathname!=='/api/studio')return false;
try{if(url.pathname==='/api/cards'&&req.method==='GET'){send(res,200,await read());return true}
if(!auth(req)){send(res,401,{error:'Studio password required'});return true}
if(req.method==='GET'){send(res,200,await read());return true}
if(req.method!=='POST'){send(res,405,{error:'Method not allowed'});return true}
const c=await body(req);if(!/^(c[0-9]+|custom-[a-z0-9-]{1,60})$/.test(c.id)||typeof c.name!=='string'||!c.name.trim()||c.name.length>80||c.kind!=='character'||!Number.isInteger(c.hp)||c.hp<1||c.hp>10000||![c.atk,c.def].every(x=>Number.isInteger(x)&&x>=0&&x<=10000)||!Array.isArray(c.rows)||!c.rows.length||!c.rows.every(x=>[0,1,2].includes(x))||!Array.isArray(c.elements)||c.elements.length<1||c.elements.length>2||!c.elements.every(x=>elements.includes(x))||typeof c.skillName!=='string'||c.skillName.length>80||!Number.isFinite(c.multiplier)||c.multiplier<0||c.multiplier>10||!Number.isInteger(c.cooldown)||c.cooldown<0||c.cooldown>20||![undefined,'lowCrystal','allies'].includes(c.requirement)|| (c.art&& !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(c.art)))throw Error('Invalid card data');
const clean={id:c.id,name:c.name.trim(),kind:'character',hp:c.hp,atk:c.atk,def:c.def,rows:c.rows,elements:c.elements,skillName:c.skillName,multiplier:c.multiplier,cooldown:c.cooldown,requirement:c.requirement,art:c.art||undefined};
const task=queue.then(async()=>{await mkdir(dir,{recursive:true});const data=await read();data[c.id]=clean;await writeFile(file+'.tmp',JSON.stringify(data));await rename(file+'.tmp',file)});queue=task.catch(()=>{});await task;send(res,200,{ok:true});}catch(e){send(res,400,{error:e.message})}return true}
