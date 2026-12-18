// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "506c5e10d237",
 "list": {
  "index.html": "sha256-wjysoBDFHqpptpmVAo7rN8SyBLZWkdL+phP4WjO1uN0=",
  "en/index.html": "sha256-MlSqo1aqCh+KQM5Bqf3EU2sS8ojCMGt+niMOXuV4swc=",
  "guide.html": "sha256-hfz9E4oK3Civh5OXXVaD0qHWXus4HRec14BrmbRo34o=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-y1B/O0dilhzkhGIX36qr3pwG8TuyAHt3uqhahGGOYV8=",
  "privacy.html": "sha256-9hxAxgrKhaVSkey1QMmje1//MQeQL2IoJTTsPfQb4nU=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-25d1ddf30f/styles.css": "sha256-AyybhqFeaX4IpTFz6YgrdMTaCxlKVWWyGplhYaoegYA=",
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
  "v-25d1ddf30f/src/air.js": "sha256-5wMiIFbmj2GFnc4m32p38S9NbCrYPpyEU8Uv8XXP2tc=",
  "v-25d1ddf30f/src/analytics.js": "sha256-yredUEtpIPTt/cDWfIu5PLB7YpPp6sh8TwgS/BnKBkA=",
  "v-25d1ddf30f/src/audio.js": "sha256-sLmT2yZVH7wIKrNBP+xKyRzDk9xxYCvQlfa+kjh8bfM=",
  "v-25d1ddf30f/src/cast.js": "sha256-/HugjJ6v81SCbiUD/5CiDOH09fF1B1fzhslR8Jt0JlQ=",
  "v-25d1ddf30f/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-25d1ddf30f/src/config.js": "sha256-w8W7K7esnlwcQ9EDCl4sbvl76JvyN6vpkza3C+vTnvE=",
  "v-25d1ddf30f/src/daily.js": "sha256-xTIC33JxCQ7OfZ4ENTuRGDcarWDPK8LmQpR0mK119so=",
  "v-25d1ddf30f/src/duel.js": "sha256-cX85y7MFBJ49nNAgLnSEj5n0yC2Px+QEOuYE20G7dBc=",
  "v-25d1ddf30f/src/engine.js": "sha256-Ov0BZr2EP7tHVXKJ9AM4WPdQfWETCClgzykcOBGiIyQ=",
  "v-25d1ddf30f/src/flyers.js": "sha256-CRVb5J9N0Q7iqt/9wJ/obJZJ143Na6vt6azDQxgrvjQ=",
  "v-25d1ddf30f/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-25d1ddf30f/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-25d1ddf30f/src/input.js": "sha256-eJ5x4rciVnGUDjW4+qAlmor7lgo7pSHO5/x8NAtADbQ=",
  "v-25d1ddf30f/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-25d1ddf30f/src/main.js": "sha256-y4765UJLv5ut3wHgfsvJZsMRvQTrdcoT/JqMPrDKVzQ=",
  "v-25d1ddf30f/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-25d1ddf30f/src/pen.js": "sha256-aefhnKyEVy9g6xLHTllVFZcFekI/tSkwfegaEdJA9kA=",
  "v-25d1ddf30f/src/render.js": "sha256-NcpPm1EQHW3ijmjr3Mc9CNo5w90MIZ0yQWWoF6Zdi6Q=",
  "v-25d1ddf30f/src/scenery.js": "sha256-DNuDSItDHiC2NUSZadsfov4RW12hlYzpO4NofMam8MY=",
  "v-25d1ddf30f/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-25d1ddf30f/src/strings.js": "sha256-O5viLNiTzzXfH6S+GTL8X/4ENxouSqZbH2lVvak0dFo=",
  "v-25d1ddf30f/src/weather.js": "sha256-AHc7OIjRYpSKlR19hrhlLvFdfI8zBlMk8e2nS3/yCMI="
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
