export const YEAR = 2026;

// 截止时间（斯德哥尔摩 / 阿姆斯特丹时间）。改这里的同时，也要改 Firestore 规则里的时间。
// 页面上显示的截止日期会自动跟着变。
export const DEADLINE = '2027-01-11T00:00:00+01:00';

export const TMDB_KEY = '37bb67a51dfcb8d3896254a357dc4765';

// 和索拉里斯十佳共用 Shipmas 这个 Firebase 项目，但数据存在单独的 outseaTop10 里
export const COLLECTION = 'outseaTop10';
export const firebaseConfig = {
  apiKey: 'AIzaSyDvvm5VPSzlE7sbc_adZ9sPb8ouG0pXIww',
  authDomain: 'shipmas.firebaseapp.com',
  projectId: 'shipmas',
  appId: '1:851305769437:web:f5f9a89abfe427fadfee34',
};

export const closed = () => Date.now() >= Date.parse(DEADLINE);
export function dueText() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(Date.parse(DEADLINE) - 60000).map(x => [x.type, x.value]));
  const late = p.hour === '23' && p.minute === '59', at = new Date(DEADLINE);
  const clock = late ? '24:00' : new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
  return `${+p.month} 月 ${+p.day} 日 ${clock} 截止`;
}
