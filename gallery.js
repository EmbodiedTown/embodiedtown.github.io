'use strict';

let galleryPlace = 'all';
let galleryPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let galleryFrame;
let lanes = [];
const visibleClips = new Set();
const siteIcons = {
  cafe: 'M3 7h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z M17 9h2a3 3 0 0 1 0 6h-2M6 2v2m5-2v2M2 22h18',
  hospital: 'M4 21V4h16v17H4ZM12 7v6m-3-3h6M9 21v-5h6v5',
  supermarket: 'M2 3h3l3 13h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  flower_shop: 'M12 14c-9 0-11-12-4-8 0-6 8-6 8 0 7-4 5 8-4 8Zm0 0v8m0-1Q5 22 3 16q7-1 9 5Zm0 0q7 1 9-5-7-1-9 5Z',
  pharmacy: 'M7 20a5 5 0 0 1-4-8l9-9a5.7 5.7 0 0 1 8 8l-9 8q-2 2-4 1ZM8 7l8 8',
  villa: 'M2 11 12 3l10 8m-17-2v12h14V9M10 21v-7h4v7',
  park: 'M12 2 5 11h3l-5 6h18l-5-6h3ZM12 17v5M7 22h10',
  street: 'M8 3 3 21M16 3l5 18M12 4v3m0 4v3m0 4v3'
};
function markScene(host, selected) {
  press(host,selected);
  const tab = host.querySelector('[aria-pressed=true]');
  if (tab && host.scrollWidth > host.clientWidth) {
    host.scrollLeft += tab.getBoundingClientRect().left - host.getBoundingClientRect().left -
      (host.clientWidth-tab.offsetWidth)/2;
  }
}

window.addEventListener('resize', () => {
  for (const tab of all('.site-tabs [aria-pressed=true]')) {
    markScene(tab.parentElement, tab.dataset.value);
  }
});

function sceneTabs(host, selected, choose) {
  host.innerHTML = ids.map(id => `<button data-value="${id}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${siteIcons[id]}"/></svg>${placeName(id)}</button>`).join('');
  markScene(host,selected);
  host.onclick = e => {
    const button = e.target.closest('button');
    if (button) choose(button.dataset.value);
  };
}
const previewObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting && target.isConnected) visibleClips.add(target);
    else {
      visibleClips.delete(target);
      target.pause();
    }
  }
  syncGallery();
});

function advanceGallery(now) {
  for (const lane of lanes) {
    const elapsed = Math.min(80, now - lane.last);
    lane.last = now;
    if (lane.held || now < lane.resumeAt || lane.element.matches(':focus-within')) continue;
    const width = lane.element.firstElementChild.offsetWidth;
    if (!width) continue;
    // Keep fractional motion even on browsers that round scrollLeft to pixels.
    lane.position = (lane.position + lane.speed * elapsed + width) % width;
    lane.element.scrollLeft = lane.position;
  }
  galleryFrame = requestAnimationFrame(advanceGallery);
}

function syncGallery() {
  const active = !galleryPaused && !viewer.open && !document.hidden && !$('#scenes').hidden;
  cancelAnimationFrame(galleryFrame);
  if (active && visibleClips.size) {
    for (const lane of lanes) lane.last = performance.now();
    galleryFrame = requestAnimationFrame(advanceGallery);
  }
  for (const video of visibleClips) {
    if (!active) video.pause();
    else {
      if (!video.hasAttribute('src')) video.src = asset(video.dataset.clip);
      if (video.paused) video.play().catch(() => {});
    }
  }
}

function galleryMotion() {
  const toggle = $('#gallery-motion');
  const title = galleryPaused ? tr('播放并滚动','Play and scroll') : tr('暂停播放和滚动','Pause playback and scrolling');
  toggle.innerHTML = icon(galleryPaused ? 'play' : 'pause');
  toggle.title = title;
  toggle.setAttribute('aria-label',title);
  syncGallery();
}

function galleryFilters() {
  const bar = $('#gallery-sites');
  $('.map-bar button').textContent = tr('全部场景','All settings');
  $('#model').src = asset('map.webp');
  $('#model').alt = tr('具身小镇八个区域的鸟瞰图','Aerial view of the eight settings in RoboTown');
  // Label positions are separate from the landmarks so adjacent buildings stay selectable.
  const labels = {
    cafe:[64,69], hospital:[65,14], supermarket:[17,26], flower_shop:[82,38],
    pharmacy:[41,23], villa:[19,82], park:[40,84], street:[48,49]
  };
  $('#regions').innerHTML = ids.map(id => {
    const [x,y] = places[id].pin;
    const [u,v] = labels[id];
    return `<div class="region" style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="${x}" y1="${y}" x2="${u}" y2="${v}" vector-effect="non-scaling-stroke"/>
      </svg>
      <i aria-hidden="true"></i><button data-value="${id}" aria-controls="task-wall">${placeName(id)}</button>
    </div>`;
  }).join('');
  function choose(id) {
    if (galleryPlace === id) return;
    // Filtering should not scroll the document back to the section heading.
    history.replaceState(history.state,'',id === 'all' ? '#scenes' : `#scenes/${id}`);
    showScene(id);
  }
  sceneTabs($('#scene-tabs'), galleryPlace, choose);
  bar.onclick = e => {
    const button = e.target.closest('[data-value]') || e.target.closest('.region')?.querySelector('button');
    if (button) choose(button.dataset.value);
  };
  $('#gallery-motion').onclick = () => {
    galleryPaused = !galleryPaused;
    galleryMotion();
  };
}

