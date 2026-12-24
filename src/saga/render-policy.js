// Guest presentation only. Never alter simulation, input cadence or network traffic.
// Begin at the existing lightweight resolution, but allow 60 draws/sec.
// Sustained slow rendering reduces pixels first. The even 30 FPS fallback is only for a tablet that cannot reach 36:
// before, one that managed 45 was sent back to 30 again and again, for 12 seconds each time.
export function createGuestRenderPolicy(){
 const widths=[768,640],heights=[432,360];
 let tier=0,target=60,nextAt=null,windowAt=null,frames=0,slowWindows=0,fallbackAt=0;
 const resetTiming=()=>{nextAt=windowAt=null;frames=slowWindows=0;};
 const reset=now=>{resetTiming();if(target===30)fallbackAt=now;};
 return {
  get width(){return widths[tier];},get height(){return heights[tier];},get target(){return target;},
  reset,
  shouldDraw(now){
   // Restart a clean sampling window rather than measuring a hidden/paused tab.
   if(windowAt!==null&&now-windowAt>4000)reset(now);
   if(target===30&&now-fallbackAt>=12000){target=60;resetTiming();}
   if(nextAt!==null&&now+1<nextAt)return false;
   const interval=1000/target;
   // No catch-up bursts: at most one render per animation callback.
   nextAt=nextAt===null||now-nextAt>=interval?now+interval:nextAt+interval;
   return true;
  },
  rendered(now){
   if(windowAt===null){windowAt=now;frames=0;return;}
   frames++;
   const elapsed=now-windowAt;
   if(elapsed<2000)return;
   const fps=frames*1000/elapsed;windowAt=now;frames=0;
   if(target!==60)return;
   slowWindows=fps<(tier<widths.length-1?50:36)?slowWindows+1:0;
   if(slowWindows<2)return;
   if(tier<widths.length-1)tier++;
   else{target=30;fallbackAt=now;}
   resetTiming();
  }
 };
}
