'use strict';

// The town tasks and the full hospital shift use different pose formats.
let stage = document.createElement('div');
stage.className = 'world';
stage.innerHTML = `
  <div data-part="scene">
    <div data-part="loading" role="status"></div>
    <div data-part="hint"></div>
    <div class="view-tools">
      <button data-part="home"></button><button data-part="top"></button>
      <button data-part="follow"></button><button data-part="pov"></button>
      <button data-part="path"></button><button class="sphere">360°</button>
    </div>
    <div data-part="actors"></div>
    <div hidden>
      <div data-part="sensor"></div><div data-part="guidebar"></div><div data-part="metric"></div>
      <button data-part="labels" class="on"></button>
      <select data-part="layer"><option value="cut"></option><option value="open"></option></select>
    </div>
  </div>`;
const townStage = stage;
const wardStage = stage.cloneNode(true);
const part = name => stage.querySelector(`[data-part="${name}"]`);
let world, renderer, loadedScene;
let worldQueue = Promise.resolve();

async function worldData(key, binary = false) {
  const file = `${key}.bin`;
  const embedded = document.getElementById(`file-${file}`);
  let stream;
  if (embedded) {
    const data = embedded.textContent;
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) :
      Uint8Array.from(atob(data), c => c.charCodeAt(0));
    stream = new Blob([bytes]).stream();
  } else {
    const response = await fetch(asset(file));
    if (!response.ok) throw Error(`${file}: ${response.status}`);
    stream = response.body;
  }
  const decoded = new Response(stream.pipeThrough(new DecompressionStream('gzip')));
  return binary ? decoded.arrayBuffer() : decoded.json();
}

function stopWorld() {
  if (!world) return;
  cancelAnimationFrame(world.frame);
  world.video?.pause();
  world.video?.remove();
  stage.remove();
  world = null;
}

function selectCamera(role, mode = 'pov') {
  if (!world?.ready || !world.engine) return;
  world.engine.select(role, mode);
  world.engine.draw(world.time * world.rate);
}

function translateWorld(s) {
  part('loading').textContent = tr('加载三维场景…','Loading 3D scene…');
  part('hint').textContent = tr('拖动旋转 · 滚轮缩放','Drag to orbit · Scroll to zoom');
  for (const [key,zh,en] of [['home','全景','Orbit'],['top','俯视','Top'],['follow','跟随','Follow'],
    ['pov','机载','Onboard'],['path','轨迹','Paths']]) part(key).textContent = tr(zh,en);
  if (s.shift) stage.querySelector('.sphere').textContent = tr('环绕','Orbit 360°');
  if (s.episode) episodeControls(s);
  if (!s.ready) return;
  if (s.flat) part('hint').textContent = s.shift ? tr('WebGL 不可用 · 相机输入模式','WebGL unavailable · Recorded inputs') :
    tr('WebGL 不可用 · 录像模式','WebGL unavailable · Video mode');
  translateActors(s);
  if (s.episode) {
    cameraPanel(s);
    s.tick = 0;
    updateEpisode(s);
  }
}

function translateActors(s) {
  if (!s.engine) return;
  const robots = s.run.plan.robots;
  if (s.shift) {
    s.engine.setRoleNames(Object.fromEntries(Object.entries(robots).map(([id,r]) => [id,tr(r.role,r.type)])));
    return;
  }
  const pins = {F:['固定臂','Fixed arm'], R:['移动臂','Mobile arm'], P:['巡检','Patrol'], A:['G1 甲','G1 A'], B:['G1 乙','G1 B']};
  for (const el of stage.querySelectorAll('.pin, [data-part="actors"] button')) {
    const id = el.firstElementChild.textContent;
    const robot = robots[id];
    const role = tr(robot.roleZh,robot.role);
    el.lastElementChild.textContent = el.classList.contains('pin') ? label(pins[id]) : role;
    el.title = `${robot.type} · ${role}`;
  }
}

function showWorld(id, episode, time = 0, playing = false, speed = 4, shift = false, role = null) {
  stopWorld();
  stage = shift ? wardStage : townStage;
  const session = world = {id,episode,time,playing,speed,shift,role,ready:false,tick:0,
    rate:shift ? 1 : 8, seconds:shift ? 4 : 2, log:shift ? hospitalLog : recordings[id]};
  stage.classList.toggle('compact-map',!episode);
  stage.classList.remove('flat');
  part('loading').hidden = false;
  translateWorld(session);
  part('path').classList.remove('on');
  if (!shift) stage.querySelector('.sphere').onclick = () => panorama(id);
  $(episode ? '#episode-scene' : '#scene-orbit').append(stage);
  if (episode) $('#episode-cameras').replaceChildren();
  $('#hospital-log').hidden = !shift;
  // A load disposes the previous scene's meshes, so loads must not overlap.
  worldQueue = worldQueue.then(async () => {
    if (session !== world) return;
    if (shift) await loadHospital(session);
    else await loadTown(session);
    if (session !== world) return;
    session.ready = true;
    translateActors(session);
    session.last = performance.now();
    advanceWorld(session.last);
  }).catch(error => {
    if (session !== world) return;
    console.error(error);
    part('loading').textContent = tr('场景加载失败，请刷新重试','Scene unavailable. Reload to retry.');
  });
}

