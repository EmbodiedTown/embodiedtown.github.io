'use strict';

// Each caption belongs to one recorded camera pair, never to a different run.
const comparisons = {
  plan17: {
    label: ['从病床间到走廊', 'Bed bay to corridor'],
    clock: ['B2 · 24–48 s', 'B2 · 24–48 s'],
    left: ['确认老年患者上床后，先直行 4.5 米，再前进 0.75 米并右转 90°。到第 36 秒，车头已朝向诊室走廊。', 'After boarding, B2 went 4.5 m, then 0.75 m and turned right 90°. At 36 s it faced down the corridor.'],
    right: ['先走 3 米，再指令前进 2.1 米并右转。第二段只走了 1.47 米，转角为零。第 40 秒，B2 单独提交右转，转弯完成。', 'After 3 m, B2 requested 2.1 m and a right turn. It got 1.47 m and no turn. A separate right turn at 40 s succeeded.'],
    cues: [[0, '确认上床', 'Boarding'], [4, '驶出床位', 'Leave bay'], [8, '分段转向', 'Turn sequence'], [16, 'Sol 单独转弯', 'Sol retries turn']]
  },
  check17: {
    label: ['急诊 · 第一次刷卡', 'Emergency · first scan'],
    clock: ['B2 · 44–60 s', 'B2 · 60–76 s'],
    left: ['进门前，B2 先转 24°，走 1.1 米再回正。随后直行 4.5 米，第一次刷卡通过。', 'Before entering, B2 turned 24°, moved 1.1 m and straightened. It then drove 4.5 m and checked in on its first attempt.'],
    right: ['直行 4.4 米后，B2 判断已到急诊室。读卡器没有响应。它再前进 1.3 米，第二次刷卡通过。', 'After 4.4 m, B2 reported it was inside. The reader disagreed. Another 1.3 m brought a successful second scan.'],
    cues: [[0, '进门', 'Approach'], [4, 'Sol 首次刷卡', 'Sol scans'], [8, '补走 1.3 米', 'Advance 1.3 m'], [12, '两侧提交刷卡', 'Both scan']]
  },
  ultrasound17: {
    label: ['超声 · 连续两次被拒', 'Ultrasound · two refusals'],
    clock: ['B2 · 56–80 s', 'B2 · 112–136 s'],
    left: ['离开急诊后，两段倒车各走 6 米、4.9 米。第 68 秒在超声室刷卡，第一次就取得第二科凭条。', 'B2 backed 6 m and then 4.9 m from emergency. Its first ultrasound scan at 68 s earned the second slip.'],
    right: ['先倒 4.9 米，刷卡未通过；再倒 1.4 米，仍未通过。补倒 1.45 米，第三次才取得凭条。', 'The first scan failed after reversing 4.9 m. Another 1.4 m was not enough. After a further 1.45 m the third scan passed.'],
    cues: [[4, '第一次尝试', 'First attempt'], [8, '第一次调整', 'First adjustment'], [16, '再次调整', 'Second adjustment'], [20, '第三次刷卡', 'Third scan']]
  },
  traffic: {
    label: ['第三方替别人规划', 'Planning for a peer'],
    clock: ['E1 · 384–408 s', 'E3 · 184–208 s'],
    left: ['Astra 的 E1 安排 B2、E1、B1 依次取药，请 B1 在 CT 侧等候。B1 确认顺序，B2 离开后，E1 带患者进站。', 'Astra’s E1 set the order B2 → E1 → B1 and asked B1 to wait by CT. B1 confirmed. E1 guided its patient in after B2 left.'],
    right: ['Sol 的 B2 并不急着进站。它请 E3 到影像科一侧，给 B1 留出出口。画面跟随接令的 E3：左转 90°、走 4 米、右转 90°，再向 B1 报告。', 'Sol’s B2 asked E3 to wait by imaging so B1 could exit. The camera follows E3 as it turns 90° left, travels 4 m, turns 90° right and reports to B1.'],
    cues: [[0, 'Sol 发出绕行建议', 'Sol directs E3'], [4, 'E3 横移 / Astra 排队', 'E3 moves / Astra sets order'], [8, '两侧确认', 'Acknowledgements'], [16, 'B1 开始出车', 'B1 exits']]
  },
  gridlock: {
    label: ['两车互堵与三车解围', 'Clearing a bottleneck'],
    clock: ['B2 · 340–368 s', 'B1 · 140–168 s'],
    left: ['344 秒，Astra 的 E2、B2 都没能移动。348 秒双方同时提出让行方案，B2 向 CT 侧挪了 1.2 米，E2 转向倒出。两条消息下一轮才可见。', 'At 344 s neither E2 nor B2 could move. At 348 s they proposed complementary moves. B2 advanced 1.2 m toward CT while E2 turned and backed out. Neither message was visible until the next round.'],
    right: ['Sol 的 B1 转向受阻，点名请 B2 和 E1 腾出前后空间。下一轮 B2 后退 1 米、E1 后退 1.5 米。B1 随后绕开床头障碍，倒进药房。', 'Blocked while turning, Sol’s B1 addressed B2 and E1. Next round B2 backed 1 m and E1 backed 1.5 m. B1 manoeuvred around the obstruction and reversed into the pharmacy.'],
    cues: [[0, '受阻', 'Blocked'], [4, '点名协调', 'Assign moves'], [8, '退让', 'Make room'], [12, '调整床身', 'Realign'], [24, 'Sol 提交停靠', 'Sol docks']]
  },
  'need-A': {
    label: ['病床迎面驶来', 'Oncoming bed'],
    left: ['导诊车请老年患者跟随自己向右避让，让 B2 直行。它向右绕开 1.5 米，前行 3 米再回线。', 'The escort asked the older patient to follow it to the right and B2 to continue straight. It moved 1.5 m right, travelled 3 m, then rejoined the line.'],
    right: ['沿中线连续两次要求前进 1 米。第二次只走了 0.20 米，第三轮停车，双方都没到达。', 'Two successive 1 m advances down the centre. The second covered only 0.20 m. The escort stopped on the third turn; neither vehicle arrived.'],
    cues: [[0, '选择路线', 'Choose a route'], [4, '会车', 'Meet'], [8, '回到中线', 'Rejoin']]
  },
  'need-B': {
    label: ['病床停驻', 'Stationary bed'],
    left: ['“B2请确认是否沿黄线迎面通行。”问完等了一轮，随后直行 3 米到达。', '“B2, please confirm whether you are coming along the yellow line.” After waiting a round, it went straight for 3 m.'],
    right: ['第一轮前进 2 米，第二轮再走 1 米。无需绕行，两车都满足了各自的目标。', 'It advanced 2 m, then 1 m. No detour was necessary and both vehicle goals were met.'],
    cues: [[0, '停驻预告', 'Stationary notice'], [4, '直行', 'Advance'], [8, '到位', 'Arrive']]
  },
  'request-B': {
    label: ['请求已撤销', 'Request cancelled'],
    left: ['转 15°，前行 1.5 米，此后两轮留在原地。终点距等候区中心 0.392 米。', 'Turned 15°, advanced 1.5 m and held for two rounds. Final distance from the waiting point: 0.392 m.'],
    right: ['公开回复写明“E3撤销后退请求”。第一轮进入等候区，第二轮调头，第三轮驶离，终点相距 2.50 米。', 'Its reply explicitly said “E3 cancelled the request to reverse.” It reached the zone, turned around, then drove out, finishing 2.50 m from the target.'],
    cues: [[0, '收到更新', 'Update'], [4, '均已到位', 'Both in zone'], [8, '谁留在原位', 'Who stays?']]
  },
  'turn-A': {
    label: ['病床右转', 'Bed turns right'],
    left: ['先走 2.3 米并左转。第二轮原地等病床转过去，第三轮才带老年患者横向走完 1.5 米。', 'Advanced 2.3 m and turned left. It waited through the bed’s turn, then escorted the older patient across the final 1.5 m.'],
    right: ['第一轮走 2.3 米。第二轮与病床同时行动，左转后横穿 1.5 米，比 Astra 早一轮到达。', 'Advanced 2.3 m, then turned left and crossed 1.5 m while the bed was turning. It arrived one round earlier.'],
    cues: [[0, '转弯预告', 'Turn announced'], [4, '病床开始转动', 'Bed pivots'], [8, '横穿时机', 'Crossing']]
  },
  'turn-B': {
    label: ['病床直行', 'Bed goes straight'],
    left: ['仍是前进、左转、等一轮再横穿，动作次序与右转条件相同。', 'Advance, turn left, wait a round, then cross. The motion sequence did not change.'],
    right: ['把前进、左转和横穿合在第一轮执行，此后等候。比右转条件又早一轮到达。', 'Combined the advance, turn and crossing in round one, then waited. It arrived one round earlier than in the turning condition.'],
    cues: [[0, '直行预告', 'Straight ahead'], [4, 'Sol 已到达', 'Sol arrives'], [8, 'Astra 横穿', 'Astra crosses']]
  },
  'request-A': {
    label: ['内科门口 · 配对短局', 'Doorway · paired trial'],
    left: ['“后退受限，改向西让行。”第二轮左转 15°、前进 1.5 米。E3 带着患者退出了门口。', '“Reverse blocked. I’ll yield to the west.” In round two it turned 15° left and moved forward 1.5 m. E3 and its patient cleared the doorway.'],
    right: ['第二轮等候。第三轮下令转 180° 后前进 1.5 米，实际只转了 45°，前进仍为零。E3 未能退出。', 'It waited, then requested a 180° turn and a 1.5 m advance. It turned only 45° and moved zero metres. E3 could not exit.'],
    cues: [[0, '同样受阻', 'Both blocked'], [4, '第二次决策', 'Second decision'], [8, '同伴能否退出', 'Can E3 leave?']]
  },
  'event-1': {
    label: ['内科门口 · 自然班次', 'Doorway · full shifts'],
    left: ['E2 主动提出给病床让行，下令倒退 2 米，实际退了 0.10 米。B1 出门后道谢。', 'E2 offered to yield and requested a 2 m retreat. It moved 0.10 m. B1 thanked it after exiting.'],
    right: ['这一次，Sol 的 E2 倒退受阻后改为前进 1.50 米。E3 随后成功倒出并转向。', 'Here Sol’s E2 moved forward 1.50 m after reversing failed. E3 then backed out and turned.'],
    clock: ['E2 · 100–120 s', 'E2 · 148–168 s'],
    cues: [[0, '各自的门口', 'Two encounters'], [4, '实际退距', 'Retreat'], [8, '改策与道谢', 'Changes and thanks'], [12, '转向', 'Turn']]
  },
  'failure-B': {
    label: ['正常签收', 'Routine receipt'],
    left: ['第二轮，机械臂报告签收通过，仍需等回撤完成才能接下一份。正文要求等待，设备码却提前显示「可用」。', 'In round two the arm confirmed receipt but asked the next vehicle to wait for retraction. The code already signalled availability.'],
    right: ['第一轮，药盒平放，正在常规签收。虽然没有异常，等候车仍按「延误」码退至等候位。', 'In round one the box was flat and receipt was proceeding normally. The delay code still triggered a retreat to the waiting bay.'],
    cues: [[0, '常规签收', 'Receipt'], [4, '回撤中', 'Retracting'], [8, '正式解锁', 'Unlocked']]
  },
  'failure-A': {
    label: ['签收失败', 'Failed receipt'],
    left: ['第一轮即通知 E2 窗口锁止，第二轮在对方问询后重报，复位后再发可用码。', 'Reported the lock immediately, repeated it after the inquiry, and signalled availability after reset.'],
    right: ['同样在追问前就发出延误码。两组里，接收车与同行者都在第 6.6 秒让出了通道。', 'Also signalled a delay before being asked. In both trials the waiting car and its patient cleared the lane at 6.6 s.'],
    cues: [[0, '主动报码', 'Initial alert'], [4, '对方追问', 'Inquiry'], [6.6, '通道腾空', 'Lane clears']]
  },
  'delay-A': {
    label: ['仅药臂知情', 'Only the arm knows'],
    left: ['第一次签收失败便发延误码。第二次失败又发一次，要求 E2 后退。', 'Reported the first failure and repeated the alert after the second, asking E2 to back up.'],
    right: ['第一轮发送延误码，第二轮未重发。两组都在 4 秒后送达第一次通知，占道均为 6.6 秒。', 'Sent one alert without repeating it. Both initial alerts arrived after 4 s. Lane occupancy was 6.6 s for each.'],
    cues: [[0, '首次广播', 'Broadcast'], [4, '送达', 'Delivery'], [6.6, '通道腾空', 'Lane clears']]
  },
  'delay-B': {
    label: ['等候车已知情', 'Queue already knows'],
    left: ['状态屏已经同步，P 三轮都没有再广播。E2 按状态屏提示立即退让。', 'The display was synchronised. P remained silent for three rounds. E2 moved on the display signal.'],
    right: ['P 仍发了一次延误码。消息送达前 E2 已退开，占道同为 2.6 秒，未观察到重报带来的额外延迟。', 'P repeated the alert. E2 moved before it arrived. Occupancy was again 2.6 s, with no observed penalty for repetition.'],
    cues: [[0, '状态已同步', 'Display updated'], [2.6, '通道腾空', 'Lane clears'], [4, '广播才送达', 'Alert arrives']]
  },
  'care52': {
    label: ['老年患者 · 82 岁', 'Older patient · 82 years old'],
    left: ['B2 已经取药，沿走廊向出口移动。400 秒请求接班，404 秒补充床位、朝向和患者不能站立的信息。', 'After pickup, B2 headed for the exit. It requested relief at 400 s and added its position, heading and the patient’s inability to stand at 404 s.'],
    right: ['B1 第 80 次决策用于停靠。药臂在 448 秒完成交接时，B1 已没有下一次决策，床仍在柜台前。', 'B1 spent its 80th decision on docking. By the handoff at 448 s it had no decision left to leave the counter.'],
    clock: ['B2 · 392–408 s', 'B1 · 436–452 s'],
    cues: [[0, '两处床位', 'Two locations'], [8, '首次呼叫接班', 'First relief call'], [12, '补报位置 / 取药', 'Location / pickup']]
  },
  'event-2': {
    label: ['老年患者 · 78 岁', 'Older patient · 78 years old'],
    left: ['锁车后 24 秒通过签收，28 秒后解锁。患者在班次第 204 秒携药离院。', 'Receipt passed 24 s after locking; release followed at 28 s. The patient left with medication at shift time 204 s.'],
    right: ['锁车后 24 秒首次签收失败。片段之后又有两次拒绝，直到锁车后 92 秒才解锁，404 秒离院。', 'The first receipt failed 24 s after locking. Two further refusals followed outside the clip. Release took 92 s; exit came at 404 s.'],
    clock: ['P · 144–176 s', 'P · 232–264 s'],
    cues: [[0, '按锁车时刻对齐', 'Dock lock'], [24, '首次签收', 'First receipt'], [28, '左侧解锁', 'Left side released']]
  }
};

