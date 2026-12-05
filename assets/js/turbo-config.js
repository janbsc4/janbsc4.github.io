// /assets/js/turbo-config.js

const initializedThemeButtons = new WeakSet();
const pendingPageViews = [];
let goatCounterLoadListenerAttached = false;

function updateMetaThemeColor(theme) {
  const metaTag = document.querySelector('meta[name="theme-color"]');
  // Keep these colors synchronized with the palette tokens in site.css.
  const color = theme === 'dark' ? '#1b1619' : '#F2A17D';

  if (metaTag) {
    metaTag.setAttribute('content', color);
    return;
  }

  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = color;
  document.head.appendChild(meta);
}

function updateToggleState(button, theme) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('title', label);
}

function initializeTheme() {
  const button = document.querySelector('.theme-toggle');
  const htmlElement = document.documentElement;
  const theme = htmlElement.getAttribute('data-theme');

  updateMetaThemeColor(theme);

  if (!button) return;

  updateToggleState(button, theme);
  if (initializedThemeButtons.has(button)) return;

  initializedThemeButtons.add(button);
  button.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    const applyTheme = () => {
      htmlElement.setAttribute('data-theme', newTheme);
      try {
        localStorage.setItem('theme', newTheme);
      } catch {}

      updateMetaThemeColor(newTheme);
      updateToggleState(button, newTheme);
    };

    // The new theme spreads from the toggle like a page visit does. Without
    // view transitions, or under reduced motion, colours fade in place.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !prefersReducedMotion) {
      setTransitionOrigin(centreOf(button), 'theme');
      document.startViewTransition(applyTheme);
      return;
    }

    htmlElement.classList.add('transition');
    setTimeout(() => {
      htmlElement.classList.remove('transition');
    }, 240);
    applyTheme();
  });
}

function flushPendingPageViews() {
  if (!window.goatcounter || typeof window.goatcounter.count !== 'function') return;

  pendingPageViews.splice(0).forEach((pageView) => {
    window.goatcounter.count(pageView);
  });
}

function initializeAnalytics() {
  if (document.documentElement.hasAttribute('data-turbo-preview')) return;

  pendingPageViews.push({
    path: window.location.pathname + window.location.search,
    title: document.title
  });

  if (window.goatcounter && typeof window.goatcounter.count === 'function') {
    flushPendingPageViews();
    return;
  }

  if (goatCounterLoadListenerAttached) return;

  const script = document.querySelector('#goatcounter-script');
  if (!script) return;

  goatCounterLoadListenerAttached = true;
  script.addEventListener('load', flushPendingPageViews, { once: true });
}

async function handleCodeCopy(event) {
  const button = event.target.closest?.('.copy-code');
  if (!button) return;

  const block = button.closest('div.highlight');
  const pre = block?.querySelector('pre');
  if (!pre) return;

  const code = pre.querySelector('code');
  const status = button.querySelector('.copy-code-status');
  const text = (code || pre).textContent.replace(/\n$/, '');

  button.classList.remove('is-copied', 'is-failed');

  try {
    await navigator.clipboard.writeText(text);
    button.classList.add('is-copied');
    button.setAttribute('aria-label', 'Code copied');
    status.textContent = 'Code copied';
  } catch {
    button.classList.add('is-failed');
    button.setAttribute('aria-label', 'Copy failed');
    status.textContent = 'Copy failed';
  }

  setTimeout(() => {
    button.classList.remove('is-copied', 'is-failed');
    button.setAttribute('aria-label', 'Copy code to clipboard');
    status.textContent = '';
  }, 1600);
}

function initializeCodeCopy() {
  if (!navigator.clipboard) return;

  document.querySelectorAll('div.highlight').forEach((block) => {
    if (block.querySelector('.copy-code')) return;

    const pre = block.querySelector('pre');
    if (!pre) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    button.setAttribute('aria-label', 'Copy code to clipboard');
    button.innerHTML = `
      <svg class="copy-code-copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="8" y="4" width="11" height="11" rx="1.5"></rect>
        <path d="M16 15v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2"></path>
      </svg>
      <svg class="copy-code-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m5 12 4 4L19 6"></path>
      </svg>
      <svg class="copy-code-failed-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18"></path>
      </svg>
      <span class="visually-hidden copy-code-status" aria-live="polite"></span>
    `;

    block.appendChild(button);
  });
}

