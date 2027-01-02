/* Campaign page: three tabs, and the screen browser inside "Real trades"
   (trades on the left, one screen on the right).
   Without this script the page still works: every section, card and screen is
   shown in full, and the tabs and the tree are lists of links to them. */
(function () {
  'use strict';
  const root = document.querySelector('.cmp-browser');
  if (!root) return;

  const shots = [...root.querySelectorAll('.cmp-shot')];
  const links = new Map([...root.querySelectorAll('.cmp-tree a')].map(a => [a.hash.slice(1), a]));
  const tree  = root.querySelector('.cmp-tree');
  const view  = root.querySelector('.cmp-view');
  const bar   = root.querySelector('.cmp-controls');
  const count = bar.querySelector('.cmp-count');
  const [prev, next] = bar.querySelectorAll('button');
  let at = -1;

  /* ── Tabs ── */
  const bars   = document.querySelector('.cmp-tabs');
  const tabs   = [...bars.querySelectorAll('a')];
  const panels = tabs.map(t => document.getElementById(t.hash.slice(1)));

  function open(n) {
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', String(i === n));
      t.tabIndex = i === n ? 0 : -1;
      panels[i].hidden = i !== n;
    });
    if (panels[n].contains(root)) show(at, false);   // the tree can only be measured while visible
  }
  function pick(n) {
    if (tabs[n].getAttribute('aria-selected') === 'true') return;
    open(n);
    history.pushState(null, '', tabs[n].hash);
    toStart(n);
  }
  /* Scrolled past the tabs: begin the new section at its top. Otherwise the page stays still. */
  function toStart(n, always) {
    const edge = bars.getBoundingClientRect().bottom;
    if (always || panels[n].getBoundingClientRect().top < edge) panels[n].scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  bars.addEventListener('click', e => {
    const n = tabs.indexOf(e.target.closest('a'));
    if (n < 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    pick(n);
  });
  bars.addEventListener('keydown', e => {
    const now = tabs.indexOf(document.activeElement), last = tabs.length - 1;
    if (now < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = { ArrowLeft: now ? now - 1 : last, ArrowRight: now < last ? now + 1 : 0, Home: 0, End: last, ' ': now }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    tabs[n].focus({ preventScroll: true });
    pick(n);
  });

  /* A link can name one screen or a whole trade (its first screen). */
  function find(hash) {
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!el || !view.contains(el)) return -1;
    return shots.indexOf(el.matches('.cmp-shot') ? el : el.querySelector('.cmp-shot'));
  }

  function show(i, remember) {
    if (i < 0 || i >= shots.length) return;
    at = i;
    const shot = shots[i];
    const card = shot.closest('.cmp-card');
    root.querySelectorAll('.is-current').forEach(el => el.classList.remove('is-current'));
    shot.classList.add('is-current');
    card.classList.add('is-current');

    tree.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'));
    const link = links.get(shot.id);
    link.setAttribute('aria-current', 'true');
    tree.querySelectorAll('details').forEach(d => { d.open = d.contains(link); });
    /* Keep the chosen file visible inside the tree without moving the page. */
    const t = tree.getBoundingClientRect(), l = link.getBoundingClientRect();
    if (l.top < t.top || l.bottom > t.bottom) tree.scrollTop += l.top - t.top - t.height / 3;

    const own = [...card.querySelectorAll('.cmp-shot')];
    count.textContent = `${own.indexOf(shot) + 1} of ${own.length}`;
    prev.disabled = i === 0;
    next.disabled = i === shots.length - 1;
    if (remember) history.replaceState(null, '', '#' + shot.id);
  }

  function reveal() {
    const top = view.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.5) view.scrollIntoView({ block: 'start' });
  }

  tree.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(find(a.hash), true);
    reveal();
  });
  prev.addEventListener('click', () => show(at - 1, true));
  next.addEventListener('click', () => show(at + 1, true));
  root.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); show(at - 1, true); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1, true); }
  });
  /* The address names a tab, a trade or one screen. Anything else opens the first tab. */
  function follow(first) {
    const n = tabs.findIndex(t => t.hash === location.hash);
    const i = location.hash ? find(location.hash) : -1;
    if (i >= 0) {
      open(panels.findIndex(p => p.contains(root)));
      show(i, false);
      view.scrollIntoView({ block: 'start', behavior: 'instant' });
    } else {
      open(Math.max(n, 0));
      if (n >= 0) toStart(n, first);
    }
  }
  addEventListener('popstate', () => follow(false));   // Back, Forward and links within the page

  bar.hidden = false;
  root.classList.add('is-on');
  bars.setAttribute('role', 'tablist');
  tabs.forEach((t, i) => {
    t.id = 'tab-' + panels[i].id;
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', t.id);
  });
  panels[0].parentElement.classList.add('is-tabbed');
  show(0, false);
  follow(true);
})();
