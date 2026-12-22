// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "5771731dd272",
 "list": {
  "index.html": "sha256-EK4riKA97REyWCdQwmt6u/40tRF27NorfMHUVf56C4c=",
  "en/index.html": "sha256-HArTr9FjFPNGpnDFuhrcbBi/oioGiMyH+tfG0NcWs8Y=",
  "guide.html": "sha256-25KYL9OfIDBG3faY1NC/g4/IQ0wB1M0WUY36g9zc3TA=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-kWxN+p0OPthjZmXQgRQmSUSKZR2MxJzvF0RI2GsKkBU=",
  "privacy.html": "sha256-eFdRF4jFX2TjVRgQPi4QQC32fExjIng6HnypXH1yNKo=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-0d37724a61/styles.css": "sha256-XYnhcwXdDKIlPeQnxohbDlP2M7bXfQazGYaGBNNSUjM=",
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
  "v-0d37724a61/src/air.js": "sha256-ZlfFQMIABTdRPcJOdf4mHa9zA8b4hEQNPOIGBmOH1IE=",
  "v-0d37724a61/src/analytics.js": "sha256-m/bYrORsOU+hnnas/eoV40t9CfA/lkeQ3ef8V+2fLYw=",
  "v-0d37724a61/src/audio.js": "sha256-x7QWKlJJl01zs+HgSQo+I0DYtk5N+4kt1W0FhZv0F3Q=",
  "v-0d37724a61/src/cards.js": "sha256-rA+hFJ7A/UD+Ku6shQg66zwDulg3jTlom4hkBXxxpgY=",
  "v-0d37724a61/src/cast.js": "sha256-MxjLG8IdEmOXpejiKvdjufe05ssZDb8XWam3cDHfp6A=",
  "v-0d37724a61/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-0d37724a61/src/config.js": "sha256-YhprsRyqisi7xBke8kLhwSKrJEGAZZjxHkCPeiURXzY=",
  "v-0d37724a61/src/daily.js": "sha256-qYm9VmKuyPxzyU48wXN4l5YuRLEhMigULSLI8HAIC9I=",
  "v-0d37724a61/src/duel.js": "sha256-TwyOh//IO8t/9zdSyKFqOhrNEbvUykPx48dQmBaMs0k=",
  "v-0d37724a61/src/engine.js": "sha256-miLa6Nk0xYRdFoN/5qxah8BDeBog1vBGMqLeaKWAE2w=",
  "v-0d37724a61/src/flyers.js": "sha256-48ayZT5YtyTbD0OaZfoKJcXcigIIhRJbzFbQ8wWQN4g=",
  "v-0d37724a61/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-0d37724a61/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-0d37724a61/src/heli.js": "sha256-e+A9fdnbOiUx7+TMd9T8g2eEOzPx05HO3oe5Vwa92GE=",
  "v-0d37724a61/src/input.js": "sha256-eJ5x4rciVnGUDjW4+qAlmor7lgo7pSHO5/x8NAtADbQ=",
  "v-0d37724a61/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-0d37724a61/src/main.js": "sha256-VaC6uVcZm2seJ6lY5dkEOiVPiHpRkLIQPNlDIDnXulE=",
  "v-0d37724a61/src/missions.js": "sha256-leMbMOsuF6EEqoV3KY5iCaQhUDceMrGK9biR/EIOK3o=",
  "v-0d37724a61/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-0d37724a61/src/oops.js": "sha256-42achGMjRMLV6JmJxBOvTuB9ogsadhaR7egy4VSqRPc=",
  "v-0d37724a61/src/pen.js": "sha256-Z1CZ0pX47YMXJ0pwSICdQNF5rt7bgJYiUyHwZpffRjY=",
  "v-0d37724a61/src/pigeons.js": "sha256-9QMxPSbUEwPt7gtdFxZkkec4Rv4PAKB6ZXuNvKnzfCw=",
  "v-0d37724a61/src/render.js": "sha256-TCeV1oP6jXZTBS7+4GZUD5IFD4yTm2pOLBNrkiAPq30=",
  "v-0d37724a61/src/scenery.js": "sha256-Ks1K+DnsSMBwHe7NuLF3PKfNqdgBHrekamqXp51H8f0=",
  "v-0d37724a61/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-0d37724a61/src/strings.js": "sha256-w+1Svb41RlfjeOCidbr/wvaNkdLCqZOB6V071KFtkAc=",
  "v-0d37724a61/src/weather.js": "sha256-KpzZM0MW5lJkRaLG0aLOcKuRUrUpGxQx/sBmWC1ovc0="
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
