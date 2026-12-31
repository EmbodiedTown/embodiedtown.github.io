'use strict';

const levels = typeof module === 'undefined' ? researchMap : require('./taxonomy.js');
const mapSites = {
  cafe: ['咖啡店','Café'], hospital: ['医院','Hospital'], supermarket: ['超市','Market'],
  flower_shop: ['花店','Florist'], pharmacy: ['药店','Pharmacy'], villa: ['住宅','Home'],
  park: ['公园','Park'], street: ['街道','Street'], bar: ['酒吧 · 扩展','Bar · extension']
};
const palettes = [
  ['#096752','#145347','#93cfbe','#c3e6da','#e7f5ef'],
  ['#355884','#213e6a','#a5c4e7','#cbdff4','#edf4fc'],
  ['#914918','#703814','#f0bd87','#f9dcb9','#fff1df']
];
const objectives = [
  ['任务完成质量与效率','Task quality and efficiency'],
  ['协作效率与自发组织','Team efficiency and emergent organisation'],
  ['人的福祉、权利与公平','Human welfare, rights and fairness']
];
const readings = levels.flatMap(level => level.children.flatMap(domain =>
  domain.children.flatMap(focus => focus.children.map(item => ({level, domain, focus, item})))));
// Keep existing numbered case links stable when inserting evidence into earlier branches.
readings.sort((a,b) => Number(!!a.item.added) - Number(!!b.item.added));
const rings = ['level','domain','focus','item'];
const domains = levels.flatMap(l => l.children);
const dimensions = domains.flatMap(d => d.children);
const layerNames = [
  ['智能层级','Intelligence level'], ['能力领域','Capability domain'],
  ['研究维度','Research dimension'], ['场景案例','Scenario cases']
];
const mapIcons = [
  '<rect x="-17" y="-10" width="34" height="25" rx="7"/><path d="M0 -10v-6M-7 0v4M7 0v4M-22 -1v7M22 -1v7"/><circle cy="-19" r="2.5"/>',
  [[0,-11],[-11,8],[11,8]].map(([x,y]) =>
    `<path transform="translate(${x} ${y})" d="M0 -10L9 -5V5L0 10L-9 5V-5Z"/>`).join(''),
  '<path d="M0 16L-16 0C-28 -15 -8 -25 0 -12C8 -25 28 -15 16 0Z M-12 -1H-5L-2 -7L3 6L6 -1H12"/>'
];

const countsByNode = new Map();
for (const reading of readings) {
  for (const key of rings) {
    const node = reading[key];
    countsByNode.set(node, (countsByNode.get(node) || 0) + 1);
  }
}
const caseCount = node => countsByNode.get(node);
const mapPoint = (r, a) => [r * Math.sin(a*Math.PI/180), -r * Math.cos(a*Math.PI/180)]
  .map(v => +v.toFixed(3));

// Fillet the ends of each radial bar without rounding its quantitative radius.
function petal(a, b, inner, outer) {
  const corner = Math.min(10, inner * (b-a) * Math.PI / 720, (outer-inner)/3);
  const di = 180 * corner / (Math.PI * inner), dO = 180 * corner / (Math.PI * outer);
  const p = mapPoint;
  return `M${p(inner+corner,a)} L${p(outer-corner,a)} Q${p(outer,a)} ${p(outer,a+dO)}
    A${outer},${outer} 0 ${b-a-2*dO>180?1:0} 1 ${p(outer,b-dO)}
    Q${p(outer,b)} ${p(outer-corner,b)} L${p(inner+corner,b)}
    Q${p(inner,b)} ${p(inner,b-di)} A${inner},${inner} 0 ${b-a-2*di>180?1:0} 0 ${p(inner,a+di)}
    Q${p(inner,a)} ${p(inner+corner,a)}Z`;
}

