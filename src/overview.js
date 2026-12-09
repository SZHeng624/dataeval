import { diagram, stages, worldSize } from './overview-content.js';
import { clamp, progress, formatTime } from './story.js';
import { ease, interpolateCamera } from './motion.js';

const $=id=>document.getElementById(id);
const viewport=$('process-viewport'),world=$('process-world');
world.innerHTML=diagram();
$('stages').innerHTML=stages.map((stage,i)=>`<button data-stage-index="${i}">${stage.title}</button>`).join('');
const stageButtons=[...$('stages').querySelectorAll('button')];
const blocks=[...world.querySelectorAll('.process-block,.resource-origin,.joint-output')];
const dimensions=[...world.querySelectorAll('[data-dimension]')];
const arcs=[...world.querySelectorAll('[data-orbit]')];
const svgNamespace='http://www.w3.org/2000/svg';
let time=0,playing=false,started=false,speed=1,last=0,frameId=0,presenting=false;
let mode='read',width=0,height=0,keys=[],fullView,freeView,drag=null;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let outlines=[],rails=[],lastStage=-1;
const stageOf=()=>stages.findLastIndex(stage=>time>=stage.at);
function framing(box){
  return {x:box.x+box.w/2,y:box.y+box.h/2,zoom:Math.min((width-36)/box.w,(height-30)/box.h),rotation:0};
}
function boxOf(element){
  if(element.classList.contains('orbit-area')){
    return {x:element.classList.contains('data')?25:775,y:440,w:680,h:630};
  }
  return {x:element.offsetLeft-14,y:element.offsetTop-14,w:element.offsetWidth+28,h:element.offsetHeight+28};
}
function path(parent,attributes){
  const node=document.createElementNS(svgNamespace,'path');
  Object.entries(attributes).forEach(([name,value])=>node.setAttribute(name,String(value)));
  parent.append(node);
  return node;
}
function buildInk(){
  const svg=$('process-lines');
  svg.innerHTML='';
  path(svg,{class:'origin-line',d:'M740 135C740 160 365 140 365 172'});
  path(svg,{class:'origin-line',d:'M740 135C740 160 1115 140 1115 172'});
  rails=[40,1440].map((x,i)=>{
    const d=`M${x} 210V1900`;
    path(svg,{class:'rail-base',d});
    const ink=path(svg,{class:i?'rail-trust':'rail-data',d,pathLength:1});
    for(const y of [320,760,1205,1505,1790]){
      const dot=document.createElementNS(svgNamespace,'circle');
      dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','4');dot.setAttribute('class','rail-dot');
      svg.append(dot);
    }
    return ink;
  });
  const mergePaths=[
    'M365 1900V1916Q365 1940 389 1940H716Q740 1940 740 1964',
    'M1115 1900V1916Q1115 1940 1091 1940H764Q740 1940 740 1964',
  ];
  const mergeInk=mergePaths.map(d=>{
    path(svg,{class:'merge-base',d});
    return path(svg,{class:'merge-ink',d,pathLength:1});
  });
  world.querySelector('#process-outlines')?.remove();
  const overlay=document.createElementNS(svgNamespace,'svg');
  overlay.id='process-outlines';overlay.setAttribute('viewBox','0 0 1480 2140');overlay.setAttribute('aria-hidden','true');
  world.append(overlay);
  outlines=blocks.map(element=>{
    const x=element.offsetLeft,y=element.offsetTop,w=element.offsetWidth,h=element.offsetHeight,r=9;
    const d=`M${x+22} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
    const ink=path(overlay,{class:'outline '+(element.classList.contains('trust')?'trust':'data'),d,pathLength:1});
    const stage=element.dataset.stage===undefined?0:Number(element.dataset.stage);
    return {element,ink,stage};
  });
  return mergeInk;
}
let mergeInk;
function measure(){
  width=viewport.clientWidth;height=viewport.clientHeight;
  fullView=framing({x:0,y:0,w:worldSize.width,h:worldSize.height});
  const views=stages.map(stage=>framing(stage.box));
  keys=[
    {t:0,...fullView},{t:1,...fullView},{t:3,...views[0]},{t:8,...views[0]},
    {t:12,...views[1]},{t:24,...views[1]},
    {t:29,...views[2]},{t:37,...views[2]},
    {t:42,...views[3]},{t:53,...views[3]},
    {t:57,...views[4]},{t:63,...views[4]},
    {t:67,...views[5]},{t:69,...views[5]},
    {t:73,...fullView},{t:75,...fullView},
  ];
  mergeInk=buildInk();render();
}
function camera(){
  if(mode==='read'){
    return {x:worldSize.width/2,y:worldSize.height/2,zoom:Math.min((width-36)/worldSize.width,1.1),rotation:0};
  }
  if(mode==='full')return fullView;
  if(mode==='free')return freeView;
  if(reduced)return time>=72?fullView:framing(stages[stageOf()].box);
  const i=keys.findIndex(key=>key.t>=time);
  if(i<=0)return keys[i===0?0:keys.length-1];
  return interpolateCamera(keys[i-1],keys[i],progress(time,keys[i-1].t,keys[i].t));
}
function render(){
  if(!fullView)return;
  viewport.classList.toggle('reading',mode==='read');
  width=viewport.clientWidth;height=viewport.clientHeight;
  const view=camera(),stage=stageOf();
  const canvasHeight=mode==='read'?worldSize.height*view.zoom+30:height;
  viewport.style.setProperty('--reading-height',(worldSize.height*Math.min((width-36)/worldSize.width,1.1)+30)+'px');
  world.style.transform=`translate(${width/2}px,${canvasHeight/2}px) scale(${view.zoom}) translate(${-view.x}px,${-view.y}px)`;
  for(const {element,ink,stage:index} of outlines){
    const at=index===5?69:stages[index].at;
    const drawn=started?(reduced?Number(time>=at):ease(progress(time,at,at+1.05))):0;
    ink.style.strokeDashoffset=1-drawn;
    ink.style.opacity=index===stage?'.8':'.22';
    element.style.setProperty('--lit',started&&index===stage?(reduced?1:ease(progress(time,at+1.05,at+1.6))):0);
    element.dataset.active=String(started&&index===stage);
    element.dataset.complete=String(started&&time>=stages[index].end);
  }
  const ringProgress=started?progress(time,11,25.5):0;
  for(const element of dimensions){
    const side=element.dataset.dimension,count=side==='data'?4:6,index=Number(element.dataset.order);
    const at=11+index*14.5/count,until=11+(index+1)*14.5/count;
    const lit=started&&time>=at&&time<until;
    element.dataset.active=String(lit);
  }
  for(const ink of arcs){
    const count=ink.dataset.orbit==='data'?4:6,index=Number(ink.dataset.order);
    const drawn=reduced?Number(ringProgress>=(index+1)/count):ease(clamp(ringProgress*count-index));
    ink.style.strokeDashoffset=1-drawn;
  }
  rails.forEach(ink=>{ink.style.strokeDashoffset=1-(started?progress(time,2,65):0);});
  mergeInk.forEach(ink=>{
    ink.style.strokeDashoffset=1-(started?(reduced?Number(time>=69):ease(progress(time,65,69))):0);
  });
  stageButtons.forEach((button,i)=>{
    if(i===stage&&started)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
    button.classList.toggle('done',started&&time>=stages[i].end);
  });
  if(lastStage!==stage||!started){
    $('stage-name').textContent=started?stages[stage].title:'完整流程';
    $('stage-description').textContent=started?stages[stage].description:'数据集评价与数据库服务认证并行展开，形成可追溯的评价报告和认证档案。';
    lastStage=stage;
  }
  $('play').textContent=playing?'暂停':time>=75?'重新播放':started?'继续播放':'开始演示';
  $('timecode').textContent=formatTime(time)+' / 01:15';
  $('timeline').value=time;$('timeline').style.setProperty('--played',time/75*100+'%');
  $('full-map').setAttribute('aria-pressed',String(mode==='read'));
  $('follow').setAttribute('aria-pressed',String(mode==='follow'));
  $('zoom-label').textContent=mode==='full'?'全景':mode==='read'?'全流程':Math.round(view.zoom*100)+'%';
}
function stop(){playing=false;cancelAnimationFrame(frameId);}
function frame(now){
  if(!playing)return;
  time=Math.min(75,time+(now-last)*speed/1000);last=now;
  if(time>=75)stop();
  render();if(playing)frameId=requestAnimationFrame(frame);
}
function play(){
  if(time>=75)time=0;
  started=true;playing=true;mode='follow';last=performance.now();
  cancelAnimationFrame(frameId);viewport.classList.remove('reading');measure();viewport.scrollIntoView({block:'start'});frameId=requestAnimationFrame(frame);
}
function seek(t){stop();time=clamp(t,0,75);started=true;mode='follow';viewport.classList.remove('reading');measure();viewport.scrollIntoView({block:'start'});}
function full(){stop();mode='read';render();}
function zoom(factor){
  stop();const view=camera();
  freeView={...view,zoom:clamp(view.zoom*factor,fullView.zoom*.7,2.3)};
  mode='free';render();
}
function present(on){
  presenting=on;if(on)mode='follow';$('app').classList.toggle('presenting',on);$('restore').hidden=!on;
}
$('play').onclick=()=>{if(playing){stop();render();}else play();};
$('replay').onclick=()=>{time=0;play();};
$('timeline').oninput=event=>seek(Number(event.target.value));
$('stages').onclick=event=>{
  const button=event.target.closest('[data-stage-index]');
  if(button)seek(stages[Number(button.dataset.stageIndex)].at+1.7);
};
world.addEventListener('click',event=>{
  const button=event.target.closest('[data-focus]');
  if(!button)return;
  stop();mode='free';viewport.classList.remove('reading');height=viewport.clientHeight;
  freeView=framing(boxOf($(button.dataset.focus)));render();viewport.scrollIntoView({block:'start'});
});
$('full-map').onclick=full;
$('mini-map').onclick=()=>{stop();mode='full';viewport.classList.remove('reading');measure();viewport.scrollIntoView({block:'start'});};
$('follow').onclick=()=>{stop();mode='follow';viewport.classList.remove('reading');measure();viewport.scrollIntoView({block:'start'});};
$('zoom-in').onclick=()=>zoom(1.3);
$('zoom-out').onclick=()=>zoom(1/1.3);
$('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').textContent=speed+'×';};
$('present').onclick=()=>present(true);$('restore').onclick=()=>present(false);
$('about').onclick=()=>{stop();render();$('info').showModal();};
$('close-info').onclick=()=>$('info').close();
$('reduce-motion').checked=reduced;
$('reduce-motion').onchange=event=>{reduced=event.target.checked;render();};
viewport.addEventListener('pointerdown',event=>{
  if(event.button!==0||event.target.closest('button,a'))return;
  if(mode==='read'&&event.pointerType==='touch')return;
  stop();
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,view:{...camera()},moved:false};
  viewport.setPointerCapture(event.pointerId);render();
});
viewport.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  if(!drag.moved){
    if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<5)return;
    drag.moved=true;freeView=drag.view;mode='free';
    viewport.classList.add('dragging');
  }
  freeView.x-=(event.clientX-drag.x)/freeView.zoom;
  freeView.y-=(event.clientY-drag.y)/freeView.zoom;
  drag.x=event.clientX;drag.y=event.clientY;render();
});
function release(){drag=null;viewport.classList.remove('dragging');}
viewport.addEventListener('pointerup',release);viewport.addEventListener('pointercancel',release);
viewport.addEventListener('lostpointercapture',release);
viewport.addEventListener('dblclick',event=>{if(!event.target.closest('button,a'))full();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();render();}});
document.addEventListener('keydown',event=>{
  if($('info').open||event.target.matches('input,select,textarea')||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.code==='Space'&&event.target.tagName!=='BUTTON'){event.preventDefault();$('play').click();}
  if(event.key==='ArrowRight'){event.preventDefault();seek(stages.find(stage=>stage.at>time+.1)?.at??75);}
  if(event.key==='ArrowLeft'){event.preventDefault();seek([...stages].reverse().find(stage=>stage.at<time-.5)?.at??0);}
  if(event.key.toLowerCase()==='h')present(!presenting);
  if(event.key==='Escape'){if(presenting)present(false);else full();}
});
measure();
new ResizeObserver(measure).observe(viewport);
