import test from 'node:test';
import assert from 'node:assert/strict';
import { filmCamera, metricCamera, ringPoint, sceneX, metricKeys, interpolateCamera } from '../src/motion.js';

const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('chapter stops move left to right and hold on the report at the end',()=>{
  const stops=[0,8,18,30,42,58];
  stops.forEach((time,i)=>{
    const camera=filmCamera(time);
    near(camera.x,sceneX(i));near(camera.zoom,1);
    if(i)assert.ok(sceneX(i)>sceneX(i-1));
  });
  near(filmCamera(70).x,sceneX(5));
  assert.ok(filmCamera(70).zoom<1);
});
test('the four dimensions form a closed ring',()=>{
  for(let i=0;i<4;i++){
    const p=ringPoint(i,330,4),q=ringPoint(i+1,330,4);
    near(Math.hypot(p.x,p.y),330);near(p.x*q.x+p.y*q.y,0);
  }
  near(ringPoint(0,330,4).x,ringPoint(4,330,4).x);
  near(ringPoint(0,330,4).y,ringPoint(4,330,4).y);
});
test('horizontal tracking is continuous, including zoom through each handoff',()=>{
  let previous=filmCamera(0);
  for(let t=.01;t<=70;t+=.01){
    const c=filmCamera(t);
    assert.ok(c.x>=previous.x && c.x-previous.x<10);
    assert.ok(c.zoom>0 && Math.abs(c.zoom-previous.zoom)<.01);
    previous=c;
  }
});
test('the dimension camera moves continuously between close-ups',()=>{
  for(let i=1;i<metricKeys.length;i++)assert.ok(metricKeys[i].t>metricKeys[i-1].t);
  let previous=metricCamera(18);
  for(let t=18.002;t<=30;t+=.002){
    const c=metricCamera(t);
    assert.ok(Math.hypot(c.x-previous.x,c.y-previous.y)<25);
    assert.ok(Math.abs(c.rotation-previous.rotation)<3);
    assert.ok(c.zoom>0 && Math.abs(c.zoom-previous.zoom)<.03);
    previous=c;
  }
});
test('metric close-ups keep each node at a shared focal point',()=>{
  for(let i=0;i<4;i++){
    const c=metricCamera(20.6+i*2),p=ringPoint(i,330,4);
    near(c.x,p.x);near(c.y,p.y);near(c.rotation,-i*90);near(c.zoom,1);
  }
});
test('logarithmic zoom preserves interpolation endpoints and geometric midpoint',()=>{
  const a={x:0,y:0,zoom:.25,rotation:0},b={x:100,y:200,zoom:1,rotation:90};
  near(interpolateCamera(a,b,0).x,0);near(interpolateCamera(a,b,1).x,100);
  near(interpolateCamera(a,b,.5).zoom,.5);near(interpolateCamera(a,b,.5).rotation,45);
});
test('reduced motion retains readable chapter states without orbital travel',()=>{
  for(const t of [8,18,30,42,58])near(filmCamera(t,true).zoom,1);
  near(filmCamera(7.9,true).x,sceneX(0));near(filmCamera(8,true).x,sceneX(1));
  near(filmCamera(70,true).zoom,1);
  for(let i=0;i<4;i++){
    const closeup=metricCamera(20.6+i*2,true);
    near(closeup.x,ringPoint(i,330,4).x);near(closeup.rotation,-i*90);
  }
});