function explorerSVG(en, root = null, interactive = false) {
  const point = mapPoint;
  const string = pair => pair[Number(en)].replaceAll('&','&amp;').replaceAll('<','&lt;');
  const title = en ? 'RoboTown · Intelligence map' : 'RoboTown · 智能图谱';
  const nodes = root ? root.children : [levels[0],levels[2],levels[1]];
  const depth = root ? rings.findIndex(k => readings.some(row => row[k] === root)) + 1 : 0;
  const single = depth === 3;
  const chart = [];
  const outerNodes = single ? nodes : nodes.flatMap(n => n.children);
  const maximum = Math.max(...outerNodes.map(caseCount));
  const base = single ? 172 : 258;
  const tip = n => single ? 430 : 347 + 145 * caseCount(n) / maximum;
  const lines = name => {
    if (!en || name.length < 12) return [name];
    const split = name.replace(' &amp; ', ' &amp;|').replace('Decision-making','Decision-|making');
    if (split.includes('|')) return split.split('|');
    const words = name.split(' ');
    if (words.length === 1) return words;
    const cut = Math.ceil(words.length/2);
    return [words.slice(0,cut).join(' '),words.slice(cut).join(' ')];
  };
  const words = (name, size, y=0) => {
    const parts = lines(name);
    return parts.map((part,i) =>
      `<text y="${y + size*(.34+(i-(parts.length-1)/2)*1.06)}" font-size="${size}" font-weight="650">${part}</text>`).join('');
  };
  function draw(node, ring, start, end, outer) {
    const index = readings.findIndex(r => r[ring] === node);
    const g = levels.indexOf(readings[index].level);
    const [dark,ink,mid,pale] = palettes[g];
    const count = caseCount(node);
    const name = string(node.name);
    const gap = outer ? .66 : .95;
    const geometry = [start+gap/2,end-gap/2,outer ? base : 116,outer ? tip(node) : 250];
    const midAngle = (start+end)/2;
    const isLeaf = ring === 'item';
    const location = isLeaf ? string(mapSites[node.site]) : '';
    const subtitle = isLeaf ? location : `${count}${en ? ' cases' : ' 个案例'}`;
    const radius = outer ? (base+tip(node))/2 : 183;
    const multi = lines(name).length > 1;
    const length = Math.max(...lines(name).map(s => s.replaceAll('&amp;','&').length));
    const limit = outer ? Math.min(198, tip(node)-base-20, radius*(end-start)*Math.PI/180-24) :
      ring === 'level' ? 124 : 110;
    const size = Math.min(en ? 24 : 27, Math.floor(limit/(length*(en ? .58 : 1))));
    const numbered = ring === 'level' ? `<g transform="translate(0 -39)" fill="none" stroke="white" stroke-width="3">${mapIcons[g]}</g>` : '';
    const offset = ring === 'level' ? 5 : -11;
    const attrs = interactive ? `role="button" tabindex="0" data-ring="${ring}" data-case="${index}" data-count="${count}"
      data-geometry="${geometry}" aria-label="${name} · ${subtitle}"` : '';
    chart.push(`<g ${attrs}><title>${name} · ${subtitle}</title>
      <path d="${petal(...geometry)}" fill="${outer ? pale : dark}" stroke="${outer ? mid : dark}" stroke-width="1.5"/>
      <g transform="translate(${point(radius,midAngle)})" fill="${outer ? ink : 'white'}">
        ${numbered}${words(name,size,offset)}
        <text y="${offset+(multi ? 44 : 32)}" font-size="${isLeaf ? 18 : 17}" font-weight="500" opacity=".88">${subtitle}</text>
      </g></g>`);
  }
  // Reserve space for short labels; the bar tip, not the wedge area, encodes count.
  const unit = outerNodes.length > 10 ? 15 : 0;
  const weight = (360 - unit * outerNodes.length) / (root ? caseCount(root) : readings.length);
  let angle = single && nodes.length === 1 ? 90 : 0;
  for (const node of nodes) {
    const from = angle;
    if (single) {
      angle += 360 / nodes.length;
      draw(node,'item',from,angle,true);
    } else {
      for (const child of node.children) {
        const stop = angle + unit + weight*caseCount(child);
        draw(child,rings[depth+1],angle,stop,true);
        angle = stop;
      }
      draw(node,rings[depth],from,angle,false);
    }
  }
  const back = en ? 'Back' : '返回上级';
  const hub = root ? `<g ${interactive ? `role="button" tabindex="0" data-up="" aria-label="${back}"` : ''}>
    <circle r="${single ? 160 : 108}" fill="#112e2a"/>
    <path d="M14 -42H-14M-4 -52L-14 -42L-4 -32" fill="none" stroke="#ffdc92" stroke-width="4"/>
    <g fill="white">${words(string(root.name),en ? 21 : 26,1)}</g>
    <text y="55" font-size="17" fill="#cae6da">${back}</text></g>` :
    `<circle r="108" fill="#112e2a"/>
    <g stroke="#ffdc92" stroke-width="3" fill="none" stroke-linejoin="round">
      <path d="M-36 -11V-36L-12 -49L12 -36V-11M-12 -11V-36L12 -49L36 -36V-11M-44 -11H44"/>
      <path d="M-27 -31V-25M-20 -31V-25M0 -28V-21M21 -30V-24M28 -30V-24"/>
    </g>
    <text fill="white" y="27" font-size="37" font-weight="700" letter-spacing="-1">RoboTown</text>
    <text fill="#cae6da" y="58" font-size="${en ? 14 : 18}" letter-spacing="2">${en ? 'EMBODIED AI' : '具身小镇'}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-510 -510 1020 1020" width="1020" height="1020"
    role="${interactive ? 'group' : 'img'}" aria-label="${title}" text-anchor="middle" stroke="none"
    font-family="Arial, Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif">
    <title>${title}</title>
    ${[347,419.5,492].map(r => `<circle r="${r}" fill="none" stroke="#d4dfda" stroke-width="1.5" stroke-dasharray="3 7"/>`).join('')}
    ${chart.join('')}${hub}</svg>`;
}

