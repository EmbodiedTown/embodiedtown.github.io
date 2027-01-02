'use strict';

const hospitalActors = ['H','E1','E2','E3','B1','B2','P'];
const hospitalLogs = {
  astra: {actors:hospitalActors,actions:Array(283),name:'Astra 6.3 High · V15.2'},
  v5: {actors:hospitalActors,actions:Array(527),name:'Sol 6.2 High · V5'}
};
const astraStops = [
  [8,'H','老年患者在问讯台登记','Older patient checks in'],
  [152,'P','药房核验取药凭条','Pharmacy verifies the slip'],
  [180,'P','机械臂为成年患者交付药品','Arm dispenses medication for an adult patient'],
  [264,'E1','首位患者携药离院','First patient leaves with medication'],
  [320,'B2','推床护送老年患者离院','Older patient leaves by bed'],
  [512,'E3','导诊车与推床在入口会车','Escort meets a bed at the entrance',true],
  [524,'E3','问讯台协调通行','Reception sets the order',true],
  [552,'E3','成年患者通过入口','Adult patient clears the entrance'],
  [744,'B2','推床完成第二次接送','Bed completes a second transfer'],
  [796,'E1','老年患者步行离院','Older patient walks out'],
  [1016,'E3','导诊车陪同患儿离院','Escort accompanies a child out'],
  [1104,'E2','最后一位患者携药离院','Last patient leaves with medication']
];
const v5Stops = [
  [8,'H','老年患者在问讯台登记','Older patient checks in'],
  [200,'B2','两科完成','Both visits'],
  [316,'P','药臂接单','Dispensing starts'],
  [348,'B2','推床为老年患者取药','Bed collects medication'],
  [516,'B2','老年患者携药离院','Older patient leaves with medication'],
  [544,'P','药房完成第二次交接','Second pharmacy handoff'],
  [708,'E2','导诊车为成年患者取药','Escort collects medication'],
  [760,'B1','推床再次尝试交接成功','Bed completes handoff on retry'],
  [832,'E1','药房完成第四次交接','Fourth pharmacy handoff'],
  [1064,'E2','出口未能确认药盒在篮内','Basket check fails at the exit'],
  [1208,'E1','另一台导诊车交接受阻','Another escort cannot complete handoff']
];
let loadedShift, shiftRenderer;

// Keep internal ticket IDs for tracking; use the RoboVille cast in visitor-facing text.
const patientGroups = {
  adult: ['成年患者','adult patient'],
  senior: ['老年患者','older patient'],
  child: ['患儿','child']
};
const patientTypes = {
  17:'senior',24:'adult',58:'senior',36:'adult',41:'adult',
  52:'senior',63:'senior',74:'child',85:'senior',96:'senior'
};
function patientName(id) {
  return label(patientGroups[patientTypes[id]]);
}

function hospitalText(zh,en) {
  if (!english) return zh.replace(/(\d+)\s*号(?:患者)?/g, (match,id,offset) => {
    if (!patientTypes[id]) return match;
    const rest = zh.slice(offset+match.length);
    if ((!offset || zh[offset-1]==='。') && /^(您好|请|靠|原地等待|继续跟随)/.test(rest)) {
      return `对${patientName(id)}：`;
    }
    return patientName(id);
  });
  // Only translate IDs addressed in the source, never measurements or slip numbers.
  const text = en.replace(/^Hello, (\d+)\. /, '$1, hello. ');
  return text.replace(/\b(?:patient )?(\d+)\b(, [a-z])?/gi, (match,id,address,offset) => {
    if (!patientTypes[id] || !zh.includes(`${id}号`) || text[offset-1]==='.') return match;
    const name = patientName(id);
    const start = offset===0 || /[.!?] $/.test(text.slice(0,offset));
    if (start && address) return `To the ${name}: ${address.at(-1).toUpperCase()}`;
    if (text[offset+match.length] === ':') return name[0].toUpperCase()+name.slice(1);
    return (start ? 'The ' : 'the ') + name + (address || '');
  });
}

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
    button.querySelector('span').textContent = hospitalText(records[i][4], records[i][2]);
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

