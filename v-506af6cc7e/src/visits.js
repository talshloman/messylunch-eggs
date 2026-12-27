// Counts visits to the page with Cloudflare Web Analytics, like the home page of messylunch.com.
// No cookies, nothing kept on the device, nothing about the rounds. Its script drops everything
// after ? or # from the address before sending, so a friend's challenge does not go out.
// Only at the published address: never from this computer, a copy of the site or the tests.
const SCRIPT = 'https://static.cloudflareinsights.com/beacon.min.js';

export function countVisit(cfg, { location, navigator, document } = globalThis) {
  if (location.protocol !== 'https:' || location.hostname !== cfg.visitsHost || !navigator.onLine) return false;
  const script = document.createElement('script');
  script.type = 'module';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: cfg.visitsToken, spa: false })); // one visit for one opening
  script.src = SCRIPT;
  document.head.append(script);
  return true;
}
