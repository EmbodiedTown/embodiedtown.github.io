'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const number = n => String(n).padStart(2, '0');
const clock = t => `${number(Math.floor(t / 60))}:${number(Math.floor(t % 60))}`;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ids = Object.keys(places);
const viewer = $('#viewer');
const flight = $('#flight');
let english = new URLSearchParams(location.search).get('lang') !== 'zh';
let currentPage;
let fly = !reducedMotion.matches;
const tr = (zh, en) => english ? en : zh;
const label = pair => pair[Number(english)];
const placeName = id => label(places[id].name);

// The portable copy stores files in inert script nodes. Decode each only when requested.
const blobs = new Map();
function asset(file) {
  if (blobs.has(file)) return blobs.get(file);
  const block = document.getElementById(`file-${file}`);
  if (!block) return `${document.body.hasAttribute('data-pages') ? 'assets' : 'media'}/${file}`;
  const raw = atob(block.textContent);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const type = file.endsWith('.mp4') ? 'video/mp4' : file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp';
  blobs.set(file, URL.createObjectURL(new Blob([bytes], { type })));
  block.remove();
  return blobs.get(file);
}

function press(group, key) {
  for (const item of group.querySelectorAll('[data-value]')) {
    item.setAttribute('aria-pressed', String(item.dataset.value === String(key)));
  }
}

function choices(group, options, active, choose) {
  group.innerHTML = Object.entries(options).map(([value, title]) =>
    `<button data-value="${value}">${title}</button>`).join('');
  press(group, active);
  group.onclick = event => {
    const button = event.target.closest('button[data-value]');
    if (!button) return;
    press(group, button.dataset.value);
    choose(button.dataset.value);
  };
}

const onScreen = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (target === flight) updateFlight();
    else if (!isIntersecting) target.pause();
  }
});

function loadFilm(video) {
  if (video.hasAttribute('src')) return;
  video.preload = 'auto';
  video.src = asset(`${video.dataset.film}.mp4`);
}

function play(video, time) {
  loadFilm(video);
  if (time !== undefined) video.currentTime = time;
  video.play().catch(() => { video.controls = true; });
}

function cinema(host, key, title) {
  let video = host.querySelector('video');
  if (video?.dataset.film !== key) {
    if (video) {
      video.pause();
      onScreen.unobserve(video);
    }
    host.innerHTML = `<video playsinline preload="none" data-film="${key}"></video>
      <button class="play-cover">${icon('play')}</button>`;
    video = host.querySelector('video');
    video.poster = asset(`${key}-still.webp`);
    const button = host.querySelector('button');
    button.onclick = () => play(video);
    video.onclick = () => {
      if (!video.controls) play(video);
    };
    video.onplay = () => {
      for (const other of all('.cinema video')) {
        if (other !== video) other.pause();
      }
      video.controls = true;
      if (document.activeElement === button) video.focus({ preventScroll: true });
      button.hidden = true;
    };
    video.onended = () => {
      video.controls = false;
      button.hidden = false;
    };
    if (!viewer.contains(video)) onScreen.observe(video);
  }
  video.setAttribute('aria-label', title);
  host.querySelector('button').setAttribute('aria-label', `${tr('播放', 'Play')} · ${title}`);
  return video;
}

function cueList(group, video, cues) {
  group.innerHTML = cues.map(([t, zh, en]) => `<button data-at="${t}"><time>${
    t % 1 ? `${t}s` : clock(t)}</time>${tr(zh, en)}</button>`).join('');
  group.onclick = event => {
    const trigger = event.target.closest('[data-at]');
    if (trigger) play(video, Number(trigger.dataset.at));
  };
  const buttons = [...group.children];
  video.ontimeupdate = () => {
    const current = buttons.filter(b => Number(b.dataset.at) <= video.currentTime).at(-1);
    buttons.forEach(b => b.classList.toggle('current', b === current));
  };
  video.ontimeupdate();
}

function dialog(title, mode, body) {
  for (const video of all('video')) video.pause();
  viewer.className = mode;
  $('#viewer-title').textContent = title;
  $('#viewer-body').innerHTML = body;
  viewer.showModal();
  syncGallery();
}

