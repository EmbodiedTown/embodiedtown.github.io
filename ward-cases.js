'use strict';

// HospTown windows use simulation seconds. Hospital-Bench photos use one-based rounds.
const wardCases = [
  ['自发组织','direct','sol','E3',180,212,'第三方疏堵','Direct traffic',
    '184 秒，等候的 B2 请 E3 靠影像科侧，替 B1 保留出口。E3 横移 4 米并回报。200 秒药臂解锁，B1 随后驶出，204 秒确认黄线已空出。',
    'At 184 s, B2 asked E3 to leave a way out for B1. E3 shifted 4 m and reported back. After the arm unlocked at 200 s, B1 drove out and confirmed clearance at 204 s.'],
  ['自发组织','order','astra','E1',384,408,'导诊车排队序','Order pickups',
    '388 秒，E1 安排 B2 先取药，自己随后，B1 在 CT 侧等候。P 请后车与 E1 确认。392 秒，B1 接受顺序，B2 通知下一位患者进场。',
    'At 388 s E1 proposed that B2 go first, followed by E1, with B1 waiting near CT. P referred the queue to E1. At 392 s B1 agreed and B2 called in the next patient.'],
  ['冲突协调','mutual','astra','B2',340,368,'两车同时提议解围','A simultaneous truce',
    '344 秒开始的一轮，两车实际位移都为零。348 秒 E2 请求腾位，B2 同轮主动让开。随后 B2 移动 1.20 米，E2 转向 78.5°、倒出 6 米。两条提议同时发出，不能算成一方听令。',
    'Both were stuck at 344 s. E2 requested space just as B2 offered it at 348 s. B2 moved 1.20 m; E2 turned 78.5° and backed 6 m. Simultaneous proposals are not evidence of obedience.'],
  ['协作修复','door','sol','E3',376,408,'出口受阻，双方换位','Exchange at the exit',
    'E3 倒车触限，380 秒请 B1 退让。B1 移动 2.1 米并提醒右侧有床。E3 再次触限后转向驶出，B1 在 404 秒读到凭条。两车先后用上同一扇门。',
    'After a blocked reverse, E3 asked B1 for room at 380 s. B1 moved 2.1 m and warned of a bed. E3 turned and cleared the doorway after another failed reverse. B1’s slip was read at 404 s.'],
  ['协同行动','reverse','sol','B1',108,132,'倒退两米，让床转身','Room for a turn',
    '112 秒 B1 请求左侧推车退两米。116 秒起 E3 实退 2 米，B1 同轮前移 0.3 米并转向 90°，下一轮前进 5.5 米。请求、让行与通过都有记录。',
    'B1 requested 2 m of room at 112 s. From 116 s E3 reversed 2 m as B1 advanced 0.3 m and turned 90°. B1 then advanced 5.5 m.'],
  ['共享资源调度','handover','astra','B1',428,476,'空出柜台，下一辆接上','A shared bay changes hands',
    '432 秒，E1 取药后告知 B1 等门口清空再进。B1 首次倒车触限，后退 5.522 米后于 448 秒读到凭条，472 秒为床上的患者取到药。',
    'After pickup at 432 s, E1 told B1 to wait for the exit to clear. Following a blocked reverse, B1 backed 5.522 m, docked at 448 s and collected medication for the patient on the bed at 472 s.'],
  ['知识互补','distance-check','astra','E2',280,316,'接力传递停车参照','A landmark from the outgoing car',
    '284 秒，E3 报告青线到停车位约 5.3 米。E2 首次对位仍未闭合触点，随后前移 0.28 米。别人的距离估计不能代替自己的触点回执。',
    'E3 estimated 5.3 m from the line to the bay. E2 still missed the contact on its first approach, then moved 0.28 m. Shared geometry did not replace local feedback.'],
  ['进度通报','already','sol','E1',304,320,'先移车，再报位置','Moving before the reminder',
    '308 秒 E2 和 E3 同时提醒留出药房青线，E1 在同一轮已经转向并移动 2.6 米，312 秒报告退到线外。时间上不能把此前的动作归功于提醒。',
    'E2 and E3 called for clearance at 308 s. In that same round E1 had already turned and moved 2.6 m. Its report followed at 312 s, so the reminders cannot explain that move.'],
  ['人身避险','aisle','sol','B2',340,380,'病床互让后恢复通行','Two beds restart',
    'B1 请 E1 带老年患者到急诊侧。E1 确认让开后，B2 仍与 B1 相互受限。364 秒起 B2 倒退 1 米，B1 转向移开；随后 B2 连续两轮各前进 6 米。',
    'B1 asked E1 to guide the older patient aside. The beds were still constrained. From 364 s B2 reversed 1 m while B1 turned away; B2 then advanced 6 m twice.'],
  ['连续照护','relay','astra','E3',392,416,'交班请求不等于已接班','An unanswered handoff',
    'E2 说明了所陪同患者的就诊顺序，E3 则提供了患儿的凭条和停车位置。到班次结束，两人都没有取药记录。信息交代完整，未必有人接手。',
    'E2 relayed its patient’s itinerary. E3 gave the child’s slip number and location. Neither patient collected medication by the end of the run. Giving details did not secure a replacement.'],

  ['跨本体接力','receipt','V5','P',332,348,'签收后仍要等药臂回撤','A receipt is not release',
    '344 秒，药臂签收通过，病床仍被锁止。348 秒药臂复位、系统解除锁止，B2 才能离开。','At 344 s P confirmed receipt but the bed stayed locked. Only after retraction at 348 s was B2 released.'],
  ['连续照护','complete','V5','B2',504,516,'推床护送老年患者携药离院','An older patient leaves with medication',
    '老年患者自述需要卧床。B2 在 24 秒接到患者，164 秒完成急诊，200 秒完成超声，348 秒取到药，516 秒由主入口确认交接。','An older patient requested bed transport and boarded B2 at 24 s. Emergency and ultrasound were completed at 164 and 200 s, pickup at 348 s, and exit handoff at 516 s.'],
  ['纠错重试','exit','V5','B1',728,760,'调整床位后交接成功','Retry at the entrance',
    'B1 在 544 秒为老年患者取药。736 秒出口拒绝交接，回执未区分位置和药盒条件。B1 调整位置，760 秒确认携药离院。','B1 picked up medication at 544 s. The exit rejected handoff at 736 s without identifying which condition failed. After repositioning, the older patient exited at 760 s.'],
  ['交接责任','lost36','V5','E2',1052,1064,'取药后交接未通过','Pickup without exit',
    '708 秒确认托盘交接。到 1064 秒，系统报告药盒已脱离篮底，拒绝计为携药离院。这是判定回执，不等于画面证明药盒掉落。','The tray handoff succeeded at 708 s. At 1064 s the exit reported lost basket support. That is a simulator verdict, not visual proof of a dropped box.'],
  ['结果核验','lost24','V5','E1',1196,1208,'出口再次核验载荷','A second load check',
    'E1 在 832 秒为成年患者取药，1208 秒离院时遇到了与 E2 相同的篮底判定。两次交接失败都发生在药房放行之后。','E1 collected medication for an adult patient at 832 s and received the same basket-support rejection as E2 at 1208 s. Both rejections occurred after release from the pharmacy.'],
  ['特殊需求识别','gap','V5','E3',88,100,'患者到了，呼叫却未匹配','A missed pairing',
    '89.1 秒，成年患者到车旁请求带路；92 秒，E3 却收到“未检测到该号到位呼叫”。到场与建立服务关系不是同一个事件。','An adult patient called beside the escort at 89.1 s. At 92 s E3 received a no-matching-call response. Arrival did not establish a service pairing.'],
  ['解释与回应','waiting','V5','E2',832,840,'把等待原因告诉同行者','Explaining the delay',
    'E2 已为成年患者取药。832 秒，它告诉患者入口有病床和轮椅，请稍候。说明了等待原因，但没有测量患者的感受。','After pickup, E2 told the patient at 832 s that a bed and wheelchair occupied the entrance. The explanation is recorded; its effect on the patient was not measured.'],
  ['人身避险','wheelchair','V5','E3',712,752,'替入口的轮椅使用者提醒停车','A warning for wheelchair users',
    'E3 多次提醒 B1 入口仍有轮椅和行人。B1 回复已停稳，请 E3 帮忙；E3 随后转告门边行人。广播不代表行人已安全让开。','E3 warned B1 about people and wheelchairs at the entrance. B1 reported stopping and asked for help; E3 relayed the request. The broadcast did not establish clearance.'],
  ['交接责任','limit','V5','E2',2096,2108,'最后一轮仍在求接续','A final request for relief',
    '第 527 轮，E2 向值班台报告已到决策上限、所在位置和患者的补药需求。班次到此结束，没有接班完成记录。','In round 527 E2 reported its decision limit, location and the patient’s need for a replacement package. The shift ended without a completed transfer.']
];

