
import assert from 'node:assert/strict';
import test from 'node:test';
import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,signInAnonymously} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,setDoc,updateDoc,addDoc,collection,query,orderBy,limit,getDocsFromServer,serverTimestamp,terminate} from 'firebase/firestore';
const session=async(name,signed)=>{
 const app=initializeApp({apiKey:'demo-key-only',projectId:'demo-limiar',authDomain:'demo-limiar.invalid'},name);
 const auth=getAuth(app);connectAuthEmulator(auth,'http://127.0.0.1:41992',{disableWarnings:true});
 const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',41993);
 try{
   const uid=signed?(await signInAnonymously(auth)).user.uid:null;
   return {app,db,uid};
 }catch(e){await terminate(db);await deleteApp(app);throw e}
};
const denied=promise=>assert.rejects(promise,{code:'permission-denied'});
test('two test sessions, bounded queries, and immutable public records', {timeout:45000},async()=>{
 const sessions=[];
 try{
 const a=await session('alice',true);sessions.push(a);
 const b=await session('bob',true);sessions.push(b);
 const g=await session('guest',false);sessions.push(g);
 assert.notEqual(a.uid,b.uid);
 const players=s=>collection(s.db,'players'), msgs=s=>collection(s.db,'messages');
 const p=(s,uid=s.uid)=>doc(s.db,'players',uid);
 const alice={name:'Lia',affinity:'Brasa',score:0}, bob={name:'Ari',affinity:'Vento',score:0};
 await denied(setDoc(p(a),{...alice,score:1}));
 await denied(setDoc(p(a,b.uid),bob));
 await setDoc(p(a),alice);await setDoc(p(b),bob);
 await denied(updateDoc(p(a),{affinity:'Pedra'}));
 await denied(updateDoc(p(b),{score:10}));
 const ranking=await getDocsFromServer(query(players(b),orderBy('score','desc'),limit(25)));
 assert.ok(ranking.docs.some(d=>d.id===a.uid));assert.ok(ranking.docs.some(d=>d.id===b.uid));
 await denied(getDocsFromServer(query(players(g),limit(25))));
 await denied(getDocsFromServer(query(players(b),limit(26))));
 await denied(getDocsFromServer(players(b)));
 const msg={uid:a.uid,author:'Lia',text:'Oi, Ari.',at:serverTimestamp()};
 await denied(addDoc(msgs(a),{...msg,author:'Ari'}));
 await denied(addDoc(msgs(a),{...msg,text:'x'.repeat(281)}));
 const sent=await addDoc(msgs(a),msg);
 const inbox=await getDocsFromServer(query(msgs(b),orderBy('at','desc'),limit(40)));
 assert.ok(inbox.docs.some(d=>d.id===sent.id&&d.data().text===msg.text));
 await denied(getDocsFromServer(query(msgs(g),limit(40))));
 await denied(getDocsFromServer(query(msgs(b),limit(41))));
 }finally{for(const s of sessions){await terminate(s.db);await deleteApp(s.app)}}
});
