/* Optional analytics: nothing is loaded or queued before an affirmative choice. */
(() => {
  'use strict';
  const key = 'eva_analytics_consent_v1';
  const test = new URLSearchParams(location.search).get('test') === '1';
  let allowed = false, started = false;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(key)); return v && Date.now() - v.at < 180 * 86400000 ? v.value : null; } catch { return null; } };
  let source = new URLSearchParams(location.search).get('utm_campaign') === 'google_business_profile' ? 'google_business_profile' : 'website';
  window.evaTrack = (name, data = {}) => {
    if (!allowed || test) return;
    // Only controlled labels, never form values, URLs, names or contact details.
    const safe = { source, page: location.pathname, ...data };
    if (window.va) window.va('event', { name, data: safe });
    if (window.gtag && window.EVA_GA4_ID) window.gtag('event', name, safe);
  };
  const start = () => {
    if (started || test) return;
    started = true;
    try { if (source === 'google_business_profile') sessionStorage.setItem('eva_acquisition', source); else if (sessionStorage.getItem('eva_acquisition') === 'google_business_profile') source = 'google_business_profile'; } catch {}
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    window.va('beforeSend', event => { if (!allowed) return null; const u = new URL(event.url); u.search = ''; u.hash = ''; event.url = u.href; return event; });
    const script = document.createElement('script'); script.src = '/_vercel/insights/script.js'; script.defer = true; document.head.append(script);
    // Set only a verified evamedia.fi measurement ID in analytics-config.js.
    if (/^G-[A-Z0-9]+$/.test(window.EVA_GA4_ID || '')) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      window.gtag('js', new Date());
      window.gtag('config', window.EVA_GA4_ID, { send_page_view: true, page_location: location.origin + location.pathname, page_referrer: document.referrer ? new URL(document.referrer).origin : '', allow_google_signals: false, allow_ad_personalization_signals: false });
      const ga = document.createElement('script'); ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.EVA_GA4_ID; ga.async = true; document.head.append(ga);
    }
    if (document.body.dataset.service) window.evaTrack('service_view', { service: document.body.dataset.service });
    if (location.pathname === '/yhteystiedot' || location.hash === '#yhteys') window.evaTrack('contact_view');
    if (source === 'google_business_profile') window.evaTrack('gbp_visit');
  };
  const panel = document.createElement('section'); panel.className = 'consent-panel'; panel.setAttribute('aria-label', 'Kävijätilastojen valinta');
  panel.innerHTML = '<p><b>Saammeko mitata sivuston käyttöä?</b> Vapaaehtoiset kävijätilastot auttavat kehittämään palveluja. Lomakkeen sisältöä ei lähetetä analytiikkaan. <a href="/tietosuoja">Tietosuoja</a></p><div><button type="button" data-choice="yes">Hyväksy tilastot</button><button type="button" data-choice="no">Vain välttämättömät</button></div>';
  const settings = document.createElement('button'); settings.type = 'button'; settings.className = 'consent-settings'; settings.textContent = 'Tietosuoja-asetukset';
  settings.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); });
  document.body.append(panel, settings);
  panel.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    const wasAllowed = allowed;
    allowed = button.dataset.choice === 'yes';
    try { localStorage.setItem(key, JSON.stringify({ value: allowed ? 'yes' : 'no', at: Date.now() })); } catch {}
    panel.hidden = true;
    if (allowed) start();
    else if (wasAllowed) {
      try { sessionStorage.removeItem('eva_acquisition'); } catch {}
      if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      document.cookie.split(';').forEach(part => { const name = part.split('=')[0].trim(); if (/^_ga/.test(name)) ['', location.hostname, '.' + location.hostname].forEach(domain => { document.cookie = name + '=; Max-Age=0; Path=/' + (domain ? '; Domain=' + domain : ''); }); });
      location.reload();
    }
  }));
  allowed = read() === 'yes'; panel.hidden = read() !== null; if (allowed) start();
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.href.startsWith('tel:')) window.evaTrack('phone_click');
    else if (a.href.startsWith('mailto:')) window.evaTrack('email_click');
    else if (/^https:\/\/(wa.me|api.whatsapp.com)\//.test(a.href)) window.evaTrack('whatsapp_click');
    if (a.getAttribute('href') === '#yhteys' || a.getAttribute('href') === '/#yhteys' || a.pathname === '/yhteystiedot') window.evaTrack('contact_view');
  });
})();
