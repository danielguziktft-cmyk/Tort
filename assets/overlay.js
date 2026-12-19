import {subscribe,elapsed,formatTime,empty} from './firebase.js';
let state=empty();const $=id=>document.getElementById(id);
function tick(){const value=formatTime(elapsed(state));if($('timer').textContent!==value)$('timer').textContent=value;}
subscribe(s=>{state=s;document.querySelector(".hud").hidden=false;$('banks').textContent=s.banks;$('deaths').textContent=s.deaths;$('percent').textContent=s.progress+'%';$('bar').style.width=s.progress+'%';$('timer-state').textContent=s.stopAt?'LAMBO ZDOBYTE':s.startAt?'WIPE':'OCZEKIWANIE';tick();},console.error);
setInterval(tick,1000);