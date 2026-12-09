import { clamp, progress, formatTime } from './story.js';
import { ease, layout, interpolateCamera, makeRoute } from './motion.js';
import { buildCardFlows, drawCardFlows } from './flow.js';
import { chapters, capabilities, capabilityDetails, stations, diagnosis } from './trust-stations.js';

const $=s=>document.querySelector(s);
const viewport=$('#viewport'),world=$('#world'),nav=$('#chapters');
const icons={
  play:'<path d="m9 5 11 7-11 7z"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  full:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const groups=['主体与能力','申请与证据','决定与交付'];
nav.innerHTML=chapters.map((c,i)=>(i%2===0?'<span class="nav-group">'+groups[i/2]+'</span>':'')+`<button data-chapter="${i}"><span class="step-icon">${['▤','◎','▧','◈','◇','▱'][i]}</span><b>${c.name}</b><i></i></button>`).join('');
$('#stations').innerHTML=stations();
$('#fullscreen').innerHTML=icon('full');
const scenes=[...document.querySelectorAll('.station')];
const capNodes=[...document.querySelectorAll('[data-cap]')];
const fairNodes=[...document.querySelectorAll('[data-fair]')];
const satellites=[...document.querySelectorAll('[data-cap-owner]')];
const capStart=i=>8.8+i*1.85;
const angle=i=>-Math.PI/2+i*Math.PI/3;
const polar=(i,r)=>({x:r*Math.cos(angle(i)),y:r*Math.sin(angle(i))});
let time=0,playing=false,started=false,speed=1,last=0,raf=0,wide=false,presenting=false;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let width,height,fit,space,script,flows,routes,radius,compact,cap=-2,fair=-1;
const stop=()=>{playing=false;cancelAnimationFrame(raf);};
function currentChapter(){return chapters.findLastIndex(c=>time>=c.start);}
function selectFair(index){
  if(fair===index)return;
  fair=index;
  fairNodes.forEach((node,i)=>node.setAttribute('aria-pressed',String(i===index)));
  $('#fair-diagnosis').innerHTML=diagnosis(index);
}
function measure(){
  width=viewport.clientWidth;height=viewport.clientHeight;
  compact=width<650;
  const w=compact?364:900,h=compact?578:490;
  viewport.classList.toggle('compact',compact);
  viewport.style.setProperty('--sw',w+'px');viewport.style.setProperty('--sh',h+'px');
  fit=Math.min((width-(compact?18:50))/w,(height-26)/h,1.45);
  space=layout(compact);
  scenes.forEach((scene,i)=>{
    scene.style.left=space.centers[i].x+'px';scene.style.top=space.centers[i].y+'px';
  });
  radius=compact?130:180;
  const point=(t,i)=>({t,...space.centers[i],zoom:1,rotation:i>1?-360:0});
  script=[point(0,0),point(5.5,0),point(8,1),point(8.5,1)];
  capabilities.forEach((_,i)=>{
    const p=polar(i,radius+(compact?110:100));
    const view={x:space.centers[1].x+p.x,y:space.centers[1].y+p.y,zoom:compact?1.2:1.55,rotation:-60*i};
    script.push({t:capStart(i)+.34,...view},{t:capStart(i)+1.35,...view});
  });
  script.push({...point(21.3,1),rotation:-360},{...point(21.5,1),rotation:-360},
    point(22,2),point(29.7,2),point(32,3),point(41.5,3),point(44,4),point(52.5,4),
    point(55,5),point(59,5),{t:61,...space.wide},{t:62,...space.wide},point(65,5));
  const defs=capabilities.map((c,i)=>{
    const a=polar(i,radius),b=polar(i+1,radius);
    return `<linearGradient id="cap-gradient-${i}" gradientUnits="userSpaceOnUse" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"><stop stop-color="${c[5]}"/><stop offset="1" stop-color="${capabilities[(i+1)%6][5]}"/></linearGradient>`;
  }).join('');
  const art=capNodes.map((node,i)=>{
    const p=polar(i,radius);
    node.style.left=p.x+'px';node.style.top=p.y+'px';
    const a=angle(i)+.17,b=angle(i+1)-.17;
    return `<path class="cap-spoke" d="M0 0L${p.x} ${p.y}"/>
      <path class="cap-arc" data-cap-arc="${i}" stroke="url(#cap-gradient-${i})" pathLength="1" d="M${radius*Math.cos(a)} ${radius*Math.sin(a)}A${radius} ${radius} 0 0 1 ${radius*Math.cos(b)} ${radius*Math.sin(b)}"/>`;
  }).join('');
  const ticks=Array.from({length:36},(_,i)=>{
    const a=i*Math.PI/18,r=radius+18;
    return `<path class="cap-tick" d="M${r*Math.cos(a)} ${r*Math.sin(a)}l${2*Math.cos(a)} ${2*Math.sin(a)}"/>`;
  }).join('');
  $('#cap-lines').innerHTML=`<defs>${defs}</defs><circle class="cap-rim" r="${radius}"/>${art}<g id="cap-ticks">${ticks}</g>`;
  satellites.forEach(el=>{
    const i=Number(el.dataset.capOwner),j=Number(el.dataset.subIndex),count=capabilityDetails[i].length;
    const row=Math.floor(j/2),inRow=Math.min(2,count-row*2),side=inRow===1?0:j%2===0?-1:1;
    const out=polar(i,1),tangent={x:-out.y,y:out.x};
    const up=(compact?91:96)+row*(compact?65:70),across=side*(compact?67:97);
    const p=polar(i,radius);
    el.style.left=p.x+out.x*up+tangent.x*across+'px';
    el.style.top=p.y+out.y*up+tangent.y*across+'px';
  });
  flows=buildCardFlows($('#stations'));
  const times=[[5.5,8],[21.5,22],[29.7,32],[41.5,44],[52.5,55]];
  routes=times.map(([from,to],i)=>{
    const a=space.centers[i],b=space.centers[i+1],dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y);
    const bound=(c,j,sign,t)=>{
      const halfW=j===1?radius+(compact?32:40):w/2;
      const halfH=j===1?radius+(compact?32:40):scenes[j].querySelector('.station-body').offsetHeight/2;
      return {t,x:c.x+sign*(dx*halfW+(j===1?0:dy*w*.08)),y:c.y+sign*(dy*halfH+(j===1?0:dx*28))};
    };
    return makeRoute([bound(a,i,1,from),bound(b,i+1,-1,to)])[0];
  });
  $('#tracks').innerHTML=routes.map(r=>`<path class="route-line" d="${r.path}"/><path class="route-drawn" pathLength="1" d="${r.path}"/>`).join('');
  const inks=[...document.querySelectorAll('.route-drawn')];
  routes.forEach((route,i)=>route.ink=inks[i]);
  render();
}
function camera(){
  if(wide)return space.wide;
  if(reduced){
    const i=capNodes.findIndex((_,i)=>time>=capStart(i)&&time<capStart(i)+1.85);
    if(i>=0)return script.find(k=>k.t===capStart(i)+.34);
    return {...space.centers[currentChapter()],zoom:1,rotation:currentChapter()>1?-360:0};
  }
  const i=script.findIndex(k=>k.t>=time);
  if(i<=0)return script[i===0?0:script.length-1];
  return interpolateCamera(script[i-1],script[i],progress(time,script[i-1].t,script[i].t));
}
function render(){
  if(!space)return;
  const chapter=currentChapter(),cam=camera();
  world.style.transform=`translate(${width/2}px,${height/2}px) scale(${fit*cam.zoom}) rotate(${cam.rotation}deg) translate(${-cam.x}px,${-cam.y}px)`;
  world.style.setProperty('--counter',-cam.rotation+'deg');
  const panorama=wide||(!reduced&&time>=60.6&&time<62.5);
  const isolation=wide?0:ease(progress(time,8,8.5))*(1-ease(progress(time,21.3,21.5)));
  world.style.setProperty('--orbit-context-opacity',1-isolation);
  world.classList.toggle('orbit-isolated',isolation===1);
  world.style.setProperty('--overview',Number(panorama));
  nav.style.setProperty('--chapter-progress',progress(time,chapters[chapter].start,chapters[chapter].end));
  nav.querySelectorAll('button').forEach((b,i)=>{
    b.classList.toggle('current',i===chapter);b.classList.toggle('done',time>=chapters[i].end);
    if(i===chapter)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
  scenes.forEach((scene,i)=>{
    scene.classList.toggle('orbit-context',i!==1);
    scene.inert=panorama||i!==chapter;
    scene.setAttribute('aria-hidden',String(scene.inert));
  });
  drawCardFlows(flows,time,started,reduced);
  for(let i=0;i<routes.length;i++){
    const {a,b,ink}=routes[i];
    const f=started?(reduced?Number(time>=b.t):ease(progress(time,a.t,b.t))):0;
    ink.style.strokeDashoffset=1-f;
    scenes[i+1].style.setProperty('--arrival',started&&!reduced?ease(progress(time,b.t,b.t+.4))*(1-ease(progress(time,b.t+.8,b.t+1.5))):0);
  }
  const nextCap=capNodes.findIndex((_,i)=>time>=capStart(i)&&time<capStart(i)+1.85);
  if(nextCap!==cap){
    cap=nextCap;
    capNodes.forEach((node,i)=>node.setAttribute('aria-pressed',String(i===cap)));
  }
  document.querySelectorAll('[data-cap-arc]').forEach((path,i)=>{
    const from=i===5?20.3:capStart(i)+.95,to=i===5?21.3:capStart(i)+1.85;
    path.style.strokeDashoffset=1-(reduced?Number(time>=to):ease(progress(time,from,to)));
  });
  $('#cap-ticks').setAttribute('transform','rotate('+(reduced?0:time*3)+')');
  satellites.forEach(el=>{
    const i=Number(el.dataset.capOwner),j=Number(el.dataset.subIndex),at=capStart(i)+.24+j*.09;
    const on=i===cap;
    const opacity=reduced?Number(on):ease(progress(time,at,at+.3))*(1-ease(progress(time,capStart(i)+1.6,capStart(i)+1.85)));
    el.style.opacity=opacity;
    el.style.visibility=opacity>.001?'visible':'hidden';
    el.setAttribute('aria-hidden',String(!on));
  });
  if(time>=32&&time<44)selectFair(clamp(Math.floor((time-32.3)/1.95),0,4));
  $('#gap-state').textContent=time<48.5?'待补充':'已补充 · 待汇总';
  $('#gap-state').dataset.done=String(time>=48.5);
  $('#cert-decision').textContent=time<55.8?'等待决定形成':'通过认证（示意）';
  $('#cert-decision').classList.toggle('issued',time>=55.8);
  $('#status').textContent=!started?'待开始':time>=65?'已完成':wide?'流程全景':playing?'认证演示中':'已暂停';
  $('#status').dataset.mode=!started?'ready':time>=65?'done':'live';
  const active=scenes[chapter].querySelector('[data-state=active] h3');
  const notes=[
    '围绕明确的科学数据库主体建立申请档案。',
    cap>=0?capabilities[cap][3]:'六项服务能力与相应的证据共同构成认证范围。',
    active?active.textContent+'，关联本次申请档案。':'材料已汇集，准备查看技术证据。',
    '公开 FAIR 历史报告：查看分组结果、指标证据与待改进项。',
    time<48.5?'示例申请的维护职责材料待补充。':'补充材料进入复核，审核意见与技术发现共同提交认证决定。',
    '示例认证记录已形成，可回到全景查看能力、证据与决定的关系。',
  ];
  $('#activity').textContent=panorama?'主体、能力、材料、技术证据与认证决定汇集为完整流程。':notes[chapter];
  $('#step-count').textContent=String(chapter+1).padStart(2,'0')+' / 06';
  $('#timecode').textContent=formatTime(time)+' / 01:05';
  $('#play').innerHTML=icon(playing?'pause':'play');
  $('#play').setAttribute('aria-label',playing?'暂停':'播放或重播');
  $('#timeline').value=time;$('#timeline').style.setProperty('--played',time/65*100+'%');
  $('#overview').textContent=wide?'返回当前阶段':'查看全景';
  viewport.classList.toggle('motion-quiet',reduced);
}
function frame(now){
  if(!playing)return;
  time=Math.min(65,time+(now-last)/1000*speed);last=now;
  if(time>=65)stop();
  render();
  if(playing)raf=requestAnimationFrame(frame);
}
function play(){
  if(time>=65)time=0;
  started=true;playing=true;wide=false;last=performance.now();
  cancelAnimationFrame(raf);render();raf=requestAnimationFrame(frame);
}
function seek(t){stop();started=true;wide=false;time=clamp(t,0,65);render();}
function presentation(on){presenting=on;$('#app').classList.toggle('presenting',on);$('#restore').hidden=!on;}
$('#play').onclick=()=>{if(playing){stop();render();}else play();};
$('#start-job').onclick=play;
$('#timeline').oninput=e=>seek(Number(e.target.value));
nav.onclick=e=>{const button=e.target.closest('[data-chapter]');if(button)seek(chapters[Number(button.dataset.chapter)].start);};
capNodes.forEach((node,i)=>node.onclick=()=>seek(capStart(i)+1.05));
fairNodes.forEach((node,i)=>node.onclick=()=>seek(32.6+i*1.95));
$('#fair-diagnosis').addEventListener('pointerdown',()=>{if(playing){stop();render();}});
$('#fair-diagnosis').addEventListener('wheel',()=>{if(playing){stop();render();}},{passive:true});
$('#speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('#speed').textContent=speed+'×';};
$('#overview').onclick=()=>{stop();wide=!wide;render();};
$('#about').onclick=()=>{stop();render();$('#info').showModal();};
$('#close-info').onclick=()=>$('#info').close();
$('#reduce-motion').checked=reduced;
$('#reduce-motion').onchange=e=>{reduced=e.target.checked;render();};
$('#restore').onclick=()=>presentation(false);
$('#fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{presentation(!presenting);}
};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||$('#info').open||['INPUT','SELECT'].includes(e.target.tagName))return;
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#play').click();}
  if(e.code==='ArrowRight'){e.preventDefault();seek(chapters.find(c=>c.start>time+.1)?.start??65);}
  if(e.code==='ArrowLeft'){e.preventDefault();seek([...chapters].reverse().find(c=>c.start<time-.5)?.start??0);}
  if(e.key.toLowerCase()==='h')presentation(!presenting);
  if(e.key==='Escape')presentation(false);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();render();}});
selectFair(0);
measure();
new ResizeObserver(measure).observe(viewport);
