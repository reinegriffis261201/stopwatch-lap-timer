"use strict";
function fmt(ms){
  ms=Math.max(0,Math.floor(ms));
  var cs=Math.floor(ms/10)%100, s=Math.floor(ms/1000)%60, m=Math.floor(ms/60000)%60, h=Math.floor(ms/3600000);
  var pad=function(n){return String(n).padStart(2,"0");};
  return (h>0?pad(h)+":":"")+pad(m)+":"+pad(s)+"."+pad(cs);
}
function lapStats(laps){
  if(!laps.length) return null;
  var splits=laps.map(function(l){return l.split;});
  var fast=Math.min.apply(null,splits), slow=Math.max.apply(null,splits);
  var avg=splits.reduce(function(a,b){return a+b;},0)/splits.length;
  return {count:laps.length,fast:fast,slow:slow,avg:avg};
}
if(typeof module!=="undefined"&&module.exports){module.exports={fmt:fmt,lapStats:lapStats};}

if(typeof document!=="undefined"){
  var display=document.getElementById("display"), stateLine=document.getElementById("stateLine");
  var startBtn=document.getElementById("startBtn"), lapBtn=document.getElementById("lapBtn");
  var resetBtn=document.getElementById("resetBtn"), copyBtn=document.getElementById("copyBtn");
  var lapList=document.getElementById("lapList"), emptyNote=document.getElementById("emptyNote");
  var copyNote=document.getElementById("copyNote");
  var running=false, startAt=0, elapsed=0, raf=0, laps=[];
  function now(){return running?elapsed+(performance.now()-startAt):elapsed;}
  function render(){
    display.textContent=fmt(now());
    if(running) raf=requestAnimationFrame(render);
  }
  function renderLaps(){
    var st=lapStats(laps);
    document.getElementById("statLaps").textContent=st?st.count:0;
    document.getElementById("statFast").textContent=st?fmt(st.fast):"—";
    document.getElementById("statSlow").textContent=st?fmt(st.slow):"—";
    document.getElementById("statAvg").textContent=st?fmt(st.avg):"—";
    emptyNote.style.display=laps.length?"none":"";
    lapList.innerHTML=laps.slice().reverse().map(function(l){
      var cls=st&&laps.length>1&&l.split===st.fast?"fast":(st&&laps.length>1&&l.split===st.slow?"slow":"");
      var tag=cls==="fast"?" · fastest":(cls==="slow"?" · slowest":"");
      return "<li><span>Lap "+l.n+tag+"</span><span class=\""+cls+"\">"+fmt(l.split)+"</span><span>"+fmt(l.total)+"</span></li>";
    }).join("");
  }
  function toggle(){
    if(running){elapsed=now();running=false;cancelAnimationFrame(raf);startBtn.textContent="Resume";lapBtn.disabled=true;stateLine.textContent="Paused at "+fmt(elapsed)+".";}
    else{running=true;startAt=performance.now();startBtn.textContent="Pause";lapBtn.disabled=false;stateLine.textContent="Running… press L for a lap.";render();}
    display.textContent=fmt(now());
  }
  function lap(){
    if(!running) return;
    var total=now(), prev=laps.length?laps[laps.length-1].total:0;
    laps.push({n:laps.length+1,total:total,split:total-prev});
    renderLaps();
  }
  function reset(){
    running=false;elapsed=0;laps=[];cancelAnimationFrame(raf);
    startBtn.textContent="Start";lapBtn.disabled=true;
    display.textContent=fmt(0);stateLine.textContent="Ready. Press Space or Start.";copyNote.textContent="";
    renderLaps();
  }
  startBtn.addEventListener("click",toggle);
  lapBtn.addEventListener("click",lap);
  resetBtn.addEventListener("click",reset);
  copyBtn.addEventListener("click",function(){
    var text=laps.length?laps.map(function(l){return "Lap "+l.n+": "+fmt(l.split)+" (total "+fmt(l.total)+")";}).join("\n"):"No laps recorded. Time: "+fmt(now());
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){copyNote.textContent="Copied.";},function(){copyNote.textContent=text;});
    }else{copyNote.textContent=text;}
  });
  document.addEventListener("keydown",function(e){
    if(e.repeat) return;
    if(e.code==="Space"){e.preventDefault();toggle();}
    else if(e.key==="l"||e.key==="L"){lap();}
    else if(e.key==="r"||e.key==="R"){reset();}
  });
  renderLaps();
}
