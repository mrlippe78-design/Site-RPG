import {PETS, LANES, MAX_TURNS, startTrial, stepTrial} from "./expedition.mjs";
const KEY="limiar.rpg.v1", CHAT="limiar.salao.v1";
const el=document.querySelector("#view"), notice=document.querySelector("#announce");
const routes=["inicio","ficha","vinculos","provas","salao","perfil"];
const origins=["Vigia do Passo","Nascido das Salinas","Errante do Pinhal"];
const elements=["Brasa","Maré","Pedra","Vento"];
const channels={fogareiro:"Fogareiro",provas:"Caderno de provas",criacao:"Histórias da fronteira"};
const lore={brasa:"Uma criatura miúda que guarda calor onde a noite nunca termina.",neblina:"Batedora feita de silêncio. Anda pelo espaço que um golpe deixa vazio.",musgo:"Guardião paciente. A grama volta a nascer em cada lugar onde ele repousa."};
const esc=(v="")=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalize=(v,n)=>String(v??"").replace(/\s+/gu," ").trim().slice(0,n);
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let profile=get(KEY,{}), channel="fogareiro", trial=null;
const petOf=(id)=>PETS.find(p=>p.id===id);
const icon=(id)=>'<img src="assets/pet-'+esc(id)+'.webp" alt="" width="96" height="96">';
const route=()=>routes.includes(location.hash.slice(1))?location.hash.slice(1):"inicio";
const emit=(msg)=>{notice.textContent=msg};
function setProfile(next){try{localStorage.setItem(KEY,JSON.stringify(next));profile=next;return true}catch{emit("O navegador não deixou gravar a ficha neste dispositivo.");return false}}
const actions=(label,href,cls="main")=>'<a class="btn '+cls+'" href="#'+href+'">'+label+'</a>';
const head=(over,title,lead)=>'<p class="eyebrow">'+over+'</p><h1>'+title+'</h1><p class="lead">'+lead+'</p>';
function landing(){
  return '<section class="hero"><picture><source media="(max-width: 760px)" srcset="assets/limiar-portal-mobile.webp"><img src="assets/limiar-portal.webp" alt="" width="1440" height="810" fetchpriority="high"></picture><div><p class="eyebrow">I. A fronteira sem mapa</p><h1>A noite tem <em>outra margem.</em></h1><p>Na última estrada antes do desconhecido, escolha quem você é, faça um vínculo e aprenda a ler os sinais do que vem.</p><div class="actions">'+actions(profile.name?"Voltar à ficha":"Criar meu errante","ficha")+actions("Conhecer os companheiros","vinculos","subtle")+'</div></div></section><section class="section" aria-labelledby="entry-title"><p class="eyebrow">Primeiros passos</p><h2 id="entry-title">Do fogo à fronteira</h2><div class="grid">'+[
    ["01 / Origem","O registro","Um nome, uma origem e uma afinidade. Não há roleta: a escolha é sua.","ficha"],
    ["02 / Vínculo","A companhia","Fagulha abre caminho, Bruma evita o impacto, Cascalho aguenta a travessia.","vinculos"],
    ["03 / Travessia","A primeira prova","Três faixas e doze turnos. O golpe avisa antes de cair.","provas"]
  ].map(([a,b,c,d])=>'<article class="tile"><p class="eyebrow">'+a+'</p><h2><a href="#'+d+'">'+b+'</a></h2><p>'+c+'</p></article>').join("")+'</div></section>';
}
function sheet(){
  if(profile.name) return head("I / Registro","Sua ficha","A origem conta de onde você veio. A afinidade conta o que atravessou com você.")+
    '<div class="stage"><section class="panel"><p class="eyebrow">Errante registrado</p><h2>'+esc(profile.name)+'</h2><div class="actions"><span class="badge">'+esc(profile.origin)+'</span><span class="badge">Afinidade: '+esc(profile.affinity)+'</span></div>'+(profile.bio?'<p>'+esc(profile.bio)+'</p>':'')+'<div class="actions section">'+actions('Abrir perfil','perfil')+actions('Escolher companheiro','vinculos','subtle')+'</div></section><aside class="panel"><p class="eyebrow">Regra da fronteira</p><p>A afinidade permanece nesta ficha. Você ainda escolhe que companheiro levar em cada prova.</p></aside></div>';
  const options=(arr)=>'<option value="">Escolha</option>'+arr.map(x=>'<option>'+esc(x)+'</option>').join("");
  return head("I / Registro","Quem atravessa?","A fronteira não pede sorte. Pede uma escolha.")+'<div class="stage"><form class="form" id="sheet-form"><label>Nome do errante<input name="name" required minlength="2" maxlength="32" autocomplete="off" placeholder="Ex.: Lia do Pinhal"></label><label>Origem<select name="origin" required>'+options(origins)+'</select></label><label>Afinidade permanente<select name="affinity" required>'+options(elements)+'</select></label><label>Uma linha de história (opcional)<textarea name="bio" maxlength="160" placeholder="O que ficou do outro lado?"></textarea></label><p class="callout">A primeira afinidade vira parte da ficha; não existe giro posterior.</p><p class="empty" id="form-error" role="alert" hidden></p><button class="btn main" type="submit">Registrar na fronteira</button></form><aside class="panel"><p class="eyebrow">O que muda com o vínculo?</p><h2>A escolha tática vem depois</h2><p class="muted">A afinidade define a identidade. Nas provas, o seu companheiro muda como você joga.</p></aside></div>';
}
function bonds(){
  return head("II / Vínculos","Faça companhia à noite.","Três companheiros, três maneiras de enfrentar a mesma ameaça.")+
    '<div class="grid">'+PETS.map(p=>'<article class="tile pet" '+(profile.pet===p.id?'aria-current="true"':'')+'>'+icon(p.id)+'<p class="eyebrow">PV '+p.hp+' · Ataque '+p.attack+'</p><h2>'+p.name+'</h2><p>'+lore[p.id]+'</p><p><strong>'+p.skillName+'</strong><br>'+p.description+'</p><div class="spacer"></div>'+(profile.name?'<button class="btn '+(profile.pet===p.id?'subtle':'main')+'" data-pet="'+p.id+'" '+(profile.pet===p.id?'disabled':'')+'>'+(profile.pet===p.id?'Vínculo ativo':'Firmar vínculo')+'</button>':actions('Crie sua ficha primeiro','ficha','subtle'))+'</article>').join("")+'</div>'+(profile.pet?'<div class="actions section">'+actions('Levar '+petOf(profile.pet)?.name+' às provas','provas')+'</div>':'');
}
function trials(){
 const p=petOf(profile.pet);
 const title=head("III / Provas","A Sentinela das Três Faixas","Leia o aviso, mude de faixa ou escolha o momento certo para atacar.");
 if(!p)return title+'<div class="panel"><p>Escolha um companheiro para entrar na prova.</p>'+actions("Ir aos Vínculos","vinculos")+'</div>';
 if(!trial)return title+'<div class="panel"><h2>'+p.name+' está pronto.</h2><p class="muted">Cada ação avança o turno. Mover só alcança a faixa vizinha; ações comuns recuperam energia, e a técnica custa 2. Você tem '+MAX_TURNS+' turnos.</p><button class="btn main" data-trial="start">Iniciar a prova</button></div>';
 const t=trial, partner=petOf(t.petId), running=t.status==="playing";
 return title+'<div class="trial-layout"><section class="board"><div class="meters"><span class="badge">'+partner.name+' · '+t.hp+'/'+t.maxHp+' PV</span><span class="badge">Sentinela · '+t.enemyHp+'/'+t.enemyMaxHp+' PV</span><span class="badge">Energia '+t.energy+'/4</span></div><p class="callout">'+(running?'Turno '+t.turn+'/'+MAX_TURNS+' · '+esc(t.cue.kind)+' ('+t.cue.damage+' de dano)':t.status==="won"?'Vitória. A travessia ficou aberta.':'A Sentinela segurou a passagem.')+'</p><div class="lanes" aria-label="Faixas da prova">'+LANES.map((l,i)=>'<button class="lane '+(t.cue?.lanes.includes(i)?'threat ':'')+(i===t.lane?'current':'')+'" type="button" data-lane="'+i+'" '+(!running||Math.abs(i-t.lane)!==1?'disabled':'')+'>'+l+(i===t.lane?'<span class="pet-on-lane">'+partner.name+'</span>':'')+(t.cue?.lanes.includes(i)?'<span class="pet-on-lane">Sob ameaça</span>':'')+'</button>').join("")+'</div><div class="actions">'+(running?
   '<button class="btn" data-trial="strike">Atacar</button><button class="btn" data-trial="guard">Proteger</button><button class="btn main" data-trial="skill" '+(t.energy<2?'disabled':'')+'>'+partner.skillName+' · 2</button>':
   '<button class="btn main" data-trial="start">Tentar de novo</button>'+actions("Ver meu perfil","perfil","subtle"))+'</div></section><aside class="panel"><p class="eyebrow">Registro da prova</p><ul class="ledger">'+(t.log.length?[...t.log].reverse().slice(0,6).map(line=>'<li>'+esc(line.text)+'</li>').join(""):'<li>Os golpes serão registrados aqui.</li>')+'</ul></aside></div>';
}
function lounge(){
 const list=get(CHAT,[]), items=Array.isArray(list)?list.filter(m=>m?.channel===channel).slice(-30):[];
 return head("IV / Salão","Conversas ao redor do fogo","Diário compartilhado entre abas deste navegador. Nesta prévia, não envia mensagens para outras pessoas.")+
 '<section class="chat"><nav class="channels" aria-label="Canais"><p class="eyebrow">Canais</p>'+Object.entries(channels).map(([k,v])=>'<button data-channel="'+k+'" aria-pressed="'+(channel===k)+'"># '+v+'</button>').join("")+'</nav><article class="conversation"><header><h2>'+channels[channel]+'</h2></header><div class="messages" aria-label="Mensagens">'+(items.length?items.map(m=>'<p class="message"><strong>'+esc(m.author)+'</strong><br>'+esc(m.text)+'</p>').join(""):'<p class="empty">Nenhuma mensagem aqui. Deixe o primeiro registro.</p>')+'</div>'+(profile.name?'<form class="composer" id="chat-form"><textarea name="message" aria-label="Mensagem" required maxlength="280" rows="2" placeholder="Escreva no salão"></textarea><button class="btn main">Enviar</button></form>':'<div class="composer">'+actions('Faça uma ficha para conversar','ficha')+'</div>')+'</article></section>';
}
function publicProfile(){
 if(!profile.name)return head("V / Perfil","Seu nome na fronteira","O perfil mostra apenas o nome da ficha, a afinidade, o vínculo e as provas concluídas.")+actions('Criar uma ficha','ficha');
 const pet=petOf(profile.pet);
 return '<div class="profile-banner"><img src="assets/mark.svg" alt=""><div><p class="eyebrow">V / Registro de viajante</p><h1>'+esc(profile.name)+'</h1></div></div><div class="grid section"><div class="tile"><p class="eyebrow">Origem</p><h2>'+esc(profile.origin)+'</h2></div><div class="tile"><p class="eyebrow">Afinidade</p><h2>'+esc(profile.affinity)+'</h2></div><div class="tile"><p class="eyebrow">Companheiro</p><h2>'+(pet?esc(pet.name):'Nenhum vínculo')+'</h2></div></div><section class="section panel"><p class="eyebrow">Provas vencidas</p><h2>'+Number(profile.wins||0)+'</h2><p class="muted">Seu registro nesta prévia local.</p></section>';
}
const views={inicio:landing,ficha:sheet,vinculos:bonds,provas:trials,salao:lounge,perfil:publicProfile};
function render({focus=false}={}){
 const r=route();
 for(const link of document.querySelectorAll(".nav a")){if(link.hash==="#"+r)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current")}
 el.innerHTML=views[r]();
 if(r==="salao"){const messages=el.querySelector(".messages"); messages.scrollTop=messages.scrollHeight;}
 if(focus)el.focus();
}
document.querySelector(".skip")?.addEventListener("click",e=>{e.preventDefault();el.focus()});
window.addEventListener("hashchange",()=>render({focus:true}));
window.addEventListener("storage",e=>{if(e.key===KEY){profile=get(KEY,{});if(trial&&trial.petId!==profile.pet)trial=null;render()}else if(e.key===CHAT&&route()==="salao"){const draft=el.querySelector("textarea");const text=draft?.value;const hadFocus=document.activeElement===draft;render();if(text){const next=el.querySelector("textarea");if(next){next.value=text;if(hadFocus)next.focus()}}}});
el.addEventListener("submit",ev=>{
 ev.preventDefault();
 const f=new FormData(ev.target);
 if(ev.target.id==="sheet-form"){
   if(get(KEY,{}).name){profile=get(KEY,{});render();return}
   const name=normalize(f.get("name"),32), origin=f.get("origin"), affinity=f.get("affinity");
   if(name.length<2||!origins.includes(origin)||!elements.includes(affinity)){const e=el.querySelector("#form-error");e.hidden=false;e.textContent="Preencha nome, origem e afinidade.";return}
   if(setProfile({name,origin,affinity,bio:normalize(f.get("bio"),160),wins:0})){render();emit("Ficha registrada com afinidade "+affinity+".")}
 }else if(ev.target.id==="chat-form"&&profile.name){
   const text=normalize(f.get("message"),280);
   if(!text)return;
   const data=get(CHAT,[]), list=Array.isArray(data)?data:[];
   try{localStorage.setItem(CHAT,JSON.stringify([...list,{channel,author:profile.name,text}].slice(-90)));render();el.querySelector("textarea")?.focus();emit("Mensagem registrada neste navegador.")}catch{emit("Não foi possível salvar a mensagem local.")}
 }
});
el.addEventListener("click",ev=>{
 const target=ev.target.closest("button");
 if(!target||target.disabled)return;
 if(target.dataset.pet&&profile.name&&petOf(target.dataset.pet)){
  if(setProfile({...profile,pet:target.dataset.pet})){trial=null;render();el.querySelector(".section a")?.focus();emit("Vínculo ativo: "+petOf(profile.pet).name+".")}
  return;
 }
 if(target.dataset.channel&&Object.hasOwn(channels,target.dataset.channel)){
  channel=target.dataset.channel;render();el.querySelector('[aria-pressed="true"]')?.focus();return;
 }
 if(target.dataset.trial==="start"&&petOf(profile.pet)){
  trial=startTrial(profile.pet);render();el.querySelector("[data-trial=strike]")?.focus();emit("Prova iniciada.");return;
 }
 if(trial?.status==="playing"&&(target.dataset.trial||target.dataset.lane!=null)){
   const old=trial;
   const act=target.dataset.lane!=null?{type:"move",lane:Number(target.dataset.lane)}:{type:target.dataset.trial};
   trial=stepTrial(old,act);
   if(trial===old)return;
   if(trial.status==="won")setProfile({...profile,wins:Number(profile.wins||0)+1});
   render();const moving=act.type==="move";const next= moving ? el.querySelector('[data-trial=strike]') : el.querySelector('[data-trial="'+act.type+'"]:not(:disabled)');(next??el.querySelector(".board button:not(:disabled)"))?.focus();emit(trial.log.at(-1)?.text??"Turno resolvido.");
 }
});
render();