function showHospital(step,preserve) {
  // Only timestamped historical case links open the archived evidence.
  const shift = step?.startsWith('v5-') ? 'v5' : 'astra';
  const log = hospitalLogs[shift];
  const rounds = log.actions.length;
  const legacy = shift === 'v5';
  $('#episodes-title').textContent = legacy ? tr('历史案例 · Sol V5','Archived case · Sol V5') :
    tr('从问讯到携药离院','From check-in to discharge');
  $('#episodes .heading p').textContent = legacy ? tr(
    '四位患者完成两科就诊并取药。两位老年患者携药离院，另外两位成年患者在出口未通过药盒核验。',
    'Four patients completed both visits and collected medication. Two older patients left with their medication. Two adult patients did not pass the basket check at the exit.') :
    tr('问讯台确认就诊需求，导诊车陪同能步行的患者，推床接送需要卧床的患者。10 位患者均完成两科就诊，从药房取药后离院。',
       'At check-in, each patient is matched with a walking escort or a robotic bed. All ten patients completed two clinic visits and left with their medication.');
  $('#episode-note').textContent = tr(
    `Hospital-Bench · ${log.name} · 种子 5197 · ${rounds} 轮，每轮 4 秒。机载视角为轨迹重建，小窗标注最近一次相机输入的轮次。广播与回执按患者类别展示。`,
    `Hospital-Bench · ${log.name} · Seed 5197 · ${rounds} rounds of 4 s. Onboard views are reconstructed; thumbnails show the latest recorded input and its round. Translated broadcasts and receipts use patient groups instead of ticket numbers.`);
  if (preserve && world?.shift === shift) return translateWorld(world);
  const [,stamp,role] = /^(?:v5|astra)-(\d+)-(H|P|E[123]|B[12])$/.exec(step) || [];
  const start = Math.min(rounds*4,Number(stamp)||0);
  if (world?.shift === shift && world.ready) {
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
  showWorld('hospital',true,start,!reducedMotion.matches,role ? 1 : 4,shift,role);
}

async function loadHospital(s) {
  const node = key => wardStage.querySelector(`[data-part="${key}"]`);
  const orbit = wardStage.querySelector('.sphere');
  orbit.dataset.part = 'orbit';
  orbit.textContent = tr('环绕','Orbit 360°');
  if (loadedShift !== s.shift) {
    node('loading').textContent = tr('正在加载全院班次与七路相机…','Loading the hospital shift and seven cameras…');
    const [run,inputs,buffer] = await Promise.all([
      worldData(`${s.shift}-run`),worldData(`${s.shift}-inputs`),worldData(`${s.shift}-motion`,true)
    ]);
    if (s !== world) return;
    if (run.rounds !== s.log.actions.length) throw Error('Incorrect hospital replay length');
    const robots = Object.fromEntries(s.log.actors.map(role => {
      const [name,type] = {H:['问讯','Reception'],E:['导诊','Escort'],B:['病床','Bed'],P:['药房','Pharmacy']}[role[0]];
      return [role,{role:name,type}];
    }));
    const motion = new Int16Array(buffer);
    const stride = motion.length / (run.rounds*40);
    for (let i=stride;i<motion.length;i++) motion[i] += motion[i-stride];
    s.log.run = {...run,inputs,motion,plan:{robots}};
    s.log.actions = run.actions;
    if (loadedShift) delete hospitalLogs[loadedShift].run;
    loadedShift = s.shift;
  }
  s.run = s.log.run;
  cameraPanel(s);
  if (!shiftRenderer) {
    if (!node('screen')) {
      const canvas = document.createElement('canvas');
      canvas.dataset.part = 'screen';
      node('scene').prepend(canvas);
    }
    const duration = clock(s.run.rounds*4);
    node('loading').textContent = tr(`正在还原 ${duration} 的三维轨迹…`,`Restoring ${duration} of 3D motion…`);
    const meshes = await worldData('v5-meshes');
    if (s !== world) return;
    try {
      shiftRenderer = await hospitalRenderer({root:wardStage,meshes,run:s.run,patientName});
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
    s.engine.setShift(s.run);
    s.engine.home();
    s.engine.draw(s.time);
    if (s.role) s.engine.select(s.role,'follow');
  }
  node('loading').hidden = true;
}

function hospitalChapters(s,goals,seek) {
  const stops = s.shift === 'astra' ? astraStops : v5Stops;
  goals.innerHTML = stops.map(([t,role,zh,en,atStart]) =>
    `<button data-tick="${t/4}" data-role="${role}" ${atStart?'data-start':''}><small>${clock(t)}</small>${tr(zh,en)}</button>`).join('');
  goals.onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    const tick = Number(button.dataset.tick);
    // A broadcast starts a round; a handoff receipt closes the preceding round.
    seek(tick*4,button.hasAttribute('data-start') ? tick+1 : tick);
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
    `${clock(receipt[0])} · ${receipt[1]} · ${hospitalText(receipt[5],receipt[3])}` : '';
  const messages = [];
  for (let i=s.tick-1;i>=0 && messages.length<3;i--) {
    for (const [role,action] of Object.entries(s.run.actions[i])) {
      if (!action.say) continue;
      const row = document.createElement('li');
      row.textContent = `${clock(i*4)}  ${role} · ${hospitalText(action.sayZh,action.say)}`;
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
