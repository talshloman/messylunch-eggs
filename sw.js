// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "a6f903af0e4d",
 "list": {
  "index.html": "sha256-lxXlmRyQOCRYP9NQs7nBl2KuiGrOrpGtR4Li1MBvlPg=",
  "en/index.html": "sha256-LiEJyMq10nF+L5LfYegJhkeSpCbm3dI+eEnp68lIItE=",
  "guide.html": "sha256-hfz9E4oK3Civh5OXXVaD0qHWXus4HRec14BrmbRo34o=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-y1B/O0dilhzkhGIX36qr3pwG8TuyAHt3uqhahGGOYV8=",
  "privacy.html": "sha256-nk600232Dr+3sZ0JxLQ7mT1WZlROJcgkP7Qnt6S8p9Q=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-8bdaaf3dbf/styles.css": "sha256-pwE4ruDz4GepfzwnETu3N5nn9cwU1bB67iIZjSlximo=",
  "guide.css": "sha256-TWW0WvHc+nyc8NJ2X5wZ2tATrOaFAZHCV07z09ArCSY=",
  "site.webmanifest": "sha256-BYDkbpuTejPMrdS7XAtGP3KvEPrpBIjopPRaTJdEqeU=",
  "en.webmanifest": "sha256-pwacG6pVb+216dAB+gKQt8q0byPHicHVnf3ULKLpkRw=",
  "icon.svg": "sha256-XB/2dsUR5q5JlEG07mcZaMfosficMwa4o0d8lAI5ad0=",
  "icon-192.png": "sha256-q9MpKCslLY1EteHgNlTIHw6OT+yKrPs7txzBXJyjmQY=",
  "icon-512.png": "sha256-pnChDhAEYefCy3Vxcc3HM1Ezayd708Ix28h/VQ/Yjh8=",
  "icon-maskable.png": "sha256-ce1SBTDcHHPve/M7X9dag1DwzWpTUOF6YKaJhjcDi5c=",
  "apple-touch-icon.png": "sha256-k5YnOcymBbz8/YPHpabp0TQ06bTdF9LuaChqJjCR0Ek=",
  "img/escape.jpg": "sha256-alnmIZlu8mvwY5OFNvuYMEicmQGjNlEPv0xTy2XUci8=",
  "img/market.jpg": "sha256-LVbTRCnfGeqBj5QhfeRJALqcTziiOt2XX0/f0ELM+/s=",
  "img/two.jpg": "sha256-IrTiuWW0X7i50IrJnILSczC1KLBqsomWmkEpgs/Ybek=",
  "v-8bdaaf3dbf/src/air.js": "sha256-5wMiIFbmj2GFnc4m32p38S9NbCrYPpyEU8Uv8XXP2tc=",
  "v-8bdaaf3dbf/src/analytics.js": "sha256-yredUEtpIPTt/cDWfIu5PLB7YpPp6sh8TwgS/BnKBkA=",
  "v-8bdaaf3dbf/src/audio.js": "sha256-sLmT2yZVH7wIKrNBP+xKyRzDk9xxYCvQlfa+kjh8bfM=",
  "v-8bdaaf3dbf/src/cast.js": "sha256-/HugjJ6v81SCbiUD/5CiDOH09fF1B1fzhslR8Jt0JlQ=",
  "v-8bdaaf3dbf/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-8bdaaf3dbf/src/config.js": "sha256-w8W7K7esnlwcQ9EDCl4sbvl76JvyN6vpkza3C+vTnvE=",
  "v-8bdaaf3dbf/src/daily.js": "sha256-xTIC33JxCQ7OfZ4ENTuRGDcarWDPK8LmQpR0mK119so=",
  "v-8bdaaf3dbf/src/duel.js": "sha256-cX85y7MFBJ49nNAgLnSEj5n0yC2Px+QEOuYE20G7dBc=",
  "v-8bdaaf3dbf/src/engine.js": "sha256-Ov0BZr2EP7tHVXKJ9AM4WPdQfWETCClgzykcOBGiIyQ=",
  "v-8bdaaf3dbf/src/flyers.js": "sha256-CRVb5J9N0Q7iqt/9wJ/obJZJ143Na6vt6azDQxgrvjQ=",
  "v-8bdaaf3dbf/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-8bdaaf3dbf/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-8bdaaf3dbf/src/input.js": "sha256-TvEoOMVv+1yzSOc61l1ReDRe5gs3/ggkIkYltBP5X6U=",
  "v-8bdaaf3dbf/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-8bdaaf3dbf/src/main.js": "sha256-fbb3zoWrypT70fyHkJeHnEOIJnHlObCJA5Hy56SvSb0=",
  "v-8bdaaf3dbf/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-8bdaaf3dbf/src/pen.js": "sha256-g/7iNEdulUUNG8+ckSKbLJcNBgLYcqU/5EsqxGBAkXo=",
  "v-8bdaaf3dbf/src/render.js": "sha256-nn2L00Jx1gkwtR+dax7BiEcipcoNmtJ6Mh4P9TLqwQg=",
  "v-8bdaaf3dbf/src/scenery.js": "sha256-DNuDSItDHiC2NUSZadsfov4RW12hlYzpO4NofMam8MY=",
  "v-8bdaaf3dbf/src/strings.js": "sha256-byld6kkKb/rM+SFYa2lLqYg3HcnkqXC6StnFhX0U25M=",
  "v-8bdaaf3dbf/src/weather.js": "sha256-AHc7OIjRYpSKlR19hrhlLvFdfI8zBlMk8e2nS3/yCMI="
 }
};
const NAME = 'egg-balcony-'; // this address is shared with other games: touch only our own
const CACHE = `${NAME}${FILES.version}`;

// Takes over at once. An open page is not disturbed: it has already loaded all
// its files. Waiting for a message from the page instead is not reliable: Chrome
// sometimes never lets the waiting version in.
self.addEventListener('install', (event) => event.waitUntil(store().then(() => self.skipWaiting())));
async function store() {
  const cache = await caches.open(CACHE);
  try {
    await Promise.all(
      // A file that does not match its fingerprint fails here, and the old version stays.
      Object.entries(FILES.list).map(async ([path, integrity]) => cache.put(path, await fetch(new Request(path, { cache: 'reload', integrity })))),
    );
  } catch (e) {
    await caches.delete(CACHE);
    throw e;
  }
}

self.addEventListener('activate', (event) =>
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(NAME) && k !== CACHE).map((k) => caches.delete(k))))),
);

// Asked by the page, which reloads itself when its own version is older.
self.addEventListener('message', (event) => event.data === 'version' && event.ports[0]?.postMessage(FILES.version));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const home = new URL('./', self.location.href);
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== home.origin || !url.pathname.startsWith(home.pathname)) return;
  const path = url.pathname.slice(home.pathname.length).replace(/(^|\/)$/, '$1index.html');
  if (!Object.prototype.hasOwnProperty.call(FILES.list, path)) return;
  event.respondWith(caches.open(CACHE).then((c) => c.match(path)).then((hit) => hit || fetch(request)));
});
