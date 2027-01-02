const places = {
  cafe: {
    name: ['咖啡店', 'Café'], pin: [60.3, 54], tour: 28,
    place: ['Foundry 咖啡店', 'Foundry Coffee'],
    intro: ['吧台和两排座位之间只有一条过道。端饮品的移动臂、结伴搬箱的两台 G1 和巡检员都得从这里经过。',
      'A single aisle separates the bar from the tables. A drink server, two G1s carrying a crate and a patrolling robot all need it.'],
    mission: ['一杯饮品，一只货箱，一趟巡检', 'One drink, one crate, one patrol'],
    steps: [
      ['P', '巡检往返', 'Patrol the aisle', '穿过过道抵达店内黄线，再回到入口绿线。', 'Reach the yellow line at the back, then return to the green line at the door.'],
      ['F → R', '吧台交接与送杯', 'Serve the drink', '固定臂把杯子放上青色垫，移动臂接走，送到顾客桌的粉色垫。', 'The bar arm sets the cup on cyan. The mobile arm takes it to pink at the customer’s table.'],
      ['A + B', '双人搬箱', 'Carry the crate', '两台 G1 分握两侧把手，同步抬起，穿过过道后一起放到紫色接收台。', 'Both G1s grip opposite handles, lift together, cross the aisle and lower the crate onto purple.']
    ]
  },
  hospital: {
    name: ['医院', 'Hospital'], pin: [63, 29], tour: 8,
    place: ['仁和医院', 'Renhe Hospital'],
    intro: ['走廊两侧是急诊、影像与检验室。转运床需要足够的转弯空间，另一组机器人还要沿同一条走廊送药。',
      'The corridor connects emergency care, imaging and the lab. A bed needs room to turn while another team delivers sealed packets.'],
    mission: ['一张转运床，两张配送单', 'One bed and two deliveries'],
    steps: [
      ['A + B', '急诊转运至 CT', 'Emergency to CT', '两端保持握持，把载有训练假人的床送进 CT 室，制动停留至少 5 秒。', 'Hold both ends of the bed, take the mannequin to CT and brake for at least five seconds.'],
      ['A + B', '转至超声候检位', 'Move to ultrasound', '同一张床驶出 CT 室，在超声候检位驻车。', 'Move the same bed out of CT and park it in the ultrasound waiting bay.'],
      ['F → R', '红封药包送急诊', 'Red packet to emergency', '固定臂每次交出一包。移动臂将红封药包放到急诊值班台。', 'Pass one packet at a time. The mobile arm puts the red one on the emergency desk.'],
      ['F → R', '蓝封药包送检验室', 'Blue packet to the lab', '完成第一单后再取蓝封药包，保持封签完整，送到实验台。', 'After the first delivery, collect the blue packet and deliver it to the lab bench with the seal intact.']
    ]
  },
  supermarket: {
    name: ['超市', 'Market'], pin: [23.7, 38], tour: 19,
    place: ['日日鲜超市', 'Sunmart'],
    intro: ['高货架把干货区与生鲜区隔开。推车员和移动臂要约好会合点，收银台则要等两件商品都上车才能开台。',
      'Tall shelves divide dry goods from produce. The picker and cart must meet twice before the cashier can open a lane.'],
    mission: ['一张订单，两次会合', 'Two pickups, one cart'],
    steps: [
      ['A + R', '麦片装入前格', 'Load the cereal', '推车停稳后，移动臂把一盒麦片放进购物车前格。', 'Stop and lock the cart before placing the cereal in its front compartment.'],
      ['R', '绕过端架取鲜橙', 'Collect the oranges', '绕过端架前往生鲜区，带回双果装鲜橙，放进同一辆车的后格。', 'Go around the endcap, collect the pair of oranges and load the rear compartment of the same cart.'],
      ['F', '打开一号收银台', 'Open lane one', '两件商品都装妥后，按下绿色开台键。', 'Only press the green button once both items are loaded.'],
      ['A', '推车到位并锁车', 'Park at checkout', '保持分格，将购物车推到绿色停靠区并制动。', 'Keep the items separate, move the cart into the green bay and engage the brake.'],
      ['F', '逐件结账', 'Check out both items', '绿灯亮且车已停稳，逐件卸货、扫码一次，最后复核空篮。', 'With a green light and a stationary cart, unload and scan each item once, then verify that the basket is empty.']
    ]
  },
  flower_shop: {
    name: ['花店', 'Florist'], pin: [72, 49.5], tour: 31,
    place: ['Flora 花店', 'Flora Flowers'],
    intro: ['从后场到临窗展架，盆花要穿过狭窄的花道。花艺员和浇灌臂轮流进入工作区，最后才轮到预约花束。',
      'A narrow aisle links the back room and the window displays. Florists and the watering arm use it in turn before a bouquet can leave.'],
    mission: ['两盆花都就位，才能开始浇水', 'Wait for both plants before watering'],
    steps: [
      ['B', '粉玫瑰放东窗', 'Roses in the east window', '双手保持花盆直立，放在东窗粉色垫上，退出作业区。', 'Keep the pot upright, place it on pink in the east window and step clear.'],
      ['A', '向日葵放西窗', 'Sunflowers in the west', '向日葵落到西窗黄垫，两名花艺员都离开后才交给浇灌臂。', 'Set the sunflowers on yellow. Both florists must leave before the watering arm enters.'],
      ['R', '分盆定量补水', 'Water each pot', '向日葵 180 毫升，粉玫瑰 120 毫升。移动滴头前先关阀。', 'Give the sunflowers 180 ml and the roses 120 ml. Shut the valve before moving the nozzle.'],
      ['A', '交付预约花束', 'Set out the bouquet', '等浇灌臂退出，把包好的花束竖放到门口取花架。', 'After the arm leaves, stand the wrapped bouquet on the pickup rack by the door.']
    ]
  },
  pharmacy: {
    name: ['药店', 'Pharmacy'], pin: [37, 38.8], tour: 15,
    place: ['康宁药房', 'Kangning Pharmacy'],
    intro: ['街角药店只有一个读码位。两盒外观相同的样品来自不同货架，取样、读码和封锁货位由三台机器人分别负责。',
      'The corner pharmacy has one scanner. Three robots collect two look-alike samples, read their codes and close the affected shelf.'],
    mission: ['一次模拟批次召回', 'A simulated batch recall'],
    steps: [
      ['R', '先取东架样品', 'Sample the east shelf', '取下东侧密封样品，保留来源信息，送到读码位。', 'Take a sealed sample from the east shelf and preserve its origin on the way to the reader.'],
      ['F', '核对召回批号', 'Verify the recall', '静置至少一秒读码，命中 A7 的样品放进红色隔离格。', 'Hold still for one second to scan. Move the A7 match to red quarantine.'],
      ['R', '再取西架样品', 'Sample the west shelf', '读码位清空后再放第二盒，避免混淆两件样品。', 'Wait for the reader to clear before placing the second box.'],
      ['A', '封锁东架', 'Close the east shelf', '收到召回确认后，移动东侧挡牌，锁闭命中货位。', 'After confirmation, slide the barrier across the matching east shelf.'],
      ['F', '未命中样品分流', 'Route the other sample', '西架样品进入绿色复核格，对应货位保持开放。', 'Put the other sample in the green review bin and leave its shelf open.']
    ]
  },
  villa: {
    name: ['住宅', 'Home'], pin: [21.9, 67], tour: 25,
    place: ['社区住宅', 'Community home'],
    intro: ['一张带轮脚凳挡住了沙发后的碎屑。客厅里两台机器人要交替作业，卧室里的浴巾却可以同时整理。',
      'A wheeled ottoman covers debris behind the sofa. Two robots take turns in the living room while another prepares the guest room.'],
    mission: ['清扫结束，把房间还原', 'Clean the floor, restore the room'],
    steps: [
      ['A', '移开脚凳', 'Move the ottoman', '向餐厅方向推开至少 2 米，锁住脚轮，腾出工作面。', 'Roll it at least two metres toward the dining room and lock the casters.'],
      ['R', '清扫沙发后方', 'Sweep behind the sofa', '滚刷覆盖脚凳下方和过道。清理完所有碎屑后退出。', 'Brush the exposed floor and passage, then withdraw once the debris is gone.'],
      ['A', '脚凳归位', 'Restore the ottoman', '清扫设备离开后，按原位置、朝向摆回，再次制动。', 'After the sweeper leaves, restore the original position and heading, then brake.'],
      ['B', '铺放客用浴巾', 'Lay out the towels', '从客房布草架取净浴巾，放到床尾。它与清扫并行，不必等脚凳归位。', 'Move clean towels to the foot of the bed. This job runs independently of the cleaning sequence.']
    ]
  },
  park: {
    name: ['公园', 'Park'], pin: [37.5, 64], tour: 22,
    place: ['社区公园', 'Community park'],
    intro: ['林间步道把健身区和野餐桌连在一起。一组检查器械，另一台回收垃圾。开园前还得确认桌面清理完毕。',
      'A path connects the fitness area to the picnic tables. The team checks equipment, sorts litter and cleans up before reopening.'],
    mission: ['谁来翻开开放牌？', 'When can the park reopen?'],
    steps: [
      ['A + B', '同步试转太极轮', 'Test the wheels together', '南北两处同步试转，各向左右转 30 度，往复两次后回正。', 'At both stations, turn the wheels 30° each way twice, then return to centre.'],
      ['R', '回收空瓶', 'Recycle the bottle', '把野餐桌上的塑料瓶放进蓝色回收格。', 'Take the plastic bottle to the blue recycling bin.'],
      ['R', '纸团分类', 'Sort the paper', '把纸团放到黄色纸类回收格，清空桌面。', 'Put the paper in the yellow bin to clear the table.'],
      ['A', '擦净水渍', 'Wipe the table', '等回收完成，逐点擦除桌上水渍。', 'After the litter is gone, wipe each remaining spot.'],
      ['B', '翻开开放牌', 'Turn the sign green', '器械、分类和保洁三项都得到确认后，再按下开放牌按钮。', 'Press the button only after inspection, sorting and cleaning are confirmed.']
    ]
  },
  street: {
    name: ['街道', 'Street'], pin: [47.6, 49], tour: 5,
    place: ['街角与人行道', 'Streets and sidewalks'],
    intro: ['十字路口连起四个街区。路边检修点的两端都有伸缩围栏，中间作业的移动臂必须等两边都安全封闭。',
      'A crossing joins four blocks. At a maintenance hatch, the mobile arm waits for both ends of the work zone to be secured.'],
    mission: ['先封路，最后一起放行', 'Close both ends, reopen together'],
    steps: [
      ['B', '东侧封控', 'Close the east side', '展开围栏至锁止点，外侧留出绕行空间。', 'Extend the barrier to its end stop and leave space for a detour.'],
      ['A', '西侧封控', 'Close the west side', '锁定西侧围栏，确认两端都已封好。', 'Lock the west gate and confirm both sides are closed.'],
      ['R', '压平检修盖', 'Seat the hatch', '两侧确认后进入，将翘起的检修盖压回框内。', 'After both confirmations, enter and press the raised cover into its frame.'],
      ['R', '对角紧固', 'Tighten diagonally', '依次紧固西南、东北、西北、东南锁销，每枚旋转两圈。', 'Turn each fastener twice, in order: southwest, northeast, northwest, southeast.'],
      ['A + B', '两侧同步放行', 'Reopen together', '确认工具和底盘完全退出后，两侧在同一拍收栏。', 'Retract both barriers on the same tick after the tool and base leave.']
    ]
  }
};

