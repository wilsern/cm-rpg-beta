// Between the screens and the parent cloud: visits a moment after something was learned or won, and tells the screen when
// something new has arrived. Without a family account there is simply no link, and everything works on the tablet alone.
export function createLink({ sync, slot, shop = false, onNews = () => {}, wait = 1200, later = (f, ms) => setTimeout(f, ms), stop = id => clearTimeout(id) }) {
  let timer = 0, asked = false, off = false;
  async function go() { timer = 0; await sync.visit(); if (off) return; onNews(); if (asked) { asked = false; soon(); } }
  function soon() { if (off) return; if (timer) { asked = true; return; } timer = later(go, wait); }
  return { soon, shop, buy: async item => (shop ? sync.buy(slot(), item) : { bought: false, reason: 'refused' }), get order() { return sync.order; }, accept: () => sync.acceptRestore(), end() { off = true; stop(timer); } };
}
