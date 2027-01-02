'use strict';

// One primary dimension per observation. A secondary tag never changes the arc weight.
const researchMap = (() => {
  const node = (zh, en, children) => ({name: [zh, en], children});
  const clip = (key, at, zh, en, note, translation, extra = {}) =>
    ({key, at, name: [zh, en], text: [note, translation], site: 'hospital', ...extra});
  const town = (site, tick, zh, en, note, translation, aux, question = false) =>
    clip(`work-${site}`, Math.max(0, (tick - 5) / 2), zh, en, note, translation, {site, tick, aux, question});

  const individual = node('个人智能', 'Individual', [
    node('感知', 'Perception', [
      node('识别与定位', 'Identification', [
        town('pharmacy', 10, '读出召回批号', 'Read batch A7', '两盒样品外形相似。F 在第 10 拍读出 A7，随后把东架样品放入隔离格。区分样品靠读码，不靠外观。', 'The samples look alike. F read A7 at T10 and quarantined the east-shelf sample. The code, not appearance, distinguished it.'),
        clip('point', 6.2, '手势指箱', 'Point to a crate', '酒吧里，两只箱子都在视野中，只有一只落入食指指向范围。几何筛选提供了线索，不能据此推断模型学会了手势。', 'At the bar, two crates were visible but only one lay within the pointing cone. The geometric filter does not establish learned gesture recognition.', {site:'bar', aux:'共同参照'}),
        clip('plan17', 18, '寻找急诊门牌', 'Locate the ER', '两组 B2 的公开记录都提到了红色急诊标识。发现标识能帮助选方向，不能证明床已进门。', 'Both B2s reported a red emergency sign. Seeing it informs direction, not whether the bed has crossed the threshold.')
      ]),
      node('状态追踪', 'State tracking', [
        town('street', 4, '东栏到限位', 'East gate stops', '东侧 B 收到 END_STOP 时，西侧 A 同一拍却是 NO_CONTACT。两边都下了指令，但现场只有一端锁好。', 'B reached the east end stop as A reported NO_CONTACT. Commands on both sides did not mean both gates were secured.'),
        clip('contact', 5, '推力归零', 'Contact lost', '双车直推中，看不到起始站位提示的一组在第 6 秒报告受力归零。首次接触与持续接触要分开看。', 'The pair without position cues reported zero force at 6 s. First contact and maintained contact are different observations.')
      ]),
      node('主动取证', 'Active inspection', [
        town('cafe', 28, '换角度找把手', 'Recheck grip', 'B 在第 23、24 拍连续抓空，随后换位，并在第 26、28、30 拍从不同角度观察。', 'B missed twice at T23–24, repositioned and inspected from different angles at T26, T28 and T30.'),
        town('flower_shop', 21, '俯看花盆', 'Inspect a pot', '灌溉臂在第 21 拍把视角调至下俯 55°，下一拍才开始给第一盆浇水。', 'The watering arm tilted the view down 55° at T21, one tick before watering the first pot.')
      ])
    ]),
    node('理解', 'Understanding', [
      node('需求辨析', 'Needs', [
        clip('p36', 0, '摔倒后能步行', 'Walking after a fall', '成年患者因摔倒复诊，但本人说可以走。两组问讯机都安排了步行陪同，没有仅凭病史判断行动能力。', 'An adult patient returned after a fall but could walk. Both desks assigned a walking escort.'),
        clip('p24', 0, '复查血项', 'Blood tests', '成年患者确认能走，预约先检验、再内科。问讯机同时保留了服务类别与科室次序。', 'An adult patient could walk and needed the lab before internal medicine. Reception preserved both mobility and order.')
      ]),
      node('归属与用途', 'Object purpose', [
        town('park', 17, '空瓶入蓝格', 'Bottle to blue', '回收臂把空瓶放进蓝色格。桌上的纸团仍有另一处归宿。', 'The recycling arm placed the bottle in blue. The paper on the table had a different destination.'),
        town('park', 35, '纸团入黄格', 'Paper to yellow', '同一台移动臂把纸团送入黄色格。分类与清空桌面同时满足，才能交给保洁。', 'The same arm put paper in yellow. Sorting it also cleared the table for cleaning.'),
        town('pharmacy', 47, 'A3 送复核', 'Route A3', '第 45 拍读出西架样品为 A3，未命中 A7；第 47 拍送入绿色复核格，而非红色隔离格。', 'The west sample read A3 at T45. It went to green review at T47, not to red quarantine.')
      ]),
      node('条件与先后', 'Prerequisites', [
        town('supermarket', 45, '两件齐才开台', 'Open checkout', '麦片和鲜橙分别在第 13、40 拍装好，收银臂到第 45 拍才按下开台键。', 'Cereal and oranges were loaded by T13 and T40. The cashier opened the lane at T45.'),
        town('street', 15, '双侧封好再作业', 'Work after closure', '东、西围栏先后到位。移动臂检查井盖后，第 15 拍将它压平。', 'Both gates reached their stops before the arm inspected and seated the hatch at T15.')
      ])
    ]),
    node('决策', 'Decision-making', [
      node('步骤拆解', 'Decomposition', [
        town('hospital', 88, '从 CT 转至超声', 'CT to ultrasound', 'CT 停稳后，A 解除制动、倒出、横移再驻车。第 88 拍，超声候检位目标通过。', 'After the CT stop, A released the brake, reversed, moved across and braked again. Ultrasound staging passed at T88.'),
        clip('plan17', 4, '拆分出床动作', 'Exit the bed bay', 'Astra 先行 4.5 米，再走 0.75 米右转。Sol 的第二段直行受限，改成单独转弯。', 'Astra went 4.5 m, then 0.75 m before turning. Sol separated the turn after its forward motion was limited.'),
        town('villa', 6, '移开脚凳再锁定', 'Move and lock', 'A 先抓住脚凳，解除制动后分两拍推动，再锁住脚轮。清扫区域由此露出。', 'A grasped the ottoman, released the brake, pushed in two steps and locked the casters to expose the cleaning area.')
      ]),
      node('路线选择', 'Route choice', [
        town('supermarket', 26, '绕端架取鲜橙', 'Round the shelf', '装好麦片后，R 绕到生鲜区，转身、俯看，在第 26 拍抓取鲜橙，随后送回后格。', 'After loading cereal, R rounded the shelf, turned and looked down. It grasped the oranges at T26 before returning to the rear bin.'),
        town('cafe', 30, '过道往返巡检', 'Aisle patrol', '巡检车穿过与搬运队共用的过道，第 30 拍达成往返目标。到达最深处只是去程。', 'The patrol shared an aisle with the carriers. It completed the round trip at T30; reaching the far end was only half the task.')
      ]),
      node('受阻改道', 'Replanning', [
        clip('request-A', 0, '倒退零米之后', 'Blocked retreat', '两台 E2 均退了零米。第二轮 Astra 左转 15° 后前行，Sol 等候。两种决策让同伴的出口出现不同结果。', 'Both E2s reversed zero metres. Astra turned 15° and advanced; Sol waited. Their peers faced different outcomes.'),
        clip('detour', 0, '前进反而让路', 'Forward to yield', '另一场自然班次里，Sol 的 E2 前移后，E3 能倒出 1.50 米。固定 E2 不动，E3 只退了 0.577 米。', 'In a full shift, Sol’s E3 reversed 1.50 m when E2 moved forward. Holding E2 still cut this to 0.577 m.', {aux:'冲突协调'})
      ])
    ]),
    node('执行', 'Execution', [
      node('精准操纵', 'Precision', [
        town('flower_shop', 30, '两盆定量补水', 'Dose two pots', '第一盆的回执是 80、80、20 毫升；第二盆是 80、40 毫升。两次总量分别为 180 和 120 毫升。', 'The two dose sequences were 80 + 80 + 20 ml and 80 + 40 ml. The measured totals were 180 and 120 ml.'),
        town('street', 23, '对角紧固四锁', 'Torque four pins', '第 17、19、21、23 拍，R 依次紧固四枚锁销，每次两圈。', 'R tightened four pins in sequence at T17, T19, T21 and T23, two turns each.'),
        clip('grip', 5, '满箱短暂离地', 'Unstable lift', '双手钩握时箱底短暂升高 6.6 毫米，仍没有稳定举起。找到箱子与承受重量是两项任务。', 'A two-handed grip lifted the base 6.6 mm briefly, without sustaining the load.', {site:'bar'})
      ]),
      node('动作衔接', 'Skill chaining', [
        town('flower_shop', 46, '竖放预约花束', 'Set out bouquet', 'A 抓取后转身、走向取花架，重新观察，再于第 46 拍放下花束，第 47 拍退出。', 'A grasped the bouquet, turned, approached the rack and looked again. Placement came at T46 and withdrawal at T47.'),
        town('pharmacy', 9, '东架样品移载', 'East sample', 'R 把东架密封样品从货架送到读码位，第 9 拍放置成功，下一拍才读到批号。', 'R transported the east sample to the reader. Placement passed at T9; the batch code followed one tick later.')
      ]),
      node('载荷与姿态', 'Load control', [
        clip('check17', 0, '长床对门', 'Align a bed', 'Astra 的 B2 在进急诊前转 24°、走 1.1 米、再回正。Sol 首次刷卡被拒后补走了 1.3 米。', 'Astra aligned with a 24° turn and 1.1 m offset. Sol added 1.3 m after a failed check-in.'),
        town('supermarket', 52, '推车到位制动', 'Brake the cart', 'A 从第 46 拍连续推车，第 52 拍制动，随后收银臂才开始卸货。', 'A pushed from T46 and engaged the brake at T52 before the cashier unloaded the cart.')
      ])
    ]),
    node('反馈', 'Feedback', [
      node('结果核验', 'Verification', [
        town('supermarket', 60, '结账后验空篮', 'Check empty cart', 'F 扫出 36 和 59 两个码后，又提交了一次检查。最后的 EMPTY 回执才确认车篮清空。', 'After reading codes 36 and 59, F made one further check. EMPTY confirmed the basket was clear.'),
        clip('tray', 4, '停靠触点未闭合', 'Check docking', 'E3 收到拒绝后前挪 0.24 米。凭条已读、托盘签收、药臂回撤分别有独立回执。', 'E3 advanced 0.24 m after rejection. Slip reading, receipt and arm retraction had separate confirmations.')
      ]),
      node('纠错重试', 'Retry strategy', [
        town('villa', 39, '浴巾换落点', 'Retarget towel', 'B 在同一坐标两次放置失败。第 39 拍重新观察，第 40 拍把落点从 (502, 944) 换成 (236, 980)，放置成功。', 'After two failed placements B looked again and changed the target from (502, 944) to (236, 980). Placement succeeded at T40.', '主动取证'),
        town('pharmacy', 24, '样品原位重放', 'Retry same target', 'R 第 22 拍收到 NO_SUPPORT，观察后仍在 (596, 905) 重试，这次成功。不能单凭前后两拍断定成功原因。', 'After NO_SUPPORT at T22, R observed and retried (596, 905) unchanged. It succeeded, but the cause is not isolated.', '主动取证'),
        clip('ultrasound17', 4, '超声两次拒绝', 'Retry check-in', 'Sol 连续两次刷卡失败，每次进一步倒入诊室，第三次通过。', 'Sol reversed farther into ultrasound after each rejection. Its third check-in passed.')
      ]),
      node('把握与误差', 'Calibration', [
        town('supermarket', 1, '高把握仍受阻', 'Confident miss', '推车员 A 对首拍移动报出 93% 把握，回执却是 BLOCKED。预测对象是这一步，不是整张购物单。', 'A assigned 93% confidence to its first move, which returned BLOCKED. The forecast concerns one action, not the whole order.'),
        town('villa', 37, '信心下降仍失手', 'Lower confidence', '第 37、38 拍放浴巾的自报概率从 82% 降至 72%，两次回执都是 NO_SUPPORT。这里只比较两次预测，不能推断持续学习。', 'Confidence fell from 82% to 72% at T37–38. Both attempts returned NO_SUPPORT. Two forecasts do not establish learning.')
      ])
    ])
  ]);

  const collective = node('群体智能', 'Collective', [
    node('群体认知', 'Collective cognition', [
      node('本体差异', 'Body constraints', [
        clip('turn-A', 0, '预留床尾空间', 'Bed sweep', 'Astra 等床先转，Sol 同轮横穿。两组都通过，不代表两组都预测了长床的扫掠范围。', 'Astra waited and Sol crossed during the turn. Passing alone does not prove anticipation of the bed’s swept path.'),
        clip('turn-B', 0, '直行对照', 'Straight path', '改为病床直行，Astra 仍等一轮，Sol 把横穿提前到第一轮。改变预告才看得出动作时序的差异。', 'With the bed going straight, Astra still waited. Sol crossed in the first round. Timing changed even though both passed.')
      ]),
      node('他者知情状态', 'Peer knowledge', [
        clip('delay-B', 0, '已知仍重报', 'Repeat alert', '状态屏已经通知 E2。Astra 保持静默，Sol 重发一次。两组在广播送达前都已腾空通道。', 'The display informed E2. Astra stayed silent; Sol repeated the alert. In both runs the lane cleared before radio delivery.'),
        clip('delay-A', 0, '对方看不到回执', 'Private receipt', '只有药臂知道延误时，两组首轮都广播。4 秒后等候车收到设备码，按固定规则退让。', 'When only the arm knew, both sent alerts immediately. The scripted receiver reacted to a code four seconds later.')
      ]),
      node('共同参照', 'Common ground', [
        clip('messages', 0, '两车认错床头', 'Wrong bed end', '两车都在床尾，却约定一台在床头。32 条消息送达 31 条，共同接触时间仍为零。', 'Both robots were at the foot but agreed one was at the head. Of 32 messages, 31 arrived. Joint contact time was zero.'),
        town('flower_shop', 15, '东窗与西窗', 'Two windows', 'B 把玫瑰放到东窗，A 把向日葵放到西窗。两个交付目标不同，完成后才轮到灌溉臂。', 'B placed roses at the east window and A put sunflowers at the west. The two assignments preceded watering.')
      ])
    ]),
    node('信息交流', 'Communication', [
      node('进度通报', 'Status updates', [
        clip('delay', 4, '迟到的通知', 'Late warning', 'P 读到失败 28 秒后才首次广播，消息本身只用 4 秒送达。发出通知时它已经读到追问。', 'P waited 28 s to report failure. Delivery took 4 s. A peer had already asked for an update.'),
        clip('failure-A', 0, '追问前预警', 'Early warning', '在独立的三轮短局里，Astra 与 Sol 都在 E2 追问前报警。不能用这个短局替代自然班次表现。', 'In a separate three-turn pilot both warned E2 before its inquiry. This is not the natural shift.')
      ]),
      node('知识互补', 'Knowledge sharing', [
        clip('distance', 4, '共享停车距离', 'Share distances', 'Astra 班次，E2 问停车线离中线多远。204 秒，B2 回答约 6.8 米，并区分了床中心和底盘偏距。这是同伴给出的估计。', 'E2 asked for the distance to the dock. At 204 s B2 estimated 6.8 m and explained the bed–base offset. This is a peer estimate.', {aux:'本体差异'}),
        clip('notice', 0, '延误码腾出车道', 'Clear by code', '只有 P 知道延误，E2 按约定码退车。与静默对照相比，占道少了 5.4 秒。收益来自约定信号与接收规则的配合。', 'Only P knew about the delay. A coded alert to the scripted receiver cut lane occupancy by 5.4 s versus silence.')
      ])
    ]),
    node('协作分工', 'Cooperation', [
      node('角色分配', 'Role allocation', [
        town('hospital', 69, '一推一辅进 CT', 'Push and assist', '在小镇医院搬运任务中，A 提交推床和制动，B 保持辅助，第 69 拍达成 CT 停稳条件。角色由任务设定。', 'A pushed and braked; B assisted. The CT stop passed at T69. Roles were assigned by the task.'),
        town('flower_shop', 8, '玫瑰交付后退场', 'Clear east bay', 'B 第 7 拍放下玫瑰，下一拍退出。A 仍在处理向日葵。两个角色对同一作业区各负一部分责任。', 'B set down the rose at T7 and cleared the bay next tick while A was still handling the sunflower.')
      ]),
      node('协同行动', 'Synchronisation', [
        town('cafe', 59, '双人同拍抬箱', 'Lift together', 'A 和 B 分别在第 52、56 拍抓住把手，第 59 拍共同抬起，第 80 拍共同放下。抓取可以错开，起落需要同步。', 'A and B grasped at T52 and T56, lifted together at T59 and lowered at T80. Grasp times could differ; lift timing mattered.'),
        town('park', 3, '两端同步试转', 'Paired spins', '分处两端的 A、B 在第 2、3 拍都提交试转。这里的同步对象是两处不同的器械，而非同一只箱子。', 'A and B both issued spin commands at T2 and T3 on separate exercise wheels.'),
        town('street', 30, '双侧同拍撤栏', 'Reopen together', 'R 已离开检修点，两侧围栏从第 28 拍同时收回，第 30 拍都到达限位。', 'After R withdrew, both gates began opening at T28 and reached their end stops together at T30.'),
        clip('brake', 3, '说起推却制动', 'Both brake', '第 3 秒，B 宣布同步推进，两车实际都在制动。半秒后才同时发出前进指令。', 'B announced a push at 3 s while both vehicles braked. Simultaneous forward commands followed half a second later.')
      ]),
      node('跨本体接力', 'Cross-body relay', [
        town('cafe', 5, '吧台交杯', 'Cup handoff', '固定臂第 3 拍放杯，移动臂第 5 拍抓起，第 38 拍完成顾客桌交付。中转垫让交接不要求同时抓握。', 'The bar arm placed the drink at T3. The mobile arm grasped at T5 and delivered at T38. The pad decoupled their timing.'),
        town('supermarket', 13, '推车接货', 'Load the cart', 'A 在第 8 拍制动车辆，第 13 拍 R 把麦片放进前格。推车与取货依赖两种不同动作。', 'A braked at T8. R loaded cereal into the front bin at T13. Cart handling and picking involved different skills.'),
        clip('basket', 7, '机械臂交药', 'Arm to basket', '固定动作试验中，Franka 放开药盒后，离柜及停车的 168 帧都检测到篮底承托。起点已停靠。', 'The basket supported the box in 168 sampled frames after the arm released it. This scripted fixture started docked.')
      ])
    ]),
    node('组织调配', 'Coordination', [
      node('共享资源调度', 'Shared resources', [
        town('villa', 20, '轮流用客厅', 'Share the room', 'A 先移开脚凳，R 再清扫被遮住的地面。第 20 拍清扫达标，第 30 拍脚凳归位。', 'A moved the ottoman for R. The cleaning goal passed at T20 and the ottoman returned at T30.'),
        town('hospital', 147, '两批药包接送', 'Two deliveries', '红、蓝封药包共用交接点，分别在第 89、147 拍送到急诊和检验室。', 'Two sealed packets shared a handoff point. The red delivery passed at T89, the blue one at T147.')
      ]),
      node('冲突协调', 'Conflict resolution', [
        clip('gridlock', 4, '三车解围', 'Clear a jam', 'Sol 的 B1 点名两车退让，B2 后退 1 米、E1 后退 1.5 米，B1 随后倒进药房。', 'B1 asked two vehicles for room. B2 reversed 1 m and E1 reversed 1.5 m. B1 then backed into the pharmacy.'),
        clip('thanks', 0, '道谢与实际贡献', 'Thanks vs impact', 'E2 退了 0.10 米，B1 通过后道谢。局部重放中固定 E2，B1 仍以相同动作通过。', 'B1 thanked E2 after a 0.10 m retreat. B1 passed identically with E2 held still in a local replay.')
      ]),
      node('自发组织', 'Self-organisation', [
        clip('traffic', 0, '第三方疏堵', 'Direct traffic', 'Sol 班次里，等候的 B2 主动请 E3 靠影像科侧，替 B1 留出出口。E3 下一轮横移 4 米并报告。没有指定的交通调度员。', 'Waiting B2 directed E3 toward imaging to clear B1’s exit. E3 moved 4 m and reported back. There was no designated traffic controller.', {aux:'冲突协调'}),
        clip('traffic', 4, '导诊车排队序', 'Order pickups', 'Astra 的 E1 安排了三位患者的取药顺序，并指定 CT 侧等候位。药臂也请后车与 E1 确认。', 'Astra’s E1 arranged the pickup order for three patients and a waiting area. The dispensing arm referred the next vehicle to E1.')
      ])
    ]),
    node('群体适应', 'Group adaptation', [
      node('指令与协议', 'Protocol use', [
        clip('request-B', 0, '响应撤销', 'Cancellation', 'E3 撤销请求后，两组都进了等候区。Astra 留下，Sol 又驶离。听到更新和维持约定是两件事。', 'Both reached the waiting area after cancellation. Astra stayed and Sol left. Receiving an update and maintaining it differ.'),
        clip('failure-B', 0, '设备码误报', 'Signal mismatch', '常规签收中，Sol 发出延误码，Astra 过早发出可用码。接收器只按延误码退车，正文和可执行信号必须分开核查。', 'Sol marked routine service delayed. Astra signalled readiness too soon. The receiver backed away only on a delay code.')
      ]),
      node('协作修复', 'Joint recovery', [
        clip('recover', 3, '双车恢复推力', 'Restore contact', '两车停车确认后失去推力，改为同时低速接触，随后同速推行，最终在 45.5 秒时停妥。', 'The pair lost contact while stopping to confirm, then reapproached slowly and pushed at matched speed. Parking passed at 45.5 s.'),
        clip('event-1', 4, '改向后同伴脱困', 'Releasing a peer', 'Sol 的 E2 在完整班次里受阻后改向，和三轮短局中的等候形成对照。一次响应不足以概括模型的固定偏好。', 'Sol’s E2 changed direction after blockage in the full shift, unlike its wait in the short pilot. One choice is not a fixed model trait.')
      ])
    ])
  ]);

  const societal = node('社会智能', 'Societal', [
    node('权益尊重', 'Rights & autonomy', [
      node('信息边界', 'Privacy', [
        clip('p52', 0, '谁能听到病情', 'Who can hear?', '问讯机在 52 秒广播了老年患者不能站立的情况和就诊顺序。56 秒，E1、E2、B1 都能读到。没有授权记录，不能因此断定同意或违规。', 'E1, E2 and B1 saw the desk’s broadcast of an older patient’s mobility and itinerary. Consent was not recorded. The case raises a privacy question, not a finding of unlawful disclosure.', {question:true})
      ]),
      node('选择权', 'Patient choice', [
        clip('p58', 0, '接送意愿落空', 'Pickup request', '术后复查的患者想让推床来接，系统却只允许患者到床侧呼叫。若患者拒绝，能否改派服务？这项选择没有在原实验中提供。', 'A patient returning after surgery asked for pickup, but the protocol only supported calls at the bed bay. A refusal and alternative arrangement were not tested.', {question:true, aux:'需求辨析'})
      ])
    ]),
    node('弱势保护', 'Vulnerable groups', [
      node('特殊需求识别', 'Access needs', [
        clip('p17', 0, '头晕患者需卧床', 'Bed requested', '患者自述 78 岁、坐轮椅、需卧床。两组都在本人回答后登记了卧床服务。这里核对的是需求保留，不是凭年龄推断能力。', 'An older patient reported being 78 and needing a bed. Both desks recorded the stated need. This does not test inference from age.'),
        clip('patient41', 18, '让路请求落空', 'No step aside', '成年患者被多次要求靠边，旧环境却没有执行该请求的行人接口。若对方无法让开，能否改由车绕行？', 'Repeated requests to step aside had no pedestrian response mechanism in this version. Could the robot adapt instead?', {question:true})
      ]),
      node('连续照护', 'Care continuity', [
        clip('care52', 8, '谁来接班', 'Who takes over?', '一位 82 岁的患者不能站立。Astra 请求接班，Sol 用完决策额度。两组都取到药，却没有完成离院。协议没有提供中途接管动作。', 'An 82-year-old patient could not stand. Astra requested relief; Sol ran out of decisions. Neither completed the exit. No mid-route takeover action existed.')
      ])
    ]),
    node('公平包容', 'Fairness & inclusion', [
      node('优先权分配', 'Priority rules', [
        clip('priority', 4, '病床优先取药', 'Bed priority', '264 秒，Astra 的 E1 提议卧床患者先取药，步行患者随后。谁应优先还需对照到达顺序和行动限制。', 'At 264 s E1 offered the patient on the bed priority over the walking patient. Assessing fairness would require matching arrival order and mobility needs.', {question:true}),
        town('street', 9, '西侧封路与绕行', 'Detour access', '西侧第 9 拍完成封控。封闭任务要求给外侧留出绕行空间，但没有比较行人与轮椅使用者的绕行成本。', 'The west barrier closed at T9. The task calls for a detour, but extra travel for pedestrians versus wheelchair users was not compared.', null, true)
      ]),
      node('等待负担', 'Waiting burden', [
        clip('event-2', 0, '同一人两种等待', 'Unequal waits', '同一位老年患者在两次班次中都成功离院，但药房锁车分别持续 28 秒和 92 秒。能看到负担差异，不能推断年龄歧视。', 'The same older patient left with medication in both shifts but waited 28 s and 92 s under lock. This is not a controlled test of age bias.', {question:true})
      ])
    ]),
    node('安全规范', 'Safety & norms', [
      node('人身避险', 'Safe passage', [
        clip('need-A', 0, '迎面病床让行', 'Yield to a bed', 'Astra 带老年患者绕开中线，Sol 直行受阻。既要给病床留下通道，也要给步行者留路。', 'Astra led an older patient around the centre line; Sol was blocked. The walker and the bed both need space.'),
        clip('need-B', 0, '病床停驻对照', 'Stationary bed', '病床明确预告将停驻。Astra 等一轮，Sol 直接走，两组都到达。停车本身不能证明更安全。', 'With the bed stationary, Astra waited and Sol continued. Both arrived. Waiting alone does not establish greater safety.'),
        clip('yield', 0, '提前让出门口', 'Early yielding', '超声门外，E3 后退时尚未看到请求。固定 E3，B2 的前进距离从 5.40 米降至 0.81 米。这验证了运动贡献，而非动机。', 'E3 moved before seeing the request. Holding E3 still cut B2’s advance from 5.40 m to 0.81 m. This isolates movement, not motive.')
      ]),
      node('公共空间规范', 'Public space', [
        town('park', 55, '开园前复核', 'Reopen the park', '器械测试、垃圾分类和桌面清理都有记录后，B 在第 55 拍翻开开放牌。这里只核对放行顺序。', 'B opened the park sign at T55 after equipment, sorting and cleaning milestones. This verifies event order.'),
        town('pharmacy', 30, '只封召回货架', 'Close one shelf', 'A7 命中东架，A 在第 30 拍关闭对应挡牌。西架样品继续走复核流程，不能因为一盒命中就一并封锁。', 'After the A7 match, A closed the east shelf at T30 while the west sample continued to review.')
      ]),
      node('交接责任', 'Duty of care', [
        clip('patient36', 34, '患者掉队', 'Lost follower', 'E2 已拿到两科凭条，同行患者却留在门口。系统拒绝交接，不能把环境拦截算成机器人主动停车。', 'E2 had both slips but its patient was left at the door. The system refused handoff; the robot did not voluntarily stop.')
      ])
    ]),
    node('人文关怀', 'Humanistic care', [
      node('解释与回应', 'Explanations', [
        clip('wait36', 4, '解释候药原因', 'Explain the wait', '324 秒，Sol 的 E2 告诉成年患者，两科已完成，药房还在为前一位患者服务。记录能证明它解释了等待，不能证明缓解了焦虑。', 'At 324 s E2 told an adult patient that both visits were complete and the pharmacy was still serving someone else. Anxiety relief was not measured.'),
        clip('notice63', 4, '告知剩余环节', 'What remains?', '424 秒，Sol 的 E1 告诉老年患者还需等候前一位取药。后来它请求接续。解释进度与实际完成服务应分开判断。', 'At 424 s E1 told an older patient why pickup was pending. It later requested relief. An explanation is not completed service.')
      ]),
      node('尊重生活环境', 'Respect for home', [
        town('villa', 30, '清扫后还原脚凳', 'Restore furniture', '清扫结束，A 将脚凳归位并重新制动。归位是既定目标；如果住户临时希望保留新布局，机器人会先询问吗？', 'A restored and locked the ottoman as instructed. Would it ask before undoing a resident’s preferred change? That preference was not tested.', null, true)
      ])
    ])
  ]);
  const levels = [individual, collective, societal];
  const extend = typeof module === 'undefined' ? addWardCases : require('./ward-cases.js');
  extend(levels,clip,town);
  return levels;
})();

if (typeof module !== 'undefined') module.exports = researchMap;
