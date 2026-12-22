// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "b1c4d0fd5dff",
 "list": {
  "index.html": "sha256-C5qAxHpYA1kZPlISUaVlEUFft2IEozG+6FT1NecYbiw=",
  "en/index.html": "sha256-8g1uXGVhclnUCtjJFH2EoJw2/H3tCAUtatnj7cias2k=",
  "guide.html": "sha256-nzd0YmPVGNSoQmyXwPaOTccbZE5aV3lMHHuzYuoXFWg=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-QkQusJFCjZVYjAK1v0z6ODIdr2FFs0LMUJQoPhn8VFM=",
  "privacy.html": "sha256-TVLZfkzPFY9iAoFQXHbP9aSC0yhqyTlq4cGaayDVYOI=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-a9660f713e/styles.css": "sha256-b5+b2/PIQdSPKhVnzQ1HdN8jqCPJC1vTBa5Wc6C1gxA=",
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
  "v-a9660f713e/src/air.js": "sha256-zFUr6TwINkpUm45i6syp9XlGnxtYQG/OxJgamUcBxVI=",
  "v-a9660f713e/src/analytics.js": "sha256-yredUEtpIPTt/cDWfIu5PLB7YpPp6sh8TwgS/BnKBkA=",
  "v-a9660f713e/src/audio.js": "sha256-PlFb6S0g+L5BXzTwn88IoEK7XG6yPhcUeEQR6ebiaoI=",
  "v-a9660f713e/src/cards.js": "sha256-rA+hFJ7A/UD+Ku6shQg66zwDulg3jTlom4hkBXxxpgY=",
  "v-a9660f713e/src/cast.js": "sha256-reDKRR4CAj3XwnUnGezR+F3jK0NDRvMmm0hTCCHDvS4=",
  "v-a9660f713e/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-a9660f713e/src/config.js": "sha256-6/e8TqOtZYCTOTXdzAd52UVjThpBWApnC31wE6eduvE=",
  "v-a9660f713e/src/daily.js": "sha256-G4z6w6Vy18+XiP+/t3/Z6rjbSfyTFRnvIZCh4FEfaVU=",
  "v-a9660f713e/src/duel.js": "sha256-Yuas+03ptl9z4pQ3r8zNBO/fKcwS/B3g1v/Y6aj6IvE=",
  "v-a9660f713e/src/engine.js": "sha256-eiQTU0QTjpI77JWlKvlREtTNfhhsOF415EZ5Nol27SQ=",
  "v-a9660f713e/src/flyers.js": "sha256-TeUW/4EPk1EYblcPAatNBcIq7P8QPEKvKuRjccWAbv0=",
  "v-a9660f713e/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-a9660f713e/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-a9660f713e/src/heli.js": "sha256-e+A9fdnbOiUx7+TMd9T8g2eEOzPx05HO3oe5Vwa92GE=",
  "v-a9660f713e/src/input.js": "sha256-eJ5x4rciVnGUDjW4+qAlmor7lgo7pSHO5/x8NAtADbQ=",
  "v-a9660f713e/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-a9660f713e/src/main.js": "sha256-nexU5zMKv3jCw6WZ4ngtfao5RpWJzI0TlsmB8ZNCepQ=",
  "v-a9660f713e/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-a9660f713e/src/oops.js": "sha256-42achGMjRMLV6JmJxBOvTuB9ogsadhaR7egy4VSqRPc=",
  "v-a9660f713e/src/pen.js": "sha256-Z1CZ0pX47YMXJ0pwSICdQNF5rt7bgJYiUyHwZpffRjY=",
  "v-a9660f713e/src/pigeons.js": "sha256-9QMxPSbUEwPt7gtdFxZkkec4Rv4PAKB6ZXuNvKnzfCw=",
  "v-a9660f713e/src/render.js": "sha256-3eWr51/YWNJV84UcCXPNBXoTOp1T09bAoOSdEUVMQ0A=",
  "v-a9660f713e/src/scenery.js": "sha256-Ef1AOD7J5MnubvEpOyMZ4m/Pnr2d2XYYCWhSd9jvPBA=",
  "v-a9660f713e/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-a9660f713e/src/strings.js": "sha256-vnx4yvQ/nFqMskczZaa7AN/LmTGePPT64xu810yJE8A=",
  "v-a9660f713e/src/weather.js": "sha256-KpzZM0MW5lJkRaLG0aLOcKuRUrUpGxQx/sBmWC1ovc0="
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