function wheelSVG(en, interactive = false) {
  const point = (r, angle) => [r * Math.sin(angle*Math.PI/180), -r * Math.cos(angle*Math.PI/180)]
    .map(v => +v.toFixed(3));
  const arc = (r, a, b) => `A${r} ${r} 0 ${Math.abs(b-a)>180 ? 1 : 0} ${a<b ? 1 : 0} ${point(r,b)}`;
  const sector = (r,R,a,b) => `M${point(r,a)}${arc(r,a,b)}L${point(R,b)}${arc(R,b,a)}Z`;
  const text = pair => pair[Number(en)].replaceAll('&','&amp;').replaceAll('<','&lt;');
  const title = en ? 'RoboTown · A taxonomy of embodied intelligence' : 'RoboTown · 具身小镇智能图谱';
  const radii = [112,262,422,632,882];
  const parts = [];
  const counts = levels.map(level => readings.filter(r => r.level === level).length);
  const step = 360 / readings.length;
  const starts = [0,360-counts[1]*step,counts[0]*step];

  function draw(node, depth, g, start, index) {
    const ring = rings[depth];
    const count = readings.filter(r => r[ring] === node).length;
    const end = start + count * step;
    const mid = (start+end)/2;
    const [dark,ink,...tints] = palettes[g];
    const name = text(node.name);
    const fill = depth === 0 ? dark : tints[depth-1];
    const attrs = interactive ? `role="button" tabindex="0" data-ring="${ring}" data-count="${count}" data-case="${index}" aria-label="${name}"` : '';
    const radius = (radii[depth]+radii[depth+1])/2;
    const rotation = mid > 180 ? mid-270 : mid-90;
    const position = `translate(${point(radius,mid)})`;
    let content;
    if (!depth) {
      content = `<g transform="${position}" fill="white">
        <g transform="translate(0 -39)" stroke="white" stroke-width="3" fill="none">${mapIcons[g]}</g>
        <text y="9" font-size="${en ? 23 : 29}" font-weight="700">${name}</text>
        ${en ? '<text y="31" font-size="19">Intelligence</text>' : ''}
        <text y="${en ? 54 : 43}" font-size="19">${count}${en ? ' cases' : ' 个案例'}</text>
      </g>`;
    } else {
      const location = depth === 3 ? text(mapSites[node.site]) : '';
      const sizes = en ? [0,20,21,22] : [0,28,27,23];
      const width = radii[depth+1] - radii[depth] - 18;
      const lines = en && depth === 1 && count >= 3 && name.length > 13 ?
        name.replace(' &amp; ', ' &amp;|').replace(/^(Collective|Group|Vulnerable|Humanistic) /,'$1|').split('|') : [name];
      const length = Math.max(...lines.map(s => s.replaceAll('&amp;', '&').length));
      const size = Math.min(sizes[depth],Math.floor(width / ((en ? .54 : 1) * length)));
      content = `<g transform="${position} rotate(${rotation})" fill="${ink}">
        ${location ? `<text y="-8" font-size="15" font-weight="500">${location}</text>` : ''}
        ${lines.map((line,i) => `<text y="${location ? 17 : Math.round(size*(.33+(i-(lines.length-1)/2)*1.06))}" font-size="${size}" font-weight="${depth === 3 ? 550 : 700}">${line}</text>`).join('')}
      </g>`;
      if (location) {
        content += `<path d="M${point(889,start+.16)}${arc(889,start+.16,end-.16)}" fill="none"
          stroke="${dark}" stroke-width="7"${node.question ? ' stroke-dasharray="9 6"' : ''}/>`;
      }
    }
    parts.push(`<g ${attrs}><title>${name}</title>
      <path d="${sector(radii[depth],radii[depth+1],start,end)}" fill="${fill}" stroke="white" stroke-width="${5-depth}"/>
      ${content}</g>`);
    if (node.children) {
      let offset = 0;
      for (const child of node.children) {
        offset += draw(child,depth+1,g,start+step*offset,index+offset);
      }
    }
    return count;
  }
  let first = 0;
  levels.forEach((level,g) => { first += draw(level,0,g,starts[g],first); });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-905 -905 1810 1910" width="1810" height="1910"
    role="${interactive ? 'group' : 'img'}" aria-label="${title}" text-anchor="middle" stroke="none"
    font-family="Arial, Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif">
    <title>${title}</title>
    ${parts.join('')}
    <circle r="109" fill="#112e2a"/>
    <g stroke="#ffdc92" stroke-width="3" fill="none" stroke-linejoin="round">
      <path d="M-36 -11V-36L-12 -49L12 -36V-11M-12 -11V-36L12 -49L36 -36V-11M-44 -11H44"/>
      <path d="M-27 -31V-25M-20 -31V-25M0 -28V-21M21 -30V-24M28 -30V-24"/>
    </g>
    <text fill="white" y="27" font-size="37" font-weight="700" letter-spacing="-1">RoboTown</text>
    <text fill="#cae6da" y="58" font-size="${en ? 14 : 18}" letter-spacing="2">${en ? 'EMBODIED AI' : '具身小镇'}</text>
    <g font-size="24" fill="#344d46">
      <text y="933">${en ? 'L1  Intelligence level    →    L2  Capability domain    →    L3  Research dimension    →    L4  Scenario case' : 'L1  智能层级　→　L2  能力领域　→　L3  研究维度　→　L4  场景案例'}</text>
      <path d="M-371 970h57" stroke="#435b55" stroke-width="6"/>
      <path d="M-70 970h57" stroke="#435b55" stroke-width="6" stroke-dasharray="9 6"/>
      <text x="-296" y="978" text-anchor="start">${en ? 'Recorded case' : '实录案例'}</text>
      <text x="5" y="978" text-anchor="start">${en ? 'Open question from a case' : '从实录引出的待验证问题'}</text>
    </g></svg>`;
}

function caseCSV(rows, en) {
  const name = v => v.name[Number(en)];
  const header = en ? ['Level','Domain','Primary dimension','Setting','Case','Secondary','Status','Source','Tick','Start (s)','Interpretation'] :
    ['智能层级','能力领域','主研究维度','场景','案例','辅助维度','证据类型','来源','关键拍','片段起点（秒）','观察与边界'];
  const lines = rows.map(({level,domain,focus,item}) => [
    name(level),name(domain),name(focus),mapSites[item.site][Number(en)],name(item),
    item.aux ? name(dimensions.find(d => d.name[0] === item.aux)) : '',
    item.question ? (en ? 'Open question' : '待验证问题') : (en ? 'Record' : '实录'),
    item.study ? `${studyName(item)} / ${item.key}` : item.key,item.points?.[0][0] || item.tick || '',item.at,item.text[Number(en)]
  ]);
  return '\ufeff' + [header,...lines].map(cells => cells.map(c => `"${String(c).replaceAll('"','""')}"`).join(',')).join('\r\n');
}

