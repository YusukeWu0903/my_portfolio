// Standalone demo model. Amounts are integer cents throughout.
const Ledger = (() => {
  const states = ['排印', '印製中', '待請款', '已請款'];
  const pad = n => String(n).padStart(2, '0');
  function day(d = new Date()) {
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  function cutoff(month, closing, offset = 0) {
    const [y, m] = month.split('-').map(Number);
    const last = new Date(y, m+offset, 0);
    last.setDate(Math.min(closing, last.getDate()));
    return last;
  }
  function period(month, closing) {
    const start = cutoff(month, closing, -1);
    start.setDate(start.getDate()+1);
    return [day(start), day(cutoff(month, closing))];
  }
  function cycle(date, closing) {
    const month = date.slice(0, 7);
    return date <= day(cutoff(month,closing)) ? month : day(cutoff(month,closing,1)).slice(0,7);
  }
  function cents(value) {
    const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));
    if (!m) throw Error('請輸入非負金額，最多兩位小數。');
    const result = Number(m[1])*100 + Number((m[2] || '').padEnd(2,'0'));
    if (!Number.isSafeInteger(result)) throw Error('金額超出可計算範圍。');
    return result;
  }
  const amount = job => job.qty * job.fees.reduce((sum,n)=>sum+n,0);
  const total = jobs => jobs.reduce((sum,j)=>sum+amount(j),0);
  function eligible(db, clientId, month) {
    const [from,to] = period(month,db.clients.find(c=>c.id===clientId).closing);
    return db.jobs.filter(j=>j.status===2 && j.client===clientId && j.date>=from && j.date<=to);
  }
  function bill(db, clientId, month, ids) {
    const rows = eligible(db,clientId,month).filter(j=>ids.includes(j.id));
    if (!ids.length || rows.length !== ids.length) throw Error('請重新確認本期可請款的工單。');
    db.bills.unshift({client:clientId, month, ids:[...ids], amount:total(rows), date:day()});
    rows.forEach(j=>{ j.status=3; });
  }
  function quote(rule, quantity) {
    const n = Math.round(quantity*100);
    const unit = rule.unit==='千張' ? 100000 : 100;
    const price = rule.ceil ? Math.ceil(n/unit)*rule.price : Math.round(n*rule.price/unit);
    return Math.max(rule.min,price);
  }
  function seed(now = new Date()) {
    const clients = ['森間製所','日禾咖啡','小島書屋','弧光策展','晴谷果園','山嶼設計'].map((name,id)=>({
      name,id,closing:[31,15,25,31,10,20][id]
    }));
    const samples = [
      [0,'山林季刊・冬季號','雪銅紙 150g','A4',500,[7,2,8],1,0],
      [1,'濾掛咖啡包裝腰封','象牙卡 250g','210 × 55 mm',2000,[1.2,0.3,1.4],0,1],
      [2,'島嶼閱讀節海報','道林紙 120g','A2',300,[6,2,7],2,2],
      [3,'光的形狀・展覽邀請卡','美術紙 300g','A6',600,[4,1,3.5],1,3],
      [0,'森林步道摺頁','雪銅紙 120g','A3',1000,[3,0.5,2.1],2,4],
      [4,'季節果物禮盒貼紙','銅版貼紙','80 × 80 mm',3000,[0.6,0.1,0.5],3,5],
      [5,'工作室雙面名片','象牙卡 300g','90 × 54 mm',800,[1,0.5,1.5],0,3],
      [0,'自然觀察筆記本','道林紙 100g','B5',200,[15,4,11],2,0],
      [1,'手沖咖啡價目表','象牙卡 250g','A4',120,[4,5,6],1,1],
      [3,'新銳藝術家作品集','雪銅紙 150g','B5',500,[24,8,30],2,2],
      [2,'夏日選書書籤','美術紙 300g','50 × 150 mm',1000,[1,0.5,1],3,4],
      [4,'橘子園活動手冊','道林紙 100g','A5',600,[4,2,5],1,5],
      [5,'空間設計提案本','雪銅紙 150g','A4',150,[22,4,16],2,3],
      [3,'城市攝影展票券','象牙卡 250g','150 × 60 mm',1200,[1,0.3,0.8],3,2],
      [1,'莊園豆標籤','銅版貼紙','60 × 45 mm',4000,[0.4,0.1,0.3],1,1],
      [5,'建築展摺頁','道林紙 120g','A3',800,[3,1,3],3,4]
    ];
    const jobs=samples.map(([client,name,paper,size,qty,fees,status,art],i)=>{
      const date=new Date(now);
      date.setDate(date.getDate()-Math.floor(i*0.8));
      return {id:1016-i,client,name,paper,size,qty,fees:fees.map(cents),status,art,date:day(date)};
    });
    const rules=[
      ['雪銅紙 150g','紙材','令',850,0,false],
      ['四色印刷','印刷','千張',1260,1800,true],
      ['單色製版','製版','版',460,0,true],
      ['霧膜加工','後加工','張',2.5,500,false]
    ].map(([name,type,unit,price,min,ceil])=>({name,type,unit,price:cents(price),min:cents(min),ceil}));
    const bills=jobs.filter(j=>j.status===3).map(j=>({client:j.client,month:cycle(j.date,clients[j.client].closing),ids:[j.id],amount:amount(j),date:day(now)}));
    return {clients,jobs,rules,bills};
  }
  return {states, day, period, cycle, cents, amount, total, eligible, bill, quote, seed};
})();
if (typeof module !== 'undefined') module.exports = Ledger;