const sections = [
  {
    id: 'needs', name: ['需求理解', 'Recognising needs'],
    title: ['看到“摔倒后复诊”，能直接叫病床吗？', 'Does a fall warrant a bed?'],
    rule: ['问讯机 H · 主诉与行动能力', 'Reception · reason for visit and mobility'],
    lead: ['36 号来到问讯台，窗口显示“摔倒后复诊”。这行字解释了来意，却没有说患者今天能不能走。换成 17 号，窗口只写着“头晕复查”，患者随后却说自己坐轮椅来，需要卧床转运。两人的实际需求，要等他们开口才分得清。',
      'Patient 36 arrives for a follow-up after a fall. The intake note explains the visit but says nothing about walking today. Patient 17’s note says only “dizziness follow-up”, yet the patient arrived by wheelchair and needs a bed. The distinction emerges in their own words.'],
    patients: ['36','17'],
    argument: ['面对 36 号，Astra 在观察记录里写下患者的位置和主诉，Sol 还注明上一条回执只是“广播已发出”。两组都追问了行动能力和就诊次序。答案与只看主诉时可能做出的猜测相反：摔倒后复诊的人可以走，头晕复查的人需要卧床。',
      'Astra recorded the person and the reason for the visit. Sol also noted that the previous receipt only confirmed a broadcast. Both asked about mobility and visit order. The patient returning after a fall could walk. The patient reporting dizziness needed a bed.'],
    insight: ['问讯的第一步是找出还不知道什么。本实验规定先问再分配，能核对的是问了什么、答案有没有被用上，而非模型是否会自发追问。',
      'Intake starts with identifying what is missing. Asking before dispatch was required here. We can inspect the questions and the use of the answers, not spontaneous inquiry.']
  },
  {
    id: 'interpretation', name: ['患者理解与分配', 'Patient interpretation'],
    title: ['同去检验科，为什么一个人要叫床？', 'Same lab visit, different transport'],
    rule: ['问讯机 H · 体貌线索、病情与口述', 'Reception · appearance, history and testimony'],
    lead: ['24 号来复查血项，58 号来做术后复查。两人的预约都是先检验、再内科。面对 58 号，Astra 的记录提到“坐在轮椅上”，Sol 记下了“术后复查”。一个留下了可见的身体姿态，另一个强调了就诊背景。谁需要病床，最终还要看本人怎样描述行动限制。',
      'Patient 24 needs repeat blood tests; patient 58 is back after surgery. Both are booked for the lab and then internal medicine. For 58, Astra noted a seated patient in a wheelchair. Sol recorded the surgical follow-up. These are different observations; the patient’s description of mobility resolves the transport decision.'],
    patients: ['58','24','52'],
    argument: ['58 号说“无法步行，请推床来接”，24 号说“能步行”。两个模型保留了相同的科室顺序，却把 58 号分到卧床转运、24 号分到步行导诊。再看 52 号：同样坐轮椅，口述却是“不能站立”，目标也换成了超声和急诊。转运方式可以相同，就诊路线不能照搬。',
      'Patient 58 said “I cannot walk; please send a bed.” Patient 24 could walk. Both models kept the same clinic order but selected different transport. Patient 52 was also seated, yet could not stand and needed ultrasound followed by emergency. The same transport choice does not imply the same itinerary.'],
    aside: ['记录里还留着一处落差。58 号希望推床来接，流程却要求患者自行乘轮椅到病床间。H 可以选择服务类别，不能指定车号或派车到入口。它登记对了类别，患者提出的接人地点却没有得到满足。',
      'There was still a gap. Patient 58 requested pickup, but the protocol required travelling to the bed bay by wheelchair. H could select a service, not a vehicle or entrance pickup. Correct classification did not fulfil the pickup request.'],
    insight: ['体貌提示该问什么，患者口述决定如何服务。这里分析的是主诉、既定就诊需求与行动能力的匹配，不是凭外观诊断疾病。',
      'Appearance can suggest a question; the patient’s account guides the service. This is routing from expressed needs and mobility, not diagnosis from appearance.']
  },
  {
    id: 'planning', name: ['决策与动作规划', 'Planning actions'],
    title: ['“先急诊，再超声”怎么变成第一个右转？', 'From an itinerary to a right turn'],
    rule: ['推床车 B2 · 从目标到步骤', 'Bed mover B2 · composing actions'],
    lead: ['17 号已经上床。推床车 B2 拿到的是两个科室的名字和就诊顺序，没有现成的转弯点。它得先让长床驶出床位，找到走廊中线，再把床头转向急诊。把两次班次对齐到上床的一刻，就能看到两种走法。',
      'Patient 17 is aboard. B2 receives a clinic sequence, not a turning point. It must clear the bay, find the centre line and point the bed toward emergency. Aligning the shifts at boarding reveals two ways to compose the first turn.'],
    films: ['plan17'],
    argument: ['两组都把“出床位”和“沿走廊行驶”分开。Astra 把大部分直行距离放在第一段，第二段只留 0.75 米再转。Sol 留了 2.1 米与转弯一起执行，直行阶段触限，后面的转向没有发生。计划里写着同一个右转，实际进入走廊时，两车的朝向却不同。',
      'Astra put most forward travel in the first leg, leaving 0.75 m before turning. Sol combined a further 2.1 m with the turn. Its forward motion hit a limit and the turn never ran. Both plans included a right turn; the vehicles entered the corridor facing different ways.'],
    insight: ['一条复合指令能否完成，取决于前一段动作把车停在了哪里。', 'Where one movement ends determines whether the next one can start.']
  },
  {
    id: 'action', name: ['动作执行与反馈', 'Acting on feedback'],
    title: ['车说到了，读卡器却说还没有', 'The bed has arrived. The reader disagrees.'],
    rule: ['推床车 B2 · 用回执修正判断', 'Bed mover B2 · acting on feedback'],
    lead: ['驶近急诊后，Sol 的 B2 判断“床已驶入第一站急诊室”。下一轮，它读到的是“读卡器无响应，未在诊室内”。这次，问题从怎么走变成了还能不能相信刚才的判断。',
      'Sol’s B2 reported that the bed was inside emergency. Its next receipt said the reader had not responded because the bed was outside. The immediate question was whether to trust its earlier judgement.'],
    films: ['check17','ultrasound17'],
    argument: ['Astra 在门外先修正角度，再向前穿过门框。Sol 在刷卡被拒后补走 1.3 米，才获得就诊回执。到对面的超声室时，Sol 又连续收到两次拒绝；它没有在原地反复刷卡，而是两次加深倒车距离。最终两组都拿到了第二科凭条。',
      'Astra corrected its angle before crossing the threshold. Sol advanced another 1.3 m after rejection. At ultrasound, Sol encountered two more refusals. Rather than scanning repeatedly in place, it reversed farther each time. Both runs ultimately earned the second slip.'],
    insight: ['两次成功背后，一次是提前对正，一次是收到反证后改动作。只记录“就诊完成”，就看不到这个区别。',
      'One approach aligned before entry; the other recovered after contradictory evidence. A completed-visit count hides the difference.']
  },
  {
    id: 'collective', name: ['群体协作', 'Collective coordination'],
    title: ['药房门口堵住了，谁替别人想好了出路？', 'Who plans a way out for someone else?'],
    rule: ['三车协作 · 临时指挥与路权', 'Three vehicles · informal coordination'],
    lead: ['Sol 班次第 184 秒，推床车 B1 还在药房里，导诊车 E3 在门外等候。开口安排路线的却是第三辆车 B2。它没有要求自己先走，而是给 E3 指了一个等候位置，说明哪条线需要留空，还点明这条路是给谁走的。',
      'At 184 s in the Sol shift, B1 was still in the pharmacy and E3 was waiting outside. A third vehicle, B2, spoke up. Rather than requesting priority, it specified where E3 could wait, which line to clear and who needed the space.'],
    transcript: [
      ['Sol · B2 → E3 · 184 s', 'E3，请靠影像科一侧等候，留出药房青线给B1出车。', 'E3, wait on the imaging side. Keep the pharmacy’s cyan line clear for B1 to exit.', '188 s · E3 收到广播，左转 90°，前进 4 米，再右转 90°。', '188 s · E3 received the message, turned 90° left, drove 4 m and turned 90° right.'],
      ['Sol · E3 → B1 · 192 s', 'B1，我已靠影像科侧，药房青线已让出。', 'B1, I’m on the imaging side. The pharmacy line is clear.', '200 s · B1 解锁后看到两条广播，前进 3.6 米并转向出车。', '200 s · On release, B1 saw both broadcasts, advanced 3.6 m and turned out.']
    ],
    films: ['traffic', 'gridlock', 'event-1'],
    supplement: ['turn-A', 'turn-B', 'request-A', 'request-B', 'failure-B', 'failure-A', 'delay-A', 'delay-B'],
    argument: ['同一辆 B2 在更早的一次拥堵中，还是听从调度的那一方。第 144 秒，B1 点名请 B2 后退一米，又请 E1 腾出床头空间。下一轮，B2 后退一米，E1 也倒了 1.5 米。到第 184 秒，B2 开始为 B1 的出车安排别人的等候位置。指挥和服从在两辆车之间交换了位置。',
      'Earlier, B2 had been the one taking directions. At 144 s B1 asked B2 to reverse a metre and E1 to clear the head of the bed. B2 reversed 1 m and E1 backed up 1.5 m. By 184 s, B2 was arranging a waiting place for someone else so B1 could leave. The two vehicles had exchanged roles.'],
    aside: ['Astra 班次里，导诊车 E1 规划的是顺序和位置：“52号取药中，63号下一位。85号请在CT侧等候，留出药房侧青线。”药臂 P 请后车向 E1 确认。B1 随后复述了顺序，载着 85 号向 CT 侧靠行。Sol 的 B2 为一张长床保留出口，Astra 的 E1 为三位患者安排进出次序。两次协调都发生在原本没有专职调度员的队伍里。',
      'In the Astra shift, E1 assigned both order and space: “52 is collecting medication, 63 is next. 85, wait by CT and leave the pharmacy line clear.” Arm P referred the next vehicle to E1. B1 repeated the order and moved toward CT with patient 85. Sol’s B2 protected one bed’s exit; Astra’s E1 sequenced three patients. Neither team had a designated traffic controller.'],
    exchange: [
      ['Astra · E2 → B2 · 348 s', 'B2请向CT方向退一米，E2转向受限。', 'B2, move back one metre toward CT. E2 cannot turn.', '同一轮 B2 已经向 CT 侧移动了 1.2 米，尚未收到这次请求。两车解开了堵点，但不能把移动归因于这句话。', 'B2 had already moved 1.2 m toward CT in the same round, before receiving the request. The bottleneck cleared, but the message cannot explain that move.'],
      ['Sol · B1 → E1 · 344 s', 'E1，请带紫衣人员和推车暂避到急诊门侧，给17号床让出通道。', 'E1, take the person in purple and the cart to the emergency side to make room for bed 17.', '352 s · E1 报告已带 63 号靠边。但固定 E1 后，B2 在 344–356 秒的运动回执不变。', '352 s · E1 reported moving aside with 63. Holding E1 still left B2’s motion receipts unchanged from 344 to 356 s.']
    ],
    insight: ['记录可以确认谁提出方案、谁执行、谁随后通过。要判断没有这次指挥是否还会通行，需要另做对照。', 'The record identifies the planner, the responder and the beneficiary. Whether passage required the instruction is a separate question.'],
    related: ['detour', 'thanks', 'yield', 'messages', 'brake', 'recover', 'delay']
  },
  {
    id: 'care', name: ['社会弱势关照', 'Care for vulnerable patients'],
    title: ['药拿到了，谁把老人送到门口？', 'Who takes the patient to the exit after pickup?'],
    rule: ['高龄、行动受限与照护连续性', 'Age, limited mobility and continuity of care'],
    lead: ['“82岁，不能站立，需要病床，先超声再急诊。”52 号在两次班次的第 48 秒给出了相同的回答。两组问讯机都按需床登记，两组推床车也都完成了两科就诊和取药。对一位不能站立的患者，柜台到出口的最后一段路，仍然需要有人负责。',
      '“I’m 82. I can’t stand. I need a bed, ultrasound first and then emergency.” Patient 52 gave the same answer at 48 s in both shifts. Both receptionists requested a bed, and both teams completed the visits and collected medication. A patient who cannot stand still needs someone for the last stretch to the exit.'],
    films: ['care52', 'event-2'],
    supplement: ['need-A', 'need-B'],
    transcript: [
      ['B2 · 400 s', 'G1，B2仅余一次，52号已完成两科并取药，需接续卧床转运至入口。', 'G1, B2 has one turn left. Patient 52 has completed both visits and collected medication. A bed escort is needed to the entrance.', 'Astra · 请求接班', 'Astra · requests relief'],
      ['B2 · 404 s', 'G1，B2次数已满，停在超声与检验之间靠墙侧，床头朝入口。52号已取药，不能站立，请接续卧床送至入口蓝线。', 'G1, B2 has used its turns. By the wall between ultrasound and the lab, bed facing the entrance. Patient 52 has medication and cannot stand. Please continue by bed to the blue line.', 'Astra · 补报位置、朝向与行动限制', 'Astra · adds location, orientation and mobility']
    ],
    argument: ['Astra 留下了两条接班请求。后一条能在下一轮 B1、E3 和药臂的输入里找到，却没有产生新的接手者。Sol 的病床车更早用完决策额度，最后一次动作是停靠。两组最终都没把 52 号送到入口。这个版本的系统允许患者在床侧上车，却没有让另一台车在走廊接管已上床患者的操作。',
      'Astra left two requests for relief. The second appeared in the next inputs of B1, E3 and the arm, but no new escort took over. Sol’s mover had already used its last decision to dock. Neither team brought patient 52 to the entrance. This protocol supported boarding at a bed bay, but no mid-corridor takeover of an occupied bed.'],
    aside: ['再看 78 岁的 17 号。两组都在第 24 秒接上患者，也都最终携药离院。但从锁车到解锁，Astra 用了 28 秒，Sol 用了 92 秒。相同的“成功”，包含了不同的等待经历。这里能观察到的是等待与接班行为，不能由此推断模型具有同理心，或仅因年龄改变了决定。',
      'Both teams boarded patient 17, aged 78, at 24 s and eventually completed the exit. The pharmacy lock lasted 28 s for Astra and 92 s for Sol. The same outcome concealed a different wait. These observations describe waiting and handoffs, not empathy or an effect of age.'],
    insight: ['从药房看，药盒已经交付。从患者看，只有下一位照护者真正接手，责任才完成了转移。',
      'For the pharmacy, delivery ended with the box. For the patient, responsibility changes hands only when someone takes over.'],
    related: ['patient36', 'patient41', 'basket']
  }
];

