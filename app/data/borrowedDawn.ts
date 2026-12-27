// Entries follow the seven game commits in chronological order. Add new milestones at the end.
// Public text is an edited account of playtest decisions, not message transcripts.
export const campaignPath = '/campaign.html?lang=zh';

export type DawnEntry = {
  id: string;
  day: string;
  title: string;
  discovery: string;
  decision: string;
  implementation: string;
  experiment: string;
  screens: { file: string; label: string; alt: string }[];
  practice?: 'vault' | 'town' | 'city';
  action: string;
};

export const dawnLog: DawnEntry[] = [
  {
    id: 'echo', day: '2026-12-25', title: '把今天的骰子寄給明天',
    discovery: '做完十一款休閒遊戲後，我想保留拆組、湊點數的樂趣，讓一手骰子的影響延續到下一場戰鬥。',
    decision: '我選了「黎明被偷走」的故事，讓守軍可以犧牲今天的一顆骰子，替明天留一手。我追問寄出 5 會不會一定得到 2，因為玩家得能預先算出明天的陣容。',
    implementation: 'AI 把回聲骰做成固定的相反面，兩面相加是 7，並在寄送時顯示隔天會收到什麼。',
    experiment: '第三天試著寄出烈焰骰 5。今天少了一顆，明天多一顆寒冰骰 2。',
    screens: [{ file: 'echo', label: '寄骰預覽', alt: '第三天護送補給的編隊畫面，寄出的 5 會在明天變成寒冰 2' }],
    action: '試玩五天',
  },
  {
    id: 'first-roll', day: '2026-12-25', title: '我看不懂第一手骰子',
    discovery: '我在第一局就卡住了。畫面上有六顆骰子，也有一隊士兵，可是我不知道哪幾顆骰子叫出了誰。後來我連能買聖物都沒發現。',
    decision: '我請 AI 拆開前三波的教學。每次只教一個眼前能做的動作，先讓我親手叫出弓手，再讓我換陣。',
    implementation: '這個想法延續到新版第一章。AI 把 1、2、3 一起標亮，按鈕也從「開戰」改成「集結弓手」。按下去，就能看到三名弓手站上防線。',
    experiment: '切換兩張實機圖。起手同樣是 1、2、3、5、5、5，看看哪一版能讓你說出前三顆的用途。',
    screens: [
      { file: 'teach', label: '新版引導', alt: '北境長夜用金色標出 1、2、3 與集結弓手按鈕，左側顯示三名弓手' },
      { file: 'first', label: '初版開局', alt: '早期原型的六顆起手骰與整隊預覽，右下角直接顯示開戰' },
    ],
    action: '體驗第一次召喚',
  },
  {
    id: 'missions', day: '2026-12-25', title: '每天都得打光敵人嗎？',
    discovery: '我玩到後面，還是重複排兵、開戰、等結果。我希望打輸時能指出自己究竟慢了哪一步。',
    decision: '我把背景改成黑暗奇幻末日，要求加入游擊、守城與攻巢。守城得撐住，救人可以見好就收，撤退時得知道誰還沒過橋。',
    implementation: 'AI 先把戰役拆成三章、十五天和分岔路線。新版把第一章做成七種任務，各有兩種變化，斷橋更加入收隊與引爆時機。',
    experiment: '第四天注意橋上的橘紅標記。趁追兵還沒靠近就引爆，可能把自己的守軍也留在斷面上。',
    screens: [{ file: 'bridge', label: '斷橋阻擊', alt: '守軍在橋面阻擋追兵，居民從下方撤離，指揮官可選擇收隊或炸橋' }],
    action: '挑戰北境長夜',
  },
  {
    id: 'borrow', day: '2026-12-26', title: '開戰後，我還能做什麼？',
    discovery: '十幾秒就分出勝負。我選完陣容，接下來幾乎只能看。就算戰鬥拉長，我還是沒有事情可做。',
    decision: '我選擇讓敵人在增援抵達時繼續逼近，短暫放慢速度。我也決定借來的骰子能自己選點數，今天無論輸贏，明天都得還。',
    implementation: 'AI 加入戰場增援、突發事件與高風險懸賞，還做了一場每次起手相同的寶庫試戰，讓我能只改一個決定，對照兩次戰果。',
    experiment: '寶庫試戰先照原陣開戰，全程放手會差 12 點。重試時等 2、3、5 到手，暫停借 4 湊四連順。這回能多拿 9 金，隔天只剩五顆普通骰。',
    screens: [{ file: 'vault', label: '戰場增援', alt: '十五天戰役中敵軍逼近，空襲開始倒數，右下方可暫停或向明天借骰' }],
    practice: 'vault', action: '重演寶庫試戰',
  },
  {
    id: 'rebuild', day: '2026-12-26', title: '城破後，上一局留下了什麼？',
    discovery: '如果輸了就得回第一天，我想知道自己到底哪裡變強了。當時我甚至不知道救居民能做什麼。',
    decision: '我選擇把救回的人留在王城，讓玩家決定哪座廢墟先亮燈。加成要有上限，下一局仍然需要判斷。',
    implementation: 'AI 把軍營、工坊、市集與城牆做成可點選的建築。居民留下工作，開局金幣、增援時間、改骰費用和城牆耐久都能改變。',
    experiment: '在獨立試建裡安排 8 人修城牆。下一局開場的耐久就能從 18 提高到 19。',
    screens: [{ file: 'walls', label: '王城重建', alt: '十五天戰役的四座建築已升滿，城牆提高三點耐久，軍營讓增援提前' }],
    practice: 'town', action: '試建一座城牆',
  },
  {
    id: 'citizens', day: '2026-12-27', title: '建築滿級，為什麼還要救人？',
    discovery: '四座建築總共能安置 208 人。如果大家都已經有了工作，下一批居民會去哪裡？',
    decision: '我把人才門檻放在累積救援 200 人，招募不扣人口。後面的里程碑要讓玩家能換打法，甚至改變最後一戰。',
    implementation: 'AI 讓王城隨人口逐步亮起。六位人才可選兩人同行，500 人開放弩兵，1,000 人可換指揮官，2,000 人能走進另一場決戰。',
    experiment: '在王城預覽切換人口階段，觀察街道與燈火，再看看你想帶哪兩位人才出城。',
    screens: [{ file: 'city', label: '王城繁榮', alt: '王城累積救援兩千人後燈火通明，下方列出各人口階段' }],
    practice: 'city', action: '走進兩千人的王城',
  },
  {
    id: 'tactics', day: '2026-12-28', title: '三顆 4，該召火砲還是弩兵？',
    discovery: '我分不出弓手、弩兵與火砲在戰場上的差異，衛兵和騎士也很像。熟悉幾套骰型後，編隊又變得固定。',
    decision: '我把下一輪改版集中在第一章的五天。先讓同一手骰有兩種合理選擇，再用不同敵情、戰技與戰報，檢查玩家能不能看出差別。',
    implementation: 'AI 讓七種兵各有戰技，加入八種骰子材質與六條組合規則。戰敗能用同一手骰重試，擊敗首領後還能選一種進化兵重打。',
    experiment: '第二天把 4、4、4 當三條，火砲能清掉成群敵人。把它當全偶，弩兵就能穿甲。換了敵人，你會換陣嗎？',
    screens: [
      { file: 'king', label: '首領戰前', alt: '第五天迎戰食人魔王，起手已能混搭火焰與寒冰骰' },
      { file: 'report', label: '手機戰報', alt: '手機版戰後紀錄按兵種列出戰場表現' },
    ],
    action: '試玩新版編隊',
  },
];