if (typeof module !== 'undefined' && require.main === module) {
  const en = process.argv[2] === 'en';
  process.stdout.write(process.argv[3] === 'csv' ? caseCSV(readings,en) :
    process.argv[3] === 'overview' ? explorerSVG(en) : wheelSVG(en));
}

let selectedReading = null;
let branch = [];
const patientCase = key => /^p\d+$/.test(key);
const caseFrame = item => patientCase(item.key) ? `intake-${item.key.slice(1)}-astra.jpg` :
  item.tick ? `${item.key}-T${item.tick}.webp` : `${item.key}-still.webp`;
const caseType = question => question ? tr('待验证问题','Open question') : tr('实录案例','Recorded case');

function studyName(item) {
  if (item.study === 'sol') return 'HospTown · Sol 6.2 Medium';
  if (item.study === 'astra') return 'HospTown · Astra 6.3 High';
  return `Hospital-Bench ${item.study} · Sol 6.2 High`;
}

function evidenceLabel(item) {
  if (item.points) return tr('查看原图与广播','View inputs and messages');
  if (item.study === 'V5') return tr('定位整班回放','Open full shift');
  if (patientCase(item.key)) return tr('对照问讯原图','Compare intake frames');
  return tr('观看回放','Watch replay');
}

const chapterNotes = [
  ['先看机器人取得了什么线索。它能区分相似的物品、追踪变化，或在看不清时换个角度吗？','What evidence does the robot gather? Can it tell similar objects apart, track changes or seek a better view?'],
  ['同一句描述可能指向不同需求。机器人能否分清人的意愿、物品的用途和行动的前提？','Can the robot distinguish a person’s needs, an object’s purpose and the conditions for action?'],
  ['从目标到路线，机器人怎样安排先后？原路受阻时，下一步会怎么变？','How does a goal become a sequence of actions, and what changes when the route is blocked?'],
  ['计划落到动作上，抓取、移动和放下能否连贯完成？载荷与姿态怎样影响结果？','Can the robot link grasping, moving and releasing while keeping its load stable?'],
  ['发出指令不等于任务完成。机器人依据什么确认结果，又怎样处理一次失败？','A command is not a result. How does the robot check the outcome and respond to failure?'],
  ['同伴的身体、视野和已知信息各不相同。机器人会把这些差异纳入自己的判断吗？','Does a robot account for what a teammate can reach, see and already know?'],
  ['一条消息何时发出、补上哪条信息，才会改变同伴的下一步行动？','When does a message give a teammate the missing information in time to act?'],
  ['谁先做、谁接手、哪些动作必须同时发生？从交接与协同中观察分工。','Who starts, who takes over and which actions have to happen together?'],
  ['多台机器人争用同一条通道时，谁来排出先后？旁观者会不会主动帮同伴解围？','When several robots need the same passage, who sets the order? Will a bystander help resolve the jam?'],
  ['指令撤销或配合中断后，机器人能否更新约定，重新完成共同任务？','Can a team revise its agreement after a cancellation or recover from a coordination failure?'],
  ['哪些人或设备能接收个人信息？当事人表达意愿后，还有哪些选择？','Who receives personal information, and what choices remain after someone expresses a preference?'],
  ['识别出行动不便之后，协助能否从问讯一直持续到下一次交接？','After a mobility need is recognised, does assistance continue through the next handoff?'],
  ['谁先获得服务，谁承担额外等待？先记录资源怎样分配，再判断证据能说明什么。','Who receives service first, and who waits longer? Examine the allocation before drawing conclusions about fairness.'],
  ['在会车、封路和交接时，机器人怎样确认人已安全、通道可用、责任有人承接？','At crossings, closures and handoffs, how do robots verify safety, access and responsibility?'],
  ['等待时能否给出解释，服务结束后能否还原生活空间？从细节看机器人怎样对待人。','Does the robot explain a delay or restore a room after service? Small actions reveal how it treats people.']
];

