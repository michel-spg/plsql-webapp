/**
 * Pointer drag helpers (see Modern Web Guidance "drag-and-drop").
 * - sortable(list, opts): reorder children of a vertical list by dragging a handle; drop marker
 *   instead of shifting siblings; moveBefore() with insertBefore fallback; FLIP animation.
 * - draggableTo(item, zoneSelector, onDrop): drag an item onto one of several containers
 *   (destination via elementFromPoint).
 * Keyboard and tap alternatives are provided by the exercises themselves (buttons).
 */
const DragDrop = (() => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move = (parent, node, ref) => (parent.moveBefore ? parent.moveBefore(node, ref) : parent.insertBefore(node, ref));

  /** FLIP: animate items from their old rects to their new positions. */
  function flip(items, mutate) {
    const before = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    mutate();
    if (reduce()) return;
    items.forEach((el) => {
      const a = before.get(el), b = el.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 180, easing: 'ease-out' });
    });
  }

  /**
   * @param {HTMLElement} list container whose children are the items
   * @param {{handle: string, onChange: () => void}} opts handle selector inside each item
   */
  function sortable(list, opts) {
    let drag = null;
    list.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest(opts.handle);
      if (!handle || e.button !== 0 || drag) return;
      const item = handle.closest('li');
      drag = { item, handle, id: e.pointerId, startY: e.clientY, ref: undefined };
      handle.setPointerCapture(e.pointerId);
      item.classList.add('dragging');
      document.documentElement.classList.add('is-dragging');
      e.preventDefault();
    });
    list.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.item.style.translate = `0 ${e.clientY - drag.startY}px`;
      const items = [...list.children].filter((c) => c !== drag.item);
      const y = e.clientY;
      drag.ref = items.find((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2 > y; }) || null;
      const noop = drag.ref === drag.item.nextElementSibling;
      list.toggleAttribute('data-drop', !noop);
      if (!noop) {
        const r = drag.ref ? drag.ref.getBoundingClientRect() : list.lastElementChild.getBoundingClientRect();
        const lr = list.getBoundingClientRect();
        list.style.setProperty('--drop-y', `${drag.ref ? r.top - 3 : r.bottom + 3}px`);
        list.style.setProperty('--drop-x', `${lr.left}px`);
        list.style.setProperty('--drop-w', `${lr.width}px`);
      }
    });
    const end = (e, cancel) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { item, ref } = drag;
      list.removeAttribute('data-drop');
      document.documentElement.classList.remove('is-dragging');
      item.classList.remove('dragging');
      item.style.translate = '';
      const changed = !cancel && ref !== undefined && ref !== item.nextElementSibling;
      drag = null;
      if (changed) { flip([...list.children], () => move(list, item, ref)); opts.onChange(item); }
    };
    list.addEventListener('pointerup', (e) => end(e, false));
    list.addEventListener('pointercancel', (e) => end(e, true));
    document.addEventListener('keydown', (e) => { if (drag && e.key === 'Escape') end({ pointerId: drag.id }, true); });
  }

  /**
   * @param {HTMLElement} item draggable element (also needs a click/keyboard alternative)
   * @param {string} zoneSelector selector of drop zones
   * @param {(zone: HTMLElement) => void} onDrop
   */
  function draggableTo(item, zoneSelector, onDrop) {
    let drag = null;
    item.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      item.setPointerCapture(e.pointerId);
      document.getSelection()?.removeAllRanges();
      if (e.pointerType === 'mouse') e.preventDefault(); // no text selection while dragging
    });
    item.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      item.classList.add('dragging');
      item.style.translate = `${dx}px ${dy}px`;
      document.querySelectorAll(zoneSelector).forEach((z) => z.classList.remove('over'));
      item.style.pointerEvents = 'none';
      const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest(zoneSelector);
      item.style.pointerEvents = '';
      zone?.classList.add('over');
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasMoved = drag.moved;
      drag = null;
      item.classList.remove('dragging');
      item.style.translate = '';
      document.querySelectorAll(zoneSelector).forEach((z) => z.classList.remove('over'));
      if (!wasMoved) return;
      item.style.pointerEvents = 'none';
      const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest(zoneSelector);
      item.style.pointerEvents = '';
      item.dataset.justDragged = '1';
      setTimeout(() => delete item.dataset.justDragged, 0);
      if (zone) onDrop(zone);
    };
    item.addEventListener('pointerup', end);
    item.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) { drag = null; item.classList.remove('dragging'); item.style.translate = ''; } });
  }

  return { sortable, draggableTo, flip, move };
})();
