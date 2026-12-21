// BUILD.version comes from /build-info.js, which index.html loads before the modules
// and sw.js loads with importScripts, so both always agree.
export const BUILD = Object.freeze({ ...(self.CM_BUILD || { version: 'dev', date: '', milestone: '' }) });
export const CACHE_NAME = 'cm-beta-rpg-' + BUILD.version;