viewer.onclose = () => {
  const video = viewer.querySelector('video');
  if (video) video.pause();
  $('#viewer-body').replaceChildren();
  updateFlight();
  syncGallery();
};
$('#dismiss').onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target !== viewer) return;
  const box = viewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
};

$('#tour').onclick = () => {
  dialog(tr('漫游具身小镇', 'A walk through town'), 'screening',
    '<div class="cinema"></div><div class="cues"></div>');
  const video = cinema(viewer.querySelector('.cinema'), 'tour', $('#viewer-title').textContent);
  const stops = ids.map(id => [places[id].tour, ...places[id].name]).sort((a, b) => a[0] - b[0]);
  cueList(viewer.querySelector('.cues'), video, [[0, '鸟瞰', 'Aerial'], ...stops]);
  play(video);
};

// Screen-space projections of the three USD landmarks, sampled along the 11.9 s flight.
const route = [
  [59.5,43.1,77.4,46.8,63.9,21.3], [58.6,41.8,77,46,63.5,19.3],
  [58.4,41.4,77.5,47.2,64.6,17.9], [59.1,42.3,78.6,50.3,67.1,17.7],
  [60.6,44.2,80.2,54.7,70.9,19], [62.8,47,81.9,59.7,75.2,21.7],
  [65.2,49.9,83.4,63.9,78.9,25.2], [67,52.2,84.5,66.4,81,28.2],
  [67.7,53.3,85.1,66.7,80.8,29.8], [67.4,53.1,84.9,64.8,78.7,29.9],
  [66.2,51.8,84,61.3,75.5,29], [64.6,49.8,82.4,57,71.9,27.4],
  [62.8,47.4,80.5,52.8,68.5,25.5], [61,45,78.7,49.1,65.7,23.5],
  [59.5,43.1,77.4,46.8,63.9,21.3]
];
const pins = $('#landmarks');
let flightFrame;
function positionPins() {
  cancelAnimationFrame(flightFrame);
  const ratio = flight.currentTime / (flight.duration || 11.9);
  $('.progress i').style.transform = `scaleX(${ratio})`;
  const tick = ratio * (route.length - 1);
  const i = Math.min(Math.floor(tick), route.length - 2);
  const position = k => route[i][k] + (route[i + 1][k] - route[i][k]) * (tick - i);
  const w = flight.clientWidth, h = flight.clientHeight;
  const scale = Math.max(w / 16, h / 9);
  [...pins.children].forEach((pin, index) => {
    const x = w / 2 + (position(index * 2) - 50) * .16 * scale;
    const y = h / 2 + (position(index * 2 + 1) - 50) * .09 * scale;
    pin.style.left = `${x}px`;
    pin.style.top = `${y}px`;
    pin.hidden = y < 90 || x > w - 60;
  });
  if (!flight.paused) flightFrame = requestAnimationFrame(positionPins);
}

function updateFlight() {
  const visible = !$('#home').hidden && flight.getBoundingClientRect().bottom > 0 && !viewer.open && !document.hidden;
  if (fly && visible) {
    if (!flight.hasAttribute('src')) flight.src = asset('flight.mp4');
    flight.play().catch(error => {
      if (error.name !== 'AbortError') {
        fly = false;
        updateFlight();
      }
    });
  } else {
    flight.pause();
  }
  $('#motion use').setAttribute('href', fly ? '#pause' : '#play');
  $('#motion').setAttribute('aria-label', fly ? tr('暂停航拍', 'Pause flight') : tr('播放航拍', 'Play flight'));
  positionPins();
}

