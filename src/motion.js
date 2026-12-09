/* Single-plane camera, logarithmic zoom and the local dimension orbit adapted
 * from Proactive AI for Superintelligent Agents. See THIRD_PARTY_NOTICES.md. */
import { clamp, progress, chapters } from './story.js';

export const ease = value => { const t=clamp(value); return t*t*t*(t*(t*6-15)+10); };
const mix=(a,b,t)=>a+(b-a)*t;
export const ringPoint=(i,r,count=4)=>({x:r*Math.sin(i*2*Math.PI/count),y:-r*Math.cos(i*2*Math.PI/count)});
export function interpolateCamera(a,b,t){
  const e=ease(t), zoom=Math.exp(mix(Math.log(a.zoom),Math.log(b.zoom),e));
  const weight=b.zoom<a.zoom*.98 ? b.zoom/zoom*e : b.zoom>a.zoom*1.02 ? 1-a.zoom/zoom*(1-e) : e;
  return {x:mix(a.x,b.x,weight),y:mix(a.y,b.y,weight),zoom,rotation:mix(a.rotation,b.rotation,e)};
}
export function layout(compact=false){
  const step=compact?505:1110, drop=compact?680:570;
  return {
    radius:compact?112:162,
    centers:[[0,0],[step,0],[step,drop],[0,drop],[0,2*drop],[step,2*drop]].map(([x,y])=>({x,y})),
    wide:{x:step/2,y:drop-12,zoom:compact?.28:.29,rotation:-360},
  };
}
export function activeMetric(t){return t<19.4||t>=28?-1:clamp(Math.floor((t-19.4)/2),0,3);}
export function cameraScript(space){
  const {centers:c,radius,wide}=space;
  const key=(t,i,zoom=1)=>({t,...c[i],zoom,rotation:i>2?-360:0});
  const keys=[key(0,0),key(3.6,0),key(5.1,0,1.04),key(8,1),key(14.8,1),key(18,2),key(19.2,2)];
  for(let i=0;i<4;i++){
    const p=ringPoint(i,radius+29);
    const view={x:c[2].x+p.x,y:c[2].y+p.y,zoom:space.radius<120?1.26:1.53,rotation:-90*i};
    keys.push({t:20.1+2*i,...view},{t:21.1+2*i,...view});
  }
  keys.push({...key(28.5,2),rotation:-360},{...key(28.9,2),rotation:-360},key(30.8,3),key(38.7,3),
    key(42,4),key(56.8,4),key(59.1,5),key(62.3,5),{t:65,...wide},{t:66.8,...wide},key(70,5));
  return keys;
}
export function gatherAt(t){return ease(progress(t,62.3,65))*(1-ease(progress(t,66.8,70)));}
export function cameraAt(t,script,space,reduced=false){
  if(reduced){
    if(t>=64&&t<68)return space.wide;
    const dimension=activeMetric(t);
    if(dimension>=0)return script.find(k=>k.t===20.1+2*dimension);
    const i=Math.max(0,chapters.findLastIndex(c=>t>=c.start));
    return {...space.centers[i],zoom:1,rotation:i>2?-360:0};
  }
  const i=script.findIndex(k=>k.t>=t);
  if(i<=0)return i===0?script[0]:script.at(-1);
  return interpolateCamera(script[i-1],script[i],progress(t,script[i-1].t,script[i].t));
}
// The same control points draw the route and locate the moving task on it.
export function makeRoute(stops){
  return stops.slice(1).map((b,i)=>{
    const a=stops[i], dx=b.x-a.x,dy=b.y-a.y, horizontal=Math.abs(dx)>=Math.abs(dy);
    const p=horizontal?{x:a.x+dx*.55,y:a.y}:{x:a.x,y:a.y+dy*.55};
    const q=horizontal?{x:b.x-dx*.55,y:b.y}:{x:b.x,y:b.y-dy*.55};
    return {a,b,p,q,path:`M ${a.x} ${a.y} C ${p.x} ${p.y} ${q.x} ${q.y} ${b.x} ${b.y}`};
  });
}
export function signalAt(t,route){
  const {a,b,p,q}=route.find(s=>t<=s.b.t)??route.at(-1);
  const f=ease(progress(t,a.t,b.t)),g=1-f;
  const coord=k=>g*g*g*a[k]+3*g*g*f*p[k]+3*g*f*f*q[k]+f*f*f*b[k];
  return {x:coord('x'),y:coord('y')};
}
