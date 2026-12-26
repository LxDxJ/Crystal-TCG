import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
import {timingSafeEqual,createHash} from 'node:crypto';
const dir=path.resolve(process.env.CARD_DATA_DIR||'card-data'), artDir=path.join(dir,'art'),file=path.join(dir,'cards.json');
const elements='Fire Water Nature Lightning Ice Wind Earth Physical Metal Light Dark Poison Arcane Spirit Blood Psychic Death Time Void Cosmic'.split(' ');
const hash=s=>createHash('sha256').update(s).digest();
const auth=req=>!!process.env.STUDIO_PASSWORD&&timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+process.env.STUDIO_PASSWORD));
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
async function read(){try{return JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code==='ENOENT')return {};throw e}}
async function body(req){let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>3000000)throw Error('Upload too large');parts.push(chunk)}return JSON.parse(Buffer.concat(parts).toString())}
const cardId=/^(?:c(?:[0-9]|[12][0-9])|custom-[a-z0-9-]{1,60}|ch-\d{1,2}-\d{1,2}|sp-\d{1,2}-\d{1,2}|fd-\d{1,2}-[0-4]|heal|bolt|call|last|meteor|insight|renew|guard|rally|purge)$/;
const legacySpells=new Set(['heal','bolt','call','last','meteor','insight','renew','guard','rally','purge']);
const typeFor=id=>id.startsWith('sp-')||legacySpells.has(id)?'spell':id.startsWith('fd-')?'field':'character';
const imagePattern=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const isImage=(b,t)=>t==='png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):t==='jpeg'?b[0]===255&&b[1]===216:b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP';
function metadata(data){return Object.fromEntries(Object.entries(data).map(([id,c])=>{const {art,artFile,...rest}=c;return [id,{...rest,...(art||artFile?{art:'/api/art/'+id+'?v='+hash(artFile||art).toString('hex').slice(0,12)}:{})}]}))}
let queue=Promise.resolve();
export async function studio(req,res){
 const url=new URL(req.url,'http://localhost'),artMatch=url.pathname.match(/^\/api\/art\/(.+)$/);
 if(!artMatch&&url.pathname!=='/api/cards'&&url.pathname!=='/api/studio')return false;
 try{
 if(artMatch&&req.method==='GET'){const id=artMatch[1];if(!cardId.test(id)){send(res,404,{error:'Not found'});return true}const c=(await read())[id];if(!c){send(res,404,{error:'Not found'});return true}let data,type;if(c.artFile&&/^[a-f0-9]{64}\.(png|jpeg|webp)$/.test(c.artFile)){type=c.artFile.split('.').pop();data=await readFile(path.join(artDir,c.artFile))}else{const a=c.art?.match(imagePattern);if(a){type=a[1];data=Buffer.from(a[2],'base64')}}if(!data||!type){send(res,404,{error:'Not found'});return true}res.writeHead(200,{'Content-Type':'image/'+type,'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'});res.end(data);return true}
 if(url.pathname==='/api/cards'&&req.method==='GET'){send(res,200,metadata(await read()));return true}
 if(url.pathname!=='/api/studio'){send(res,405,{error:'Method not allowed'});return true}
 if(!auth(req)){send(res,401,{error:'Studio password required'});return true}
 if(req.method==='GET'){send(res,200,metadata(await read()));return true}
 if(req.method!=='POST'){send(res,405,{error:'Method not allowed'});return true}
 const c=await body(req);
 if(typeof c.id!=='string'||!cardId.test(c.id)||typeof c.name!=='string'||!c.name.trim()||c.name.length>80||c.kind!==typeFor(c.id))throw Error('Invalid card data');
 if(c.kind==='character'&&(!Number.isInteger(c.hp)||c.hp<1||c.hp>10000||![c.atk,c.def].every(x=>Number.isInteger(x)&&x>=0&&x<=10000)||!Array.isArray(c.rows)||!c.rows.length||!c.rows.every(x=>[0,1,2].includes(x))||!Array.isArray(c.elements)||c.elements.length<1||c.elements.length>2||new Set(c.elements).size!==c.elements.length||!c.elements.every(x=>elements.includes(x))||typeof c.skillName!=='string'||c.skillName.length>80||!Number.isFinite(c.multiplier)||c.multiplier<0||c.multiplier>10||!Number.isInteger(c.cooldown)||c.cooldown<0||c.cooldown>20||![undefined,null,'lowCrystal','allies'].includes(c.requirement)))throw Error('Invalid character stats');
 const clean={id:c.id,name:c.name.trim(),kind:c.kind};
 if(c.kind==='character'){Object.assign(clean,{hp:c.hp,atk:c.atk,def:c.def,rows:c.rows,elements:c.elements,skillName:c.skillName,multiplier:c.multiplier,cooldown:c.cooldown,requirement:c.requirement??null});if(['strike','pierce','column','ranged','bypass','drain','heal','draw','guard','rally','execute'].includes(c.mode))clean.mode=c.mode;if(['mend','reinforce','scout'].includes(c.passive))clean.passive=c.passive;if(elements.includes(c.skillElement))clean.skillElement=c.skillElement}
 let upload;
 if(c.art!==undefined&&c.art!==''&&typeof c.art==='string'&&!c.art.startsWith('/api/art/'+c.id+'?')){const a=c.art.match(imagePattern);if(!a)throw Error('Invalid artwork');const data=Buffer.from(a[2],'base64');if(data.length>2000000||!isImage(data,a[1]))throw Error('Invalid image or image too large');upload={data,name:hash(data).toString('hex')+'.'+a[1]}}
 const task=queue.then(async()=>{await mkdir(dir,{recursive:true});const data=await read();const old=data[c.id];if(upload){await mkdir(artDir,{recursive:true});await writeFile(path.join(artDir,upload.name),upload.data);clean.artFile=upload.name}else if(c.art!==''&&old){if(old.artFile)clean.artFile=old.artFile;else if(old.art)clean.art=old.art}data[c.id]=clean;await writeFile(file+'.tmp',JSON.stringify(data));await rename(file+'.tmp',file)});queue=task.catch(()=>{});await task;send(res,200,{ok:true});
 }catch(e){send(res,400,{error:e.message})}return true;
}
