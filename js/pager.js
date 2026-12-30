// Pages instead of scrolling. A list is cut into pages that fit its box, with ‹ 1/3 › buttons.
//   setList(id, items, empty): give the list (HTML strings) for the element with that id
//   fit(box, ids): shrink the page sizes of those lists until the box no longer overflows
//   turn(id, d): next or previous page
import { morph } from './morph.js';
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
  morph(el, (n ? slice.join('') : p.empty) + (pages > 1
    ? '<div class="pager"><button data-pg="' + id + '" data-d="-1"' + (p.page ? '' : ' disabled') + '>‹</button><span>' + (p.page + 1) + ' / ' + pages + '</span><button data-pg="' + id + '" data-d="1"' + (p.page < pages - 1 ? '' : ' disabled') + '>›</button></div>'
    : ''));
}
const over = box => box.scrollHeight > box.clientHeight + 1;
// Text that is still too big after paging shrinks step by step (to 60% at most), never a scrollbar
const TEXT = 'p,small,span,b,strong,button,h3,h4,li,label,em,select,input,.art,.it,.st';
function unshrink(box) { box.querySelectorAll?.('[data-fs]').forEach(el => { el.style.fontSize = ''; delete el.dataset.fs; }); }
function shrink(box) {
  const els = [...(box.querySelectorAll?.(TEXT) || [])];
  for (const el of els) el.dataset.fs = parseFloat(getComputedStyle(el).fontSize) || 16;
  for (let k = 0.94; over(box) && k >= 0.6; k -= 0.06) for (const el of els) el.style.fontSize = (el.dataset.fs * k).toFixed(1) + 'px';
}
// One line of text that is too wide for its box shrinks until it fits
export function fitLine(el, min = 9) {
  if (!el || !el.clientWidth) return;
  el.style.fontSize = '';
  let fs = parseFloat(getComputedStyle(el).fontSize) || 16;
  while ((el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && fs > min) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
}
export function fit(box, ids) {
  if (!box || !box.clientHeight) return;
  box.classList.remove('squeeze'); unshrink(box);
  // keep the page the player turned to: remember the first item shown, and find it again after refitting
  const at = {};
  for (const id of ids) if (P[id]) { at[id] = P[id].page * Math.max(1, P[id].size); P[id].size = P[id].max || 999; draw(id); }
  let guard = 80;
  while (over(box) && guard--) {
    const shown = id => Math.min(P[id].size, P[id].items.length);
    const c = ids.filter(id => P[id] && shown(id) > 1).sort((a, b) => shown(b) - shown(a))[0];
    if (!c) break;
    P[c].size = shown(c) - 1;
    draw(c);
  }
  for (const id of ids) if (P[id] && at[id] != null) { const pg = Math.floor(at[id] / Math.max(1, P[id].size)); if (pg !== P[id].page) { P[id].page = pg; draw(id); } }
  // last resort for long text: smaller type, never a scrollbar
  if (over(box)) shrink(box);
}
export function first(id) { if (P[id]) P[id].page = 0; }
export function turn(id, d) { if (P[id]) { P[id].page += d; draw(id); } }