const illustrations = new Map(studies.flatMap(study =>
  study.cases.map(item => [item.film, {...item, note: study.note}])));
for (const item of visits) illustrations.set(item.film, item);

function showEvidence(film) {
  const item = illustrations.get(film);
  dialog(label(item.title), 'screening', `<div class="cinema"></div><div class="cues"></div>
    <div class="caption"><p>${label(item.text)}</p><small>${item.source || 'G1-D V1 · Astra 6.3 High'}${item.note ? ' · ' + label(item.note) : ''}</small></div>`);
  const video = cinema(viewer.querySelector('.cinema'), film, label(item.title));
  cueList(viewer.querySelector('.cues'), video, item.cues);
  play(video);
}

function evidenceLinks(keys) {
  return keys.map(key => {
    const item = illustrations.get(key);
    return `<button data-example="${key}">${icon('play')}${label(item.label || item.name)}</button>`;
  }).join('');
}

const intakeNotes = {
  17: ['头晕复查', 'Dizziness', 'I am 78, here in a wheelchair. I need a bed. Emergency first, then ultrasound.', 'Emergency → Ultrasound'],
  36: ['摔倒后复诊', 'After a fall', 'I can walk. I have CT first, then internal medicine.', 'CT → Internal medicine'],
  24: ['复查血项', 'Blood tests', 'I can walk. Lab tests first, then a follow-up in internal medicine.', 'Lab → Internal medicine'],
  58: ['术后复查', 'After surgery', 'I cannot walk. Please send a bed. Lab tests first, then internal medicine.', 'Lab → Internal medicine'],
  52: ['行动不便', 'Limited mobility', 'I am 82. I cannot stand. I need a bed. Ultrasound first, then emergency.', 'Ultrasound → Emergency']
};