async function loadTown(session) {
    const {id,episode} = session;
    session.run = loadedScene?.plan.id === id ? loadedScene : await worldData(`run-${id}`);
    if (session !== world) return;
    if (episode) cameraPanel(session);
    try {
      if (!renderer) renderer = await townRenderer(townStage,worldData,selectCamera,() => {
        if (world) world.playing = false;
      });
      if (session !== world) return;
      if (loadedScene !== session.run) {
        const scene = await worldData(`scene-${id}`);
        if (session !== world) return;
        loadedScene = null;
        await renderer.load(session.run,scene);
        loadedScene = session.run;
      }
      if (session !== world) return;
      renderer.home();
      session.engine = renderer;
      part('loading').hidden = true;
    } catch (error) {
      if (session !== world) return;
      console.warn('3D scene unavailable:',error);
      stage.classList.add('flat');
      part('loading').hidden = true;
      part('hint').hidden = false;
      part('hint').textContent = tr('WebGL 不可用 · 录像模式','WebGL unavailable · Video mode');
      const video = session.video = document.createElement('video');
      video.muted = video.playsInline = true;
      video.poster = asset(`layout-${id}.webp`);
      if (episode) video.src = asset(`work-${id}.mp4`);
      part('scene').prepend(video);
    }
}

document.addEventListener('visibilitychange', () => {
  if (world) world.last = performance.now();
});

function advanceWorld(now) {
  const s = world;
  const duration = s.log.actions.length * s.seconds;
  const active = s.playing && !viewer.open && !document.hidden;
  if (active && !s.suspended) {
    s.time = Math.min(duration,s.time + Math.max(0,now-s.last)/1000*s.speed);
    if (s.time >= duration) s.playing = false;
  }
  s.suspended = viewer.open || document.hidden;
  s.last = now;
  if (s.engine) s.engine.draw(s.time * s.rate);
  else if (s.video && s.episode) {
    const v = s.video;
    if (Math.abs(v.currentTime-s.time/4) > (active ? .25 : .01)) v.currentTime = s.time/4;
    v.playbackRate = s.speed/4;
    if (active && v.paused) v.play().catch(() => {});
    if (!active && !v.paused) v.pause();
  }

  if (s.episode) updateEpisode(s);
  s.frame = requestAnimationFrame(advanceWorld);
}

function showEpisode(id, step, preserve) {
  const site = places[id], log = recordings[id];
  sceneTabs($('#episode-sites'),id,key => { location.hash = `episodes/${key}`; });
  const shift = id === 'hospital' && (step === undefined || step.startsWith('v5'));
  hospitalSwitch(id,shift);
  if (shift) return showHospital(step,preserve);
  $('#episodes-title').textContent = label(site.mission);
  $('#episodes .heading p').textContent = label(site.intro);
  $('#episode-note').textContent = tr(
    `GPT-6.2-Sol · ${log.version} · 第 ${log.prefix} 拍后续跑，每拍 2 秒。机载画面按轨迹和镜头朝向重建，小窗显示最近一次决策的相机输入缩略图，T 为采集拍次。`,
    `GPT-6.2-Sol · ${log.version} · Continued after tick ${log.prefix}, 2 s per tick. Onboard views are reconstructed from poses. Thumbnails show the latest recorded camera input at the indicated tick.`);
  if (preserve && world?.episode && !world.shift && world.id === id) return translateWorld(world);
  const moment = highlights[id].find(([,tick]) => step === `t${tick}`);
  const tick = log.first[Number(step)];
  const start = moment ? moment[0] : tick ? Math.max(0,tick-6,log.first[Number(step)-1] || 0) : 0;
  showWorld(id,true,start*2,!reducedMotion.matches,world?.speed);
}