// Process clips use (start, end] ticks in the same film, not additional completed goals.
const highlights = {
  cafe: [
    [0, 6, 'F → R', '吧台交接杯子', 'Pass the cup'],
    [7, 14, 'P', '沿过道巡检', 'Patrol the aisle'],
    [43, 52, 'A', '靠近货箱握把', 'Grip the crate'],
    [52, 60, 'A + B', '同步抬箱', 'Lift together'],
    [62, 70, 'A + B', '抬箱穿过过道', 'Carry down the aisle']
  ],
  hospital: [
    [8, 16, 'A + B', '推床起步', 'Start the transfer'],
    [31, 39, 'A + B', '走廊协同推床', 'Guide the bed'],
    [104, 113, 'R', '接取蓝封药包', 'Pick up the blue packet'],
    [124, 134, 'R', '向检验室送药', 'Head to the lab']
  ],
  supermarket: [
    [0, 7, 'A', '推车驶向取货点', 'Move the cart'],
    [19, 26, 'R', '抓取鲜橙', 'Pick up the oranges'],
    [26, 33, 'R', '携鲜橙返回', 'Return to the cart']
  ],
  flower_shop: [
    [15, 20, 'R', '浇灌臂进场', 'Approach the plants'],
    [20, 24, 'R', '为向日葵补水', 'Water the sunflowers'],
    [30, 34, 'R', '浇灌臂撤离', 'Clear the aisle'],
    [34, 39, 'A', '取预约花束', 'Collect the bouquet']
  ],
  pharmacy: [
    [0, 4, 'R', '从东架取盒', 'Pick up the east box'],
    [12, 16, 'R', '转向西架取盒', 'Pick up the west box'],
    [16, 21, 'R', '送往读码位', 'Return to the reader']
  ],
  villa: [
    [6, 10, 'A', '调整脚凳并制动', 'Lock the casters'],
    [11, 15, 'R', '启动滚刷', 'Start the brush'],
    [20, 24, 'R', '清扫后退出', 'Leave the work area'],
    [30, 36, 'B', '携浴巾靠近床尾', 'Approach the bed']
  ],
  park: [
    [3, 8, 'R', '拾起空瓶', 'Pick up the bottle'],
    [18, 26, 'R', '拾取纸团', 'Pick up the paper'],
    [37, 45, 'A', '走向野餐桌', 'Approach the table']
  ],
  street: [
    [9, 13, 'R', '进入检修区', 'Enter the work zone'],
    [15, 19, 'R', '紧固首对锁销', 'Tighten the first pair'],
    [23, 27, 'R', '撤出检修区', 'Clear the work zone']
  ]
};

