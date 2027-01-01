'use strict';

const hospitalLog = {actors:['H','E1','E2','E3','B1','B2','P'],actions:Array(527)};
const hospitalStops = [
  [8,'H','17 号问讯','17 · intake'],
  [200,'B2','两科完成','Both visits'],
  [316,'P','药臂接单','Dispensing starts'],
  [348,'B2','17 号取药','17 · pickup'],
  [516,'B2','17 号携药离院','17 · exit'],
  [544,'P','58 号取药','58 · pickup'],
  [708,'E2','36 号取药','36 · pickup'],
  [760,'B1','58 号携药离院','58 · exit'],
  [832,'E1','24 号取药','24 · pickup'],
  [1064,'E2','36 号交接被拒','36 · refused'],
  [1208,'E1','24 号交接被拒','24 · refused']
];
let shiftRun, shiftRenderer;

function openWardEvidence(item) {
  const records = wardReceipts[item.key];
  const photos = !!item.points;
  const kind = photos ? tr('未完成班次 · 机载输入与广播','Interrupted run · inputs and radio') :
    tr('完整班次片段 · 点时间定位','Shift excerpt · select a timestamp');
  dialog(label(item.name),'screening ward-proof',`
    <div class="proof-head"><b>${studyName(item)} · ${clock(item.at)}–${clock(item.end)}</b>
    <small>${kind}</small><p>${label(item.text)}</p></div>
    <div class="proof-grid">
      ${photos ? '<img class="proof-photo" alt="">' : '<div class="cinema"></div>'}
      <ol>${records.map(([time,role],i) => `<li><button data-row="${i}">
        <strong>${clock(time)} · ${role}${photos ? ` · T${time/4+1}` : ''}</strong><span></span>
      </button></li>`).join('')}</ol>
    </div>`);
  viewer.scrollTop = 0;
  const buttons = all('.proof-grid button[data-row]');
  const video = photos ? null : cinema($('#viewer .cinema'),item.key,label(item.name));
  function highlight(i) {
    const [time,role,,file] = records[i];
    for (const [j,b] of buttons.entries()) b.setAttribute('aria-pressed',String(photos ? j===i : records[j][0]===time));
    if (photos) {
      $('.proof-photo').src = asset(file);
      $('.proof-photo').alt = `${role} · T${time/4+1}`;
    }
  }
  buttons.forEach((button,i) => {
    button.querySelector('span').textContent = tr(records[i][4], records[i][2]);
    button.onclick = () => {
      highlight(i);
      if (video) play(video,records[i][0]-item.at);
    };
  });
  if (photos) highlight(0);
  else {
    let current = -1;
    const list = $('.proof-grid ol');
    video.ontimeupdate = () => {
      if (!video.isConnected) return;
      const i = records.findLastIndex(([time]) => time <= item.at+video.currentTime);
      if (i < 0 || i===current) return;
      current = i;
      highlight(i);
      list.scrollTop = buttons[i].offsetTop - list.clientHeight/3;
    };
    play(video,0);
  }
}

function hospitalSwitch(id,shift) {
  const bar = $('#hospital-switch');
  bar.hidden = id !== 'hospital';
  if (bar.hidden) return;
  bar.innerHTML = `<a href="#episodes/hospital" ${shift?'aria-current="page"':''}>${tr('整班回放','Full shift')} · Hospital-Bench V5</a>
    <a href="#episodes/hospital/tasks" ${shift?'':'aria-current="page"'}>${tr('院内任务 · 转运与配送','Town tasks · Transfer & delivery')}</a>
    ${shift ? `<a href="#episodes/hospital/v5-316-P">${icon('play')}${tr('看药臂交接','Watch pickup')}</a>
      <a href="#episodes/hospital/v5-504-B2">${icon('play')}${tr('看携药离院','Watch exit')}</a>` : ''}`;
}

function showHospital(step,preserve) {
  $('#episodes-title').textContent = tr('从问讯台到携药离院','From intake to the hospital exit');
  $('#episodes .heading p').textContent = tr(
    '10 人入院，6 人完成问讯，4 人完成两科并取药。17、58 号携药离院；36、24 号到达出口时，系统判定药盒已脱离篮底。',
    'Ten arrived, six completed intake and four finished both visits and collected medication. Patients 17 and 58 exited with it. At the exit, the simulator reported that 36 and 24 had lost basket support.');
  $('#episode-note').textContent = tr(
    'Hospital-Bench · Sol 6.2 High · V5 · 种子 5197 · 527 轮，每轮 4 秒。机载视角为轨迹重建，小窗标注最近一次相机输入的轮次。广播与回执使用仿真原文。',
    'Hospital-Bench · Sol 6.2 High · V5 · Seed 5197 · 527 rounds of 4 s. Onboard views are reconstructed; thumbnails show the latest recorded input and its round. Messages and receipts are translated from Chinese.');
  if (preserve && world?.shift) return translateWorld(world);
  const [,stamp,role] = /^v5-(\d+)-(H|P|E[123]|B[12])$/.exec(step) || [];
  const start = Math.min(2108,Number(stamp)||0);
  if (world?.shift && world.ready) {
    world.time = start;
    world.role = role;
    world.goal = null;
    world.tick = 0;
    world.speed = role ? 1 : 4;
    $('#ep-speed').value = world.speed;
    world.playing = !reducedMotion.matches;
    world.last = performance.now();
    world.engine?.draw(start);
    if (role) selectCamera(role,'follow');
    else world.engine?.home();
    return;
  }
  showWorld('hospital',true,start,!reducedMotion.matches,role ? 1 : 4,true,role);
}