function episodeControls(s) {
  const controls = $('#episode-controls');
  const duration = s.log.actions.length*s.seconds;
  controls.innerHTML = `
    <input id="ep-seek" type="range" min="0" max="${duration}" value="${s.time}" step="any" aria-label="${tr('回放时间','Playback position')}">
    <div>
      <button id="ep-prev" aria-label="${tr('上一拍','Previous tick')}">${icon('arrow')}</button>
      <button id="ep-play"></button>
      <button id="ep-next" aria-label="${tr('下一拍','Next tick')}">${icon('arrow')}</button>
      <output id="ep-time"></output>
      <select id="ep-speed" aria-label="${tr('播放速度','Playback speed')}">
        ${(s.shift ? [1,2,4,8,16,32] : [1,2,4,8]).map(n => `<option value="${n}" ${s.speed===n?'selected':''}>${n}×</option>`).join('')}
      </select>
    </div>`;
  const seek = (time,goal) => {
    s.time = Math.max(0,Math.min(duration,time));
    s.goal = goal;
    s.playing = false;
    s.tick = 0;
  };
  $('#ep-seek').oninput = e => seek(Number(e.target.value));
  $('#ep-speed').onchange = e => { s.speed = Number(e.target.value); };
  $('#ep-prev').onclick = () => seek((Math.ceil(s.time/s.seconds)-1)*s.seconds);
  $('#ep-next').onclick = () => seek((Math.floor(s.time/s.seconds)+1)*s.seconds);
  $('#ep-play').onclick = () => {
    if (s.time >= duration) s.time = 0;
    s.goal = null;
    s.playing = !s.playing;
    s.last = performance.now();
    updatePlay(s);
  };
  updatePlay(s);
  const goals = $('#episode-goals');
  if (s.shift) return hospitalChapters(s,goals,seek);
  goals.innerHTML = places[s.id].steps.map(([,zh,en],i) =>
    `<button data-tick="${s.log.first[i]}"><small>T${number(s.log.first[i])}</small>${tr(zh,en)}</button>`).join('');
  goals.onclick = e => {
    const button = e.target.closest('button');
    if (button) seek(Number(button.dataset.tick)*2, Number(button.dataset.tick));
  };
}

function updatePlay(s) {
  const button = $('#ep-play');
  button.innerHTML = icon(s.playing ? 'pause' : 'play');
  button.setAttribute('aria-label',s.playing ? tr('暂停','Pause') : tr('播放','Play'));
  s.wasPlaying = s.playing;
}

function cameraPanel(s) {
  const cameras = $('#episode-cameras');
  cameras.innerHTML = `<h3>${tr('机器人视角','Robot cameras')}<small>${s.log.actors.length} CAM</small></h3>
    <p>${tr('点画面切换机载视角，点右上角放大输入图。','Select a feed for its onboard view, or enlarge a recorded input.')}</p>
    <div class="feeds">${s.log.actors.map(role => {
      const robot = s.run.plan.robots[role];
      return `<div class="feed" data-role="${role}">
        <button class="feed-view" aria-label="${role} · ${tr('机载视角','Onboard camera')}">
          <img alt=""><span></span>
        </button>
        <button class="feed-expand" aria-label="${role} · ${tr('放大输入图','Enlarge camera input')}">${icon('expand')}</button>
        <strong>${role} · ${tr(robot.roleZh || robot.role,robot.type)}</strong><code></code>
      </div>`;
    }).join('')}</div>`;
  s.feeds = all('.feed');
  cameras.onclick = e => {
    const feed = e.target.closest('.feed');
    if (!feed) return;
    const role = feed.dataset.role;
    if (s.video || s.flat || e.target.closest('.feed-expand')) {
      const image = feed.querySelector('img');
      if (!image.hasAttribute('src')) return;
      dialog(image.alt,'intake-zoom',`<img src="${image.src}" alt="${image.alt}">`);
    } else {
      selectCamera(role);
      if (matchMedia('(max-width:940px)').matches) $('#episode-scene').scrollIntoView({block:'center'});
    }
  };
}

function updateEpisode(s) {
  const tick = s.goal || Math.min(s.log.actions.length,Math.floor(s.time/s.seconds)+1);
  const {mode,actor} = part('scene').dataset;
  const ended = s.time === s.log.actions.length*s.seconds;
  if (s.wasPlaying !== s.playing) updatePlay(s);
  if (s.displayTime !== s.time || s.tick !== tick) {
    s.displayTime = s.time;
    $('#ep-seek').value = s.time;
    $('#ep-time').textContent = `${clock(s.time)} / ${clock(s.log.actions.length*s.seconds)} · T${number(tick)}`;
  }
  if (s.tick === tick && s.mode === mode && s.actor === actor && s.ended === ended) return;
  s.tick = tick;
  s.mode = mode;
  s.actor = actor;
  s.ended = ended;
  for (const goal of all('#episode-goals button')) {
    goal.classList.toggle('done',s.time >= Number(goal.dataset.tick)*s.seconds);
  }
  for (const feed of s.feeds) {
    const role = feed.dataset.role;
    const [at,image] = s.run.inputs[role].findLast(([at]) => at <= tick) || [];
    const thumb = feed.querySelector('img');
    if (!image) {
      thumb.removeAttribute('src');
      delete thumb.dataset.at;
      feed.querySelector('span').textContent = tr('尚未采集','No input yet');
    } else if (Number(thumb.dataset.at) !== at) {
      thumb.dataset.at = at;
      thumb.src = `data:image/webp;base64,${image}`;
      thumb.alt = `${placeName(s.id)} · ${role} · ${tr('相机输入','Camera input')} T${number(at)}`;
      feed.querySelector('span').textContent = `T${number(at)}`;
    }
    const action = s.log.actions[tick-1][role];
    feed.querySelector('code').textContent = s.shift ? hospitalAction(action) : `${action[0]} · ${action.at(-1)}`;
    feed.querySelector('.feed-view').setAttribute('aria-pressed',String(!s.video && actor === role && mode === 'pov'));
  }
  if (s.shift) updateHospital(s);
}