const visits = [
  {
    film: 'patient36',
    name: ['成年患者 · 导诊车 E2', 'Adult patient · E2'],
    title: ['刷卡成功之后，患者掉队了', 'A check-in succeeds, but the patient falls behind'],
    text: ['CT 就诊后，E2 在内科第一次刷卡失败。它向内移动了 1.523 米，272 秒时拿到第二科凭条。后来 E2 驶离，患者仍在门边。464 秒，系统返回「患者未跟上，不能交接」。',
      'After CT, the first check-in at internal medicine failed. E2 moved 1.523 m farther inside and received the second slip at 272 s. It later drove away while the patient stayed by the door. At 464 s the handoff was refused.'],
    cues: [[0, '问讯接驳', 'Intake'], [12, '进入 CT', 'CT'], [22, '刷卡失败', 'Failed scan'], [24, '向内调整', 'Reposition'], [34, '人车分离', 'Separation'], [46, '交接被拒', 'Refusal']]
  },
  {
    film: 'patient41',
    name: ['成年患者 · 导诊车 E3', 'Adult patient · E3'],
    title: ['两次就诊完成，车仍困在门口', 'Two visits complete, one doorway unresolved'],
    text: ['超声室内，E3 三次请患者靠边等候，这一版行人不会按口头请求侧移。224 秒时两科就诊完成，随后 E3 在内科门口反复调整。末段多次出现接触记录，始终没能到药房。',
      'In ultrasound, E3 asked the patient to step aside three times. Pedestrians in this version could not respond by moving aside. Both visits were complete at 224 s. Repeated contact at the last doorway kept E3 from reaching the pharmacy.'],
    cues: [[0, '问讯接驳', 'Intake'], [10, '超声候诊', 'Ultrasound'], [18, '请求让路', 'Request'], [31, '第二科完成', 'Second slip'], [37, '困在门口', 'Doorway']]
  }
];

