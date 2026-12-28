const fs=require("node:fs"),path=require("node:path");const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
const js=read("src/app.mjs");if (/<\/script/i.test(js))throw Error("Unexpected script terminator");
fs.writeFileSync(path.join(__dirname,"Abrir-Limiar.html"),read("index.html").replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read("style.css")+'\n</style>').replace('<script type="module" src="src/app.mjs"></script>',()=>'<script type="module">\n'+js+'\n</script>'));
