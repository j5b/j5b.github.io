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
  if (email) setupEmail(email);
  setupAnalytics();
});

function setupEmail(email) {
  const panel = document.getElementById('email-panel');
  const link = document.getElementById('contact');
  const copy = document.getElementById('copy-email');
  const status = panel.querySelector('[role="status"]');
  let timer;

  function close() {
    panel.hidden = true;
    email.setAttribute('aria-expanded', 'false');
    clearTimeout(timer);
    copy.textContent = 'Copy';
    status.textContent = '';
  }

  email.addEventListener('click', () => {
    if (!panel.hidden) return close();
    const address = atob('amFubmlzLmJ1bGlhbkBjbC5jYW0uYWMudWs=');
    link.href = 'mailto:' + address;
    link.textContent = address;
    panel.hidden = false;
    email.setAttribute('aria-expanded', 'true');
    link.focus({ preventScroll: true });
  });
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(link.textContent);
      copy.textContent = 'Copied';
      status.textContent = 'Email address copied.';
    } catch {
      // Leave the address ready for manual copying if clipboard access is denied.
      window.getSelection().selectAllChildren(link);
      copy.textContent = 'Selected';
      status.textContent = 'Address selected. Use your device’s Copy command.';
    }
    timer = setTimeout(() => {
      copy.textContent = 'Copy';
      status.textContent = '';
    }, 2400);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      close();
      email.focus({ preventScroll: true });
    }
  });
  function dismiss(event) {
    if (!panel.hidden && !email.parentElement.contains(event.target)) close();
  }
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  email.parentElement.hidden = false;
}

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