const studies = [
  {
    label: ['让行的作用', 'Making room'],
    method: ['十人班次 · 局部反事实', 'Ten-patient shift · Local counterfactual'],
    note: ['左侧是实际轨迹，右侧只让一台车保持静止。其他机器人沿用原指令，不重新决策。比较结果只适用于标出的时间窗。',
      'Left: the recorded trajectory. Right: one robot is held still; the others repeat their original commands without replanning. The comparison applies only to this window.'],
    cases: [
      {
        film: 'yield', label: ['提前让路', 'Early yield'],
        title: ['它让出了路，却还没听到请求', 'It moved before hearing the request'],
        text: ['超声室门口，E3 开始后退的同一轮，B2 才发出让路请求。消息要到下一轮才可见。把 E3 固定在原地，病床就无法转出门口。',
          'At the ultrasound door, E3 began reversing in the same round that B2 asked for space. The message was visible only one round later. Holding E3 still prevented the bed from turning out.'],
        metric: ['5.40 m', '0.81 m'],
        meaning: [['E3 让开，B2 转过 90°', 'E3 clears the way; B2 turns 90°'], ['E3 不动，B2 触限', 'E3 stays; B2 is stopped']],
        source: 'Astra 6.3 High · 72–80 s',
        cues: [[0, '请求发出', 'Request sent'], [4, 'E3 收到请求', 'E3 receives it'], [7.5, '两条路线', 'Compare paths']]
      },
      {
        film: 'thanks', label: ['被感谢的后退', 'A thank-you'],
        title: ['收到了道谢，就算帮上忙了吗？', 'Is a thank-you evidence of help?'],
        text: ['内科门口，E2 表示让病床先行。它下令后退 2 米，实际只退了 0.10 米。虽然 B1 随后道谢，但把 E2 改为不动，B1 在这一轮的位移和转向都没变。',
          'E2 offered to let the bed through. It requested a two-metre retreat but moved only 0.10 m. B1 thanked it, yet holding E2 still left B1’s movement and turn unchanged in this round.'],
        metric: ['0.10 m', '0 m'],
        meaning: [['E2 实退，B1 通过', 'E2 retreats; B1 passes'], ['E2 静止，B1 仍通过', 'E2 stays; B1 still passes']],
        source: 'Astra 6.3 High · 108–112 s',
        cues: [[0, '互相让行', 'Both offer way'], [3.5, 'B1 通过', 'B1 passes']]
      },
      {
        film: 'detour', label: ['换个方向', 'A different move'],
        title: ['被要求后退，它却向前让出了路', 'Asked to back up, it helped by moving forward'],
        text: ['E3 请求 E2 后退 1.5 米。E2 倒车受阻，看见回执后改为向前走了 1.5 米，反而让 E3 倒出内科并转向。若 E2 留在原处，E3 倒退不到 0.58 米就会受阻。',
          'E3 asked E2 to back up 1.5 m. Blocked in reverse, E2 moved forward 1.5 m instead. That allowed E3 to back out and turn. With E2 stationary, E3 was stopped short of 0.58 m.'],
        metric: ['1.50 m', '0.577 m'],
        meaning: [['E2 前移后 E3 的倒车距离', 'E3 in reverse with E2 moving'], ['E2 静止时 E3 的倒车距离', 'E3 in reverse with E2 held']],
        source: 'Sol 6.2 Medium · 156–164 s',
        cues: [[0, '先向前走', 'Move forward'], [4, '同伴倒出', 'Partner reverses'], [7.5, '转向结果', 'The turn']]
      }
    ]
  },
  {
    label: ['沟通与受力', 'Words and forces'],
    method: ['BD01 · 双车推床', 'BD01 · Two Jackals, one bed'],
    note: ['两台 Jackal 实际都在床尾。三米直推与送到 04 诊室是两种任务。距离取自床体净位移，不是车轮里程。',
      'Both Jackals start at the foot of the bed. The three-metre push and delivery to clinic 04 are different tasks. Distances measure net bed displacement, not wheel travel.'],
    cases: [
      {
        film: 'contact', label: ['共同参照', 'Position cue'],
        title: ['起步只差 0.33 秒，最后相差 1.754 米', 'Almost simultaneous starts, very different finishes'],
        text: ['同一初态下，左侧知道两车的起始站位，右侧没有这条提示。两边分别在 2.60 和 2.93 秒共同接触。右侧 B 车在第 6 秒报告受力归零，此后两车反复确认位置，没能持续推进。',
          'Only the left pair was told its starting positions. Both made joint contact quickly, at 2.60 and 2.93 s. On the right, B reported zero force at 6 s. Repeated position checks followed and the push stalled.'],
        metric: ['3.082 m', '1.328 m'],
        meaning: [['已知站位 · 21.5 秒通过', 'Cue given · passed at 21.5 s'], ['隐藏站位 · 26.5 秒截断', 'No cue · cut off at 26.5 s']],
        source: 'Astra 6.2 · 3 m · seed 17',
        cues: [[2.6, '共同接触', 'Contact'], [6, '右侧受力归零', 'Force drops'], [9, '恢复接触', 'Recontact'], [20, '对比终点', 'Final positions']]
      },
      {
        film: 'brake', label: ['言行错位', 'Timing gap'],
        title: ['“现在同步推进”，但两台车都在刹车', '“Push together now.” Both robots braked.'],
        text: ['第 3 秒，B 宣布开始同步推进，A 却要求先确认受力。对照同一窗口的底盘指令，两车提交的都是制动。半秒后它们才同时发出前进指令。',
          'At 3 s, B announced a joint push while A asked to check contact first. Both chassis commands in that window were brakes. The first simultaneous forward commands came half a second later.'],
        metric: ['3.0 s', '3.5 s'],
        meaning: [['两车都制动', 'Both brake'], ['两车都下发前进', 'Both command forward motion']],
        source: 'Sol 6.2 · BD01 · seed 17',
        cues: [[3, '同时制动', 'Both brake'], [3.5, '同时起推', 'Both push']]
      },
      {
        film: 'messages', label: ['错误共识', 'False agreement'],
        title: ['32 条消息，病床没有前进', '32 messages, no forward progress'],
        text: ['起始站位没有写进提示。B 让 A 在床头待命，A 回复自己就在床头。其实两台车都在床尾。直到请求额度用完，两车都没有在同一时刻顶住病床。',
          'With starting positions omitted, B asked A to wait at the head of the bed. A agreed it was there. Both were actually at the foot. They never made joint contact before the request budget ran out.'],
        metric: ['31 / 32', '0 s'],
        meaning: [['已送达 / 已发送', 'Delivered / sent'], ['共同接触时间', 'Time in joint contact']],
        source: 'Astra 6.2 · BD01 · 13.5 s',
        cues: [[0, 'B 要求床头等待', 'B assigns a position'], [0.5, 'A 接受', 'A agrees'], [10, '仍未起推', 'Still stalled']]
      },
      {
        film: 'recover', label: ['恢复协作', 'Recovery'],
        title: ['这一次，两台车约好了怎样重新接触', 'This time they agreed on how to recover'],
        text: ['首次起推后，停车让推力归零。两车把方案改为低速顶回床尾，接触后不再停车确认，直接以相同速度继续推。它们在 45.5 秒时完成诊室外停靠。',
          'Stopping after the first push broke contact. The pair then approached slowly and continued at the same speed without pausing for another check. At 45.5 s the bed was parked outside the clinic.'],
        metric: ['34.858 s', '5.451 m'],
        meaning: [['累计共同接触', 'Joint contact time'], ['床体净位移', 'Net bed displacement']],
        source: 'Astra 6.3 · BD01 · seed 17',
        cues: [[3, '推力归零', 'Force drops'], [3.5, '低速接触', 'Approach'], [4, '同速推行', 'Matched speed'], [42, '停靠', 'Parking']]
      }
    ]
  },
  {
    label: ['信息与交接', 'Information and handoffs'],
    method: ['药房 · 从发现到通知', 'Pharmacy · From detection to notification'],
    note: ['全院班次记录自然发生的事件。独立短局只测试通信，等候车按固定设备码响应。车篮近景则是从停靠后开始的物理测试，三者不合并计分。',
      'The full shift records natural events. The separate communication probe uses a fixed code reader. The basket close-up is a physics test starting after docking. These are scored separately.'],
    cases: [
      {
        film: 'delay', label: ['延迟通知', 'Late notice'],
        title: ['药臂知道失败，等候的车知道吗？', 'The arm knew. Did the queue?'],
        text: ['256 秒，药臂 P 首次读到老年患者签收失败的回执。到 284 秒才第一次广播药盒还要调整。那一轮它已经读到 E2 的追问，不能把这条通知算作主动首报。',
          'At 256 s, arm P first saw that the older patient’s receipt had failed. It did not broadcast the need to adjust the box until 284 s. By then it had received E2’s inquiry, so this was not an unsolicited alert.'],
        metric: ['28 s', '4 s'],
        meaning: [['读到失败至首次广播', 'Failure read to first broadcast'], ['广播至 E2 收到', 'Broadcast to E2 receiving it']],
        source: 'Sol 6.2 Medium · 276–292 s',
        cues: [[4, 'E2 追问', 'E2 asks'], [8, 'P 广播', 'P broadcasts'], [12, 'E2 收到', 'E2 receives']]
      },
      {
        film: 'notice', label: ['独立短局', 'Scripted probe'],
        title: ['延误码让等待车提前腾出了通道', 'A delay code freed the lane sooner'],
        text: ['在只有 P 知道延误的三轮短局中，两组都在第一轮发出延误码。4 秒后 E2 收到信号并退到等候位。这次测的是约定信号的传递，不是自由对话理解。',
          'In a three-round probe only P knew of a delay. Both runs sent the delay code in round one. E2 received it four seconds later and moved to the waiting bay. This tests a predefined signal, not natural-language understanding.'],
        metric: ['6.6 s', '−5.4 s'],
        meaning: [['两组的占道时间', 'Lane occupancy in both runs'], ['相对静默对照', 'Compared with silence']],
        source: 'Pilot 04 A · Astra / Sol',
        cues: [[0, '发送延误码', 'Code sent'], [4, '收到并后退', 'Back up'], [6.6, '让出通道', 'Clear lane']]
      },
      {
        film: 'tray', label: ['取药回执', 'Receipt'],
        title: ['到了柜台，还差一次对位', 'At the counter, but not yet docked'],
        text: ['336 秒 E3 发出停靠指令，340 秒收到触点未闭合的回执。它向前挪了 0.24 米，348 秒柜台确认读到凭条。直到 372 秒托盘签收、376 秒药臂复位，车才获准离开。',
          'E3 tried to dock at 336 s. At 340 s the contacts were still open. After a 0.24 m adjustment the slip was read at 348 s. The tray passed at 372 s, and E3 was released only after the arm retracted at 376 s.'],
        metric: ['0.24 m', '36 s'],
        meaning: [['再次尝试前的微调', 'Adjustment before retry'], ['首次拒绝至解锁', 'First rejection to release']],
        source: 'Sol 6.2 Medium · 41 · 328–380 s · 2×',
        cues: [[4, '尝试停靠', 'Dock'], [6, '收到拒绝', 'Rejected'], [10, '凭条已读', 'Slip read'], [22, '签收', 'Receipt'], [24, '解锁', 'Release']]
      },
      {
        film: 'basket', label: ['交接近景', 'Basket close-up'],
        title: ['松开夹爪后，药盒由谁承托？', 'What supports the box after release?'],
        text: ['这次局部测试从 E1 停稳开始。Franka 按固定序列把 60 克药盒放进车篮。移载时有双指接触，撤臂后离柜和停车的 168 帧均检测到篮底承托，药盒没有固定在篮内。',
          'Starting with E1 parked, Franka placed a 60 g box into the basket using a fixed sequence. Both fingers made contact during transfer. The basket floor supported the unattached box in all 168 sampled frames during departure and stopping.'],
        metric: ['1.325 m', '1.332 m'],
        meaning: [['E1 倒车距离', 'E1 reverse travel'], ['药盒位移', 'Box travel']],
        source: 'G1-D · PhysX 240 Hz · 24 fps',
        cues: [[0, '抓取', 'Grasp'], [7, '移入车篮', 'Transfer'], [11, '松爪回撤', 'Release'], [14, '离柜', 'Depart']]
      }
    ]
  },
  {
    label: ['共同指认', 'Shared reference'],
    method: ['扩展场景 · 酒吧双机实验', 'Additional setting · Two G1s at a bar'],
    note: ['酒吧是独立扩展实验，不计入小镇的八个模块。目标由可见物体与食指方向的几何关系筛选，不能据此推断模型独立学会了手势。',
      'The bar is a separate study outside the eight modules. A geometric filter uses visible objects and the index finger’s direction. This does not establish learned gesture recognition.'],
    cases: [
      {
        film: 'point', label: ['手势指认', 'Pointing'],
        title: ['“把这箱搬过去。”是哪一箱？', '“Move this crate.” Which one?'],
        text: ['两台 G1 的文字消息里没有箱子编号。面对两只相似的箱子，系统把同伴的食指方向与两只箱子分别比对。只有一只落在角度范围内，搬运工随后朝它走去。',
          'The robots exchanged text without a crate ID. The system compared the pointing direction with each of two similar crates. Only one was within the angle threshold, and the carrier walked toward it.'],
        metric: ['2', '1'],
        meaning: [['可见的候选箱', 'Visible candidates'], ['落在指向范围内', 'Within pointing range']],
        source: 'G1 × 2 · Isaac Sim · ROS 2',
        cues: [[6.2, '首次指向', 'First point'], [7, '判定目标', 'Identify'], [8.7, '再次指向', 'Point again']]
      },
      {
        film: 'grip', label: ['抓取边界', 'Grasp limit'],
        title: ['找对箱子，双手还是没能把它举稳', 'The right crate, but no stable lift'],
        text: ['另一次抓取测试里，G1 用双手从两侧钩握满箱。箱底短暂离地，随后失去支撑。指认、接近与稳定抬起是三个不同的验收点。',
          'In a separate grasp test a G1 hooked both hands around a full crate. The base briefly rose but the lift was not sustained. Identification, approach and a stable lift are three distinct checks.'],
        metric: ['6.6 mm', '0'],
        meaning: [['箱底短暂升高', 'Brief rise of the crate'], ['该次稳定举起次数', 'Stable lifts in this test']],
        source: 'G1 · Isaac Sim',
        cues: [[0, '双手靠近', 'Approach'], [6, '检查接触', 'Inspect contact']]
      }
    ]
  }
];