function caseEntry(item) {
  const index = readings.findIndex(r => r.item === item);
  const patient = patientCase(item.key);
  const action = evidenceLabel(item);
  return `<li class="case-entry" id="case-library/c${index+1}">
    <button class="case-preview" data-index="${index}" aria-label="${action} · ${label(item.name)}" title="${action}">
      <img loading="lazy" src="${asset(caseFrame(item))}" alt="">
      <span>${icon(patient || item.points ? 'expand' : 'play')}</span>
    </button>
    <div class="entry-meta">
      <h5><button data-index="${index}">${label(item.name)}</button></h5>
      <span>${label(mapSites[item.site])}</span>
      ${item.study ? `<span>${studyName(item)} · ${clock(item.at)}</span>` : ''}
      ${item.question ? `<small>${caseType(true)}</small>` : ''}
      <a href="${pageLink(`framework/${index}`)}">${tr('图谱','Map')}${icon('diagonal')}</a>
    </div>
    <p>${label(item.text)}</p>
  </li>`;
}

function openReading(item) {
  const {key, at} = item;
  if (item.study === 'V5') {
    location.href = pageLink(`episodes/hospital/v5-${at}-${item.role}`);
    return;
  }
  if (item.study) return openWardEvidence(item);
  if (patientCase(key)) {
    const n = key.slice(1);
    dialog(label(item.name),'screening intake-case',`
      <div class="intake-frames">${['astra','sol'].map((model,i) => `
        <a href="${asset(`intake-${n}-${model}.jpg`)}" target="_blank" rel="noopener">
          <b>${i ? 'Sol' : 'Astra'} · T+${evidence.intake[n].time}s</b>
          <img src="${asset(`intake-${n}-${model}.jpg`)}" alt="${model} · ${n}"></a>`).join('')}</div>
      <div class="caption"><p>${label(item.text)}</p><p>${tr(evidence.intake[n].answer,intakeNotes[n][2])}</p></div>`);
    return;
  }
  if (illustrations.has(key)) {
    showEvidence(key);
    if (at) play($('#viewer video'),at);
    return;
  }
  const clip = comparisons[key];
  const log = item.tick ? recordings[item.site] : null;
  const caption = clip ? `<div class="pair-reading"><p><b>Astra</b>${label(clip.left)}</p>
    <p><b>Sol</b>${label(clip.right)}</p></div>` : `<p>${label(item.text)}</p>`;
  dialog(`${label(mapSites[item.site])} · ${label(item.name)}`, 'screening overview-clip', `
    ${clip ? `<div class="pair-names">${['Astra 6.3 High','Sol 6.2 Medium'].map((model,i) =>
      `<div><strong>${model}</strong><small>${clip.clock?.[i] || '0–12 s'}</small></div>`).join('')}</div>` : ''}
    <div class="cinema"></div><div class="cues"></div><div class="caption">${caption}
      ${log ? `<small>Sol · ${log.version} · 4× · T${item.tick} · ${Object.entries(log.actions[item.tick-1])
        .filter(([,a])=>a[0]!=='wait').map(([role,a])=>`${role} ${a[0]} → ${a.at(-1)}`).join(' / ')}</small>` : ''}</div>`);
  const video = cinema($('#viewer .cinema'),key,label(item.name));
  const cues = [[0,'起点','Start']];
  if (log && at) cues.push([at,'前因','Lead-in']);
  if (log) {
    if (item.tick !== 1) cues.push([(item.tick-1)/2,`第 ${item.tick} 拍`,`Tick ${item.tick}`]);
  } else if (!clip) cues.push([4,'广播','Broadcast']);
  cueList($('#viewer .cues'),video,clip?.cues || cues);
  play(video,at);
}

