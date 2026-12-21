// input.js - Hotspot layout, hit testing, and keyboard/click input wiring.

import { LAYOUT } from './room.js';

const HOTSPOTS = (function build() {
  const g = LAYOUT.gongs || [];
  const gongs = g.map((gong, i) => ({
    id: 'gong' + i,
    label: 'Gong ' + (i + 1),
    x: gong.x,
    y: gong.y,
    r: gong.r,
  }));

  return [
    { id: 'batik', label: 'Batik', x: LAYOUT.batik.x, y: LAYOUT.batik.y, w: LAYOUT.batik.w, h: LAYOUT.batik.h },
    { id: 'chest', label: 'Chest', x: LAYOUT.chest.x, y: LAYOUT.chest.y, w: LAYOUT.chest.w, h: LAYOUT.chest.h },
    ...gongs,
    { id: 'door', label: 'Door', x: LAYOUT.door.x, y: LAYOUT.door.y, w: LAYOUT.door.w, h: LAYOUT.door.h },
    { id: 'screen', label: 'Screen', x: LAYOUT.screen.x, y: LAYOUT.screen.y, w: LAYOUT.screen.w, h: LAYOUT.screen.h },
    { id: 'window', label: 'Window', x: LAYOUT.window.x, y: LAYOUT.window.y, w: LAYOUT.window.w, h: LAYOUT.window.h },
    { id: 'lamp', label: 'Lamp', x: LAYOUT.lamp.x, y: LAYOUT.lamp.y, r: 26 },
    { id: 'cat', label: 'Cat', x: LAYOUT.cat.x, y: LAYOUT.cat.y, r: 26 },
    { id: 'shelf', label: 'Shelf', x: LAYOUT.shelf.x, y: LAYOUT.shelf.y, w: LAYOUT.shelf.w, h: LAYOUT.shelf.h },
    { id: 'flask', label: 'Flask', x: LAYOUT.flask.x, y: LAYOUT.flask.y, r: 24 },
  ];
})();

function hitTest(x, y) {
  for (const h of HOTSPOTS) {
    if (h.r != null) {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h.id;
    } else {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
    }
  }
  return null;
}

function attachInput(canvas, handlers) {
  const h = handlers || {};
  const focusableIds = HOTSPOTS.map((s) => s.id);
  let focusIndex = -1;

  function onFocus() {
    if (typeof h.onFocus === 'function') h.onFocus(null);
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (typeof h.onClick === 'function') h.onClick(x, y);
  });

  canvas.addEventListener('keydown', (e) => {
    const key = e.key;
    const handled = dispatchKey(key);
    if (handled) e.preventDefault();
  });

  function dispatchKey(key) {
    switch (key) {
      case 'Tab': {
        focusIndex = (focusIndex + 1 + focusableIds.length) % focusableIds.length;
        if (typeof h.onFocus === 'function') h.onFocus(focusableIds[focusIndex]);
        return true;
      }
      case 'ArrowRight': {
        focusIndex = (focusIndex + 1 + focusableIds.length) % focusableIds.length;
        if (typeof h.onFocus === 'function') h.onFocus(focusableIds[focusIndex]);
        return true;
      }
      case 'ArrowLeft': {
        focusIndex = (focusIndex - 1 + focusableIds.length) % focusableIds.length;
        if (typeof h.onFocus === 'function') h.onFocus(focusableIds[focusIndex]);
        return true;
      }
      case 'ArrowDown': {
        focusIndex = (focusIndex + 1 + focusableIds.length) % focusableIds.length;
        if (typeof h.onFocus === 'function') h.onFocus(focusableIds[focusIndex]);
        return true;
      }
      case 'ArrowUp': {
        focusIndex = (focusIndex - 1 + focusableIds.length) % focusableIds.length;
        if (typeof h.onFocus === 'function') h.onFocus(focusableIds[focusIndex]);
        return true;
      }
      case 'Enter':
      case ' ': {
        if (focusIndex >= 0 && typeof h.onClick === 'function') {
          const id = focusableIds[focusIndex];
          const spot = HOTSPOTS.find((s) => s.id === id);
          const cx = spot.r != null ? spot.x : spot.x + spot.w / 2;
          const cy = spot.r != null ? spot.y : spot.y + spot.h / 2;
          h.onClick(cx, cy);
        }
        return true;
      }
      default: {
        const k = key.length === 1 ? key.toLowerCase() : '';
        if (/[0-9]/.test(k) || 'hpm'.includes(k) || key === 'Escape') {
          if (typeof h.onKey === 'function') h.onKey(key);
          return true;
        }
        return false;
      }
    }
  }

  return {
    hotspots: HOTSPOTS,
    hitTest,
    focusIndex() {
      return focusIndex;
    },
    setFocus(i) {
      focusIndex = i;
    },
  };
}

export { HOTSPOTS, hitTest, attachInput };
