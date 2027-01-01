/* Campaign page screen browser: folder tree on the left, one screen on the right.
   Without this script the page still works: every card and screen is shown in
   full, and the tree is a list of links to them. */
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
  function follow() {
    const i = find(location.hash);
    if (i >= 0) { show(i, false); view.scrollIntoView({ block: 'start' }); }
  }
  addEventListener('hashchange', follow);

  bar.hidden = false;
  root.classList.add('is-on');
  show(0, false);
  if (location.hash) follow();
})();
