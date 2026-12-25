// Apply the saved colour scheme before first paint. CSS follows the OS by default.
const root = document.documentElement;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');

function readTheme() {
  try {
    root.dataset.theme = localStorage.getItem('theme') || '';
  } catch {
    // The browser may disallow storage, including for local previews.
  }
}
readTheme();

document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('.theme-toggle');
  function updateButton() {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
    button.setAttribute('aria-pressed', dark);
    button.title = dark ? 'Use light mode' : 'Use dark mode';
  }
  button.addEventListener('click', () => {
    const theme = button.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
    root.dataset.theme = theme;
    updateButton();
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // The selection still applies to this page.
    }
  });
  systemTheme.addEventListener('change', updateButton);
  window.addEventListener('pageshow', () => {
    readTheme();
    updateButton();
  });
  updateButton();
  button.hidden = false;

  const email = document.getElementById('email');
  email.addEventListener('click', () => {
    const address = atob('amFubmlzLmJ1bGlhbkBjbC5jYW0uYWMudWs=');
    const link = document.createElement('a');
    link.href = 'mailto:' + address;
    link.append(email.querySelector('svg'), address);
    link.id = 'contact';
    email.replaceWith(link);
    link.focus({ preventScroll: true });
  }, { once: true });
  email.parentElement.hidden = false;
  setupAnalytics();
});

// GoatCounter's /count endpoint accepts GET requests without a third-party script.
function setupAnalytics() {
  const endpoint = 'https://bulian.goatcounter.com/count';
  if (location.origin !== 'https://bulian.org' ||
      !['/', '/index.html'].includes(location.pathname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  function count(eventName) {
    const query = new URLSearchParams({ p: '/', t: document.title });
    if (eventName) {
      query.set('e', '1');
      query.set('p', eventName);
      query.set('t', eventName);
    } else if (/^https?:/.test(document.referrer)) {
      const origin = new URL(document.referrer).origin;
      if (origin !== location.origin) query.set('r', origin);
    }
    fetch(`${endpoint}?${query}`, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
      cache: 'no-store', keepalive: true
    }).catch(() => {}); // A blocked counter should never affect navigation.
  }

  count();
  for (const link of document.querySelectorAll('a[data-event]')) {
    link.addEventListener('click', () => count(link.dataset.event));
  }
}
