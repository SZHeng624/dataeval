import { DURATION, chapters, stateAt, clamp, progress, chapterStep, formatTime } from './story.js';
import { cameraAt, cameraScript, layout, ringPoint, makeRoute, activeMetric, gatherAt, ease } from './motion.js';
import { sampleDataset, localDataset, dimensions } from './datasets.js';
import { stations, reportDocument, icon } from './stations.js';
import { executionEvents } from './workflow.js';
import { buildCardFlows, drawCardFlows } from './flow.js';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const world=$('#world'), viewport=$('#viewport'), timeline=$('#timeline');
let data=sampleDataset('ionosphere'), started=false, playing=false;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, presenting=false;
let time=0, speed=1, lastFrame=0, request=0, selection=0, readNumber=0, reading=false;
let space,script,route,fit,width,height,compact,sceneEls,ringNodes,satellites,cardFlows;
let uiKey='';
const nav=$('#chapters');
const groups=['数据输入','测评规划','执行与交付'];
nav.innerHTML=chapters.map((c,i)=>(i%2===0?`<span class="nav-group">${groups[i/2]}</span>`:'')+`<button data-step="${i}"><span class="step-icon">${icon(['file','table','grid','book','check','file'][i])}</span><b>${c.short}</b><i></i></button>`).join('');
const signal=$('#signal');
signal.innerHTML='<path class="trail-halo" pathLength="1"/><path class="trail" pathLength="1"/>';
let events=[];
const mapButtons=all('[data-step]');

