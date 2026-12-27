/* node build.mjs <node_modules> <datamapp>
   Bygger data/barr.* (barrträd och grästuva). Kräver three@0.149, @dgreenheck/ez-tree och playwright. */
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright'),[nm,out]=process.argv.slice(2),here=import.meta.dirname;
const mt={'.html':'text/html','.js':'text/javascript'};
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=u.startsWith('/nm/')?path.join(nm,u.slice(4)):path.join(here,u);
  fs.readFile(f,(e,b)=>{if(e){console.log('saknas',u);r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,900)));p.on('pageerror',e=>{console.log('FEL',e.stack);process.exit(1)});
await p.goto(`http://localhost:${s.address().port}/barr.html`);await p.waitForFunction('window.OUT',null,{timeout:60000,polling:300});
const o=await p.evaluate('OUT');for(const[k,x,e]of[['bin','bin','base64'],['json','json'],['img','webp','base64']])fs.writeFileSync(`${out}/barr.${x}`,Buffer.from(o[k],e||'utf8'));
await b.close();s.close();
