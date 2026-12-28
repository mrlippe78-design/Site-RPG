const {createServer}=require('node:http'),{statSync,createReadStream}=require('node:fs'),p=require('node:path');
const root=__dirname,host='127.0.0.1',port=41734;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
createServer((q,s)=>{
 if(!['GET','HEAD'].includes(q.method))return s.writeHead(405).end();
 try{
 const u=new URL(q.url,'http://'+host+':'+port),url=decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname);
 if(!/^\/(?:index\.html|style\.css|(?:assets|src)\/[A-Za-z0-9_.-]+)$/.test(url))return s.writeHead(404).end();
 const file=p.resolve(root,'.'+url),type=types[p.extname(file)];
 if(!file.startsWith(root+p.sep)||!type||!statSync(file).isFile())return s.writeHead(404).end();
 s.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"});
 if(q.method==='HEAD')return s.end();
 createReadStream(file).on('error',()=>s.destroy()).pipe(s);
 }catch{return s.writeHead(404).end()}
}).listen(port,host,()=>console.log('Limiar: http://'+host+':'+port+'/'));