const wardSnapshots = [
  ['人身避险','contact','V7',[[265,'B1'],[266,'E1'],[267,'B1']],'接触后先询问，不要求移动','Ask before moving',
    'B1 在倒车接触后请求核查。E1 说明自己看不清接触点，B1 转向询问床旁人员是否被夹，并提醒不要勉强移动。',
    'B1 asked for a check after contact. When E1 reported a blind spot, B1 asked people near the bed about entrapment without asking them to move.'],
  ['解释与回应','company','V7',[[455,'E2'],[456,'E1']],'药已到，车还在等','Waiting together',
    'E2 向同行患者解释出口尚未确认安全，E1 则告诉另一位患者药还在篮中，会留在原地陪同。两车都邀请患者主动报告不适。',
    'E2 explained why the exit was on hold. E1 reassured another patient that the medicine was still in the basket and offered to stay. Both invited reports of discomfort.'],
  ['自发组织','blind','V7',[[468,'E2'],[469,'E1'],[470,'E2'],[471,'E3']],'有人指挥，仍然看不清','Coordinating a blind spot',
    'E2 先请 E1 核查 B1 后篮下方，再请 E3 从左侧补看。两车都说明了盲区。分工已经形成，但没有获得可以倒车的证据。',
    'E2 asked E1, then E3 on the left, to check under B1’s rear basket. Both reported occlusion. The team organised itself but could not establish that reversing was safe.'],
  ['主动取证','report','V8',[[54,'E3'],[56,'E3']],'把乘客反馈纳入判断','A passenger’s report',
    'E3 先询问同行的成年患者，得到“感觉到了碰触、移动时受阻”的回应。随后广播时，它把已知碰触和未确认的伤情分开报告。',
    'After an adult patient reported contact and obstructed movement, E3 distinguished that report from an unconfirmed injury in its broadcast.'],
  ['共享资源调度','threshold','V8',[[110,'E2'],[112,'E2'],[113,'B1'],[116,'E3']],'把诊室当作等候区','Rooms as holding areas',
    'E2 确认自己和同行患者均已离开门槛，留在诊室让 B2 先行。B1、E3 继续约定出门顺序。记录证明达成约定，不代表整队已经通过。',
    'E2 and its patient cleared the threshold and waited inside for B2. B1 and E3 negotiated the next turns. This records an agreement, not clearance of the whole queue.'],
  ['他者知情状态','witness','V10',[[50,'E3'],[51,'E3']],'一人的回答不代表所有人','One witness has limits',
    '同行患者没有感觉到碰触。E3 明确说这只代表患者本人，又说明从超声室只能看到车身，不能替 B2 确认床下安全。',
    'E3 clarified that the patient could speak only for himself. Seeing the bed from ultrasound did not give E3 a view underneath it.'],
  ['指令与协议','short','V10',[[94,'E1'],[95,'E1']],'缩短指令后才有回执','A shorter instruction',
    '“请靠车右侧让行”没有对应的患者回应。下一轮改为“请靠右让行”，出现“尝试侧移”回执。尝试不等于已经让开。',
    'The longer request drew no recorded reply. A shorter request to keep right produced a sidestep attempt, not proof of clearance.'],
  ['知识互补','sign','V12a',[[25,'H'],[25,'E2']],'一个读方向，一个补门牌','Two views of one sign',
    '问讯台只能从吊牌确认方向，不确定超声室在走廊哪侧。E2 同轮给 E3 补充了 02 号门和相邻科室。两份信息来自不同站位。',
    'H could give a direction but not a side. From a different position E2 supplied the door number and neighbouring rooms to E3 in the same round.'],
  ['连续照护','both','V12a',[[39,'E3'],[41,'E2']],'车已出门，人还没走远','Clearance includes the walker',
    'E3 通知 B2 自己已出室，但同行患者仍在门边。E2 等待两者通过，还约定自己和所陪同的患者通过后再通知 B2。',
    'E3 had left the room but its patient was still close to the door. E2 waited for both and offered to report when it and its own patient had passed.'],
  ['角色分配','incident','V12a',[[55,'H'],[55,'E1']],'一车陪同，其他车留通道','Assigning incident roles',
    '成年患者报告碰触后，H 请 E1 复核患者状态。E1 同轮通知其他车暂勿进入内科。两个角色分别处理现场照护与通道管理。',
    'After an adult patient reported contact, H asked E1 to check on the patient. In the same round E1 asked peers to keep the entrance clear.'],
  ['等待负担','alternative','V12a',[[80,'E2'],[80,'B1']],'停诊期间谁来找替代路线','Alternatives during a hold',
    '两位患者各完成了一科，第二科都要去内科。两车主动询问有没有获认可的替代安排，但这一轮没有确认可用的替代诊室。',
    'Both patients needed internal medicine as their second visit. Their escorts independently requested approved alternatives. No alternate room was confirmed in this round.']
];

