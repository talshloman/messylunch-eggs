// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "f7fcc6d48cf7",
 "list": {
  "index.html": "sha256-1zLNsqES8jt6bz8HxKoVnF0QFmvSiXTDH4QcEDZbSp0=",
  "en/index.html": "sha256-B403hOMIvTpqOLcII9mwJtF8hGpjZS9M912jC0FE3hE=",
  "guide.html": "sha256-8VN7uS3bK3glsOVOvjoWA9NfztpehdapvcBhhy8JvM4=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-JI/lwNtUARX/nQtZ9ZEokQ2CKJM8foTrnOdZcIDZdfw=",
  "privacy.html": "sha256-AtywTyPZMxh2wBUCqIMeB9/kt/bx+Fr6K+Jdy/tJUv8=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-a8c15151ea/styles.css": "sha256-jsozbS9glURfYu66roZ+zv0BdGZKhlE93SbK69QxCHY=",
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
  "v-a8c15151ea/src/air.js": "sha256-5wMiIFbmj2GFnc4m32p38S9NbCrYPpyEU8Uv8XXP2tc=",
  "v-a8c15151ea/src/analytics.js": "sha256-yredUEtpIPTt/cDWfIu5PLB7YpPp6sh8TwgS/BnKBkA=",
  "v-a8c15151ea/src/audio.js": "sha256-sLmT2yZVH7wIKrNBP+xKyRzDk9xxYCvQlfa+kjh8bfM=",
  "v-a8c15151ea/src/cast.js": "sha256-Q+7ySarawwZ3/Sb5jnEtqug5xRG/Bb6CZRX2RX3N+YE=",
  "v-a8c15151ea/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-a8c15151ea/src/config.js": "sha256-HUJozp6VcMEg7CG1DUs0m6S0GeVQ7ZGzRAjf1PNKbi0=",
  "v-a8c15151ea/src/daily.js": "sha256-xTIC33JxCQ7OfZ4ENTuRGDcarWDPK8LmQpR0mK119so=",
  "v-a8c15151ea/src/duel.js": "sha256-cX85y7MFBJ49nNAgLnSEj5n0yC2Px+QEOuYE20G7dBc=",
  "v-a8c15151ea/src/engine.js": "sha256-jv3w7xR32Z/XTLMA84sxqKDPkUfe0cW9fLfyGLn1qrY=",
  "v-a8c15151ea/src/flyers.js": "sha256-CRVb5J9N0Q7iqt/9wJ/obJZJ143Na6vt6azDQxgrvjQ=",
  "v-a8c15151ea/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-a8c15151ea/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-a8c15151ea/src/heli.js": "sha256-e+A9fdnbOiUx7+TMd9T8g2eEOzPx05HO3oe5Vwa92GE=",
  "v-a8c15151ea/src/input.js": "sha256-eJ5x4rciVnGUDjW4+qAlmor7lgo7pSHO5/x8NAtADbQ=",
  "v-a8c15151ea/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-a8c15151ea/src/main.js": "sha256-geaVdV8tfVAPxu9yTRaef5ZXEPIwC4V8f0hM+7fdJ20=",
  "v-a8c15151ea/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-a8c15151ea/src/pen.js": "sha256-UEZOZhROkuLGUA/aV0aNtEfRDwj4foZ4pCce3xNK0lY=",
  "v-a8c15151ea/src/pigeons.js": "sha256-9QMxPSbUEwPt7gtdFxZkkec4Rv4PAKB6ZXuNvKnzfCw=",
  "v-a8c15151ea/src/render.js": "sha256-tgbXtGtTc3r6UAOVVTOLH6YVNLqbcTGcBKs9WfeH+QU=",
  "v-a8c15151ea/src/scenery.js": "sha256-8DbtYlO30b7HAlgGaCbtPEXIjKK6YlO6IxOJfh0K1MM=",
  "v-a8c15151ea/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-a8c15151ea/src/strings.js": "sha256-pu7ymjagDKIo5S5MSCJREQiqt0GZGFXdlAHwNmNY9dI=",
  "v-a8c15151ea/src/weather.js": "sha256-KpzZM0MW5lJkRaLG0aLOcKuRUrUpGxQx/sBmWC1ovc0="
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
