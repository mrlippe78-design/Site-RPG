
import test from "node:test";
import assert from "node:assert/strict";
import {recordVictory,claimContract,medals} from "../src/journey.mjs";
const p={name:"Lia",pet:"brasa",affinity:"Maré"};
test("victory awards companion XP once and preserves affinity",()=>{
 const a=recordVictory(p,"run-1");assert.equal(a.wins,1);assert.equal(a.bondXp.brasa,10);assert.equal(a.affinity,p.affinity);
 assert.equal(recordVictory(a,"run-1"),a);
 const b=recordVictory({...a,pet:"musgo"},"run-2");assert.deepEqual(b.bondXp,{brasa:10,musgo:10});assert.equal(p.wins,undefined);
});
test("contracts check eligibility, pay once, and grant inventory items",()=>{
 assert.equal(claimContract(p,"first"),p);assert.equal(claimContract(p,"bad"),p);
 const a=recordVictory(p,"x"),b=claimContract(a,"first");
 assert.equal(b.coins,20);assert.deepEqual(medals(b),["Broche de Vigia"]);
 assert.equal(claimContract(b,"first"),b);assert.equal(claimContract(b,"steady"),b);
});
