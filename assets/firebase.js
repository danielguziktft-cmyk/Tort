import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import {getDatabase,ref,onValue,runTransaction,set,update} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';
import {firebaseConfig} from './firebase-config.js';
export const app=initializeApp(firebaseConfig);
const db=getDatabase(app), stateRef=ref(db,'speedrun/lambo');
export const empty=()=>({banks:0,deaths:0,progress:0,startAt:0,stopAt:0});
export const normalize=v=>({...empty(),...(v||{})});
let offset=0;
onValue(ref(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0;});
export const now=()=>Date.now()+offset;
export const subscribe=(ok,err)=>onValue(stateRef,s=>ok(normalize(s.val())),err);
export const connection=ok=>onValue(ref(db,'.info/connected'),s=>ok(s.val()===true));
export const elapsed=(s,t=now())=>s.startAt?Math.max(0,Math.floor(((s.stopAt||t)-s.startAt)/1000)):0;
export function formatTime(s){return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');}
export const change=(key,delta)=>runTransaction(stateRef,v=>{const s=normalize(v);s[key]=Math.max(0,Math.min(999999,s[key]+delta));return s;});
export const assign=(key,value)=>runTransaction(stateRef,v=>({...normalize(v),[key]:value}));
export const start=when=>runTransaction(stateRef,v=>({...normalize(v),startAt:Math.round(when),stopAt:0}));
export const finish=()=>runTransaction(stateRef,v=>{const s=normalize(v);return s.startAt<=now()&&s.startAt>0&&!s.stopAt?{...s,stopAt:Math.max(s.startAt,Math.round(now())),progress:100}:s;});
export const reset=()=>set(stateRef,empty());