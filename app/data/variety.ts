// The riverside studio has one map pin. Only these six standalone games are public.
export const varietyGames = [
  { id: 'baseball', title: '強棒出擊', pitch: '抓準揮棒時機，十球比累計遠度。' },
  { id: 'quiz-bingo', title: '全員賓果', pitch: '答對亮一格，搶在對手前連成三線。' },
  { id: 'demon-notes', title: '惡魔音符', pitch: '在金色區敲出連擊，避開紅色惡魔。' },
  { id: 'memory-match', title: '記憶翻翻樂', pitch: '記住牌面，輪流翻牌比誰配對多。' },
  { id: 'shuffleboard', title: '推牌對決', pitch: '拿捏角度和力道，撞開對手的圓牌。' },
  { id: 'egg-farm', title: '搶蛋高手', pitch: '衝進噴泉搶金蛋，護送滿籃回倉。' },
].map(game => ({
  ...game,
  image: '/project-previews/variety/' + game.id + '.webp',
  href: '/studio/' + game.id + '.html',
}));
