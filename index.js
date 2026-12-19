import http from 'node:http';
import {readFile} from 'node:fs/promises';
const port=Number(process.env.PORT||process.env.SERVER_PORT||8080);
const server=http.createServer(async(req,res)=>{try{if(req.url==='/health'){res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ok":true}');return}const html=await readFile(new URL('./preview.html',import.meta.url));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)}catch(e){console.error(e);res.writeHead(500);res.end('Preview unavailable')}});
server.on('error',e=>{console.error('Listen failed',e);process.exit(1)});
server.listen(port,'0.0.0.0',()=>console.log('Crystal TCG listening on port '+port));
