/* Interaction layer: native page transitions, damped springs, illustrated stickers.
   Plain JavaScript. No framework, network service, or runtime dependencies. */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const enabled = () => !reduced.matches && !document.documentElement.classList.contains('no-motion');
  const activeAnimations = new Set();
  const announce = text => { $('#view-status').textContent = text; };
  function animate(node, frames, options) {
    if (!enabled() || !node.animate) return null;
    const animation = node.animate(frames, options);
    activeAnimations.add(animation);
    animation.finished.catch(() => {}).finally(() => activeAnimations.delete(animation));
    return animation;
  }

  /* Snapshot only the changing content. The dock, header, and desk stay put. */
  let liveTransition = null, transitionSequence = 0, settled = Promise.resolve();
  function transition(update) {
    const token = ++transitionSequence;
    const previous = liveTransition;
    previous?.skipTransition();
    const apply = () => {
      if (token !== transitionSequence) return;
      if (!enabled() || !document.startViewTransition) {
        update();
        const view = $('.view:not([hidden])');
        const arrival = view && animate(view,
          [{ opacity: .55, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 540, easing: 'cubic-bezier(.16,1,.3,1)' });
        settled = arrival ? arrival.finished.catch(() => {}) : Promise.resolve();
        document.documentElement.dataset.fluidTransition = 'idle';
        return;
      }
      document.documentElement.dataset.fluidTransition = 'running';
      try {
        const current = document.startViewTransition(() => { if (token === transitionSequence) update(); });
        liveTransition = current;
        current.ready.catch(() => {});
        settled = current.finished.catch(() => {}).finally(() => {
          if (token === transitionSequence) {
            liveTransition = null;
            document.documentElement.dataset.fluidTransition = 'idle';
          }
        });
      } catch {
        update(); document.documentElement.dataset.fluidTransition = 'idle';
      }
    };
    if (previous) previous.updateCallbackDone.catch(() => {}).then(apply);
    else apply();
  }
  function filter(update) {
    liveTransition?.skipTransition();
    const old = new Map($$('.project-card').map(node => [node.dataset.project, node.getBoundingClientRect()]));
    update();
    const animations = $$('.project-card').map((node, index) => {
      const before = old.get(node.dataset.project), after = node.getBoundingClientRect();
      const finalTransform = getComputedStyle(node).transform;
      return animate(node, before
        ? [{ transform: 'translate(' + (before.x - after.x) + 'px,' + (before.y - after.y) + 'px) ' + finalTransform, opacity: .7 }, { transform: finalTransform, opacity: 1 }]
        : [{ transform: 'translateY(19px) ' + finalTransform, opacity: .15 }, { transform: finalTransform, opacity: 1 }],
        { duration: 630, delay: before ? 0 : index * 35, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
    settled = Promise.allSettled(animations.filter(Boolean).map(animation => animation.finished));
  }
  window.PortfolioFluid = { transition, filter, isMotionEnabled: enabled, whenSettled: () => settled };

  /* One requestAnimationFrame loop, active only while a spring is moving. */
  const pocket = $('#pocket-device'), pocketArea = $('.pocket-area'), dock = $('.desktop-dock');
  const spring = (value = 0) => ({ value, target: value, velocity: 0 });
  const hero = { x: spring(), y: spring(), rx: spring(), ry: spring(), roll: spring() };
  const icons = $$('.dock-item', dock).map(node => ({ node, spring: spring(1) }));
  let springFrame = 0, lastTime = 0, heroGrab = null;
  function renderSprings() {
    pocket.style.setProperty('--pocket-x', hero.x.value.toFixed(3) + 'px');
    pocket.style.setProperty('--pocket-y', hero.y.value.toFixed(3) + 'px');
    pocket.style.setProperty('--pocket-rx', hero.rx.value.toFixed(3) + 'deg');
    pocket.style.setProperty('--pocket-ry', hero.ry.value.toFixed(3) + 'deg');
    pocket.style.setProperty('--pocket-roll', hero.roll.value.toFixed(3) + 'deg');
    icons.forEach(item => item.node.style.setProperty('--dock-zoom', item.spring.value.toFixed(4)));
  }
  function tick(time) {
    const dt = lastTime ? clamp((time - lastTime) / 16.667, .5, 2) : 1; lastTime = time;
    let moving = false;
    [...Object.values(hero), ...icons.map(item => item.spring)].forEach(item => {
      item.velocity = (item.velocity + (item.target - item.value) * .12 * dt) * Math.pow(.72, dt);
      item.value += item.velocity * dt;
      if (Math.abs(item.target - item.value) + Math.abs(item.velocity) > .001) moving = true;
      else { item.value = item.target; item.velocity = 0; }
    });
    renderSprings();
    if (moving && enabled() && !document.hidden) springFrame = requestAnimationFrame(tick);
    else { springFrame = 0; lastTime = 0; }
  }
  function wake() {
    if (enabled() && !springFrame && !document.hidden) springFrame = requestAnimationFrame(tick);
  }
  function resetHero() { Object.values(hero).forEach(item => { item.target = 0; }); wake(); }
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  pocketArea.addEventListener('pointermove', event => {
    if (!enabled() || !finePointer.matches || event.pointerType === 'touch') return;
    if (event.target.closest('button')) {
      Object.values(hero).forEach(item => { item.target = item.value; item.velocity = 0; });
      return;
    }
    const box = pocketArea.getBoundingClientRect();
    const dx = clamp((event.clientX - box.x) / box.width - .5, -.5, .5);
    const dy = clamp((event.clientY - box.y) / box.height - .5, -.5, .5);
    hero.x.target = dx * 12; hero.y.target = dy * 8;
    hero.rx.target = -dy * 10; hero.ry.target = dx * 15; hero.roll.target = dx * 4;
    if (heroGrab) {
      hero.ry.target = clamp((event.clientX - heroGrab.x) / 6, -18, 18);
      hero.rx.target = clamp(-(event.clientY - heroGrab.y) / 8, -12, 12);
      hero.roll.target = clamp((event.clientX - heroGrab.x) / 13, -9, 9);
    }
    wake();
  });
  pocketArea.addEventListener('pointerleave', () => { if (!heroGrab) resetHero(); });
  pocketArea.addEventListener('pointerdown', event => {
    if (!enabled() || event.pointerType === 'touch' || event.button !== 0 || event.target.closest('button')) return;
    heroGrab = { x: event.clientX, y: event.clientY };
    pocketArea.setPointerCapture(event.pointerId);
  });
  const releaseHero = () => { heroGrab = null; resetHero(); };
  pocketArea.addEventListener('pointerup', releaseHero);
  pocketArea.addEventListener('pointercancel', releaseHero);
  dock.addEventListener('pointermove', event => {
    if (!enabled() || !finePointer.matches || event.pointerType === 'touch') return;
    icons.forEach(item => {
      const box = item.node.getBoundingClientRect(), distance = event.clientX - box.x - box.width / 2;
      item.spring.target = 1 + Math.exp(-(distance * distance) / (2 * 62 * 62)) * .34;
    }); wake();
  });
  function resetDock() { icons.forEach(item => { item.spring.target = 1; }); wake(); }
  dock.addEventListener('pointerleave', resetDock);
  icons.forEach(item => {
    item.node.addEventListener('focus', () => { if (enabled()) { item.spring.target = 1.14; wake(); } });
    item.node.addEventListener('blur', resetDock);
  });
  window.addEventListener('portfolio:viewchange', () => { resetHero(); resetDock(); });

  /* Shared sticker engine: one desk across pages, plus a large local canvas. */
  const kinds = ['flower', 'coffee', 'cat', 'star', 'code', 'heart', 'plant'];
  let nextId = 0;
  const artPath = kind => 'assets/stickers/' + kind + '.svg';
  function stickerImage(kind) {
    const image = document.createElement('img'); image.src = artPath(kind); image.alt = ''; image.draggable = false; return image;
  }
  class StickerCanvas {
    constructor(host, { desk = false, max = 16, key = null } = {}) {
      this.host = host; this.desk = desk; this.max = max; this.key = key; this.items = []; this.history = []; this.changed = () => {};
      if (key) {
        try {
          const saved = JSON.parse(localStorage.getItem(key) || '[]');
          if (Array.isArray(saved)) this.items = saved.slice(0, max).filter(item =>
            kinds.includes(item.kind) && [item.x, item.y, item.angle].every(Number.isFinite)
          ).map(item => ({ id: ++nextId, kind: item.kind, x: clamp(item.x, 0, 100), y: clamp(item.y, 0, 100), angle: clamp(item.angle, -45, 45) }));
        } catch { /* A fresh desk is fine when storage is unavailable. */ }
      }
      this.redraw(false);
    }
    checkpoint() { this.history.push(this.items.map(item => ({ ...item }))); if (this.history.length > 30) this.history.shift(); }
    save() {
      if (this.key) { try { localStorage.setItem(this.key, JSON.stringify(this.items)); } catch {} }
      this.changed();
    }
    constrain(item, node) {
      const bounds = this.host.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const mx = Math.min(40, (node.offsetWidth / 2 + 7) / bounds.width * 100);
      const my = Math.min(40, (node.offsetHeight / 2 + 7) / bounds.height * 100);
      item.x = clamp(item.x, mx, 100 - mx); item.y = clamp(item.y, my, 100 - my);
    }
    position(item, node) {
      this.constrain(item, node);
      node.style.left = item.x + '%'; node.style.top = item.y + '%';
      node.style.setProperty('--sticker-angle', item.angle + 'deg');
      node.dataset.x = item.x; node.dataset.y = item.y;
    }
    nodeFor(item, pop = true) {
      const node = document.createElement('button');
      node.className = this.desk ? 'desk-sticker' : 'placed-sticker illustrated-sticker';
      node.dataset.kind = item.kind; node.dataset.id = item.id;
      node.setAttribute('aria-label', item.kind + ' sticker. Drag or use arrow keys to move. R rotates. Delete removes.');
      node.title = 'Drag me · Arrows to move · R to turn · Delete to remove';
      node.append(stickerImage(item.kind)); this.host.append(node); this.position(item, node);
      const end = 'translate(-50%,-50%) rotate(' + item.angle + 'deg)';
      if (pop) animate(node, [
        { transform: end + ' scale(.5)', opacity: 0 },
        { transform: end + ' scale(1.13)', opacity: 1, offset: .65 },
        { transform: end + ' scale(1)', opacity: 1 }
      ], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
      let drag = null;
      node.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        event.preventDefault(); node.getAnimations().forEach(animation => animation.cancel());
        node.focus({ preventScroll: true }); node.setPointerCapture(event.pointerId);
        drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, startX: item.x, startY: item.y, angle: item.angle, lastX: event.clientX, lastY: event.clientY, time: performance.now(), vx: 0, vy: 0, moved: false };
        node.classList.add('is-dragging');
      });
      node.addEventListener('pointermove', event => {
        if (!drag || event.pointerId !== drag.pointer) return;
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 3) return;
        if (!drag.moved) { this.checkpoint(); drag.moved = true; }
        const bounds = this.host.getBoundingClientRect(), now = performance.now(), dt = Math.max(8, now - drag.time);
        drag.vx = (event.clientX - drag.lastX) / dt; drag.vy = (event.clientY - drag.lastY) / dt;
        drag.lastX = event.clientX; drag.lastY = event.clientY; drag.time = now;
        item.x = drag.startX + dx / bounds.width * 100; item.y = drag.startY + dy / bounds.height * 100;
        this.position(item, node);
        const lean = enabled() ? clamp(drag.vx * 4, -12, 12) : 0;
        node.style.setProperty('--sticker-angle', (drag.angle + lean) + 'deg');
      });
      const drop = event => {
        if (!drag || event.pointerId !== drag.pointer) return;
        const state = drag; drag = null; node.classList.remove('is-dragging');
        if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
        if (!state.moved) return;
        const bounds = this.host.getBoundingClientRect(), oldX = item.x, oldY = item.y;
        const recent = performance.now() - state.time < 100;
        const vx = recent && enabled() ? clamp(state.vx, -1.2, 1.2) : 0;
        const vy = recent && enabled() ? clamp(state.vy, -1.2, 1.2) : 0;
        item.x += vx * 65 / bounds.width * 100; item.y += vy * 65 / bounds.height * 100;
        item.angle = clamp(state.angle + vx * 5, -35, 35); this.position(item, node);
        const end = 'translate(-50%,-50%) rotate(' + item.angle + 'deg)';
        animate(node, [
          { transform: 'translate(calc(-50% + ' + ((oldX - item.x) / 100 * bounds.width) + 'px),calc(-50% + ' + ((oldY - item.y) / 100 * bounds.height) + 'px)) rotate(' + (state.angle + vx * 4) + 'deg) scale(1.04)' },
          { transform: end + ' scale(1)' }
        ], { duration: 660, easing: 'cubic-bezier(.2,1.3,.36,1)' });
        this.save();
      };
      node.addEventListener('pointerup', drop); node.addEventListener('pointercancel', drop);
      node.addEventListener('lostpointercapture', drop);
      node.addEventListener('keydown', event => {
        if (['Delete', 'Backspace'].includes(event.key)) {
          event.preventDefault(); this.checkpoint(); this.items = this.items.filter(record => record !== item);
          node.remove(); this.save(); announce('Removed ' + item.kind + ' sticker.');
          (this.desk ? $('#sticker-open') : $('[data-sticker="' + item.kind + '"]'))?.focus(); return;
        }
        const offset = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[event.key];
        if (offset || event.key.toLowerCase() === 'r') {
          event.preventDefault(); this.checkpoint();
          if (offset) { item.x += offset[0] * (event.shiftKey ? 3 : 1); item.y += offset[1] * (event.shiftKey ? 3 : 1); }
          else item.angle = item.angle >= 30 ? -30 : item.angle + 10;
          this.position(item, node); this.save();
        }
      });
      return node;
    }
    redraw(pop = false) {
      $$('.desk-sticker,.illustrated-sticker', this.host).forEach(node => node.remove());
      this.items.forEach(item => this.nodeFor(item, pop));
    }
    add(kind, x, y, focus = false) {
      if (!kinds.includes(kind)) return;
      if (this.items.length >= this.max) { announce('The canvas is full. Remove a sticker or clear it to start again.'); return; }
      this.checkpoint();
      const index = this.items.length;
      const item = { id: ++nextId, kind, x: x ?? (this.desk ? 58 + (index * 17 % 28) : 25 + (index * 23 % 55)), y: y ?? (this.desk ? 26 + (index * 19 % 45) : 24 + (index * 19 % 52)), angle: index * 13 % 25 - 12 };
      this.items.push(item); const node = this.nodeFor(item); this.save();
      if (focus) node.focus({ preventScroll: true });
      announce('Added ' + kind + ' sticker. Drag it anywhere in this space.');
      return node;
    }
    clear() { if (!this.items.length) return; this.checkpoint(); this.items = []; this.redraw(); this.save(); announce('A clean canvas. Make it yours again.'); }
    undo() { if (!this.history.length) return; this.items = this.history.pop(); this.redraw(); this.save(); announce('Undid the last sticker change.'); }
    resize() { this.items.forEach(item => { const node = $('[data-id="' + item.id + '"]', this.host); if (node) this.position(item, node); }); }
  }
  const desk = new StickerCanvas($('#desk-stickers'), { desk: true, max: 24, key: 'portfolio-desk-stickers-v1' });
  const board = new StickerCanvas($('#sticker-board'), { max: 16 });
  function updateDrawer() {
    $('#sticker-count').textContent = desk.items.length + ' / 24';
    $('#sticker-undo').disabled = !desk.history.length; $('#sticker-clear').disabled = !desk.items.length;
  }
  desk.changed = updateDrawer; updateDrawer();
  const tray = $('#sticker-tray'), launcher = $('#sticker-open');
  let traySequence = 0;
  function openTray(keyboard = false) {
    ++traySequence; tray.hidden = false; launcher.setAttribute('aria-expanded', 'true');
    animate(tray, [{ opacity: 0, transform: 'translateY(15px) rotate(2deg) scale(.93)' }, { opacity: 1, transform: 'none' }],
      { duration: 440, easing: 'cubic-bezier(.16,1.15,.3,1)' });
    if (keyboard) $('#desk-sticker-palette button')?.focus();
  }
  function closeTray(focus = false) {
    if (tray.hidden) return;
    const token = ++traySequence; launcher.setAttribute('aria-expanded', 'false');
    const leaving = animate(tray, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(9px) scale(.97)' }], { duration: 150, easing: 'ease-out' });
    const finish = () => { if (token === traySequence) tray.hidden = true; };
    if (leaving) leaving.finished.then(finish, finish); else finish();
    if (focus) launcher.focus();
  }
  launcher.addEventListener('click', event => { if (tray.hidden) openTray(event.detail === 0); else closeTray(); });
  $('#sticker-close').addEventListener('click', () => closeTray(true));
  $('#sticker-clear').addEventListener('click', () => desk.clear());
  $('#sticker-undo').addEventListener('click', () => desk.undo());
  $('#reset-stickers').addEventListener('click', () => board.clear());
  document.addEventListener('pointerdown', event => {
    if (!tray.hidden && !tray.contains(event.target) && !launcher.contains(event.target)) closeTray(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !tray.hidden && !$('dialog[open]')) { event.preventDefault(); closeTray(true); }
  });
  function containsPoint(node, x, y) {
    if (node.hidden || node.classList.contains('is-placing') || !node.getClientRects().length) return false;
    const box = node.getBoundingClientRect(); return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  }
  function fillPalette(host, canvas, local = false) {
    host.replaceChildren();
    kinds.forEach(kind => {
      const button = document.createElement('button'); button.className = local ? '' : 'sticker-choice';
      button.setAttribute('aria-label', 'Add ' + kind + ' sticker'); button.title = kind + ' — click or drag';
      if (local) button.dataset.sticker = kind; else button.dataset.deskSticker = kind;
      button.append(stickerImage(kind)); host.append(button);
      let gesture = null, suppressClick = false;
      const cleanGhost = () => {
        $('.sticker-ghost')?.remove(); document.body.classList.remove('is-sticker-dragging');
        if (tray.classList.contains('is-placing')) {
          ++traySequence; tray.hidden = true; tray.classList.remove('is-placing'); launcher.setAttribute('aria-expanded', 'false');
        }
      };
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        suppressClick = false; gesture = { pointer: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener('pointermove', event => {
        if (!gesture || event.pointerId !== gesture.pointer) return;
        if (!gesture.moving && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 6) return;
        event.preventDefault();
        if (!gesture.moving) {
          gesture.moving = true; const ghost = document.createElement('div'); ghost.className = 'sticker-ghost'; ghost.append(stickerImage(kind));
          document.body.append(ghost); document.body.classList.add('is-sticker-dragging');
          if (!local) tray.classList.add('is-placing');
        }
        const ghost = $('.sticker-ghost');
        const size = innerWidth < 480 ? 82 : 96;
        ghost.style.transform = 'translate3d(' + (event.clientX - size / 2) + 'px,' + (event.clientY - size / 2) + 'px,0) rotate(-8deg)';
      });
      button.addEventListener('pointerup', event => {
        if (!gesture || event.pointerId !== gesture.pointer) return;
        const moving = gesture.moving; gesture = null;
        if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
        cleanGhost();
        if (!moving) return;
        suppressClick = true;
        const target = local && containsPoint(board.host, event.clientX, event.clientY) ? board : desk;
        if (containsPoint(target.host, event.clientX, event.clientY) && !containsPoint(tray, event.clientX, event.clientY)) {
          const bounds = target.host.getBoundingClientRect();
          target.add(kind, (event.clientX - bounds.left) / bounds.width * 100, (event.clientY - bounds.top) / bounds.height * 100);
        }
      });
      button.addEventListener('pointercancel', () => { gesture = null; suppressClick = true; cleanGhost(); });
      button.addEventListener('click', event => {
        if (suppressClick && event.detail !== 0) { suppressClick = false; return; }
        suppressClick = false;
        canvas.add(kind, undefined, undefined, event.detail === 0);
      });
    });
    if (local) { const note = document.createElement('span'); note.textContent = 'drag one out. make this little corner yours.'; host.append(note); }
  }
  fillPalette($('#desk-sticker-palette'), desk);
  fillPalette($('.sticker-palette'), board, true);
  window.PortfolioStickers = { open: openTray, close: closeTray, desk, board, kinds };
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => { desk.resize(); board.resize(); });
  });
  window.addEventListener('portfolio:viewchange', () => { desk.resize(); board.resize(); });

  function finishMotion() {
    if (enabled()) return;
    liveTransition?.skipTransition(); liveTransition = null;
    document.documentElement.dataset.fluidTransition = 'idle';
    activeAnimations.forEach(animation => { try { animation.finish(); } catch { animation.cancel(); } });
    cancelAnimationFrame(springFrame); springFrame = 0; lastTime = 0;
    Object.values(hero).forEach(item => { item.value = item.target = item.velocity = 0; });
    icons.forEach(item => { item.spring.value = item.spring.target = 1; item.spring.velocity = 0; });
    renderSprings();
  }
  window.addEventListener('portfolio:motionchange', finishMotion);
  reduced.addEventListener('change', finishMotion);
  document.addEventListener('visibilitychange', () => {
    pocket.style.animationPlayState = document.hidden ? 'paused' : 'running';
    if (document.hidden) { cancelAnimationFrame(springFrame); springFrame = 0; lastTime = 0; } else wake();
  });
  document.documentElement.dataset.fluidTransition = 'idle';
  finishMotion();
})();
