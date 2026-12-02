/* Basic opt-in analytics: no Google tag is loaded before consent. */
(function () {
  const measurementId = 'G-849YCSLRLL';
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return;
  const storageKey = 'mframes-analytics-consent-v1';
  let consent = null, started = false;
  try { consent = localStorage.getItem(storageKey); } catch (_) {}
  const cleanUrl = (value) => {
    try { const u = new URL(value); return u.origin + u.pathname; } catch (_) { return ''; }
  };
  const tag = function () { (window.dataLayer = window.dataLayer || []).push(arguments); };
  function start() {
    if (started || consent !== 'accepted') return;
    started = true;
    window['ga-disable-' + measurementId] = false;
    tag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    tag('js', new Date());
    tag('config', measurementId, {
      page_location: cleanUrl(location.href), page_referrer: cleanUrl(document.referrer),
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: 15552000, cookie_update: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  }
  function clearCookies() {
    document.cookie.split(';').forEach((part) => {
      const name = part.trim().split('=')[0];
      if (name === '_ga' || name.startsWith('_ga_')) {
        ['', location.hostname, '.' + location.hostname, '.mframes.studio'].forEach((domain) => {
          document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '') + '; SameSite=Lax';
        });
      }
    });
  }
  function choose(value) {
    consent = value;
    try { localStorage.setItem(storageKey, value); } catch (_) {}
    panel.hidden = true;
    if (value === 'accepted') {
      if (started) location.reload(); else start();
    } else {
      window['ga-disable-' + measurementId] = true;
      clearCookies();
      if (started) location.reload();
    }
  }
  function event(name) {
    if (consent !== 'accepted' || !started) return;
    tag('event', name, {page_path: location.pathname, transport_type: 'beacon'});
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    if (link.protocol === 'mailto:') event('email_click');
    else if (link.hostname === 'wa.me' || link.hostname === 'api.whatsapp.com') event('whatsapp_click');
  });
  // The contact form opens an email draft; this event does not mean email delivery.
  document.addEventListener('submit', (e) => { if (e.target.id === 'cform') event('email_draft_open'); });
  const panel = document.createElement('section');
  panel.className = 'analytics-consent';
  panel.setAttribute('aria-label', 'Analytics preferences');
  panel.innerHTML = '<p>Help us understand which pages and enquiry links are useful. With your permission, we use Google Analytics cookies. <a href="/privacy.html">Privacy notice</a></p><div><button type="button" data-consent="accepted">Allow analytics</button><button type="button" data-consent="declined">Decline</button></div>';
  panel.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => choose(button.dataset.consent)));
  panel.hidden = consent === 'accepted' || consent === 'declined';
  document.body.appendChild(panel);
  document.querySelectorAll('[data-analytics-settings]').forEach((button) => button.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  }));
  if (consent === 'declined') clearCookies();
  start();
})();
