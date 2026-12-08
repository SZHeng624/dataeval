import test from 'node:test';
import assert from 'node:assert/strict';
import { stateAt, cameraAt, chapterStep, chapters, cases, DURATION } from '../src/story.js';

test('seeking backward restores errors and completed states deterministically',()=>{
  assert.equal(stateAt(49).execution,'error');
  assert.equal(stateAt(57).execution,'complete');
  assert.equal(stateAt(49).execution,'error');
  assert.equal(stateAt(43).execution,'ready');
  assert.equal(stateAt(0).overview,0);
  assert.equal(stateAt(70).overview,1);
});
test('chapter boundaries and camera progression cover the entire film',()=>{
  assert.equal(chapters[0].start,0);
  assert.equal(chapters.at(-1).end,DURATION);
  for(let i=0;i<chapters.length;i++){
    assert.equal(stateAt(chapters[i].start).chapter,i);
    if(i>0) assert.equal(chapters[i-1].end,chapters[i].start);
  }
  let previous=0;
  for(let t=0;t<=DURATION;t+=.1){const x=cameraAt(t);assert.ok(x>=previous);assert.ok(x>=0&&x<=5);previous=x;}
});
test('metric applicability changes with scientific task rather than a shared score',()=>{
  assert.equal(cases.table.metrics[2],false);
  assert.equal(cases.image.metrics[2],true);
  assert.equal(cases.molecule.metrics[3],true);
  assert.equal(cases.image.metrics[3],false);
  for(const c of Object.values(cases))assert.equal(c.statuses.length,4);
});
test('chapter navigation and invalid times stay within the film',()=>{
  assert.equal(chapterStep(0,-1),0);
  assert.equal(chapterStep(0,1),8);
  assert.equal(chapterStep(18, -1),8);
  assert.equal(chapterStep(70,1),70);
  assert.equal(stateAt(-100).time,0);
  assert.equal(stateAt(1000).time,70);
  assert.equal(stateAt(NaN).time,0);
});
