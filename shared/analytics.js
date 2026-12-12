// Only the production hostname for this stream can load the Google tag.
(() => {
  const { host, measurementId: id } = document.currentScript.dataset;
  if (location.origin !== 'https://' + host || !/^G-[A-Z0-9]+$/.test(id)) return;

  const domain = 'courses.bitshield.dev';
  const cookie = 'bitshield_course_analytics';
  const scope = 'Domain=' + domain + '; Path=/; SameSite=Lax; Secure';
  const lifetime = 180 * 86400;
  const preference = () => document.cookie.split('; ').find(pair => pair.startsWith(cookie + '='))?.split('=')[1];
  let loaded = false;
  let lastPage;

  function gtag() { window.dataLayer.push(arguments); }

  function view() {
    if (!loaded || preference() !== 'yes') return;
    // Only send published URLs. Exclude query strings, fragments and user input.
    const page = document.querySelector('link[rel="canonical"]')?.href;
    if (!page || page === lastPage) return;
    gtag('event', 'page_view', {
      send_to: id, page_title: document.title, page_location: page,
      page_referrer: lastPage || (document.referrer ? new URL(document.referrer).origin : ''),
    });
    lastPage = page;
  }

  function sync() {
    const enabled = preference() === 'yes';
    window['ga-disable-' + id] = !enabled;
    if (!enabled) {
      lastPage = undefined;
      return;
    }
    if (!loaded) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = gtag;
      // A container can initialise its destination before the config command.
      // Set these defaults before startup to avoid a second, unfiltered view.
      const defaults = {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_domain: domain, cookie_prefix: 'bscourses', cookie_expires: lifetime,
        page_location: document.querySelector('link[rel="canonical"]').href,
        page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      };
      gtag('set', defaults);
      gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied',
      });
      gtag('js', new Date());
      gtag('config', id, defaults);
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(tag);
      loaded = true;
    }
    view();
  }

  const controls = document.createElement('div');
  controls.id = 'course-privacy';
  controls.innerHTML = `
    <style>
      #course-privacy { font: 400 14px/1.45 system-ui, sans-serif; text-align: center; padding: 10px 12px 16px; color: #35483e; }
      #course-privacy button { font: inherit; cursor: pointer; color: inherit; background: none; border: none; text-decoration: underline; text-underline-offset: 3px; padding: 6px; }
      #course-privacy [role="region"] { display: flex; align-items: center; gap: 14px; position: fixed; z-index: 20; inset: auto 12px 12px; margin: auto; padding: 14px 18px; max-width: 760px; border: 1px solid #a8bcae; border-radius: 8px; background: #fffef9; box-shadow: 0 4px 26px #162f2224; text-align: left; }
      #course-privacy [role="region"][hidden] { display: none; }
      #course-privacy a { color: inherit; text-decoration: underline; }
      #course-privacy .choices { display: flex; gap: 8px; flex: none; }
      #course-privacy .choices button { padding: 8px 14px; border-radius: 5px; border: 1px solid #204f3e; text-decoration: none; font-weight: 600; color: #204f3e; }
      #course-privacy .choices button:hover { background: #e3f0e5; }
      @media (max-width: 650px) {
        #course-privacy [role="region"] { display: block; font-size: 13px; padding: 12px; }
        #course-privacy .choices { margin-top: 9px; }
      }
      @media print { #course-privacy { display: none; } }
    </style>
    <button type="button" aria-controls="analytics-choice">Analytics settings</button>
    <div role="region" id="analytics-choice" aria-label="Analytics cookies" hidden>
      <div>May we use <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">Google Analytics</a> cookies to see which pages people visit? Your choice applies to all Bitshield courses and the catalog for 180 days. You can change it in Analytics settings.</div>
      <div class="choices"><button type="button" value="yes">Allow</button><button type="button" value="no">Decline</button></div>
    </div>`;
  (document.getElementById('main-content') || document.body).append(controls);
  const [settings, allow, decline] = controls.querySelectorAll('button');
  const panel = controls.querySelector('[role="region"]');
  const resize = new ResizeObserver(() => { controls.style.paddingBottom = panel.hidden ? '' : panel.offsetHeight + 24 + 'px'; });
  resize.observe(panel);
  function show(open) {
    panel.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }
  settings.addEventListener('click', () => {
    show(panel.hidden);
    if (!panel.hidden) allow.focus({ preventScroll: true });
  });
  for (const button of [allow, decline]) {
    button.addEventListener('click', () => {
      document.cookie = `${cookie}=${button.value}; Max-Age=${lifetime}; ${scope}`;
      sync();
      if (button === decline) {
        for (const pair of document.cookie.split('; ')) {
          const name = pair.split('=')[0];
          if (name.startsWith('bscourses_')) document.cookie = `${name}=; Max-Age=0; ${scope}`;
        }
      }
      show(false);
    });
  }
  window.addEventListener('lessonchange', view);
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      if (preference()) show(false);
      sync();
    }
  });
  show(!preference());
  sync();
})();
