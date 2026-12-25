// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "5e405acbdee8",
 "list": {
  "index.html": "sha256-3Yr+h+XUusEafOhnFTM6DXMCX5Imvh2OSzfsuReJ3WM=",
  "en/index.html": "sha256-Xd1poyoWM5HZij5skzM6pWBsg4xwciBP9391HXQ6Usc=",
  "guide.html": "sha256-k5YZZWZfKQFmIzg/rv6k14J0s14M+0OL+RyR4A7PnAY=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-qFaPQoFUB8Xo3FjvtSsrXcU0P/MAmFahupRAyeyO9sM=",
  "privacy.html": "sha256-O3PhIetZwITbJ2U9oa39NAnkbmlqUt2ZRfsN3C70zXg=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-0ae3f3b10f/styles.css": "sha256-iCh2Xk6RPr8NAKx7nb5L1r1U6tt97KD8em0EIViFvyU=",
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
  "img/place-beach.jpg": "sha256-h/9v+GSJwBgoT3TTwZK+NBHyKpU2MB1SDwfxrrvatl8=",
  "img/place-market.jpg": "sha256-Z3+Z0YlaDOZYTTJz/oTObi0gsUPTGMV7PT+JZoAyw1A=",
  "img/place-street.jpg": "sha256-j4u2VYwoUIZKxQBsYMpqpGMAwIf/Vl6UheBQmFoXIMA=",
  "img/two.jpg": "sha256-IrTiuWW0X7i50IrJnILSczC1KLBqsomWmkEpgs/Ybek=",
  "v-0ae3f3b10f/src/air.js": "sha256-ZlfFQMIABTdRPcJOdf4mHa9zA8b4hEQNPOIGBmOH1IE=",
  "v-0ae3f3b10f/src/album.js": "sha256-vxTgWqsy58BhhB2yEoGTM3YUC1B0Av5CRYoMkggP1Kw=",
  "v-0ae3f3b10f/src/analytics.js": "sha256-m/bYrORsOU+hnnas/eoV40t9CfA/lkeQ3ef8V+2fLYw=",
  "v-0ae3f3b10f/src/audio.js": "sha256-x7QWKlJJl01zs+HgSQo+I0DYtk5N+4kt1W0FhZv0F3Q=",
  "v-0ae3f3b10f/src/cards.js": "sha256-rA+hFJ7A/UD+Ku6shQg66zwDulg3jTlom4hkBXxxpgY=",
  "v-0ae3f3b10f/src/cast.js": "sha256-NoPGzVR+AxTVkyVs/QT4HzKkwURZRRNEjvetzqyxlcE=",
  "v-0ae3f3b10f/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-0ae3f3b10f/src/config.js": "sha256-ydzsvqd8laD7SHaG5Xakwldv5LqZYV9CvRRiZlBKW3I=",
  "v-0ae3f3b10f/src/daily.js": "sha256-qYm9VmKuyPxzyU48wXN4l5YuRLEhMigULSLI8HAIC9I=",
  "v-0ae3f3b10f/src/duel.js": "sha256-TwyOh//IO8t/9zdSyKFqOhrNEbvUykPx48dQmBaMs0k=",
  "v-0ae3f3b10f/src/engine.js": "sha256-awz3u+aFvNd87NKAxLJcvNkp/MBRFDXjNmiEpqUoQvY=",
  "v-0ae3f3b10f/src/flyers.js": "sha256-48ayZT5YtyTbD0OaZfoKJcXcigIIhRJbzFbQ8wWQN4g=",
  "v-0ae3f3b10f/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-0ae3f3b10f/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-0ae3f3b10f/src/heli.js": "sha256-e+A9fdnbOiUx7+TMd9T8g2eEOzPx05HO3oe5Vwa92GE=",
  "v-0ae3f3b10f/src/input.js": "sha256-MpeaHtQpwbR1QsKSavZ9WHlk8rkOjOzd9375sZCQtjM=",
  "v-0ae3f3b10f/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-0ae3f3b10f/src/laundry.js": "sha256-JWTcmUpUL+cWW068ilg5YURo3UYglyoKXiWAO0YxPmk=",
  "v-0ae3f3b10f/src/main.js": "sha256-vWJqE/jMvg2GC84iQS7zNVnGnsUDomRI4Zw6Xp36Otc=",
  "v-0ae3f3b10f/src/missions.js": "sha256-leMbMOsuF6EEqoV3KY5iCaQhUDceMrGK9biR/EIOK3o=",
  "v-0ae3f3b10f/src/moved.js": "sha256-1FozhDluy02n9dlUpcvsycm2Bwo4fpLBX7H2oyPzHjQ=",
  "v-0ae3f3b10f/src/oops.js": "sha256-jnXVt0x+QE5rypHPOH5EOWSoYQ+RrGpG4AiTu82JgDY=",
  "v-0ae3f3b10f/src/pen.js": "sha256-Z1CZ0pX47YMXJ0pwSICdQNF5rt7bgJYiUyHwZpffRjY=",
  "v-0ae3f3b10f/src/pigeons.js": "sha256-9QMxPSbUEwPt7gtdFxZkkec4Rv4PAKB6ZXuNvKnzfCw=",
  "v-0ae3f3b10f/src/portraits.js": "sha256-DbJRLtU81vosrTeKmSqKZAALe0upIvEcC2t8aUMJRJI=",
  "v-0ae3f3b10f/src/render.js": "sha256-NmwjQDCI071a3e7AorN4YciMvFrbludKz14s35FcB8o=",
  "v-0ae3f3b10f/src/scenery.js": "sha256-9jj8JuaZ+3xwfailVzSg/dWmNIjRNXsU2BsTp2X9Lrs=",
  "v-0ae3f3b10f/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-0ae3f3b10f/src/strings.js": "sha256-5Q/4+WzNoSpHcDZlB+7H2FPgw44llcZl7sqOTk5Po4I=",
  "v-0ae3f3b10f/src/visits.js": "sha256-b23UVBYlvtlHVG39GudKHsyemqO6Gzkv1h5j3ZsGL+k=",
  "v-0ae3f3b10f/src/weather.js": "sha256-KpzZM0MW5lJkRaLG0aLOcKuRUrUpGxQx/sBmWC1ovc0="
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