function setDataset(next) {
  data=next; selection=data.focus; uiKey='';
  events=executionEvents(data);
  $('#stations').innerHTML=stations(data,events);
  sceneEls=all('.station'); ringNodes=all('[data-metric]'); satellites=all('[data-satellite]');
  $('#asset-name').textContent=data.file; $('#asset-task').textContent=data.task;
  $('#asset-source').textContent=data.scores?'案例回放':data.sample?'内置示例':'本地文件';
  $('#asset-icon use').setAttribute('href','#i-'+data.icon);
  showEvidence(selection);
  measure();
}
function showEvidence(i){
  selection=i;
  all('[data-dimension]').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
  all('[data-detail]').forEach((article,j)=>article.setAttribute('aria-hidden',String(i!==j)));
}
// Only the five transfers occupy the gutters. Text, tables and the dimension ring
// are painted on a separate plane above all route geometry.
function buildRoute(){
  const times=[[4.7,8],[15.1,18],[28.7,30.8],[39.1,41.4],[56.8,59.1]];
  const bounds=sceneEls.map((el,i)=>i===2
    ? {w:space.radius+ringNodes[0].offsetWidth/2,h:space.radius+ringNodes[0].offsetHeight/2}
    : {w:el.offsetWidth/2,h:el.querySelector('.station-body').offsetHeight/2});
  route=times.map(([from,to],i)=>{
    const a=space.centers[i],b=space.centers[i+1];
    const dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);
    const edge=(c,box,side,t,ring)=>({
      t,x:c.x+side*(dx*box.w+(ring?0:dy*box.w*.16)),
      y:c.y+side*(dy*box.h+(ring?0:dx*box.h*.23)),
    });
    return makeRoute([edge(a,bounds[i],1,from,i===2),edge(b,bounds[i+1],-1,to,i+1===2)])[0];
  });
  $('#tracks').innerHTML=route.map(({path})=>
    `<path class="route-line" d="${path}"/><path class="route-drawn" d="${path}" pathLength="1"/>`
  ).join('');
  const strokes=all('.route-drawn');
  route.forEach((segment,i)=>{segment.stroke=strokes[i];});
}
function measure(){
  if(!sceneEls)return;
  width=viewport.clientWidth;height=viewport.clientHeight;
  compact=width<650;
  const w=compact?364:900,h=compact?578:490;
  fit=Math.min((width-(compact?18:50))/w,(height-(compact?14:34))/h,1.45);
  viewport.classList.toggle('compact',compact);
  viewport.style.setProperty('--sw',w+'px');viewport.style.setProperty('--sh',h+'px');
  space=layout(compact);script=cameraScript(space);
  sceneEls.forEach((el,i)=>{el.style.left=space.centers[i].x+'px';el.style.top=space.centers[i].y+'px';});
  const bandLeft=-w/2-(compact?12:28);
  $('#bands').innerHTML=groups.map((label,i)=>{
    const y=space.centers[i*2].y;
    return `<span class="band-title" style="left:${bandLeft}px;top:${y}px">${label}</span>`;
  }).join('');
  const r=space.radius;
  $('#ring-art').innerHTML=`<circle class="rim" r="${r}"/>${dimensions.map((d,i)=>{
    const p=ringPoint(i,r),q=ringPoint(i+1,r);
    return `<path class="spoke" d="M0 0L${p.x} ${p.y}"/><path data-arc="${i}" stroke="${d.color}" pathLength="100" d="M${p.x} ${p.y}A${r} ${r} 0 0 1 ${q.x} ${q.y}"/>`;
  }).join('')}`;
  ringNodes.forEach((el,i)=>{const p=ringPoint(i,r);el.style.left=p.x+'px';el.style.top=p.y+'px';});
  satellites.forEach(el=>{
    const i=Number(el.dataset.satellite),sign=Number(el.dataset.side)*2-1;
    const p=ringPoint(i,r+(compact?87:108)),side=ringPoint(i+1,(compact?67:104)*sign);
    el.style.left=(p.x+side.x)+'px';el.style.top=(p.y+side.y)+'px';
  });
  cardFlows=buildCardFlows($('#stations'));
  buildRoute();render();
}
function moveSignal(t){
  let visible=false;
  route.forEach(({a,b,path,stroke},i)=>{
    const f=started?(reduced?Number(t>=b.t):ease(progress(t,a.t,b.t))):0;
    stroke.style.strokeDashoffset=1-f;
    const arrival=started&&!reduced?ease(progress(t,b.t,b.t+.42))*(1-ease(progress(t,b.t+.7,b.t+1.55))):0;
    sceneEls[i+1].style.setProperty('--arrival',arrival);
    if(f<=0||f>=1||reduced)return;
    visible=true;
    const length=Math.min(f,.18);
    for(const ink of signal.children){
      if(ink.getAttribute('d')!==path)ink.setAttribute('d',path);
      ink.style.strokeDasharray=length+' 1';
      ink.style.strokeDashoffset=length-f;
    }
    signal.style.opacity=1-ease(progress(f,.92,1));
  });
  signal.style.display=visible?'':'none';
}
function describe(s,phase,wide,step){
  if(!started)return '选择一个示例或本地文件，确认目标任务后开始评价。';
  if(wide)return '输入、画像、指标、策略与证据已汇集到同一份任务报告。';
  if(s.chapter===0)return '已接收 '+data.file+'，正在读取输入。';
  if(s.chapter===1){
    if(step)return step.querySelector('small').textContent+' · '+step.querySelector('strong').textContent;
    return time<10?'正在读取样本，提取数据画像。':'数据画像已汇集格式、变量与下游任务。';
  }
  if(s.chapter===2){
    const i=activeMetric(time);
    if(data.scores)return i<0?'21 项适用指标，按四个维度配置。':dimensions[i].name+' · '+data.counts[i]+' 项适用指标';
    if(i===2)return '依据「'+data.task+'」配置类别平衡与模型表征指标。';
    return i<0?'依据数据画像，在 Sci-TQA² 四个维度中配置指标。':dimensions[i].name+' · '+dimensions[i].checks.join(' / ');
  }
  if(s.chapter===3){
    if(step)return step.querySelector('h3').textContent+' · '+step.querySelector('p').textContent;
    return time<32?data.knowledge:'执行方案已确认，准备交给执行与校验。';
  }
  if(s.chapter===4)return events[phase].detail;
  return '报告已记录「'+data.issue+'」，可选择维度查看依据与建议。';
}
function render(){
  const s=stateAt(time),cam=cameraAt(time,script,space,reduced);
  const gather=reduced?Number(time>=64&&time<68):gatherAt(time),wide=gather>.64;
  // Hide the surrounding workspace before the orbit turns, then restore it
  // once the camera has returned to its full-circle orientation.
  const isolation=ease(progress(time,18.1,18.9))*(1-ease(progress(time,28.5,28.9)));
  world.style.setProperty('--orbit-context-opacity',1-isolation);
  world.classList.toggle('orbit-isolated',isolation===1);
  const chapter=chapters[s.chapter];
  nav.style.setProperty('--chapter-progress',progress(time,chapter.start,chapter.end));
  world.style.transform=`translate(${width/2}px,${height/2}px) scale(${fit*cam.zoom}) rotate(${cam.rotation}deg) translate(${-cam.x}px,${-cam.y}px)`;
  world.style.setProperty('--counter',-cam.rotation+'deg');
  world.style.setProperty('--gather',gather);
  sceneEls.forEach((el,i)=>{
    el.classList.toggle('orbit-context',i!==2);
    el.inert=!started?i!==0:i!==s.chapter||wide;
    if(i===0&&started)el.inert=true;
    el.setAttribute('aria-hidden',String(el.inert));
  });
  drawCardFlows(cardFlows,time,started,reduced);
  moveSignal(time);
  const active=activeMetric(time);
  const phase=!data.sample&&['error','correct'].includes(s.execution)?'invoke':s.execution;
  const step=sceneEls[s.chapter].querySelector('[data-state="active"]');
  const key=[s.chapter,phase,step?.dataset.arrival,active,wide,started,playing,reading,time>=62.3,Math.floor(time)].join('|');
  if(key!==uiKey){
    uiKey=key;
    $('#status').textContent=reading?'读取文件中':!started?'待提交':time>=62.3?'已完成':!playing?'已暂停':'评价中';
    $('#status').dataset.mode=!started?'ready':time>=62.3?'done':'live';
    $('#activity').textContent=describe(s,phase,wide,step);
    $('#step-count').textContent=`${String(s.chapter+1).padStart(2,'0')} / 06`;
    mapButtons.forEach((b,i)=>{
      b.disabled=!started;b.classList.toggle('current',i===s.chapter);b.classList.toggle('done',i<s.chapter||time>=62.3);
      if(i===s.chapter)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    });
    ringNodes.forEach((el,i)=>{el.classList.toggle('active',active===i);el.setAttribute('aria-pressed',String(active===i));});
    satellites.forEach(el=>el.classList.toggle('visible',Number(el.dataset.satellite)===active));
    $('#timecode').textContent=formatTime(time)+' / 01:10';
    $('#play').innerHTML=icon(playing?'pause':'play');
    $('#play').setAttribute('aria-label',playing?'暂停':started?'继续或重播':'开始评价');
    $('#play').disabled=reading;
    $('#submit').disabled=started||reading;
    $('#submit').textContent=started?'已接收':reading?'读取中…':'开始评价';
    $('#new-job').hidden=!started;
    $('#map-view').hidden=time<62.3;
    $('#map-view').textContent=wide?'返回报告':'查看全景';
    timeline.disabled=!started;
    timeline.setAttribute('aria-valuetext',formatTime(time)+'，共 01:10');
  }
  all('[data-arc]').forEach((el,i)=>{
    const arrival=21.4+2*i;
    el.style.strokeDashoffset=100*(1-(reduced?Number(time>=arrival):ease(progress(time,arrival-.9,arrival))));
  });
  timeline.value=time;timeline.style.setProperty('--played',time/DURATION*100+'%');
}
function stop(){
  playing=false;cancelAnimationFrame(request);
}
function frame(now){
  if(!playing)return;
  time=Math.min(DURATION,time+(now-lastFrame)/1000*speed);lastFrame=now;
  if(time===DURATION)stop();
  render();
  if(playing)request=requestAnimationFrame(frame);
}
function play(){
  if(reading)return;
  if(!started||time>=DURATION){time=0;showEvidence(data.focus);}
  started=true;playing=true;lastFrame=performance.now();cancelAnimationFrame(request);
  render();request=requestAnimationFrame(frame);
}
function seek(t){
  if(!started)return;
  stop();time=clamp(t,0,DURATION);render();
}
function reset(){
  readNumber++;reading=false;stop();started=false;time=0;setDataset(data);$('#submit').focus({preventScroll:true});
}
function toggle(){if(playing){stop();render();}else play();}
function setPresentation(on){
  presenting=on;$('#app').classList.toggle('presenting',on);$('#restore').hidden=!on;
}
async function importFile(file){
  if(!file||started)return;
  const version=++readNumber;reading=true;$('#input-error').textContent='';render();
  try{
    const next=await localDataset(file);
    if(version===readNumber)setDataset(next);
  }catch(error){
    if(version===readNumber)$('#input-error').textContent=error.message||'读取失败，请重新选择。';
  }finally{
    if(version===readNumber){reading=false;render();}
  }
}
viewport.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.case&&!started){readNumber++;reading=false;setDataset(sampleDataset(b.dataset.case));$('#submit').focus({preventScroll:true});}
  if(b.id==='read-report'){
    stop();render();
    $('#report-content').innerHTML=reportDocument(data);
    $('#reader').showModal();$('#reader').scrollTop=0;
  }
  if(b.id==='pick-file'&&!started)$('#upload').click();
  if(b.id==='submit'){play();$('#play').focus({preventScroll:true});}
  if(b.hasAttribute('data-metric'))seek(20.6+Number(b.dataset.metric)*2);
  if(b.hasAttribute('data-dimension')){stop();showEvidence(Number(b.dataset.dimension));render();}
});
viewport.addEventListener('change',e=>{
  if(e.target.id==='task'&&!started){data={...data,task:e.target.value};setDataset(data);$('#task').focus({preventScroll:true});}
});
viewport.addEventListener('dragover',e=>{if(!started){e.preventDefault();viewport.classList.add('dragging');}});
viewport.addEventListener('dragleave',e=>{if(!viewport.contains(e.relatedTarget))viewport.classList.remove('dragging');});
viewport.addEventListener('drop',e=>{e.preventDefault();viewport.classList.remove('dragging');if(!started)importFile(e.dataTransfer.files[0]);});
$('#upload').onchange=e=>{importFile(e.target.files[0]);e.target.value='';};
$('#new-job').onclick=reset;
$('#map-view').onclick=()=>seek(gatherAt(time)>.64?DURATION:65.5);
$('#play').onclick=toggle;
timeline.oninput=e=>seek(Number(e.target.value));
nav.onclick=e=>{const b=e.target.closest('[data-step]');if(b)seek(chapters[Number(b.dataset.step)].start);};
$('#speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('#speed').textContent=speed+'×';};
$('#about').onclick=()=>{stop();render();$('#info').showModal();};
$('#close-reader').onclick=()=>$('#reader').close();
$('#close-info').onclick=()=>$('#info').close();
$('#reduce-motion').checked=reduced;
viewport.classList.toggle('motion-quiet',reduced);
$('#reduce-motion').onchange=e=>{reduced=e.target.checked;viewport.classList.toggle('motion-quiet',reduced);render();};
$('#restore').onclick=()=>setPresentation(false);
$('#fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{setPresentation(!presenting);}
};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||$('#info').open||$('#reader').open||['INPUT','SELECT'].includes(e.target.tagName))return;
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='SUMMARY'){e.preventDefault();toggle();}
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();seek(chapterStep(time,e.code==='ArrowRight'?1:-1));}
  if(e.key.toLowerCase()==='h')setPresentation(!presenting);
  if(e.key==='Escape')setPresentation(false);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();render();}});
setDataset(data);
new ResizeObserver(measure).observe(viewport);
