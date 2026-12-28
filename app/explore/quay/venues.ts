// The stop numbers printed on postcards follow the close-up tour.
export const venues = [
  ['material-library', '影音素材庫', '工具園區', 'tools'],
  ['pivotlens', '選股 App', '工具園區', 'tools'],
  ['print-ledger', '印務帳本', '工具園區', 'tools'],
  ['visual-novel', '視覺小說', '遊戲開發', 'games'],
  ['hex-grid', '六角戰棋', '遊戲開發', 'games'],
  ['variety', '綜藝攝影棚', '遊戲開發', 'games'],
  ['fruit-slot', '河畔娛樂城', '河畔娛樂城', 'casino'],
  ['miffy', '角色立繪館', '角色立繪館', 'gallery'],
  ['borrowed-dawn', '借來的明天', '遊戲開發', 'games'],
] as const;

export const directoryTitle = new Intl.NumberFormat('zh-TW-u-nu-hanidec').format(venues.length) + '館索引';