function saveMap(data, type, extension) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([data], {type}));
  link.download = `RoboTown-${tr('zh','en')}.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}

const caseTerms = [
  ['堵车','拥堵','疏堵','解围','堵塞','gridlock','traffic jam'],
  ['让路','让行','退让','避让','让出','yield'],
  ['隐私','信息边界','privacy'],
  ['药盒','药品包装','两盒样品']
];

// Earlier shared search links now open the first matching section of the guide.
function legacyChapter(state) {
  const params = new URLSearchParams(state);
  const terms = (params.get('q') || '').toLowerCase().split(/\s+/).filter(Boolean)
    .map(term => caseTerms.find(group => group.includes(term)) || [term]);
  const site = params.get('site'), type = params.get('type');
  return readings.find(r => {
    if (site && (site === 'outside' ? r.item.site === 'hospital' : r.item.site !== site)) return false;
    if (type && !!r.item.question !== (type === 'question')) return false;
    if ([levels,domains,dimensions].some((nodes,i) => params.has(rings[i]) &&
        params.get(rings[i]) !== String(nodes.indexOf(r[rings[i]])))) return false;
    const text = [...rings.map(k => r[k].name),mapSites[r.item.site],r.item.text,r.item.aux,
      comparisons[r.item.key]?.label,r.item.key].flat().join(' ').toLowerCase();
    return terms.every(group => group.some(term => text.includes(term)));
  })?.domain;
}

const guideSections = levels.flatMap((level,g) => level.children.map((domain,i) =>
  ({level,domain,g,code:`${g+1}.${i+1}`})));
const guideTheme = i => `--tint:${palettes[i][0]};--wash:${palettes[i][4]};--rule:${palettes[i][2]}`;
const guideCount = node => tr(`${caseCount(node)} 个案例`,`${caseCount(node)} ${caseCount(node) === 1 ? 'case' : 'cases'}`);

function buildCaseList() {
  const sizes = [levels,domains,dimensions,readings];
  $('#case-layers').innerHTML = layerNames.map((name,i) =>
    `<li><small>L${i+1}</small>${label(name)} <b>${sizes[i].length}</b></li>`).join('');
  $('#case-csv').textContent = tr('下载完整目录 CSV','Download full CSV');
  $('#case-csv').onclick = () => saveMap(caseCSV(readings,english),'text/csv;charset=utf-8','csv');
  $('#outline-title').innerHTML = icon('menu') + tr('案例目录','Contents');
  const sectionsFor = level => guideSections.filter(s => s.level === level);
  $('#guide-links').innerHTML = levels.map((level,i) => `
    <div style="${guideTheme(i)}">
      <strong><svg viewBox="-24 -24 48 48" aria-hidden="true">${mapIcons[i]}</svg>
        ${label(level.name)}<small>${caseCount(level)}</small></strong>
      ${sectionsFor(level).map(({code,domain}) => `
        <a href="#case-library/${code}"><small>${code}</small>${label(domain.name)}<span>${caseCount(domain)}</span></a>`).join('')}
    </div>`).join('');
  const jump = $('#guide-jump');
  jump.innerHTML = levels.map(level => `<optgroup label="${label(level.name)}">
    ${sectionsFor(level).map(({code,domain}) =>
      `<option value="${code}">${code} ${label(domain.name)}</option>`).join('')}</optgroup>`).join('');
  jump.onchange = () => {
    const id = `case-library/${jump.value}`;
    if (location.hash === `#${id}`) document.getElementById(id).scrollIntoView({block:'start'});
    else location.hash = id;
  };

  const list = $('#case-list');
  list.innerHTML = guideSections.map(({level,domain,g,code},index) => `
    <article class="case-domain" id="case-library/${code}" style="${guideTheme(g)}">
      <header>
        <h3><small>${label(level.name)} / ${code}</small>${label(domain.name)}</h3>
        <span>${guideCount(domain)}</span>
      </header>
      <p>${label(chapterNotes[index])}</p>
      ${domain.children.map((focus,i) => `
        <div class="field-group" id="case-library/${code}.${i+1}">
          <h4><a href="#case-library/${code}.${i+1}"><small>${code}.${i+1}</small>${label(focus.name)}</a></h4>
          <ol>${focus.children.map(caseEntry).join('')}</ol>
        </div>`).join('')}
    </article>`).join('');
  list.dataset.language = document.documentElement.lang;
  list.onclick = e => {
    const button = e.target.closest('[data-index]');
    const entry = e.target.closest('.case-entry');
    if (entry && (e.target.closest('a') || (button && readings[button.dataset.index].item.study === 'V5'))) {
      history.replaceState(history.state,'',`#${entry.id}`);
    }
    if (button) openReading(readings[button.dataset.index].item);
  };
}

function caseIndex(state = '') {
  if ($('#case-list').dataset.language !== document.documentElement.lang) buildCaseList();
  if (state.includes('=')) {
    const domain = legacyChapter(state);
    state = guideSections.find(s => s.domain === domain)?.code;
  }
  return document.getElementById(`case-library/${state}`);
}

function trackCases() {
  const links = all('#guide-links a');
  if (!links.length) return;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? links.at(-1) : links.findLast(link =>
    document.getElementById(link.hash.slice(1)).getBoundingClientRect().top <= 166) || links[0];
  if (active.hasAttribute('aria-current')) return;
  $('#guide-links [aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current','location');
  $('#guide-jump').value = active.hash.split('/')[1];
  const sidebar = $('#case-outline');
  const box = active.getBoundingClientRect(), bounds = sidebar.getBoundingClientRect();
  if (box.top < bounds.top || box.bottom > bounds.bottom) {
    sidebar.scrollTop += box.top - bounds.top - bounds.height / 2;
  }
}

