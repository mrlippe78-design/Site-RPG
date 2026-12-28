const {createServer}=require('node:http'), {readFile}=require('node:fs'), {join}=require('node:path');
const files={
 '/':['index.html','text/html; charset=utf-8'],
 '/app.js':['dist/app.js','text/javascript; charset=utf-8'],
 '/style.css':['../style.css','text/css; charset=utf-8']
};
createServer((req,res)=>{
 if(req.method!=='GET'||!Object.hasOwn(files,req.url))return res.writeHead(404).end();
 const [file,type]=files[req.url];
 readFile(join(__dirname,file),(err,bytes)=>{
  if(err)return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; connect-src http://127.0.0.1:41992 http://127.0.0.1:41993; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}).end(bytes);
 });
}).listen(41991,'127.0.0.1',()=>console.log('Limiar: http://127.0.0.1:41991/'));
