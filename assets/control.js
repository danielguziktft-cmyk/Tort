import {app,subscribe,connection,elapsed,formatTime,empty,change,assign,start,finish,reset,now} from './firebase.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
const auth=getAuth(app),$=id=>document.getElementById(id);
let state=empty(),user=null,online=false,pending=false;
const status=t=>{$('status').textContent=t;};
function ready(){ $('controls').disabled=!user||!online||pending; }
function refresh(){ $('timer').textContent=formatTime(elapsed(state)); $('finish').disabled=!state.startAt||!!state.stopAt; }
function dateField(ms){const d=new Date(ms||now());return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);}
$('start').value=dateField(0);
onAuthStateChanged(auth,u=>{user=u;$('login').hidden=!!u;$('logout').hidden=!u;ready();status(u?(online?'Połączono · zalogowano':'Łączenie…'):'Zaloguj się, aby edytować.');});
connection(v=>{online=v;ready();status(v?(user?'Połączono · zalogowano':'Połączono · zaloguj się'):'Brak połączenia');});
subscribe(s=>{const previous=state;state=s;for(const key of ['banks','deaths','progress'])if(document.activeElement!==$(key))$(key).value=s[key];if(previous.startAt!==s.startAt&&document.activeElement!==$('start'))$('start').value=dateField(s.startAt);refresh();},e=>status('Błąd odczytu: '+e.message));
async function perform(action){if(!user||!online||pending)return;pending=true;ready();try{await action();status('Zapisano');}catch(e){status('Błąd zapisu: '+e.message);}finally{pending=false;ready();}}
$('login').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>status('Błąd logowania: '+e.message));
$('logout').onclick=()=>signOut(auth);
document.querySelectorAll('[data-counter]').forEach(b=>b.onclick=()=>perform(()=>change(b.dataset.counter,Number(b.dataset.delta))));
document.querySelectorAll('[data-apply]').forEach(b=>b.onclick=()=>{const key=b.dataset.apply,value=$(key).valueAsNumber,max=key==='progress'?100:999999;if(!Number.isInteger(value)||value<0||value>max){status('Wprowadź poprawną liczbę od 0 do '+max);return;}perform(()=>assign(key,value));});
$('set-start').onclick=()=>{const t=new Date($('start').value).getTime();if(!Number.isFinite(t)||t<=0||t>now()){status('Wybierz prawidłowy czas z przeszłości.');return;}perform(()=>start(t));};
$('now').onclick=()=>perform(()=>start(now()));
$('finish').onclick=()=>perform(finish);
$('reset').onclick=()=>{if(confirm('Wyzerować liczniki, postęp i czas wipea?'))perform(reset);};
setInterval(refresh,1000);