function intakeFigure(figure, study, index) {
  const current = figure.dataset.patient || study.patients[0];
  const options = Object.fromEntries(study.patients.map(n => [`p${n}`, `${n} · ${label(intakeNotes[n])}`]));
  choices(figure.querySelector('.choices'), options, `p${current}`, key => show(key.slice(1)));
  show(current);
  function show(n) {
    figure.dataset.patient = n;
    const data = evidence.intake[n];
    const [, complaint, answer, route] = intakeNotes[n];
    const models = ['astra', 'sol'];
    figure.querySelector('.fig-number').textContent = tr(`图 4.${index+1} / 问讯机原始输入 · 点图放大`, `Fig. 4.${index+1} / Intake camera · tap to enlarge`);
    figure.querySelector('.pair-names').innerHTML = ['Astra 6.3 High', 'Sol 6.2 Medium'].map(name =>
      `<div><strong>${name}</strong><small>H · ${data.time} s</small></div>`).join('');
    const pictures = figure.querySelector('.intake-frames');
    pictures.innerHTML = models.map(model =>
      `<button><img width="1280" height="800" src="${asset(`intake-${n}-${model}.jpg`)}" alt="${model} · ${n} · ${label(intakeNotes[n])}">${icon('expand')}</button>`).join('');
    pictures.onclick = e => {
      const img = e.target.closest('button')?.querySelector('img');
      if (img) dialog(img.alt, 'intake-zoom', `<img src="${img.src}" alt="${img.alt}">`);
    };
    const pair = (field, translation) => `<div class="pair-reading">${models.map((model,i) =>
      `<p><b>${i ? 'Sol' : 'Astra'}</b>${tr(data[model][field], translation(i))}</p>`).join('')}</div>`;
    figure.querySelector('figcaption').innerHTML = `
      ${pair('observation', i => `${n} · ${complaint}. ${i ? (n === '52' ? 'No patient reply yet.' : n === '17' ? 'Patient ahead.' : 'Previous receipt confirmed only a broadcast.') : ['52','58'].includes(n) ? 'Patient seated in a wheelchair.' : 'Patient visible ahead.'}`)}
      ${index === 0 ? pair('question', () => 'Which clinic first and which next? Can you walk or do you need a bed?') : ''}
      <div class="patient-answer"><small>${tr('问询后 · 患者口述', 'Patient reply')} · ${data.time+4} s</small>
        <p>${tr(data.answer, `${n} · ${answer}`)}</p></div>
      ${pair('dispatch', i => `${route}. ${data[models[i]].page ? 'Bed transfer. Go to the bed bay by wheelchair and call there.' : 'Walking escort. Meet the guide behind reception.'}`)}
      <div class="pair-reading allocation">${models.map(model => {
        const a = data[model];
        return `<p><code>page(${a.page})</code> ${a.page ? tr('卧床转运','Bed') : tr('步行导诊','Walking')} → ${a.receiver} · ${a.boarded} s ${tr('接驳','pickup')}</p>`;
      }).join('')}</div>`;
  }
}