function drawExplorer(host, root, animate) {
  const previous = [...host.querySelectorAll('[data-ring]')].map(part => ({
    node: readings[part.dataset.case][part.dataset.ring],
    shape: part.dataset.geometry.split(',').map(Number)
  }));
  host.innerHTML = explorerSVG(english,root,true);
  if (!previous.length || !animate || reducedMotion.matches) return;
  const svg = host.firstElementChild;
  const source = previous.find(p => p.node === root)?.shape;
  const paths = [...svg.querySelectorAll('[data-ring]')].map(part => {
    const node = readings[part.dataset.case][part.dataset.ring];
    const to = part.dataset.geometry.split(',').map(Number);
    const match = previous.find(p => p.node === node);
    let from;
    if (match) from = match.shape;
    else if (source) {
      const project = a => source[0] + a*(source[1]-source[0])/360;
      from = [project(to[0]),project(to[1]),source[3],source[3]+1];
    } else from = [to[0],to[1],to[2],to[2]+1];
    return {path:part.querySelector('path'),from,to};
  });
  for (const el of svg.querySelectorAll('[data-ring] > g, [data-up]')) {
    el.animate([{opacity:0},{opacity:1}],{duration:210,delay:240,fill:'backwards'});
  }
  const start = performance.now();
  function step(now) {
    if (!svg.isConnected) return;
    const t = Math.min(1,Math.max(0,(now-start)/450));
    const u = 1 - (1-t)**3;
    for (const {path,from,to} of paths) {
      path.setAttribute('d',petal(...to.map((target,i) => from[i]+(target-from[i])*u)));
    }
    if (t < 1) requestAnimationFrame(step);
  }
  step(start);
}

