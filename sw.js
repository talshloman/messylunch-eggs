// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "73752f03be8b",
 "list": {
  "index.html": "sha256-tBgxIJTCMllcY68dcrrsm1jq/biqvYr0TLJpoZznQqA=",
  "en/index.html": "sha256-3KXnpKZE38TqAsv4A02r/cSmI2/XErfbDIXFNzZFRQM=",
  "guide.html": "sha256-8DIEqccXlV3MMPGYtWYEC91Oh3uNXF5DcF88fJ8pKVo=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-Ni3EfXvUX3+SZri1sG/F+glXctXNP5llnuafWNve6As=",
  "privacy.html": "sha256-A6ETkVbUkgHsixdjwLMkBkY6jRopFZ1nGDgw2TCVykg=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-f99401ad6d/styles.css": "sha256-NO5AgtrJUCHT68ugDjxim2Gl8xS+mNlUaxlyDroG/zU=",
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
  "v-f99401ad6d/src/air.js": "sha256-ZlfFQMIABTdRPcJOdf4mHa9zA8b4hEQNPOIGBmOH1IE=",
  "v-f99401ad6d/src/analytics.js": "sha256-m/bYrORsOU+hnnas/eoV40t9CfA/lkeQ3ef8V+2fLYw=",
  "v-f99401ad6d/src/audio.js": "sha256-x7QWKlJJl01zs+HgSQo+I0DYtk5N+4kt1W0FhZv0F3Q=",
  "v-f99401ad6d/src/cards.js": "sha256-rA+hFJ7A/UD+Ku6shQg66zwDulg3jTlom4hkBXxxpgY=",
  "v-f99401ad6d/src/cast.js": "sha256-MxjLG8IdEmOXpejiKvdjufe05ssZDb8XWam3cDHfp6A=",
  "v-f99401ad6d/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-f99401ad6d/src/config.js": "sha256-YhprsRyqisi7xBke8kLhwSKrJEGAZZjxHkCPeiURXzY=",
  "v-f99401ad6d/src/daily.js": "sha256-qYm9VmKuyPxzyU48wXN4l5YuRLEhMigULSLI8HAIC9I=",
  "v-f99401ad6d/src/duel.js": "sha256-TwyOh//IO8t/9zdSyKFqOhrNEbvUykPx48dQmBaMs0k=",
  "v-f99401ad6d/src/engine.js": "sha256-miLa6Nk0xYRdFoN/5qxah8BDeBog1vBGMqLeaKWAE2w=",
  "v-f99401ad6d/src/flyers.js": "sha256-48ayZT5YtyTbD0OaZfoKJcXcigIIhRJbzFbQ8wWQN4g=",
  "v-f99401ad6d/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-f99401ad6d/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-f99401ad6d/src/heli.js": "sha256-e+A9fdnbOiUx7+TMd9T8g2eEOzPx05HO3oe5Vwa92GE=",
  "v-f99401ad6d/src/input.js": "sha256-eJ5x4rciVnGUDjW4+qAlmor7lgo7pSHO5/x8NAtADbQ=",
  "v-f99401ad6d/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-f99401ad6d/src/main.js": "sha256-whRMz3oBc9LtX8WD7PYV9hA/v32Jy4R1Xicxp177xqI=",
  "v-f99401ad6d/src/missions.js": "sha256-leMbMOsuF6EEqoV3KY5iCaQhUDceMrGK9biR/EIOK3o=",
  "v-f99401ad6d/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-f99401ad6d/src/oops.js": "sha256-jnXVt0x+QE5rypHPOH5EOWSoYQ+RrGpG4AiTu82JgDY=",
  "v-f99401ad6d/src/pen.js": "sha256-Z1CZ0pX47YMXJ0pwSICdQNF5rt7bgJYiUyHwZpffRjY=",
  "v-f99401ad6d/src/pigeons.js": "sha256-9QMxPSbUEwPt7gtdFxZkkec4Rv4PAKB6ZXuNvKnzfCw=",
  "v-f99401ad6d/src/render.js": "sha256-TCeV1oP6jXZTBS7+4GZUD5IFD4yTm2pOLBNrkiAPq30=",
  "v-f99401ad6d/src/scenery.js": "sha256-Ks1K+DnsSMBwHe7NuLF3PKfNqdgBHrekamqXp51H8f0=",
  "v-f99401ad6d/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-f99401ad6d/src/strings.js": "sha256-KCUfkNWVUkv43tBkJcVRxkP/fsD6DCNVYmi3gNDM5rs=",
  "v-f99401ad6d/src/weather.js": "sha256-KpzZM0MW5lJkRaLG0aLOcKuRUrUpGxQx/sBmWC1ovc0="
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