// Turbo restores cloned bodies without their element event listeners. Delegate
// copy clicks from the persistent document so restored buttons keep working.
document.addEventListener('click', handleCodeCopy);

// A soft bloom gathers under a hovered link and trails the mouse (see
// site.css). It lives in the shell, so each rendered page gets its own.
let linkBloom = null;
let bloomedLink = null;

function initializeLinkBloom() {
  const shell = document.querySelector('.site-shell');
  if (!shell) return;

  linkBloom = shell.querySelector('.link-bloom');
  if (linkBloom) return;

  linkBloom = document.createElement('div');
  linkBloom.className = 'link-bloom';
  linkBloom.setAttribute('aria-hidden', 'true');
  shell.prepend(linkBloom);
}

function showLinkBloom(link, x, y) {
  if (!linkBloom) return;

  if (link !== bloomedLink) {
    bloomedLink = link;
    if (link) {
      const fontSize = parseFloat(getComputedStyle(link).fontSize);
      linkBloom.style.setProperty('--bloom-size', `${Math.max(fontSize * 3.6, 64)}px`);
    }
  }

  if (!link) {
    linkBloom.classList.remove('is-visible');
    return;
  }

  linkBloom.style.translate = `${x}px ${y}px`;
  if (linkBloom.classList.contains('is-visible')) return;

  // Settle at the pointer before trailing starts, so it never slides in.
  linkBloom.getBoundingClientRect();
  linkBloom.classList.add('is-visible');
}

function trackLinkBloom(event) {
  if (event.pointerType !== 'mouse') return;
  showLinkBloom(event.target.closest?.('a[href]'), event.clientX, event.clientY);
}

document.addEventListener('pointermove', trackLinkBloom, { passive: true });
document.documentElement.addEventListener('pointerleave', () => showLinkBloom(null));
// Pages restored from Turbo's cache carry the bloom as it was when they were
// left; hide it there, and keep the outgoing page's bloom for the transition.
document.addEventListener('turbo:before-render', (event) => {
  event.detail.newBody.querySelector('.link-bloom')?.classList.remove('is-visible');
});

// The next page grows out of the clicked link as a bubble. Turbo wraps the
// render in a view transition (skipped under reduced motion); visits without
// a click, such as back and forward, keep the browser's default crossfade.
let pendingTransitionOrigin = null;

function centreOf(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

// kind is 'visit' or 'theme'; site.css only sinks the old view on visits.
function setTransitionOrigin(origin, kind = 'visit') {
  const root = document.documentElement;

  if (!origin) {
    delete root.dataset.pageTransition;
    return;
  }

  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y)
  );

  root.style.setProperty('--page-transition-x', `${origin.x}px`);
  root.style.setProperty('--page-transition-y', `${origin.y}px`);
  root.style.setProperty('--page-transition-radius', `${radius}px`);
  root.dataset.pageTransition = kind;
}

function rememberTransitionOrigin(event) {
  const { originalEvent } = event.detail;

  // Keyboard activation reports no pointer position, so use the link itself.
  pendingTransitionOrigin = originalEvent.detail > 0
    ? { x: originalEvent.clientX, y: originalEvent.clientY }
    : centreOf(event.target);
}

function preparePageTransition(event) {
  setTransitionOrigin(event.detail.action === 'restore' ? null : pendingTransitionOrigin);
  pendingTransitionOrigin = null;
}

document.addEventListener('turbo:click', rememberTransitionOrigin);
document.addEventListener('turbo:visit', preparePageTransition);

// Turbo replaces the body on every visit, so the body doubles as a marker
// for whether the current render has been initialized. This keeps startup
// working even when turbo:load is missed, such as when the Turbo CDN is
// unreachable and full page loads become the norm.
let initializedBody = null;

function initializePage() {
  if (initializedBody === document.body) return;
  initializedBody = document.body;

  initializeTheme();
  initializeLinkBloom();
  initializeAnalytics();
  initializeCodeCopy();
}

document.addEventListener('turbo:load', initializePage);
initializePage();
