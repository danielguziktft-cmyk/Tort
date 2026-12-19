import {subscribe,elapsed,formatTime,empty,now} from './firebase.js?v=scheduled-start-1';
let state=empty();const $=id=>document.getElementById(id);
function tick(){
  const value=formatTime(elapsed(state));
  if($('timer').textContent!==value)$('timer').textContent=value;
  const label=state.stopAt?'LAMBO ZDOBYTE':state.startAt&&state.startAt<=now()?'WIPE':'OCZEKIWANIE';
  if($('timer-state').textContent!==label)$('timer-state').textContent=label;
}
subscribe(s=>{state=s;document.querySelector(".hud").hidden=false;$('banks').textContent=s.banks;$('deaths').textContent=s.deaths;$('percent').textContent=s.progress+'%';$('bar').style.width=s.progress+'%';tick();},console.error);
setInterval(tick,1000);
