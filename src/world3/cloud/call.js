// The way from World 3 to the family's project: one function of the database, called with this tablet's own key.
//   request   the game's existing request function (src/parent-control/api.js)      secret() => the tablet's key, or null
// A refusal by the database comes back as { error }, a missing connection is thrown, so the two are never mixed up.
export const createCall = ({ request, secret }) => async (operation, payload) => {
  const key = secret(); if (!key) throw new TypeError('not paired');
  try { return await request('/rest/v1/rpc/rpg_tablet_family', { operation, payload: { ...payload, secret: key } }); }
  catch (e) { if (e instanceof TypeError || e?.name === 'AbortError') throw e; return { error: String(e?.message ?? e) }; }
};
