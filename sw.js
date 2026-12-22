// Keeps the game on the device, so it opens without a connection.
// tools/build-web.mjs fills in the list: every file with its SHA-256.
// A version is stored complete or not at all, so old and new files never mix.
const FILES = {
 "version": "881039b40595",
 "list": {
  "index.html": "sha256-AN5T9W9xYAQZ9PH+/wlcyG/2voXD5QHfWQYeavhYx6c=",
  "en/index.html": "sha256-BXaYXgWRbQUn7xhdqHZbDgosN19ltnBxmZ1UN/SE+ho=",
  "guide.html": "sha256-3TUY/bkZhmkgm2To1ukekrltKP+Dj7BitxFQlz7ATXc=",
  "two-players.html": "sha256-TDQO4UD3apUDtAHSjh2c4/427ftl2eGBqohgruZqmNw=",
  "en/guide.html": "sha256-caewYCr48YqDFKDaVNNCcW6XdKTQFaNDmq/ZBSZx2WA=",
  "privacy.html": "sha256-YD4XDIf1FtR69CDjaiO1fU2FJKI+R6jf4VxME+SNQrQ=",
  "play.html": "sha256-pbxArU5CbR39ir5hvysUV98bpGGn9NRBAK0BeOC8lw0=",
  "en.html": "sha256-jwlpmivBxFIc6P3dTRCJkaJxOn9Fl2+v7LTY3FJAZPQ=",
  "go.js": "sha256-eeo59xpkkr1mxL8p8v85uNUnfFXfkL8bZD+OzwsEnac=",
  "v-3b02bb3d12/styles.css": "sha256-b5+b2/PIQdSPKhVnzQ1HdN8jqCPJC1vTBa5Wc6C1gxA=",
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
  "v-3b02bb3d12/src/air.js": "sha256-ZlfFQMIABTdRPcJOdf4mHa9zA8b4hEQNPOIGBmOH1IE=",
  "v-3b02bb3d12/src/analytics.js": "sha256-m/bYrORsOU+hnnas/eoV40t9CfA/lkeQ3ef8V+2fLYw=",
  "v-3b02bb3d12/src/audio.js": "sha256-2WQKm1N3c01b5cU1LGC6njoS0VRq37SvWcc0cCgEcEQ=",
  "v-3b02bb3d12/src/cards.js": "sha256-rA+hFJ7A/UD+Ku6shQg66zwDulg3jTlom4hkBXxxpgY=",
  "v-3b02bb3d12/src/cast.js": "sha256-YOARkFMW+2/FQalK3k1+TVvOhpPMZpKt5V9LTPYfIJg=",
  "v-3b02bb3d12/src/compat.js": "sha256-8B4chuBcOAwq4KhPt3g+WmZLHH+iIcDoddzF+stwJqw=",
  "v-3b02bb3d12/src/config.js": "sha256-J9MSeJ+XMVnMLXELUmxHrcWBL5gvOUfDuVXbPsbCiE4=",
  "v-3b02bb3d12/src/daily.js": "sha256-G4z6w6Vy18+XiP+/t3/Z6rjbSfyTFRnvIZCh4FEfaVU=",
  "v-3b02bb3d12/src/duel.js": "sha256-Yuas+03ptl9z4pQ3r8zNBO/fKcwS/B3g1v/Y6aj6IvE=",
  "v-3b02bb3d12/src/engine.js": "sha256-RAkVm3eRvjnHY6Op7+dUfi4ZDisdDfiw2jYDc+dIIwQ=",
  "v-3b02bb3d12/src/flyers.js": "sha256-AtnBdZxXEqKj5uD+EJZ1iIKAsNeeH7s3XK6dWYL//Bk=",
  "v-3b02bb3d12/src/from-file.js": "sha256-bfu2YLKI5hm/gvyUdky+0qfeWrhdoMR5gsEt0ew/pdA=",
  "v-3b02bb3d12/src/fullscreen.js": "sha256-aKxpB8nbwB8Ro11fCaLXioNOIrtlMgw/Dxw26CljNpM=",
  "v-3b02bb3d12/src/heli.js": "sha256-e+A9fdnbOiUx7+TMd9T8g2eEOzPx05HO3oe5Vwa92GE=",
  "v-3b02bb3d12/src/input.js": "sha256-eJ5x4rciVnGUDjW4+qAlmor7lgo7pSHO5/x8NAtADbQ=",
  "v-3b02bb3d12/src/install.js": "sha256-iWqofWghOlzf12nNFOdBY4PTGDXzw9yAp4Hb2nJtJBU=",
  "v-3b02bb3d12/src/main.js": "sha256-HdJiEFUuw4SUmrFYmfEYIk/kK23I21fL5AOIT7LMFjQ=",
  "v-3b02bb3d12/src/moved.js": "sha256-Qlz39LvXTTGz0npMGZ8SlixPrUqCH3xGxPbU2bG7Rk0=",
  "v-3b02bb3d12/src/oops.js": "sha256-42achGMjRMLV6JmJxBOvTuB9ogsadhaR7egy4VSqRPc=",
  "v-3b02bb3d12/src/pen.js": "sha256-Z1CZ0pX47YMXJ0pwSICdQNF5rt7bgJYiUyHwZpffRjY=",
  "v-3b02bb3d12/src/pigeons.js": "sha256-9QMxPSbUEwPt7gtdFxZkkec4Rv4PAKB6ZXuNvKnzfCw=",
  "v-3b02bb3d12/src/render.js": "sha256-f8qwLpqUJ6AUIqKsnMccFtmjNGKKHzpYmb9jKTlLe68=",
  "v-3b02bb3d12/src/scenery.js": "sha256-Ef1AOD7J5MnubvEpOyMZ4m/Pnr2d2XYYCWhSd9jvPBA=",
  "v-3b02bb3d12/src/side.js": "sha256-SKeTbUW9NsGOfdLpjNt3oabnE5Fvw0BeQcan/DYQBWY=",
  "v-3b02bb3d12/src/strings.js": "sha256-DphwQqOMUTe6/UTzp9/sTcoeuSYl8nb1+UfGipSs8a4=",
  "v-3b02bb3d12/src/weather.js": "sha256-KpzZM0MW5lJkRaLG0aLOcKuRUrUpGxQx/sBmWC1ovc0="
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
