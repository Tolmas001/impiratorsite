import { useI18n } from '../lib/i18n.jsx';

// Katta yuguruvchi yozuv; scroll tezligiga qarab tezlashadi va og'adi (lib/fx.js)
export function Marquee({ flip }) {
  const { d } = useI18n();
  const row = (flip ? [...d.G].reverse() : d.G).map(g => g.name);
  return <div className={'mq' + (flip ? ' flip' : '')} aria-hidden="true"><div>{Array.from({ length: 12 }, (_, i) => i).flatMap(k => row.map(s => <span key={k + s}>{s}<i className="lg" /></span>))}</div></div>;
}

// Xizmat kartasidagi jonli rasm — har yo'nalishga alohida
export function DeptArt({ id }) {
  const art = {
    marketing: <>{[30, 46, 40, 62, 84, 104].map((h, i) => <rect key={i} className="a-bar" style={{ '--i': i }} x={20 + i * 34} y={130 - h} width="20" height={h} rx="3" />)}<path className="a-line" d="M24 92 64 76l34 8 34-26 34-20 40-26" /><circle className="a-ping" cx="206" cy="12" r="6" /></>,
    sotuv: <><path className="a-grid" d="M20 14h200l-70 62v52l-60-22V76Z" />{[0, 1, 2, 3, 4].map(i => <circle key={i} className="a-drop" style={{ '--i': i }} cx={70 + i * 25} cy="10" r="7" />)}</>,
  }[id];
  return <svg className={'art-' + id + ' da'} viewBox="0 0 240 140" fill="none" aria-hidden="true">{art}</svg>;
}