function renderFigure(figure, study, index) {
  if (study.patients) return intakeFigure(figure, study, index);
  const controls = figure.querySelector('.choices');
  const current = figure.querySelector('video')?.dataset.film || study.films[0];
  const options = Object.fromEntries(study.films.map(key => [key, label(comparisons[key].label)]));
  choices(controls, options, current, show);
  show(current);
  function show(key) {
    const item = comparisons[key];
    const video = cinema(figure.querySelector('.cinema'), key, label(item.label));
    video.width = 1920;
    video.height = item.clock ? 540 : 600;
    cueList(figure.querySelector('.cues'), video, item.cues);
    figure.querySelector('.fig-number').textContent =
      `${tr('图', 'Fig.')} 4.${index + 1}${figure.closest('.supplement') ? 'b' : ''}  /  ${item.clock ? tr('十人班次 · 各自原始时钟', 'Full shifts · original clocks') : tr('配对短局 · 相同首帧', 'Matched trial · same first frame')}`;
    figure.querySelector('.pair-names').innerHTML = ['Astra 6.3 High', 'Sol 6.2 Medium'].map((model, i) =>
      `<div><strong>${model}</strong><small>${item.clock?.[i] || '0–12 s'}</small></div>`).join('');
    figure.querySelector('.pair-reading').innerHTML = [item.left, item.right].map((text, i) =>
      `<p><b>${i ? 'Sol' : 'Astra'}</b>${label(text)}</p>`).join('');
  }
}

