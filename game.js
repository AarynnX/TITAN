const puzzles = [
 {id:1,word:"TREE",clue:"I have a trunk, branches and leaves. Birds sometimes make their homes in me. What am I?",hint:"I grow tall in forests and provide shade.",place:"Village meadow",x:43,y:42},
 {id:2,word:"FLOWER",clue:"I bring colour to gardens. Bees and butterflies often visit me. What am I?",hint:"I bloom in spring and can smell lovely.",place:"Cottage garden",x:23,y:70},
 {id:3,word:"BUTTERFLY",clue:"I begin life as a caterpillar, then grow beautiful wings and flutter through the air. What am I?",hint:"My wings can have bright patterns.",place:"Whispering woods",x:70,y:30},
 {id:4,word:"RIVER",clue:"I travel across the land, flow beneath bridges, and eventually meet the sea. What am I?",hint:"Fish swim in me, and I keep moving.",place:"Old stone bridge",x:83,y:57},
 {id:5,word:"ENVIRONMENT",clue:"I include the air, water, land, plants and animals around us. What am I?",hint:"We should protect and care for the natural world.",place:"Ancient grove",x:61,y:78}
];
const $ = id => document.getElementById(id);
let player={x:31,y:56},score=0,current=null,solved=new Set(),soundOn=false,audioCtx=null,lastTime=0;
const world=$("world"),playerEl=$("player");
const decorPositions=[[4,35],[8,75],[12,20],[16,83],[34,18],[39,78],[51,15],[57,48],[66,16],[76,15],[90,25],[94,77],[8,90],[31,91],[48,88],[73,90],[87,86],[95,48],[55,62],[28,31],[3,58],[62,5],[18,12],[81,8]];
decorPositions.forEach(([x,y])=>{const t=document.createElement("span");t.className="tree";t.style.left=x+"%";t.style.top=y+"%";$("decor").appendChild(t)});
function renderMarkers(){
 $("puzzlePoints").innerHTML="";
 puzzles.forEach(p=>{const b=document.createElement("button");b.className="puzzle-marker"+(solved.has(p.id)?" solved":"");b.style.left=p.x+"%";b.style.top=p.y+"%";b.textContent=solved.has(p.id)?"✓":"?";b.title=solved.has(p.id)?"Word discovered":p.place;b.setAttribute("aria-label",p.place+(solved.has(p.id)?", discovered":", puzzle"));b.addEventListener("click",()=>{if(!solved.has(p.id)){player.x=p.x;player.y=p.y;renderPlayer();openPuzzle(p)}});$("puzzlePoints").appendChild(b)});
}
function renderPlayer(){playerEl.style.left=player.x+"%";playerEl.style.top=player.y+"%";const near=nearestPuzzle();$("locationText").textContent=near?near.place:player.x<38?"Village meadow":player.x>75?"Riverside path":"Whispering woods";$("worldToast").textContent=near?(near.solved?"You have discovered this word":"Press E to discover a word"): "Wander slowly. Something may be waiting nearby.";document.querySelectorAll(".puzzle-marker").forEach((el,i)=>el.classList.toggle("nearby",puzzles[i]===near));}
function nearestPuzzle(){let best=null,dist=Infinity;puzzles.forEach(p=>{if(solved.has(p.id))return;const d=Math.hypot((player.x-p.x)*.75,player.y-p.y);if(d<dist){dist=d;best=p}});return dist<11?best:null}
function renderJournal(){
 $("journalList").innerHTML="";
 puzzles.forEach(p=>{const done=solved.has(p.id),item=document.createElement("div");item.className="journal-item"+(done?" done":"");item.innerHTML=`<span class="journal-symbol">${done?"✿":"✧"}</span><div><strong>${done?p.word:"Hidden word"}</strong><small>${done?"Discovered · "+p.place:p.place}</small></div><span class="journal-status">${done?"✓":"· · ·"}</span>`;$("journalList").appendChild(item)});
 $("solvedCount").textContent=solved.size;$("scoreText").textContent=score+" points";$("scoreBig").textContent=score;$("levelTop").textContent=String(Math.min(solved.size+1,5)).padStart(2,"0");$("progressFill").style.width=(solved.size/puzzles.length*100)+"%";
}
function openPuzzle(p){current=p;$("puzzleLevel").textContent=`LEVEL ${String(p.id).padStart(2,"0")} · ${p.place.toUpperCase()}`;$("puzzleTitle").textContent="Can you find the word?";$("clueText").textContent=p.clue;$("answerInput").value="";$("feedback").textContent="";$("feedback").className="feedback";$("hintText").classList.add("hidden");$("puzzleModal").classList.remove("hidden");setTimeout(()=>$("answerInput").focus(),100)}
function closePuzzle(){$("puzzleModal").classList.add("hidden");current=null}
function submitAnswer(){if(!current)return;const value=$("answerInput").value.trim().toUpperCase().replace(/[^A-Z]/g,"");if(!value){$("feedback").textContent="Type a word first, explorer.";return}if(value===current.word){solved.add(current.id);score+=100;$("feedback").textContent="Beautifully done! You found the word. ✦";$("feedback").className="feedback good";renderJournal();renderMarkers();renderPlayer();setTimeout(()=>{closePuzzle();if(solved.size===puzzles.length){$("finalScore").textContent=score;$("finishModal").classList.remove("hidden")}else{showToast("A new little discovery. Keep wandering!")}},850)}else{$("feedback").textContent="Not quite. Take your time and try again."; $("feedback").className="feedback"}}
function showToast(message){$("worldToast").textContent=message}
function move(dx,dy){const step=1.1;player.x=Math.max(3,Math.min(97,player.x+dx*step));player.y=Math.max(5,Math.min(94,player.y+dy*step));renderPlayer()}
const keys=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"]);
window.addEventListener("keydown",e=>{if(!$("puzzleModal").classList.contains("hidden")||!$("helpModal").classList.contains("hidden")||!$("finishModal").classList.contains("hidden")){if(e.key==="Escape"){closePuzzle();$("helpModal").classList.add("hidden")}return}const k=e.key.toLowerCase();if(keys.has(k)){e.preventDefault();const map={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};move(...map[k])}if(k==="e"){const p=nearestPuzzle();if(p)openPuzzle(p);else showToast("Walk closer to a golden marker")}});
$("submitBtn").addEventListener("click",submitAnswer);$("answerInput").addEventListener("keydown",e=>{if(e.key==="Enter")submitAnswer()});$("hintBtn").addEventListener("click",()=>{if(current){$("hintText").textContent="✧ "+current.hint;$("hintText").classList.remove("hidden")}});$("closePuzzle").addEventListener("click",closePuzzle);
$("helpBtn").addEventListener("click",()=>$("helpModal").classList.remove("hidden"));$("closeHelp").addEventListener("click",()=>$("helpModal").classList.add("hidden"));$("gotItBtn").addEventListener("click",()=>$("helpModal").classList.add("hidden"));
$("resetBtn").addEventListener("click",resetGame);$("playAgainBtn").addEventListener("click",()=>{$("finishModal").classList.add("hidden");resetGame()});
function resetGame(){score=0;solved.clear();player={x:31,y:56};renderJournal();renderMarkers();renderPlayer();$("finishModal").classList.add("hidden");closePuzzle();showToast("A fresh journey begins. Enjoy the valley!")}
// Optional gentle generated ambience: user starts it by clicking the music control.
function toggleSound(){soundOn=!soundOn;$("soundBtn").textContent=soundOn?"♫":"♪";$("soundBtn").style.background=soundOn?"#e5eee1":"#fff";if(soundOn){try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();playAmbient()}catch(e){showToast("Ambient audio is unavailable in this browser")}}else if(audioCtx){audioCtx.suspend()}}
function playAmbient(){if(!soundOn||!audioCtx)return;audioCtx.resume();const notes=[196,246.94,293.66,246.94];let i=0;function note(){if(!soundOn)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type="sine";osc.frequency.value=notes[i++%notes.length];gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.018,audioCtx.currentTime+.7);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+3.2);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+3.3);setTimeout(note,2500)}note()}
$("soundBtn").addEventListener("click",toggleSound);
renderMarkers();renderJournal();renderPlayer();
