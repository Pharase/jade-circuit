// Pages instead of scrolling. A list is cut into pages that fit its box, with ‹ 1/3 › buttons.
//   setList(id, items, empty): give the list (HTML strings) for the element with that id
//   fit(box, ids): shrink the page sizes of those lists until the box no longer overflows
//   turn(id, d): next or previous page
const P = {};
const $ = id => document.getElementById(id);

export function setList(id, items, empty = '', max = 999) {
  const p = (P[id] ||= { page: 0, size: max });
  p.items = items; p.empty = empty; p.max = max;
  if (p.size > max) p.size = max;
  draw(id);
}
export function draw(id) {
  const p = P[id], el = $(id);
  if (!p || !el) return;
  const n = p.items.length, size = Math.max(1, p.size), pages = Math.max(1, Math.ceil(n / size));
  p.page = Math.min(Math.max(0, p.page), pages - 1);
  const slice = p.items.slice(p.page * size, (p.page + 1) * size);
  el.innerHTML = (n ? slice.join('') : p.empty) + (pages > 1
    ? '<div class="pager"><button data-pg="' + id + '" data-d="-1"' + (p.page ? '' : ' disabled') + '>‹</button><span>' + (p.page + 1) + ' / ' + pages + '</span><button data-pg="' + id + '" data-d="1"' + (p.page < pages - 1 ? '' : ' disabled') + '>›</button></div>'
    : '');
}
const over = box => box.scrollHeight > box.clientHeight + 1;
export function fit(box, ids) {
  if (!box || !box.clientHeight) return;
  box.classList.remove('squeeze');
  for (const id of ids) if (P[id]) { P[id].size = P[id].max || 999; draw(id); }
  let guard = 80;
  while (over(box) && guard--) {
    const shown = id => Math.min(P[id].size, P[id].items.length);
    const c = ids.filter(id => P[id] && shown(id) > 1).sort((a, b) => shown(b) - shown(a))[0];
    if (!c) break;
    P[c].size = shown(c) - 1;
    draw(c);
  }
  // last resort for long text: smaller type, never a scrollbar
  if (over(box)) box.classList.add('squeeze');
}
export function first(id) { if (P[id]) P[id].page = 0; }
export function turn(id, d) { if (P[id]) { P[id].page += d; draw(id); } }