function sceneClips(id) {
  const goals = recordings[id].first.map((tick,i) =>
    ({id,tick,step:i,caption:places[id].steps[i]}));
  const moments = highlights[id].map(([,tick,...caption]) =>
    ({id,tick,step:`t${tick}`,caption}));
  return [...goals,...moments].sort((a,b) => a.tick-b.tick);
}

function taskTile({id,step,tick,caption}) {
  const [roles,zh,en] = caption;
  const clip = `preview-${id}-${tick}`;
  const target = id === 'hospital' ? 'episodes/hospital' : `episodes/${id}/${step}`;
  return `<a class="task-tile" href="${pageLink(target)}" data-site="${id}">
    <div><video width="480" height="270" preload="none" loop muted playsinline aria-hidden="true"
      data-clip="${clip}.mp4" poster="${asset(clip+'.webp')}"></video>
      <span>${placeName(id)}</span>${icon('diagonal')}</div>
    <b>${tr(zh,en)}</b><small>${roles} · T${number(tick)}</small>
  </a>`;
}

function prepareLane(element, index) {
  const lane = {element, position:0, speed:index ? -.032 : .032, resumeAt:0, held:false};
  const copy = element.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  for (const link of copy.children) link.tabIndex = -1;
  element.append(copy);
  if (index) lane.position = element.firstElementChild.offsetWidth - 100;
  element.scrollLeft = lane.position;
  element.onpointerenter = e => { if (e.pointerType === 'mouse') lane.held = true; };
  element.onpointerdown = () => { lane.held = true; };
  element.onpointerleave = element.onpointercancel = element.onpointerup = e => {
    lane.held = e.pointerType === 'mouse' && element.matches(':hover');
    lane.resumeAt = performance.now() + (e.pointerType === 'mouse' ? 0 : 1400);
  };
  element.onscroll = () => {
    if (lane.held || galleryPaused || performance.now() < lane.resumeAt || element.matches(':focus-within')) {
      lane.position = element.scrollLeft;
    }
  };
  return lane;
}

function showScene(id) {
  const selected = ids.includes(id);
  galleryPlace = selected ? id : 'all';
  const bar = $('#gallery-sites');
  press(bar,galleryPlace);
  markScene($('#scene-tabs'),galleryPlace);
  $('#nav .page-link').href = $('#footer-cases').href = pageLink(selected ? `episodes/${id}` : 'episodes');
  $('.map-bar span').innerHTML = icon('town') + (selected ? label(places[id].place) : tr('小镇全景','Town overview'));
  $('.town-map').style.visibility = selected ? 'hidden' : '';
  $('#scene-orbit').hidden = !selected;
  if (selected) showWorld(id, false);
  else stopWorld();
  const tasks = (selected ? [id] : ids).flatMap(site =>
    sceneClips(site).map((clip,i) => ({...clip,i}))).sort((a,b) => a.i-b.i);
  const wall = $('#task-wall');
  previewObserver.disconnect();
  for (const video of visibleClips) video.pause();
  visibleClips.clear();
  const rows = [tasks.filter((_,i) => !(i%2)), tasks.filter((_,i) => i%2)];
  wall.innerHTML = rows.map(row =>
    `<div class="task-lane"><div class="lane-block">${row.map(taskTile).join('')}</div></div>`).join('');
  lanes = [...wall.children].map(prepareLane);
  for (const video of wall.querySelectorAll('video')) {
    video.muted = true;
    previewObserver.observe(video);
  }
  const name = selected ? label(places[id].place) : tr('全部场景','All settings');
  $('#gallery-label').innerHTML = `<span>${name}</span><span>${selected ? placeName(id) : name}</span> · ${tasks.length} ${tr('个片段','clips')}`;
  const tools = $('#scene-tools');
  tools.innerHTML = selected ? `
    <button class="scene-image">${icon('expand')}${tr('布局','Layout')}</button>
    <button class="panorama-link">${icon('globe')}360°</button>` : '';
  if (selected) {
    $('.scene-image').onclick = () => {
      const title = label(places[id].place);
      dialog(title,'intake-zoom',`<img src="${asset(`layout-${id}.webp`)}" alt="${title}">
        <div class="caption"><p>${label(places[id].intro)}</p></div>`);
    };
    $('.panorama-link').onclick = () => panorama(id);
  }
  $('.gallery-foot span').textContent = tr('悬停让画面停在原位，左右滑动浏览。','Hover to hold a row, or swipe to browse.');
  $('#browse-tasks').href = pageLink(selected ? `episodes/${id}` : 'episodes');
  $('#browse-tasks').innerHTML = tr('完整场景回放','Full episode') + icon('arrow');
  galleryMotion();
}
