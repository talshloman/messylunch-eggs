// The game used to live at talshloman.github.io. Browsers keep records per
// address, so the old address sends them along once, in the part of the link
// that never reaches a server: #move={"save":{...},"hash":"#duel=..."}
// Anybody can write such a link, so it never replaces records that are already
// here, and what it brings is checked by load() like any other saved data.
const LINK = /^#(duel|day)=[\w-]{1,40}$/;

export function arrive(key, { location, history, localStorage: store } = globalThis) {
  if (!location.hash.startsWith('#move=')) return;
  let link = '';
  try {
    const { save, hash } = JSON.parse(decodeURIComponent(location.hash.slice(6)));
    if (typeof hash === 'string' && LINK.test(hash)) link = hash;
    if (save) delete save.send; // a link cannot say yes for the player
    if (save && typeof save === 'object' && !Array.isArray(save) && store.getItem(key) === null) store.setItem(key, JSON.stringify(save));
  } catch {
    /* a broken link or blocked storage: an ordinary first visit */
  }
  history.replaceState(null, '', location.pathname + location.search + link);
}
