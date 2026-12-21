// Action registry for dialog buttons (data-act) and fields (data-input / data-change).
// Kept in its own module with no imports so any module can register at load time.
export const actions = new Map();
export function onAct(name, fn) { actions.set(name, fn); }