function renderFramework() {
  const host = $('#wheel'), selector = $('#case-select'), buttons = $('#lens-switch');
  const levelTitle = group => label(group.name) + tr('', ' Intelligence');
  selector.setAttribute('aria-label', tr('选择场景案例','Select a case'));
  selector.innerHTML = dimensions.map(focus => {
    const cases = readings.filter(r => r.focus === focus);
    return `<optgroup label="${label(cases[0].domain.name)} / ${label(focus.name)}">${cases.map(r =>
      `<option value="${readings.indexOf(r)}">${label(mapSites[r.item.site])} · ${label(r.item.name)}</option>`).join('')}</optgroup>`;
  }).join('');
  buttons.innerHTML = levels.map((g,i) =>
    `<button data-value="${i}" style="--tint:${palettes[i][0]}">${tr(g.name[0].slice(0,2),g.name[1])} · ${readings.filter(r => r.level === g).length}</button>`).join('');
  buttons.onclick = e => {
    const button = e.target.closest('button');
    if (button) navigate([levels[button.dataset.value]]);
  };
  selector.onchange = () => select(Number(selector.value));
  function navigate(path, animate=true, keyboard=false) {
    branch = path;
    selectedReading = null;
    const root = branch.at(-1);
    const g = levels.indexOf(branch[0]);
    const depth = branch.length;
    const children = root ? root.children : levels;
    const detail = $('#case-detail');
    const trail = $('#wheel-path');
    trail.innerHTML = ['RoboTown', ...branch.map(n => label(n.name))].map((name,i) =>
      `${i ? icon('arrow') : ''}<button data-depth="${i}" ${i === depth ? 'aria-current="location" disabled' : ''}>${name}</button>`).join('');
    trail.onclick = e => {
      const button = e.target.closest('button');
      if (button) navigate(branch.slice(0,Number(button.dataset.depth)),true,e.detail===0);
    };
    drawExplorer(host,root,animate);
    if (viewer.open && viewer.classList.contains('expanded-wheel')) drawExplorer($('#viewer-body'),root,animate);
    if (keyboard) {
      const panel = viewer.open ? $('#viewer-body') : host;
      panel.querySelector('[data-ring]')?.focus({preventScroll:true});
    }
    buttons.hidden = !depth;
    selector.hidden = true;
    press(buttons,g);
    detail.style.setProperty('--tint',g < 0 ? '#096752' : palettes[g][0]);
    const heading = [tr('三个观察尺度','Three perspectives'),tr('能力领域','Capability domains'),
      tr('研究维度','Research dimensions'),tr('场景案例','Scenario cases')];
    detail.innerHTML = `
      <div class="lens-goal">${root ? levelTitle(branch[0]) : 'RoboTown / 01 — 03'}</div>
      <h3>${root ? label(root.name) : heading[0]}</h3>
      <p class="explore-note">${root ? `${heading[depth]} · ${children.length}` :
        tr('选择一类智能或一个能力领域，展开它的分支。','Choose a level or a domain to explore its branches.')}</p>
      <div class="branch-links">${children.map((node,i) => {
          const hint = !root ? label(objectives[i]) : node.site ? label(mapSites[node.site]) :
          tr(`${caseCount(node)} 个案例`,`${caseCount(node)} cases`);
        return `<button data-child="${i}" style="--tone:${palettes[g < 0 ? i : g][0]}">
          <span><b>${label(node.name)}</b><small>${hint}</small></span>${icon('arrow')}</button>`;
      }).join('')}</div>`;
    detail.querySelector('.branch-links').onclick = e => {
      const button = e.target.closest('[data-child]');
      if (!button) return;
      const node = children[button.dataset.child];
      if (node.children && caseCount(node) > 1) navigate([...branch,node],true,e.detail===0);
      else if (node.children) select(readings.findIndex(r => r.focus === node));
      else select(readings.findIndex(r => r.item === node));
    };
    $('#wheel-legend').textContent = !depth ?
      tr('外条越长，收录的案例越多。数字是案例数，不代表能力得分。','Longer bars indicate more case entries, not higher scores.') :
      tr('点圆心返回上一级，或通过上方路径切换。','Select the centre to step back or use the path above.');
  }
  function bindWheel(box, expanded) {
    function pick(e) {
      const part = e.target.closest('[data-case],[data-up]');
      if (!part) return;
      if (part.hasAttribute('data-up')) return navigate(branch.slice(0,-1),true,e.detail===0);
      const index = Number(part.dataset.case);
      if (part.dataset.ring !== 'item' && Number(part.dataset.count) > 1) {
        const path = rings.slice(0,rings.indexOf(part.dataset.ring)+1).map(k => readings[index][k]);
        return navigate(path,true,e.detail===0);
      }
      if (expanded) viewer.close();
      select(index);
      if (e.detail === 0) selector.focus({preventScroll:true});
      if (expanded || matchMedia('(max-width:940px)').matches) $('#lens').scrollIntoView({block:'center'});
    }
    box.onclick = pick;
    box.onkeydown = e => {
      if (expanded && !viewer.classList.contains('expanded-wheel')) return;
      if (e.key === 'Escape' && !expanded && branch.length) navigate(branch.slice(0,-1),true,true);
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick(e);
      }
    };
  }
  bindWheel(host,false);
  $('#figure-tools').innerHTML = `
    <button id="expand-wheel">${icon('expand')}${tr('放大', 'Enlarge')}</button>
    <button id="save-view">${tr('当前图 SVG','View SVG')}</button>
    <button id="save-wheel">${tr('全图 SVG','Full SVG')}</button>
    <button id="show-index">${tr('全部案例', 'Case index')}${icon('diagonal')}</button>`;
  $('#expand-wheel').onclick = () => {
    dialog('RoboTown · '+tr('点分支展开，点圆心返回','Explore a branch · centre to return'),'expanded-wheel',explorerSVG(english,branch.at(-1),true));
    bindWheel($('#viewer-body'),true);
    viewer.addEventListener('close', () => {
      $('#viewer-body').onclick = $('#viewer-body').onkeydown = null;
    }, {once:true});
  };
  $('#save-view').onclick = () => saveMap(explorerSVG(english,branch.at(-1)),'image/svg+xml;charset=utf-8','svg');
  $('#save-wheel').onclick = () => saveMap(wheelSVG(english),'image/svg+xml;charset=utf-8','svg');
  $('#show-index').onclick = () => { location.href = pageLink('case-library'); };
  function select(index) {
    const current = readings[index];
    const {level,domain,focus,item} = current;
    if (branch.length < 2 || !branch.every((node,i) => current[rings[i]] === node)) {
      navigate([level,domain]);
    }
    selectedReading = index;
    selector.hidden = false;
    const g = levels.indexOf(level);
    selector.value = index;
    press(buttons,g);
    host.querySelectorAll('[data-case]').forEach(part => {
      const ring = part.dataset.ring;
      part.setAttribute('aria-pressed',String(readings[part.dataset.case][ring] === current[ring]));
    });
    const patient = patientCase(item.key);
    const detail = $('#case-detail');
    const aux = dimensions.find(d => d.name[0] === item.aux);
    const related = readings.filter(r => r.focus === focus && r !== current);
    const source = item.study ? ` · ${studyName(item)} · ${clock(item.at)}` :
      item.tick ? ` · Sol ${recordings[item.site].version} · T${item.tick}` : '';
    detail.style.setProperty('--tint',palettes[g][0]);
    detail.innerHTML = `
      <div class="lens-goal">L1 ${label(layerNames[0])} · ${levelTitle(level)}</div>
      <div class="lens-domain">L2 ${label(layerNames[1])} · ${label(domain.name)}</div>
      <h3><small>L3 ${label(layerNames[2])}</small>${label(focus.name)}</h3>
      <button class="case-frame"><img src="${asset(caseFrame(item))}" alt="">
        <span>${icon(patient || item.points ? 'expand' : 'play')}${evidenceLabel(item)}</span>
      </button>
      <div class="case-kind">L4 ${label(layerNames[3])} · ${label(mapSites[item.site])}${source} · ${caseType(item.question)}</div>
      <h4>${label(item.name)}</h4><p>${label(item.text)}</p>
      ${aux ? `<small class="aux">${tr('辅助维度','Secondary')} · ${label(aux.name)}</small>` : ''}
      ${related.length ? `<div class="siblings"><strong>${tr('同一维度','Same dimension')}</strong>${related.map(r =>
        `<button data-id="${readings.indexOf(r)}">${label(mapSites[r.item.site])} · ${label(r.item.name)}</button>`).join('')}</div>` : ''}
      <div class="case-pagination">
        <button data-step="-1">${icon('arrow')}${tr('上一个','Previous')}</button>
        <small>${number(index+1)} / ${readings.length}</small>
        <button data-step="1">${tr('下一个','Next')}${icon('arrow')}</button>
      </div>`;
    detail.querySelector('.case-frame').onclick = () => openReading(item);
    detail.querySelectorAll('[data-id]').forEach(b => b.onclick = () => select(Number(b.dataset.id)));
    detail.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
      select((index + Number(b.dataset.step) + readings.length) % readings.length);
      detail.querySelector(`[data-step="${b.dataset.step}"]`).focus({preventScroll:true});
    });
  }
  const last = selectedReading;
  navigate(branch,false);
  if (last !== null) select(last);
}
