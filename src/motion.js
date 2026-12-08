/* Camera interpolation and radial composition adapted from EmpathYang's
 * Proactive-AI-for-Superintelligent-Agents (MIT). See THIRD_PARTY_NOTICES.md. */
import { cameraAt, clamp, chapters, progress } from './story.js';

export const ease = value => { const t = clamp(value); return t*t*t*(t*(t*6-15)+10); };
const lerp = (a,b,t) => a+(b-a)*t;
export const stageColors = ['#7fd18b','#72a8ff','#f285a5','#b497ff','#ff9c57','#5ed2d6'];
export const ringPoint = (index, radius, count) => {
  const angle = (-90 + index * 360/count) * Math.PI/180;
  return { x:radius*Math.cos(angle), y:radius*Math.sin(angle) };
};

// Logarithmic zoom, with zoom-aware translation, matches the reference film.
export function interpolateCamera(a,b,amount) {
  const e=ease(amount);
  const zoom=Math.exp(lerp(Math.log(a.zoom),Math.log(b.zoom),e));
  const weight=b.zoom<a.zoom*.98?(b.zoom/zoom)*e:b.zoom>a.zoom*1.02?1-(a.zoom/zoom)*(1-e):e;
  return { x:lerp(a.x,b.x,weight),y:lerp(a.y,b.y,weight),zoom,rotation:lerp(a.rotation,b.rotation,e) };
}
export const sceneX = index => index * 1100;
export function filmCamera(time,reduced=false) {
  const position = reduced ? Math.max(0, chapters.findLastIndex(c => time >= c.start)) : cameraAt(time);
  const betweenScenes = Math.sin(Math.PI * position) ** 2;
  const pullback = reduced ? 0 : ease(progress(time, 65, 68));
  return { x: sceneX(position), zoom: 1 - .15 * betweenScenes - .16 * pullback };
}

const metricKey=(t,index,zoom=1,rotation=-index*90)=>({t,...ringPoint(index,330,4),zoom,rotation});
const metricWide=t=>({t,x:0,y:0,zoom:.63,rotation:t>28?-360:0});
export const metricKeys=[metricWide(18),metricWide(19.2)];
for(let i=0;i<4;i++)metricKeys.push(metricKey(20.1+i*2,i),metricKey(21.1+i*2,i));
metricKeys.push(metricWide(28.8),metricWide(30));
export function metricCamera(time,reduced=false){
  if(reduced){
    const index=activeMetric(time);
    return index<0?metricWide(18):metricKey(time,index);
  }
  let i=0;while(i<metricKeys.length-2&&time>metricKeys[i+1].t)i++;
  const a=metricKeys[i],b=metricKeys[i+1];
  return interpolateCamera(a,b,progress(time,a.t,b.t));
}
export function activeMetric(time){return time<19.4||time>=28?-1:clamp(Math.floor((time-19.4)/2),0,3);}

export function arcPath(radius,index,count,gap=.19){
  const a=-Math.PI/2+index*Math.PI*2/count+gap;
  const b=-Math.PI/2+(index+1)*Math.PI*2/count-gap;
  return `M ${radius*Math.cos(a)} ${radius*Math.sin(a)} A ${radius} ${radius} 0 0 1 ${radius*Math.cos(b)} ${radius*Math.sin(b)}`;
}
