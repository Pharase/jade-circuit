// Update a part of the page to new HTML without throwing away the buttons that are already there.
// At high speed the screen redraws many times a second; replacing a button between the moment you
// press it and the moment you lift your finger loses the tap. morph() keeps each element that is
// still there and only changes its text and attributes, so a press always lands.
export function morph(el, html) {
  if (!el) return;
  if (el._html === html) return;
  el._html = html;
  if (typeof document === 'undefined' || !document.createElement || !el.childNodes) { el.innerHTML = html; return; }
  const tpl = document.createElement('template');
  if (!('content' in tpl)) { el.innerHTML = html; return; }
  tpl.innerHTML = html;
  sync(el, tpl.content);
}
function sync(to, from) {
  const a = [...to.childNodes], b = [...from.childNodes];
  for (let i = 0; i < b.length; i++) {
    const n = b[i], o = a[i];
    if (!o) { to.appendChild(n.cloneNode(true)); continue; }
    if (o.nodeType !== n.nodeType || (o.nodeType === 1 && o.tagName !== n.tagName)) { to.replaceChild(n.cloneNode(true), o); continue; }
    if (o.nodeType === 3 || o.nodeType === 8) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; continue; }
    // same element: bring its attributes in line, then its children
    for (const at of [...o.attributes]) if (!n.hasAttribute(at.name)) o.removeAttribute(at.name);
    for (const at of [...n.attributes]) if (o.getAttribute(at.name) !== at.value) o.setAttribute(at.name, at.value);
    if ('disabled' in o) o.disabled = n.hasAttribute('disabled');
    if (o.tagName === 'INPUT' || o.tagName === 'TEXTAREA' || o.tagName === 'SELECT') continue;
    sync(o, n);
  }
  for (let i = a.length - 1; i >= b.length; i--) to.removeChild(a[i]);
}