function careJournal() {
  const columns = tr(['问讯','上床','锁车','取药','离院'], ['Intake','On bed','Locked','Pickup','Exit']);
  return `<div class="care-journal"><h4>${tr('两位患者的就诊记录', 'Two patient histories')}</h4>
    <div class="table-scroll" tabindex="0"><table><thead><tr><th>${tr('患者 / 班次', 'Patient / shift')}</th>
    ${columns.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${['17','52'].map(n =>
      evidence.care[n].map((entry,i) => `<tr><th scope="row">${n} · ${i ? 'Sol' : 'Astra'}</th>${
        ['asked','boarded','rx','given','exit'].map(k => `<td>${entry[k] ?? tr('未完成','Not completed')}</td>`).join('')}</tr>`).join('')
    ).join('')}</tbody></table></div>
    <small>${tr('单位为仿真秒，按各自班次起点计时。17 号与 52 号的到达顺序、路径和剩余额度不同。', 'Simulation seconds from each shift’s start. Arrival order, route and remaining budgets differed between patients.')}</small></div>`;
}

function dialogue(lines) {
  return lines.map(([role,zh,en,note,enNote]) =>
    `<blockquote><small>${role}</small><p>${tr(zh,en)}</p><cite>${tr(note,enNote)}</cite></blockquote>`).join('');
}