async function loadHospital(s) {
  const node = key => wardStage.querySelector(`[data-part="${key}"]`);
  const orbit = wardStage.querySelector('.sphere');
  orbit.dataset.part = 'orbit';
  orbit.textContent = tr('环绕','Orbit 360°');
  if (!shiftRun) {
    node('loading').textContent = tr('正在加载全院班次与七路相机…','Loading the hospital shift and seven cameras…');
    const [run,inputs] = await Promise.all([worldData('v5-run'),worldData('v5-inputs')]);
    const robots = Object.fromEntries(hospitalLog.actors.map(role => {
      const [name,type] = {H:['问讯','Reception'],E:['导诊','Escort'],B:['病床','Bed'],P:['药房','Pharmacy']}[role[0]];
      return [role,{role:name,type}];
    }));
    shiftRun = {...run,inputs,plan:{robots}};
    hospitalLog.actions = run.actions;
  }
  if (s !== world) return;
  s.run = shiftRun;
  cameraPanel(s);
  if (!shiftRenderer) {
    if (!node('screen')) {
      const canvas = document.createElement('canvas');
      canvas.dataset.part = 'screen';
      node('scene').prepend(canvas);
    }
    node('loading').textContent = tr('正在还原 35:08 的三维轨迹…','Restoring 35:08 of 3D motion…');
    const [meshes,buffer] = await Promise.all([worldData('v5-meshes'),worldData('v5-motion',true)]);
    if (s !== world) return;
    const motion = new Int16Array(buffer);
    const stride = motion.length / (s.run.rounds*40);
    for (let i=stride;i<motion.length;i++) motion[i] += motion[i-stride];
    s.run.motion = motion;
    try {
      shiftRenderer = await hospitalRenderer({root:wardStage,meshes,run:s.run});
    } catch (error) {
      console.warn('Hospital 3D unavailable',error);
      s.flat = true;
      wardStage.classList.add('flat');
      node('hint').textContent = tr('WebGL 不可用 · 相机输入模式','WebGL unavailable · Recorded inputs');
    }
  }
  if (s !== world) return;
  s.engine = shiftRenderer;
  if (s.engine) {
    s.engine.resetTrail();
    s.engine.home();
    s.engine.draw(s.time);
    if (s.role) s.engine.select(s.role,'follow');
  }
  node('loading').hidden = true;
}

function hospitalChapters(s,goals,seek) {
  goals.innerHTML = hospitalStops.map(([t,role,zh,en]) =>
    `<button data-tick="${t/4}" data-role="${role}"><small>${clock(t)}</small>${tr(zh,en)}</button>`).join('');
  goals.onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    const tick = Number(button.dataset.tick);
    seek(tick*4,tick);
    s.role = button.dataset.role;
    if (s.engine) {
      s.engine.draw(s.time);
      selectCamera(s.role,'follow');
    }
  };
  $('#hospital-log').innerHTML = '<strong></strong><p></p><ol></ol>';
}

function hospitalAction(action) {
  if (!action) return tr('待命','Standby');
  return action.ops.join(' → ') || (action.say ? tr('广播','Broadcast') : tr('观察','Observe'));
}

function updateHospital(s) {
  const log = $('#hospital-log');
  const events = s.run.events.filter(([t]) => t<=s.time);
  const count = term => events.filter(e => e[4] === term).length;
  log.querySelector('strong').textContent = [
    `${tr('两科完成','Both visits')} ${count('visits')}`,
    `${tr('取药','Pickup')} ${count('pickup')}`,
    `${tr('携药离院','Exit with medication')} ${count('exit')}`
  ].join('   ·   ');
  const receipt = events.at(-1);
  log.querySelector('p').textContent = receipt ?
    `${clock(receipt[0])} · ${receipt[1]}${receipt[2] ? ` / #${receipt[2]}` : ''} · ${tr(receipt[5],receipt[3])}` : '';
  const messages = [];
  for (let i=s.tick-1;i>=0 && messages.length<3;i--) {
    for (const [role,action] of Object.entries(s.run.actions[i])) {
      if (!action.say) continue;
      const row = document.createElement('li');
      row.textContent = `${clock(i*4)}  ${role} · ${tr(action.sayZh,action.say)}`;
      messages.push(row);
    }
  }
  log.querySelector('ol').replaceChildren(...messages.slice(0,3));
  if (s.flat) {
    const thumb = s.feeds.find(f => f.dataset.role === s.role && f.querySelector('img').hasAttribute('src')) ||
      s.feeds.find(f => f.querySelector('img').hasAttribute('src'));
    wardStage.style.background = thumb ? `center/contain no-repeat url(${thumb.querySelector('img').src})` : '';
  }
}
