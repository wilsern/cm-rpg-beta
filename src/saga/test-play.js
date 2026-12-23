// Beta only: a parent switch that opens every finished chapter, so a new one can be tried without playing the earlier ones.
// Test play never touches the save: no rewards, no unlocks, and the hero's real journey stays where it is. The finished
// trials of a test are kept in memory until the game is closed. In the live game (betaDirectWorld2: false) it does nothing.
import {BUILD} from '../app/build.js';
import {G} from '../app/game-state.js';
import {RELEASED_CHAPTERS,playableChapter,readJourney,sagaProgress} from './chapters.js';
export const testAllowed=(build=BUILD)=>build.betaDirectWorld2===true;
export const testOpen=(build=BUILD)=>testAllowed(build)&&G.store?.settings?.openChapters===true;
export const isTest=(p,i,build=BUILD)=>testOpen(build)&&Number.isInteger(i)&&i<RELEASED_CHAPTERS&&i>sagaProgress(p);
export const openChapter=(p,i,build=BUILD)=>playableChapter(p,i)||isTest(p,i,build);
const memory=new Map(),key=(p,i)=>G.store.players.indexOf(p)+':'+p.char+':'+i;
export const journeyFor=(p,i,build=BUILD)=>isTest(p,i,build)?memory.get(key(p,i))||null:readJourney(p,i);
export const keepTest=(p,i,checkpoint)=>{memory.set(key(p,i),structuredClone(checkpoint));};
export const endTest=(p,i)=>{memory.delete(key(p,i));};
