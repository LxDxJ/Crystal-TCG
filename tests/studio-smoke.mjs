import http from 'node:http';import {mkdtemp,readFile,rm} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const dir=await mkdtemp(path.join(os.tmpdir(),'crystal-test-'));process.env.CARD_DATA_DIR=dir;process.env.STUDIO_PASSWORD='test-not-production';
const {studio}=await import(pathToFileURL(path.resolve('studio.js')));const server=http.createServer(async(q,s)=>{if(!await studio(q,s)){s.writeHead(404);s.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const root='http://127.0.0.1:'+server.address().port;const headers={'Authorization':'Bearer '+process.env.STUDIO_PASSWORD,'Content-Type':'application/json'};
try{
 const pic='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jC9sAAAAASUVORK5CYII=';
 const spell={id:'sp-1-0',name:'Tidal Lance',kind:'spell',art:pic};
 const save=(c,h=headers)=>fetch(root+'/api/studio',{method:'POST',headers:h,body:JSON.stringify(c)});
 assert.equal((await save(spell,{'Content-Type':'application/json'})).status,401);
 assert.equal((await save(spell)).status,200);let cards=await (await fetch(root+'/api/cards')).json();assert.match(cards[spell.id].art,/^\/api\/art\//);assert.equal((await fetch(root+cards[spell.id].art)).headers.get('content-type'),'image/png');
 assert.equal((await save({...spell,name:'Tidal Lance II',art:cards[spell.id].art})).status,200);cards=await (await fetch(root+'/api/cards')).json();assert.equal(cards[spell.id].name,'Tidal Lance II');assert.match(cards[spell.id].art,/^\/api\/art\//);
 assert.equal((await save({id:'fd-0-0',kind:'field',name:'Furnace',art:pic})).status,200);
 const char={id:'ch-0-1',kind:'character',name:'Test',hp:500,atk:140,def:80,rows:[0],elements:['Fire'],skillName:'Strike',multiplier:1.5,cooldown:1,mode:'pierce',art:pic};assert.equal((await save(char)).status,200);
 assert.equal((await save({...char,rows:[]})).status,400);
 assert.equal((await save({...spell,art:''})).status,200);cards=await (await fetch(root+'/api/cards')).json();assert.equal(cards[spell.id].art,undefined);
 assert.equal((await (await fetch(root+'/api/cards')).text()).includes('base64'),false);
 console.log('Studio integration passed: authorization, artwork upload, artwork retrieval, metadata, edit preservation, removal, validation.');
}finally{server.close();await rm(dir,{recursive:true,force:true})}
