import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const [,,port,...m]=process.argv; const map=Object.fromEntries(m.map(x=>x.split("=")));
const T={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".wasm":"application/wasm",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".mp4":"video/mp4"};
http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,"http://x").pathname),k=u.split("/")[1],root=map[k]; if(!root){r.writeHead(404);return r.end()}
 let f=path.join(root,u.slice(k.length+1)); if(!path.resolve(f).startsWith(path.resolve(root))){r.writeHead(403);return r.end()} if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html"); if(!fs.existsSync(f)){f=path.join(root,"index.html"); if(path.extname(u)){r.writeHead(404);return r.end()}}
 r.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"}); fs.createReadStream(f).pipe(r)}).listen(+port,"127.0.0.1",()=>console.log("listo"));
