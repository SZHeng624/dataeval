import { progress } from './story.js';
import { ease } from './motion.js';

const ns='http://www.w3.org/2000/svg';
function path(group,d,kind){
  const node=document.createElementNS(ns,'path');
  node.setAttribute('class',kind);
  node.setAttribute('d',d);
  node.setAttribute('pathLength','1');
  group.append(node);
  return node;
}

// Use layout coordinates so orbit rotation and camera zoom cannot displace a contact.
function box(el,root){
  let x=0,y=0;
  for(let p=el;p&&p!==root;p=p.offsetParent){x+=p.offsetLeft;y+=p.offsetTop;}
  const w=el.offsetWidth,h=el.offsetHeight;
  return {x,y,right:x+w,bottom:y+h,cx:x+w/2,cy:y+h/2};
}
function outline(b,top,x=b.cx){
  const l=b.x,t=b.y,r=b.right,k=b.bottom,m=b.cy,n=8;
  const sides=[
    `V${t+n}Q${l} ${t} ${l+n} ${t}`,
    `H${r-n}Q${r} ${t} ${r} ${t+n}`,
    `V${k-n}Q${r} ${k} ${r-n} ${k}`,
    `H${l+n}Q${l} ${k} ${l} ${k-n}`,
  ];
  return top?`M${x} ${t}${sides.slice(1).join('')}${sides[0]}Z`:`M${l} ${m}${sides.join('')}Z`;
}
function connection(a,b,first){
  if(first&&a&&a.bottom<=b.y+1){
    const x=Math.max(b.x+10,Math.min(a.cx,b.right-10));
    const middle=(a.bottom+b.y)/2;
    return {d:`M${a.cx} ${a.bottom}C${a.cx} ${middle} ${x} ${middle} ${x} ${b.y}`,frame:outline(b,true,x)};
  }
  const x=a?a.right:b.x-14, y=a?a.cy:b.cy, middle=(x+b.x)/2;
  return {d:`M${x} ${y}C${middle} ${y} ${middle} ${b.cy} ${b.x} ${b.cy}`,frame:outline(b,false)};
}
function addTrace(svg,d,frame){
  const group=document.createElementNS(ns,'g');
  svg.append(group);
  path(group,d,'wire-base');
  path(group,d,'wire-halo');
  path(group,d,'wire-light');
  path(group,frame,'edge-light');
  return group;
}
function paintTrace(trace,el,time,at,until,enabled,reduced){
  const draw=enabled?(reduced?Number(time>=at):ease(progress(time,at-.72,at))):0;
  const edge=enabled?(reduced?Number(time>=at):ease(progress(time,at-.65,at))):0;
  const release=reduced?Number(time>=until):ease(progress(time,until-.28,until+.28));
  const lit=(enabled?(reduced?Number(time>=at):ease(progress(time,at,at+.4))):0)*(1-release);
  if(trace){
    trace.style.setProperty('--wire-offset',1-draw);
    trace.style.setProperty('--edge-offset',1-edge);
    trace.style.setProperty('--energy',draw > 0 ? .24+.76*(1-release) : 0);
  }
  if(el){
    el.style.setProperty('--lit',lit);
    el.style.setProperty('--step-fill',edge);
    el.dataset.state=!enabled||time<at?'waiting':time<until?'active':'complete';
  }else if(trace){
    trace.style.setProperty('--record-energy',draw>0?1-release:0);
  }
}

// Measure only when the workspace is laid out. Every draw uses film time,
// including reversed seeks, pauses and the reduced-motion setting.
export function buildCardFlows(container){
  return [...container.querySelectorAll('[data-flow-end]')].map(root=>{
    root.querySelector('.flow-ink')?.remove();
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('class','flow-ink');svg.setAttribute('aria-hidden','true');
    root.prepend(svg);
    const from=root.querySelector('[data-flow-from]');
    const nodes=[...root.querySelectorAll('[data-arrival]')];
    const cards=nodes.map(el=>box(el,root));
    const end=Number(root.dataset.flowEnd),entries=[];
    nodes.forEach((el,i)=>{
      let trace=null;
      if(el.closest('[data-flow-stack]')){
        // Card outlines remain independent of the vertical progress gutter.
        trace=addTrace(svg,'',outline(cards[i],true));
      }else{
        const a=i?cards[i-1]:from&&box(from,root);
        const {d,frame}=connection(a,cards[i],i===0);
        trace=addTrace(svg,d,frame);
      }
      entries.push({el,trace,at:Number(el.dataset.arrival),until:Number(nodes[i+1]?.dataset.arrival??end)});
    });
    const pages=[...root.querySelectorAll('[data-event-at]')];
    if(pages.length){
      const panel=box(root.querySelector('.run-record'),root);
      pages.forEach((el,i)=>{
        const lead=cards[Number(el.dataset.stepIndex)],x=lead.cx;
        const d=`M${x} ${lead.bottom}V${panel.y}`;
        const trace=addTrace(svg,d,outline(panel,true,x));
        trace.dataset.phase=el.dataset.phase;
        entries.push({trace,at:Number(el.dataset.eventAt),until:Number(pages[i+1]?.dataset.eventAt??end+1)});
      });
    }
    return {entries,pages,end,panel:root.querySelector('.run-record')};
  });
}
export function drawCardFlows(flows,time,started,reduced){
  for(const flow of flows){
    // Once outside the active interval the visuals have one stable before/after state.
    const t=Math.min(flow.end+2,Math.max(flow.entries[0].at-1,time));
    const key=started+'|'+reduced+'|'+t;
    if(flow.last===key)continue;
    flow.last=key;
    for(const e of flow.entries)paintTrace(e.trace,e.el,t,e.at,e.until,started,reduced);
    for(let i=0;i<flow.pages.length;i++){
      const el=flow.pages[i],at=Number(el.dataset.eventAt);
      const next=Number(flow.pages[i+1]?.dataset.eventAt??Infinity);
      const current=(i===0||t>=at)&&t<next;
      const entering=i?ease(progress(t,at-.03,at+.4)):1;
      const leaving=Number.isFinite(next)?ease(progress(t,next-.24,next+.11)):0;
      const opacity=reduced?Number(current):entering*(1-leaving);
      el.style.opacity=opacity;
      el.style.visibility=opacity>.001?'visible':'hidden';
      el.style.transform=reduced?'none':`translateY(${(1-entering)*5-leaving*3}px)`;
      el.setAttribute('aria-hidden',String(!current));
      if(current){
        flow.panel.dataset.phase=el.dataset.phase;
        const wash=reduced?1:ease(progress(t,at,at+.55))*(1-leaving);
        flow.panel.style.setProperty('--record-lit',wash);
      }
    }
  }
}
