// Public values of the family's Supabase project. The publishable key may be seen by everyone; it opens nothing by itself: the
// database checks every request (cm-rpg-world3: cloud/migrations). Never put a secret key here.
// store: where this game keeps the connection of the tablet. The live game, the beta and the test page share one web address,
// so each has a name of its own.
export const parentConfig = Object.freeze({
  url: 'https://ojmakfxrjsbntujcnssw.supabase.co', publishableKey: 'sb_publishable_PwGNEjFWPc5z-HJtQo5I0g_yCLuPJyb',
  store: 'cm-beta-rpg-parent-1',
  shop: true   // the Star Shop is open for connected tablets (the live game: false, until the owner has tested it here)
});