function panorama(id) {
  dialog(`${label(places[id].place)} · 360°`, 'panorama', `
    <div class="look" tabindex="0">
      <div class="cube">${Array.from({length: 6}, (_, face) => `<span style="
        --face: ${face < 4 ? `rotateY(${-90 * face}deg)` : `rotateX(${face === 4 ? -90 : 90}deg)`} translateZ(-499.7px);
        background-position:${face % 3 * 50}% ${face < 3 ? 0 : 100}%"></span>`).join('')}</div>
    </div>
    <div class="look-tools"><p>${tr('拖动或用方向键环视', 'Drag or use the arrow keys to look around')}</p>
      <button>${tr('回正', 'Reset view')}</button></div>`);
  const look = $('.look');
  const cube = $('.cube');
  look.setAttribute('aria-label', $('.look-tools p').textContent);
  cube.style.setProperty('--image', `url("${asset(`${id}-360.webp`)}")`);
  let yaw = 0, pitch = 0;
  function turn(dx, dy) {
    yaw += dx;
    pitch = Math.max(-85, Math.min(85, pitch + dy));
    cube.style.setProperty('--spin', `rotateX(${pitch}deg) rotateY(${yaw}deg)`);
  }
  const resize = new ResizeObserver(() => {
    look.style.setProperty('--focal', `${Math.max(look.clientWidth * .54, look.clientHeight * .58)}px`);
  });
  resize.observe(look);
  viewer.addEventListener('close', () => resize.disconnect(), { once: true });
  let px, py;
  look.onpointerdown = e => {
    look.setPointerCapture(e.pointerId);
    px = e.clientX;
    py = e.clientY;
  };
  look.onpointermove = e => {
    if (!look.hasPointerCapture(e.pointerId)) return;
    const scale = 95 / look.clientWidth;
    turn((px - e.clientX) * scale, (e.clientY - py) * scale);
    px = e.clientX;
    py = e.clientY;
  };
  viewer.addEventListener('keydown', arrows);
  viewer.addEventListener('close', () => viewer.removeEventListener('keydown', arrows), { once: true });
  function arrows(e) {
    const delta = {ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 10], ArrowDown: [0, -10]}[e.key];
    if (delta) { e.preventDefault(); turn(...delta); }
  }
  $('.look-tools button').onclick = () => turn(-yaw, -pitch);
  turn(0, 0);
}

flight.onplay = positionPins;
flight.muted = true;
flight.poster = asset('flight.webp');
onScreen.observe(flight);
window.addEventListener('resize', positionPins);
document.addEventListener('visibilitychange', () => { updateFlight(); syncGallery(); });
$('#motion').onclick = () => { fly = !fly; updateFlight(); };
reducedMotion.onchange = () => {
  fly = !reducedMotion.matches;
  updateFlight();
  galleryPaused = reducedMotion.matches;
  galleryMotion();
};

function hero() {
  $('.kicker').textContent = tr('具身智能　/　多机器人协作', 'Embodied AI \u00a0 / \u00a0 Multi-Robot Collaboration');
  $('#title').innerHTML = tr('具身小镇 <em>Embodied Town</em>', 'Embodied <em>Town</em>');
  $('#intro').innerHTML = tr('从咖啡店的双人搬运，到医院走廊的相互让行。<br>当机器人共享一座小镇，它们如何协作？',
    'From carrying a crate to making room for a hospital bed, how do robots work together in shared spaces?');
  $('#tour span').textContent = tr('观看导览', 'Watch tour');
  $('.hero-actions a span').textContent = tr('探索八个环境', 'Explore eight settings');
  $('#aerial-label').textContent = tr('小镇航拍', 'Aerial view');
  $('#explore span').textContent = tr('探索小镇', 'Explore town');
  pins.innerHTML = ['street', 'cafe', 'hospital'].map(id =>
    `<a href="#scenes/${id}"><span>${placeName(id)}${icon('diagonal')}</span></a>`).join('');
  updateFlight();
}

const chapters = {
  episodes: {
    nav: ['场景回放','Episodes'], tag: ['具身小镇 / 场景回放','RoboTown / Episode replay'],
    title: ['场景回放','Episode replay'], lead: ['','']
  },
  'case-library': {
    nav: ['案例清单', 'Case list'], tag: ['具身小镇 / 案例指南','RoboTown / Case guide'],
    title: ['具身智能案例清单', 'Embodied intelligence cases'],
    lead: ['从识别物品、协商让路到照顾行动不便的人，按能力领域浏览小镇里的案例。点击缩略图可查看仿真回放或问讯原图。', 'From identifying objects to negotiating passage and supporting people with limited mobility, explore cases by capability. Select a thumbnail for a replay or intake images.']
  },
  framework: {
    nav: ['智能图谱', 'Framework'], tag: ['具身小镇 · 智能分类','RoboTown · A taxonomy of intelligence'],
    title: ['从一台机器人，到一座小镇', 'From one robot to a town'],
    lead: ['两台机器人怎样一起行动？点开「协作分工」，看看咖啡店抬箱、公园试转器械和街道撤栏里的同一个问题。',
      'How do robots act together? Open Cooperation to compare lifting a crate, testing park equipment and reopening a street.']
  },
  scenes: {
    nav: ['场景与任务', 'Scenes & tasks'], tag: ['具身小镇 / 仿真基准','RoboTown / Simulation benchmark'],
    title: ['八个场景，35 项任务', 'Eight settings, 35 tasks']
  }
};

let copyReset;
function resetCopyLabel() {
  $('#copy-bib span').textContent = tr('复制 BibTeX', 'Copy BibTeX');
}
$('#copy-bib').onclick = async () => {
  const code = $('#bibtex');
  const status = $('#copy-bib span');
  clearTimeout(copyReset);
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = tr('已复制', 'Copied');
  } catch {
    window.getSelection().selectAllChildren(code);
    status.textContent = tr('已选中，请手动复制', 'Selected · Copy manually');
  }
  copyReset = setTimeout(resetCopyLabel, 2400);
};

function menu(open) {
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  $('#menu-toggle use').setAttribute('href', open ? '#close' : '#menu');
  $('#menu-toggle').setAttribute('aria-label', open ? tr('收起菜单', 'Close menu') : tr('展开菜单', 'Open menu'));
  $('#header').classList.toggle('open', open);
}

const homeSections = ['home','scenes','framework','citation'];
const detailSections = ['episodes','case-library'];
const onCasesFile = location.pathname.endsWith('/cases.html');
const hosted = document.body.hasAttribute('data-pages') || !!document.body.dataset.offline;

function pageLink(target) {
  const landing = homeSections.includes(target.split('/')[0]);
  const path = hosted && landing === onCasesFile ?
    (landing ? './' : 'cases.html') + tr('?lang=zh', '') : '';
  return `${path}#${target}`;
}

function trackPage() {
  if (currentPage === 'case-library') trackCases();
  const links = all('#nav a[data-section]');
  let current = links.findLast(link => document.getElementById(link.dataset.section).getBoundingClientRect().top < 145);
  if (currentPage !== 'home') current = links.find(link => link.dataset.section === currentPage);
  else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = links.at(-1);
  links.forEach(link => {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  $('#header').classList.toggle('floating', currentPage === 'home' && window.scrollY < 45);
}

function render(force = false) {
  const [fragment, key, step] = location.hash.slice(1).split('/');
  const hash = fragment === 'gallery' ? 'scenes' : fragment;
  const route = ['tasks','replay','shift'].includes(hash) ? 'episodes' :
    ['framework-index','findings','intake','sources'].includes(hash) || sections.some(s => s.id === hash) ? 'case-library' : hash;
  const next = detailSections.includes(route) ? route : !hash && onCasesFile ? 'episodes' : 'home';
  const home = next === 'home';
  const changed = currentPage !== next;
  currentPage = next;
  const visible = home ? homeSections : [next];
  if (changed) {
    stopWorld();
    if (viewer.open) viewer.close();
    for (const v of all('main video')) v.pause();
    for (const section of all('main > section')) section.hidden = !visible.includes(section.id);
    document.body.classList.toggle('detail-page',!home);
  }
  document.documentElement.lang = tr('zh-CN', 'en');
  document.title = home ? tr('具身小镇 · Embodied Town', 'Embodied Town · Multi-Robot Collaboration') :
    `${label(chapters[next].nav)} · Embodied Town`;
  $('#language span').textContent = tr('EN', '中文');
  $('#language span').lang = tr('en', 'zh-CN');
  $('#language').setAttribute('aria-label', tr('Switch to English', '切换至中文'));
  $('#nav').setAttribute('aria-label', tr('章节', 'Sections'));
  const order = home ? ['scenes','framework'] : detailSections;
  $('#nav').innerHTML = order.map((id, i) => {
    const item = chapters[id];
    $(`#${id} .heading`).innerHTML = `
      <div><div class="index">${number(i+1)}<i></i>${label(item.tag)}</div>
        <h2 id="${id}-title">${label(item.title)}</h2></div>
      ${id === 'scenes' ? '<div id="scene-tabs" class="site-tabs" role="group" aria-labelledby="scenes-title"></div>' : `<p>${label(item.lead)}</p>`}`;
    return `<a data-section="${id}" href="${pageLink(id)}">${label(item.nav)}</a>`;
  }).join('');
  const exit = home ? (ids.includes(galleryPlace) ? `episodes/${galleryPlace}` : 'episodes') : 'home';
  $('#nav').insertAdjacentHTML('beforeend', `<a class="page-link" href="${pageLink(exit)}">
    ${home ? tr('案例库','Cases') : tr('回首页','Home')}${icon('diagonal')}</a>`);
  for (const brand of all('.brand')) brand.href = pageLink('home');
  $('#footer-cases').href = home ? pageLink(exit) : pageLink('scenes');
  $('#footer-cases').innerHTML = (home ? tr('案例库','Cases') : tr('场景与任务','Scenes & tasks')) + icon('diagonal');
  if (document.body.dataset.offline) {
    $('#footer-download').hidden = false;
    $('#footer-download').textContent = tr('下载离线版','Offline HTML');
  }
  $('#dismiss').setAttribute('aria-label', tr('关闭', 'Close'));
  $('#contact span').textContent = tr('联系我们', 'Contact Us');
  $('#back-top span').textContent = tr('回到顶部', 'Back to top');
  resetCopyLabel();
  $('#back-top').href = home ? '#home' : location.hash || '#case-library';
  $('#back-top').onclick = e => { e.preventDefault(); window.scrollTo({top:0}); };
  menu(false);
  if (home) galleryFilters();
  if (home && (changed || force)) {
    hero();
    renderFramework();
  }
  if (home && (changed || force || hash === 'scenes')) {
    showScene(hash === 'scenes' ? key : galleryPlace);
  }
  if (!force && home && hash === 'framework' && key !== undefined && readings[Number(key)]) {
    const select = $('#case-select');
    select.value = key;
    select.onchange();
  }
  const caseAnchor = next === 'case-library' ? caseIndex(key) : null;
  if (next === 'episodes') showEpisode(ids.includes(key) ? key : 'hospital',step,force);
  if (!force) {
    const anchor = caseAnchor || document.getElementById(home && visible.includes(hash) ? hash : next);
    if (changed || key !== undefined || fragment !== route) anchor.scrollIntoView({block:'start',behavior:'instant'});
    const intake = hash === 'intake' && readings.find(r => patientCase(key) && r.item.key === key);
    if (intake) openReading(intake.item);
  }
  updateFlight();
  syncGallery();
  trackPage();
}

$('#language').onclick = () => {
  const top = $('#header').getBoundingClientRect().bottom + 40;
  const anchor = all('main > section, .case-domain, .field-group, .case-entry')
    .findLast(el => el.getClientRects().length && el.getBoundingClientRect().top <= top);
  const offset = anchor?.getBoundingClientRect().top;
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  english = !english;
  if (hosted) {
    const url = new URL(location.href);
    if (english) url.searchParams.delete('lang');
    else url.searchParams.set('lang', 'zh');
    history.replaceState(history.state, '', url);
  }
  render(true);
  if (atBottom) window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});
  else if (anchor) window.scrollBy({top:document.getElementById(anchor.id).getBoundingClientRect().top-offset,behavior:'instant'});
};
$('#menu-toggle').onclick = () => menu(!$('#header').classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('#menu-toggle') && $('#header').classList.contains('open')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#header').classList.contains('open')) {
    menu(false);
    $('#menu-toggle').focus();
  }
});
window.addEventListener('scroll', trackPage, { passive: true });
window.addEventListener('resize', trackPage);
window.addEventListener('hashchange', () => render());
render();
