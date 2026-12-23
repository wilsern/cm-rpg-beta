import assert from 'node:assert/strict';
import {storyScenes,openingScenes,ENDINGS,BOSS_LINES} from '../src/saga/story.js';
import {CHAPTERS} from '../src/saga/chapters.js';
assert.deepEqual(storyScenes(0),[]);
for(let i=1;i<CHAPTERS.length;i++){
 const scenes=storyScenes(i);assert.equal(scenes.length,5);assert.deepEqual(scenes.map(x=>x.kind),['opening','camp','camp','camp','boss']);
 assert.deepEqual(scenes.filter(x=>x.kind==='camp').map(x=>x.camp),[0,1,2]);assert(scenes.every(x=>x.text.length===3&&x.text.every(Boolean)));
 assert.equal(storyScenes(i,true).at(-1).kind,'ending');assert.deepEqual(storyScenes(i,true).at(-1).text,ENDINGS[i]);
}
assert.deepEqual(storyScenes(10),[]);
assert.deepEqual(openingScenes(0),[]);for(let i=1;i<CHAPTERS.length;i++){const o=openingScenes(i);assert.deepEqual(o.map(x=>x.kind),['opening','mission']);assert(o.every(x=>x.text.length===3&&x.text.every(Boolean)));assert(BOSS_LINES[i].length===3&&BOSS_LINES[i].every(Boolean));}
console.log('PASS chapter 2–10 story sequence, localized text and completed-only ending');
