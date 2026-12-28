
export const CONTRACTS=Object.freeze([
 {id:"first",title:"Primeira travessia",goal:1,coins:20,item:"Broche de Vigia"},
 {id:"steady",title:"Vigia da fronteira",goal:3,coins:40,item:"Medalha das Três Faixas"}
]);
export const count=(x)=>Number.isSafeInteger(x)&&x>0?x:0;
export const medals=p=>CONTRACTS.filter(m=>p?.claimed?.includes(m.id)).map(m=>m.item);
export function recordVictory(p,id){
 if(!p||typeof id!=="string"||!id||p.lastWin===id)return p;
 return {...p,wins:count(p.wins)+1,bondXp:{...p.bondXp,[p.pet]:count(p.bondXp?.[p.pet])+10},lastWin:id};
}
export function claimContract(p,id){
 const m=CONTRACTS.find(x=>x.id===id);
 if(!p||!m||count(p.wins)<m.goal||p.claimed?.includes(id))return p;
 return {...p,claimed:[...(p.claimed??[]),id],coins:count(p.coins)+m.coins};
}
