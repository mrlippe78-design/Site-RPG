
const fs=require("node:fs"), path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
const stripExports=s=>s.replace(/^export (?=(?:const|function)\s)/gm,"");
const app=read("src/app.mjs").replace(/^import [^\n]+;\r?$/gm,"");
const art=Object.fromEntries(["brasa","neblina","musgo"].map(id=>[id,"data:image/webp;base64,"+fs.readFileSync(path.join(__dirname,"assets","pet-"+id+".webp")).toString("base64")]));
const js=[stripExports(read("src/expedition.mjs")),stripExports(read("src/journey.mjs")),"const PET_ART="+JSON.stringify(art)+";",app].join("\n");
if(/<\/script/i.test(js))throw Error("Unexpected script terminator");
fs.writeFileSync(path.join(__dirname,"Abrir-Limiar.html"),read("index.html")
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read("style.css")+'\n</style>')
 .replace('<script type="module" src="src/app.mjs"></script>',()=>'<script type="module">\n'+js+'\n</script>'));
