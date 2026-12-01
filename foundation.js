/* Phase 1 foundations. Plain script so the image-based site also works via file://. */
(() => {
  'use strict';
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const engine = window.gsap;
  const storage = {
    read(key, fallback) { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
    write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Preferences remain available for this visit. */ } }
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motion = !reduced.matches && (() => { try { return localStorage.getItem('portfolio-motion') !== 'off'; } catch { return true; } })();
  let intro = null, split = null, initialized = false;
  const selections = new Set();
  const motionListeners = new Set();
  if (engine && window.SplitText) engine.registerPlugin(window.SplitText);

  function clearIntroStyles() {
    $$('.hero-description, .hero-type .round-link, #hero-notes').forEach(n => {
      ['transform', 'opacity', 'visibility'].forEach(property => n.style.removeProperty(property));
    });
  }
  function finishIntro() {
    if (intro) { const current = intro; intro = null; current.totalProgress(1); current.kill(); }
    if (split) { split.revert(); split = null; }
    clearIntroStyles();
    if (initialized) document.documentElement.dataset.heroIntro = 'complete';
  }
  function setMotion(enabled) {
    motion = !!enabled && !reduced.matches;
    if (!motion) {
      finishIntro();
      if (engine) {
        engine.globalTimeline.getChildren(false, true, true).forEach(animation => {
          if (animation.repeat() !== -1) animation.totalProgress(1);
          animation.kill();
        });
      }
    }
    if (engine) engine.globalTimeline.timeScale(motion ? 1 : 0);
    selections.forEach(selection => selection.sync(true));
    motionListeners.forEach(listener => listener(motion));
  }

  /* Optional synthesized UI sound. An AudioContext is created only in a user action. */
  let soundEnabled = storage.read('portfolio-sound-v1', false) === true;
  let audio = null;
  function updateSoundButton() {
    const button = $('#sound-toggle');
    if (!button) return;
    button.textContent = 'Sound ' + (soundEnabled ? 'on' : 'off');
    button.setAttribute('aria-pressed', String(soundEnabled));
    button.title = 'Optional synthesized interface sounds. Off by default.';
  }
  function tone(frequency, start, duration, volume) {
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * .84, start + duration);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .005);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(start); oscillator.stop(start + duration + .01);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  async function play(kind = 'tick') {
    if (!soundEnabled) return;
    const Constructor = window.AudioContext || window.webkitAudioContext;
    if (!Constructor) { soundEnabled = false; updateSoundButton(); return; }
    try {
      if (!audio || audio.state === 'closed') audio = new Constructor();
      if (audio.state === 'suspended') await audio.resume();
      if (!soundEnabled || audio.state !== 'running') return;
      const now = audio.currentTime;
      if (kind === 'confirm') { tone(520, now, .06, .017); tone(780, now + .045, .075, .012); }
      else if (kind === 'error') tone(180, now, .11, .018);
      else tone(610, now, .04, .012);
    } catch {
      soundEnabled = false;
      storage.write('portfolio-sound-v1', false);
      updateSoundButton();
    }
  }
  function setSound(enabled) {
    soundEnabled = !!enabled;
    storage.write('portfolio-sound-v1', soundEnabled);
    updateSoundButton();
    if (soundEnabled) play('confirm');
    else if (audio && audio.state === 'running') audio.suspend().catch(() => {});
  }

  /* Exploration discoveries are interface milestones, never professional claims. */
  const discoveryData = [
    { id: 'command-palette', title: 'Found the command palette', description: 'A quicker way to move around.' },
    { id: 'all-projects', title: 'Opened every project', description: 'The complete picture, one project at a time.' },
    { id: 'first-round-trip', title: 'First round trip', description: 'Followed a simulated request through the stack.' },
    { id: 'cache-hit', title: 'Cache hit', description: 'Took the shorter route through the simulation.' },
    { id: 'survived-failure', title: 'Survived a server failure', description: 'A simulated error, followed by a successful retry.' }
  ];
  const savedDiscoveries = storage.read('portfolio-discoveries-v1', []);
  const discoveries = new Set((Array.isArray(savedDiscoveries) ? savedDiscoveries : []).filter(id => discoveryData.some(d => d.id === id)));
  let noticesEnabled = storage.read('portfolio-discovery-notices-v1', true) !== false;
  let discoveryTimer;
  function updateDiscoveryButton() {
    const button = $('#achievements-toggle');
    if (!button) return;
    button.textContent = 'Discoveries ' + discoveries.size + '/' + discoveryData.length;
    button.setAttribute('aria-pressed', String(noticesEnabled));
    button.setAttribute('aria-label', 'Discovery notifications ' + (noticesEnabled ? 'on' : 'off') + ', ' + discoveries.size + ' of ' + discoveryData.length + ' found');
    button.title = 'Exploration notifications ' + (noticesEnabled ? 'on' : 'off') + '. Activate to toggle.';
  }
  function showDiscovery(discovery) {
    const notice = $('#achievement-toast');
    if (!notice || !noticesEnabled) return;
    const host = $('dialog[open]') || document.body;
    host.append(notice);
    notice.querySelector('strong').textContent = discovery.title;
    notice.querySelector('p').textContent = discovery.description;
    notice.hidden = false;
    clearTimeout(discoveryTimer);
    discoveryTimer = setTimeout(() => { notice.hidden = true; }, 5000);
  }
  function unlock(id) {
    const discovery = discoveryData.find(d => d.id === id);
    if (!discovery || discoveries.has(id)) return false;
    discoveries.add(id);
    storage.write('portfolio-discoveries-v1', [...discoveries]);
    updateDiscoveryButton();
    showDiscovery(discovery);
    if (noticesEnabled) play('confirm');
    return true;
  }

  /* Reusable, transform-only selection bracket for mouse and keyboard. */
  class SelectionBracket {
    constructor(group, selector) {
      this.group = group; this.selector = selector; this.current = null;
      this.marker = document.createElement('span');
      this.marker.className = 'selection-bracket';
      this.marker.setAttribute('aria-hidden', 'true');
      group.classList.add('selection-group');
      group.append(this.marker);
      group.addEventListener('pointerover', e => { const item = e.target.closest(selector); if (item && group.contains(item)) this.move(item); });
      group.addEventListener('pointerleave', () => this.sync());
      group.addEventListener('focusin', e => { const item = e.target.closest(selector); if (item) this.move(item); });
      group.addEventListener('focusout', () => queueMicrotask(() => this.sync()));
      group.addEventListener('click', e => {
        const item = e.target.closest(selector);
        if (!item || !group.contains(item)) return;
        this.current = item; this.move(item);
      });
      group.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const items = this.items(), index = items.indexOf(document.activeElement);
        if (index < 0) return;
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (index + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
        items[next].focus();
      });
      this.resize = new ResizeObserver(() => this.sync(true));
      this.resize.observe(group);
      this.items().forEach(item => this.resize.observe(item));
      selections.add(this);
      this.sync(true);
    }
    items() { return $$(this.selector, this.group); }
    selected() {
      const active = document.activeElement;
      if (this.items().includes(active)) return active;
      return this.group.querySelector(this.selector + '.active') || this.current || this.items()[0];
    }
    move(item, instant = false) {
      if (!item) return;
      const parent = this.group.getBoundingClientRect(), rect = item.getBoundingClientRect();
      const state = { x: rect.left - parent.left - 5, y: rect.top - parent.top - 4, scaleX: (rect.width + 10) / 100, scaleY: (rect.height + 8) / 40, opacity: 1, duration: .25, ease: 'power3.out', overwrite: true };
      if (engine && motion && !instant) engine.to(this.marker, state);
      else {
        if (engine) {
          engine.killTweensOf(this.marker);
          engine.set(this.marker, { x: state.x, y: state.y, scaleX: state.scaleX, scaleY: state.scaleY, opacity: 1 });
        } else {
          this.marker.style.transform = 'translate(' + state.x + 'px,' + state.y + 'px) scale(' + state.scaleX + ',' + state.scaleY + ')';
          this.marker.style.opacity = '1';
        }
      }
      this.marker.dataset.selected = item.textContent.trim();
    }
    sync(instant = false) { this.move(this.selected(), instant); }
  }

  async function heroIntroduction() {
    if (!engine || !window.SplitText || !motion || document.hidden) {
      document.documentElement.dataset.heroIntro = 'skipped';
      return;
    }
    // A slow font never blocks rendering or causes a late masked introduction.
    const fontsReady = !document.fonts || await Promise.race([
      document.fonts.ready.then(() => true),
      new Promise(resolve => setTimeout(() => resolve(false), 200))
    ]);
    if (!fontsReady || !motion || document.hidden) {
      document.documentElement.dataset.heroIntro = 'skipped';
      return;
    }
    try {
      split = window.SplitText.create('#hero-title', { type: 'lines', mask: 'lines', linesClass: 'hero-reveal-line', aria: 'auto' });
      intro = engine.timeline({ data: 'portfolio-hero-intro', onComplete: finishIntro });
      document.documentElement.dataset.heroIntro = 'playing';
      intro.fromTo(split.lines, { yPercent: 110 }, { yPercent: 0, duration: .62, stagger: .12, ease: 'power3.out' }, 0)
        .fromTo('.hero-description', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .30, ease: 'power2.out' }, .65)
        .fromTo('.hero-type .round-link', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .30, ease: 'power2.out' }, .72)
        .fromTo('#hero-notes', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .46, ease: 'power2.out' }, .86);
      document.documentElement.dataset.heroIntroDuration = String(intro.duration());
    } catch {
      finishIntro();
      document.documentElement.dataset.heroIntro = 'fallback';
    }
  }

  function initialize() {
    if (initialized) return;
    initialized = true;
    updateSoundButton(); updateDiscoveryButton();
    $('#sound-toggle')?.addEventListener('click', () => setSound(!soundEnabled));
    $('#achievements-toggle')?.addEventListener('click', () => {
      noticesEnabled = !noticesEnabled;
      storage.write('portfolio-discovery-notices-v1', noticesEnabled);
      if (!noticesEnabled) { clearTimeout(discoveryTimer); $('#achievement-toast').hidden = true; }
      updateDiscoveryButton();
      $('#foundation-status').textContent = 'Discovery notifications ' + (noticesEnabled ? 'on' : 'off') + '.';
    });
    document.addEventListener('click', e => {
      const target = e.target.closest('button, a, select');
      if (target && target.id !== 'sound-toggle' && !target.disabled) play('tick');
    });
    $$('.desktop-nav, .filters').forEach(group => new SelectionBracket(group, group.matches('.desktop-nav') ? 'a' : 'button'));
    document.addEventListener('portfolio:viewchange', e => {
      $('.hero-hud')?.classList.toggle('is-active', e.detail.mode === 'function');
    });
    $$('dialog').forEach(d => d.addEventListener('close', () => {
      const notice = $('#achievement-toast');
      if (d.contains(notice)) ($('dialog[open]') || document.body).append(notice);
    }));
    if (document.fonts) document.fonts.ready.then(() => selections.forEach(s => s.sync(true)));
    addEventListener('resize', finishIntro, { passive: true });
    addEventListener('pagehide', () => { finishIntro(); if (audio) audio.close().catch(() => {}); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { finishIntro(); if (audio && audio.state === 'running') audio.suspend().catch(() => {}); }
    });
    setMotion(motion);
    heroIntroduction();
  }

  window.PortfolioFoundation = Object.freeze({
    setMotion,
    isMotionEnabled: () => motion,
    onMotionChange(listener) { motionListeners.add(listener); return () => motionListeners.delete(listener); },
    createSelection: (group, selector) => new SelectionBracket(group, selector),
    achievements: Object.freeze({ unlock, list: () => discoveryData.map(d => ({ ...d, unlocked: discoveries.has(d.id) })), notificationsEnabled: () => noticesEnabled }),
    sound: Object.freeze({ play, setEnabled: setSound, isEnabled: () => soundEnabled, contextState: () => audio ? audio.state : 'not-created' }),
    finishIntro
  });
  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