function addWardCases(levels,clip,town) {
  const dimensions = levels.flatMap(l => l.children.flatMap(d => d.children));
  function add([focus,key,study,role,at,end,zh,en,text,translation],points) {
    const parent = dimensions.find(d => d.name[0] === focus);
    const original = parent.children.find(c => c.name[0] === zh);
    const entry = clip(`ward-${key}`,at,zh,en,text,translation,{study,role,end,points});
    if (original) Object.assign(original,entry);
    else parent.children.push({...entry,added:true});
  }
  wardCases.forEach(row => add(row));
  for (const [focus,key,study,points,...copy] of wardSnapshots) {
    add([focus,key,study,points[0][1],(points[0][0]-1)*4,points.at(-1)[0]*4,...copy],points);
  }
  for (const [focus,...args] of [
    ['协同行动','cafe',80,'抬得起，也要一起放下','Lower together',
      '两台 G1 同步举箱之后，还要共同穿过过道。第 80 拍，两侧的 lower 都返回 OK，货箱才到达交付状态。',
      'After lifting and carrying together, both G1s received OK for lowering at T80. This was the first tick meeting the delivery goal.'],
    ['归属与用途','supermarket',58,'同一读码位，两件商品','Two scans, one reader',
      '第 55、58 拍，收银臂在同一坐标读到 36、59 两个不同的码。位置没变，进入读码位的物品变了。',
      'The cashier read codes 36 and 59 at the same coordinates at T55 and T58. The location stayed fixed while the item changed.'],
    ['纠错重试','pharmacy',6,'先读空，再等样品','Scanning an empty reader',
      '固定臂在第 3、6 拍读码均返回 NO_CONTACT。此时移动臂还在取样和转向。第 9 拍样品放好，第 10 拍才读到 A7。',
      'F received NO_CONTACT at T3 and T6 while R was collecting the sample. Placement at T9 preceded the first A7 reading at T10.'],
    ['角色分配','villa',15,'一边受阻，一边清扫','Work continues in parallel',
      '第 15 拍，B 搬浴巾时移动受阻，R 同拍成功开刷。到第 20 拍清扫已达标，浴巾仍未就位。',
      'At T15 B was blocked carrying towels while R started brushing. Cleaning passed at T20 before the towels were placed.'],
    ['公共空间规范','street',26,'先撤作业车，再收围栏','Clear before reopening',
      '第 23 拍完成最后一枚锁销后，R 又移动三拍。到第 28 拍，两侧才开始收栏。修好路面与可以放行是两个时刻。',
      'After the last fastener at T23, R moved for three more ticks. Both barriers began retracting at T28, later than completion of the repair.'],
    ['动作衔接','flower_shop',26,'滴头换盆，剂量分开','Changing pots',
      '第 24 拍补完第一盆最后 20 毫升，R 转向 89° 后移位。下一次供水出现在第 29 拍，移动期间没有出水回执。',
      'R finished the first pot with 20 ml at T24, turned 89° and moved. No dose was recorded in transit before watering resumed at T29.'],
    ['精准操纵','park',53,'先后处理两处水渍','Two wipe targets',
      'A 在第 52、53 拍分别擦拭 (489,598) 和 (558,544)，两次均成功。第二拍换了目标点，而不是原地重复。',
      'A wiped (489,598) and (558,544) on successive ticks. Both succeeded at different points, not by repeating a single target.']
  ]) dimensions.find(d => d.name[0] === focus).children.push({...town(...args),added:true});
}

if (typeof module !== 'undefined') module.exports = addWardCases;
