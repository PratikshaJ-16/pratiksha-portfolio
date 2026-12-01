/* Small, local interactions. No framework, remote scripts, analytics, or build step. */
(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const data = window.PORTFOLIO;
  if (!data) return;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function safeUrl(value, local = false) {
    if (typeof value !== 'string' || !value.trim()) return null;
    if (local && !/^[a-z][a-z\d+.-]*:|^\/\//i.test(value) && !value.includes('\\')) return value;
    try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; }
  }
  function link(label, value, className = '') {
    const node = make('a', className, label);
    node.href = value; node.target = '_blank'; node.rel = 'noopener noreferrer';
    return node;
  }
  let toastTimer;
  function notify(message) {
    const toast = $('#toast');
    ($('dialog[open]') || document.body).append(toast);
    toast.textContent = message; toast.classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 4000);
  }

  /* Personal content stays in one file. */
  $$('[data-field]').forEach(node => {
    if (typeof data[node.dataset.field] === 'string') node.textContent = data[node.dataset.field];
  });
  $('#hero-title').replaceChildren(document.createTextNode(data.heroLine1 || 'Building with'), make('br'), make('em', '', data.heroLine2 || 'curiosity.'));
  $('.hero-serif').textContent = data.heroLine2 || 'curiosity.';
  $('.identity').setAttribute('aria-label', data.name + ', home');
  $$('[data-social]').forEach(node => {
    const url = safeUrl(data.socials.find(item => item.label === node.dataset.social)?.url);
    if (url) node.href = url; else node.hidden = true;
  });
  $$('.github-link').forEach(node => {
    const url = safeUrl(data.socials.find(item => item.label === 'GitHub')?.url);
    if (url) node.href = url; else node.hidden = true;
  });
  $$('.resume-link').forEach(node => {
    const url = safeUrl(data.resume, true);
    if (url) node.href = url;
    else node.addEventListener('click', event => { event.preventDefault(); notify('Add your résumé path in content.js.'); });
  });
  if (safeUrl(data.siteUrl)) {
    const canonical = make('link'); canonical.rel = 'canonical'; canonical.href = safeUrl(data.siteUrl); document.head.append(canonical);
  }
  if (safeUrl(data.portrait, true)) {
    const image = make('img'); image.src = safeUrl(data.portrait, true); image.alt = data.name;
    $('#portrait-slot').replaceChildren(image);
  }
  $('meta[name="description"]').content = data.name + ' — ' + data.role + '. ' + data.aboutLead;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let motionPreference = true;
  try { motionPreference = localStorage.getItem('portfolio-motion') !== 'off'; } catch {}
  let motion = motionPreference && !reduced.matches;
  function updateMotion() {
    motion = motionPreference && !reduced.matches;
    document.documentElement.classList.toggle('no-motion', !motion);
    $('#motion-toggle').textContent = 'Motion ' + (motion ? 'on' : 'off');
    $('#motion-toggle').setAttribute('aria-pressed', String(motion));
    if (!motion) $$('.view-arriving').forEach(node => node.classList.remove('view-arriving'));
    window.dispatchEvent(new CustomEvent('portfolio:motionchange', { detail: { enabled: motion } }));
  }
  $('#motion-toggle').addEventListener('click', () => {
    if (reduced.matches) { notify('Following your system setting: reduced motion.'); return; }
    motionPreference = !motionPreference;
    try { localStorage.setItem('portfolio-motion', motionPreference ? 'on' : 'off'); } catch {}
    updateMotion();
  });
  reduced.addEventListener('change', updateMotion); updateMotion();

  /* Native dialogs provide trapping, Escape, and focus restoration. */
  const dialogs = $$('dialog');
  function closeDialog(dialog) { dialog.close(); document.body.classList.toggle('modal-open', dialogs.some(item => item.open)); }
  function openDialog(id) {
    dialogs.forEach(dialog => { if (dialog.open) closeDialog(dialog); });
    const dialog = $('#' + id); dialog.showModal(); dialog.scrollTop = 0; document.body.classList.add('modal-open');
  }
  dialogs.forEach(dialog => {
    dialog.addEventListener('close', () => {
      document.body.classList.toggle('modal-open', dialogs.some(item => item.open));
      const toast = $('#toast'); if (dialog.contains(toast)) { toast.classList.remove('visible'); document.body.append(toast); }
    });
    dialog.addEventListener('click', event => {
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) closeDialog(dialog);
    });
  });
  $$('[data-close]').forEach(button => button.addEventListener('click', () => closeDialog($('#' + button.dataset.close))));
  $('#contact-open').addEventListener('click', () => openDialog('contact-dialog'));
  $$('.email-action').forEach(button => button.addEventListener('click', () => openDialog('contact-dialog')));
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if ($('#menu-dialog').open) closeDialog($('#menu-dialog')); else openDialog('menu-dialog');
    }
  });
  $$('#menu-dialog a').forEach(node => node.addEventListener('click', () => closeDialog($('#menu-dialog'))));
  const email = typeof data.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? data.email : null;
  ['#email-link', '#mailto-link'].forEach(selector => {
    if (email) { $(selector).href = 'mailto:' + email; if (selector === '#email-link') $(selector).textContent = email; }
    else { $(selector).removeAttribute('href'); $(selector).textContent = 'Add your email in content.js'; }
  });
  $('#copy-email').addEventListener('click', async () => {
    if (!email) return notify('Add your email in content.js.');
    try {
      await navigator.clipboard.writeText(email); $('#copy-email').textContent = 'Copied ✓'; notify('Email address copied.');
      setTimeout(() => { $('#copy-email').textContent = 'Copy email ⧉'; }, 2500);
    } catch {
      const selection = window.getSelection(), range = document.createRange();
      range.selectNodeContents($('#email-link')); selection.removeAllRanges(); selection.addRange(range);
      notify('Email selected. Press Ctrl+C or Command+C to copy.');
    }
  });
  $('#contact-socials').replaceChildren(...data.socials.filter(item => safeUrl(item.url)).map(item => link(item.label + ' ↗', safeUrl(item.url))));

  /* Hash-based pages work with Back, Forward, direct links, and file://. */
  const viewIds = ['home', 'work', 'about', 'playground'];
  const titles = { home: 'Home', work: 'Selected work', about: 'About me', playground: 'Room to play' };
  let activeView = 'home';
  function showView(focus = false) {
    const hash = location.hash.slice(1);
    const next = viewIds.includes(hash) ? hash : 'home';
    dialogs.forEach(dialog => { if (dialog.open) closeDialog(dialog); });
    const commit = () => {
    activeView = next; document.body.dataset.view = next;
    viewIds.forEach(id => {
      const node = $('#' + id); node.hidden = id !== next;
      node.classList.remove('view-arriving');
    });
    $$('.dock-item[data-view]').forEach(node => {
      if (node.dataset.view === next) node.setAttribute('aria-current', 'page'); else node.removeAttribute('aria-current');
    });
    document.title = data.name + ' — ' + (next === 'home' ? 'Developer' : titles[next]);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (focus) {
      const heading = $('#' + next + ' h2') || $('#main');
      heading.focus({ preventScroll: true });
      $('#view-status').textContent = titles[next];
    }
    window.dispatchEvent(new CustomEvent('portfolio:viewchange', { detail: { view: next } }));
    };
    if (focus && next !== activeView && window.PortfolioFluid) window.PortfolioFluid.transition(commit);
    else commit();
  }
  window.addEventListener('hashchange', () => {
    if (location.hash === '#main') { $('#main').focus({ preventScroll: true }); return; }
    showView(true);
  });
  $$('.desktop-dock [data-view]').forEach(node => node.addEventListener('click', () => {
    if (activeView === node.dataset.view) showView(true);
  }));
  $('.desktop-dock').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const items = $$('a,button', $('.desktop-dock')), index = items.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
    items[next].focus();
  });

  /* Original, abstract project covers. Real project.image replaces a cover. */
  const art = {
    repository: '<div class="repo-stack"><div class="repo-paper back"></div><div class="repo-paper middle"></div><div class="repo-paper front"><span class="repo-code">{ / }</span>understand the source.<br><b>find the connection.</b><span class="repo-lines"><i></i><i></i><i></i></span></div><span class="repo-pill">code → context → clarity</span></div>',
    cafe: '<div class="cafe-map"><span class="map-river"></span><span class="map-pin one">⌖</span><span class="map-pin two">⌖</span><span class="coffee-cup"></span><span class="cafe-label">meet me for coffee?</span></div>',
    native: '<div class="native-box"><span>C++</span><p>check the bounds.<br>keep the good bits.</p><b class="check-stamp">✓ safely handled</b></div>',
    mapping: '<div class="mapping-art"><span class="mapping-node">{ }</span><span class="mapping-node">↻</span><span class="mapping-node">✓</span><span class="mapping-label">a little less work. a smoother render.</span></div>'
  };
  function projectArt(project) {
    const box = make('div', 'project-art art-' + (art[project.cover] ? project.cover : 'repository'));
    const imageUrl = safeUrl(project.image, true);
    if (imageUrl) {
      const image = make('img', 'detail-image'); image.src = imageUrl; image.alt = project.title + ' screenshot'; image.loading = 'lazy'; box.append(image);
    } else {
      const illustration = make('div', 'art-illustration'); illustration.setAttribute('aria-hidden', 'true');
      illustration.innerHTML = art[project.cover] || art.repository;
      box.append(illustration, make('span', 'art-caption', 'project illustration'));
    }
    return box;
  }
  function openProject(project) {
    const visual = make('div', 'detail-art'); visual.append(projectArt(project));
    const heading = make('div', 'detail-heading'), title = make('h2', '', project.title); title.id = 'detail-title';
    heading.append(make('p', 'eyebrow', project.categoryLabel + ' / ' + project.date), title, make('p', '', project.subtitle));
    const body = make('div', 'detail-body'); body.append(make('p', 'detail-description', project.description));
    [['The idea', project.challenge], ['The build', project.approach], ['My contribution', project.outcome]].forEach(([label, text]) => {
      const section = make('section', 'detail-block'); section.append(make('h3', '', label), make('p', '', text)); body.append(section);
    });
    const tags = make('div', 'detail-tags'); tags.append(...project.tags.map(tag => make('span', '', tag)));
    const actions = make('div', 'detail-actions');
    [['View source', project.source], ['Open live demo', project.demo]].forEach(([label, value]) => {
      if (safeUrl(value)) actions.append(link(label + ' ↗', safeUrl(value), 'small-pill'));
    });
    body.append(tags, actions);
    $('#detail-file').textContent = project.id + '.notes';
    $('#project-details').replaceChildren(visual, heading, body);
    openDialog('project-dialog');
  }
  function renderProjects(filter = 'all') {
    const selected = data.projects.filter(project => filter === 'all' || project.category === filter);
    $('#projects').replaceChildren(...selected.map(project => {
      const article = make('article', 'project-card'), button = make('button', 'project-open');
      button.setAttribute('aria-label', 'Explore ' + project.title);
      article.dataset.project = project.id;
      article.style.setProperty('--paper-angle', [-2.2, 2, 1.4, -1.8][data.projects.indexOf(project) % 4] + 'deg');
      const info = make('div', 'project-info'), meta = make('div', 'project-meta');
      meta.append(make('span', '', project.categoryLabel), make('span', '', project.date));
      const arrow = make('span', 'project-arrow', '↗'); arrow.setAttribute('aria-hidden', 'true');
      info.append(meta, make('h3', '', project.title), make('p', '', project.subtitle), arrow);
      button.append(projectArt(project), info); button.addEventListener('click', () => openProject(project)); article.append(button);
      return article;
    }));
  }
  renderProjects();
  $('[data-filter="all"] span').textContent = String(data.projects.length).padStart(2, '0');
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
    $$('[data-filter]').forEach(node => node.setAttribute('aria-pressed', String(node === button)));
    const update = () => renderProjects(button.dataset.filter);
    if (window.PortfolioFluid) window.PortfolioFluid.filter(update); else update();
  }));
  $('#experience').replaceChildren(...data.experience.map(item => {
    const row = make('article', 'experience-item');
    row.append(make('span', '', item.period), make('h4', '', item.organization), make('p', 'experience-role', item.role), make('p', '', item.detail));
    const project = data.projects.find(project => project.id === item.projectId);
    if (project) { const button = make('button', '', 'Read the contribution ↗'); button.addEventListener('click', () => openProject(project)); row.append(button); }
    return row;
  }));
  const education = data.education;
  if (education) {
    const row = make('article', 'experience-item');
    row.append(make('span', '', education.period), make('h4', '', education.institution), make('p', 'experience-role', education.degree), make('p', '', education.detail));
    $('#experience').append(row);
  }
  $('#skills').replaceChildren(...data.skills.map(group => {
    const section = make('section', 'skill-group'), list = make('ul');
    list.append(...group.items.map(item => make('li', '', item))); section.append(make('h4', '', group.title), list); return section;
  }));
  $('#achievement-notes').replaceChildren(...(data.achievements || []).map(item => {
    const note = make('article', 'achievement-note');
    note.append(make('span', '', item.label), make('h4', '', item.title), make('p', '', item.detail));
    if (safeUrl(item.url)) { const a = link('View profile ↗', safeUrl(item.url), 'text-link'); a.style.fontSize = '9px'; a.style.marginTop = '12px'; note.append(a); }
    return note;
  }));

  /* A small build illustration, not a compiler or remote service. */
  const wait = delay => new Promise(resolve => setTimeout(resolve, delay));
  let building = false;
  $('#device-run').title = 'A tiny browser animation — no compiler or server.';
  $('#device-run').addEventListener('click', async () => {
    if (building) return; building = true; $('#device-run').disabled = true;
    $('#device-screen').classList.add('is-running');
    const steps = [['connecting the little pieces…', 'compile hello.cpp'], ['a little logic. a little care.', 'build: all good ✓'], ['hello, world. nice to meet you!', 'return 0; ♡']];
    for (const [message, prompt] of steps) {
      $('#device-message').textContent = message; $('#device-prompt').textContent = prompt; await wait(motion ? 430 : 0);
    }
    $('#device-screen').classList.remove('is-running'); $('#device-run').disabled = false; building = false;
  });
  $('#device-theme').addEventListener('click', () => {
    const night = $('#device-screen').classList.toggle('night');
    $('#device-theme').setAttribute('aria-pressed', String(night));
    $('#device-message').textContent = night ? 'a little late-night inspiration.' : 'a little idea, waiting to run.';
  });
  $('#device-info').addEventListener('click', () => { location.hash = 'about'; });

  /* A deliberately limited, safe, browser-only command-line toy. */
  const commands = {
    help: 'help     show this list\nabout    meet the developer\nwork     see the projects\nskills   open the toolkit\ncontact  say hello\nclear    start fresh',
    about: () => { location.hash = 'about'; return 'Opening the notes behind the code…'; },
    work: () => { location.hash = 'work'; return 'Opening selected work…'; },
    skills: () => data.skills.map(group => group.title + ': ' + group.items.join(', ')).join('\n'),
    contact: () => { openDialog('contact-dialog'); return 'Good things start with a conversation.'; }
  };
  $('#terminal-form').addEventListener('submit', event => {
    event.preventDefault(); const input = $('#terminal-input'), value = input.value.trim().toLowerCase(); input.value = '';
    if (!value) return;
    if (value === 'clear') { $('#terminal-output').replaceChildren(make('p', '', 'A fresh page. Type help to begin.')); return; }
    const output = $('#terminal-output'); output.append(make('p', 'command-echo', '$ ' + value));
    const command = commands[value];
    const response = typeof command === 'function' ? command() : typeof command === 'string' ? command : 'Not a command here. Try help — curiosity is welcome.';
    output.append(make('p', '', response));
    while (output.children.length > 30) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  });

  /* Illustrated local and site-wide stickers are managed by fluid.js. */
  showView();
})();