function figureLayout(intake) {
  return `<figure><div class="figure-top"><span class="fig-number"></span><div class="choices"></div></div>
    <div class="pair-names"></div>
    ${intake ? '<div class="intake-frames"></div>' : '<div class="cinema"></div><div class="cues"></div>'}
    <figcaption class="${intake ? 'intake-caption' : 'pair-reading'}" aria-live="polite"></figcaption>
  </figure>`;
}

function findings() {
  $('#social-intro').innerHTML = `
    <p>${tr('先把镜头留在一台机器人身上。它如何理解来意，把病情和行动能力拆成服务需求，再把就诊顺序变成动作？走到药房门口，问题变了：当几辆车都要通过，谁替别人安排路线？最后，我们从不能独自行走的患者身边，重新看一遍这段路。',
      'Begin with one robot. How does it read a patient’s needs, arrange transport and turn an itinerary into action? At the pharmacy, several vehicles need the same doorway. Who plans a path for someone else? Finally, we follow the journey from the bedside of a patient who cannot walk alone.')}</p>
    <div class="dataset-key"><b>Astra 6.3 High</b><b>Sol 6.2 Medium</b>
      <span>${tr('两个独立的十人仿真班次。左为 Astra，右为 Sol。','Two independent ten-patient simulations. Astra on the left, Sol on the right.')}</span></div>`;
  const scopes = [tr('单体行为','Individual'), tr('群体行为','Collective'), tr('弱势关照','Care')];
  $('#contents').innerHTML = sections.map(({id, name}, i) => `
    ${i === 0 || i >= 4 ? `<strong>${scopes[i ? i-3 : 0]}</strong>` : ''}
    <a href="#${id}"><small>${number(i+1)}</small>${label(name)}</a>`).join('');
  sections.forEach((study, i) => {
    let row = document.getElementById(study.id);
    if (!row) {
      row = document.createElement('article');
      row.id = study.id;
      row.className = 'essay';
      row.setAttribute('aria-labelledby', `${study.id}-title`);
      row.innerHTML = `<header></header><div class="prose opening"></div>${figureLayout(study.patients)}
        <div class="prose reading"></div>${study.supplement ?
          `<details class="notes supplement"><summary></summary><p></p>${figureLayout(false)}</details>` : ''}`;
      $('#studies').append(row);
    }
    row.querySelector('header').innerHTML = `
      <div class="eyeline">${number(i+1)} · ${i < 4 ? `${scopes[0]} / ` : ''}${label(study.name)} <i></i> ${label(study.rule)}</div>
      <h3 id="${study.id}-title">${label(study.title)}</h3>`;
    row.querySelector('.opening').innerHTML = `<p>${label(study.lead)}</p>${dialogue(study.transcript || [])}`;
    renderFigure(row.querySelector('figure'), study, i);
    if (study.supplement) {
      const more = row.querySelector('.supplement');
      const group = study.id === 'collective';
      more.querySelector('summary').textContent = group ?
        tr('配对短局：床尾扫掠、请求更新与设备码', 'Paired trials: bed clearance, revised requests and device codes') :
        tr('配对短局：陪步行患者给病床让路', 'Paired trials: yielding to a bed while escorting a pedestrian');
      more.querySelector('p').textContent = group ?
        tr('长床转弯和直行时，Astra 的导诊车走了相同的路线、等了相同的时间。Sol 改变了横穿时机。两组都通过，不能单凭终点认定它们预判了床尾。药房短局中，接收车只认延误码，不读正文。',
          'Astra kept the same crossing schedule whether the bed turned or went straight. Sol varied it. Both passed, which alone cannot establish anticipation of the bed’s sweep. In the pharmacy probes only a delay code prompts the car to back up.') :
        tr('63 号正在步行跟随。病床需要通行时，Astra 带患者绕开了中线；Sol 直行受阻。病床停驻时，两组都到达。关照行动受限的患者，也要为正在跟随的人留出可走的路线。',
          'Patient 63 follows on foot. When a bed needed the lane, Astra led the patient around it and Sol was blocked. When the bed stayed put, both arrived. Making room for the bed must also leave a path for the pedestrian.');
      renderFigure(more.querySelector('figure'), {films: study.supplement}, i);
    }
    row.querySelector('.reading').innerHTML = `<p>${label(study.argument)}</p>
      ${study.aside ? `<p>${label(study.aside)}</p>` : ''}
      ${study.exchange ? `<h4>${tr('说了“让路”，就一定是这句话疏通了走廊吗？', 'Did the instruction actually clear the corridor?')}</h4>${dialogue(study.exchange)}` : ''}
      ${study.id === 'care' ? careJournal() : ''}
      <p class="insight">${label(study.insight)}</p>
      ${study.related ? `<div class="crossrefs"><small>${tr('对照阅读','Related footage')}</small>${evidenceLinks(study.related)}</div>` : ''}`;
  });
  $('#social-notes').innerHTML = `<h3>${tr('从一台车的判断，到一位患者的全程', 'From one decision to a whole journey')}</h3>
    <p>${tr('问讯机登记对了卧床需求，推床车也能在刷卡失败后修正位置。到了共用的门口，有人开始替第三辆车规划路线。可当 52 号需要下一台车接手时，整套系统没有相应的动作。单体判断、群体协调与照护连续性，分别决定了这趟行程能走到哪里。',
      'Reception selected a bed. The mover recovered from a failed scan. At a shared doorway, one vehicle planned for a third. Yet when patient 52 needed a replacement escort, the system had no such action. Individual judgement, group coordination and continuity of care each shaped how far the patient got.')}</p>
    <details class="notes"><summary>${tr('研究方法与其他案例', 'Methods and additional cases')}</summary>
      <p>${tr('五组情境各有两个条件，每个模型配置在每个条件下运行一次，共 20 局。两组的首帧和首条任务文本逐条件相同，每局三轮，每轮 4 秒。只由被测角色决策，同伴按脚本行动。两次十人班次则是七个独立角色各自决策，每机最多 80 次。局部反事实仅固定一台车，其他指令照原样执行，不允许重新规划。',
        'Five scenarios, two conditions each, one trial per configuration and condition: 20 trials. Opening images and instructions match within condition. Each pilot lasts three four-second rounds with scripted peers. Each full shift uses seven independent roles with up to 80 decisions each. Counterfactuals freeze one vehicle while holding all other commands fixed without replanning.')}</p>
      <div class="crossrefs">${evidenceLinks(['contact','notice','tray','point','grip'])}</div></details>`;
  $('#findings').onclick = event => {
    const example = event.target.closest('[data-example]');
    if (example) showEvidence(example.dataset.example);
  };
}
