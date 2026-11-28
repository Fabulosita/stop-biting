import { useMemo, useRef, useState } from 'react';
import { cap } from './Hand.jsx';
import { todayKey } from '../useTracker.js';

const fmt = (k) => { const [y, m, d] = k.split('-'); return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };

// Shrink to max 640px JPEG so each photo is ~50 KB (fits localStorage and Firestore's 1 MB doc limit).
function compress(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 640 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function Progress({ photos, onAdd, onDelete, cloud, msg }) {
  const [hand, setHand] = useState('right');
  const [afterId, setAfterId] = useState(null);
  const [pos, setPos] = useState(50);
  const file = useRef(null);
  const list = useMemo(() => photos.filter((p) => p.hand === hand).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)), [photos, hand]);
  const before = list[0];
  const after = list.find((p) => p.id === afterId) || list[list.length - 1];
  const hasToday = list.some((p) => p.date === todayKey());

  const pick = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const src = await compress(f);
    setAfterId(null);
    onAdd({ id: 'p' + Date.now(), hand, date: todayKey(), src });
  };
  const alt = (p) => `${cap(hand)} hand on ${fmt(p.date)}`;

  return (
    <>
      <h2 style={{ fontSize: 28, margin: '6px 0 14px' }}>Photo progress</h2>
      {cloud.enabled && (cloud.user
        ? <p className="best" style={{ margin: '0 0 12px' }}>Backed up to {cloud.user.email}. <button className="link" style={{ padding: 0 }} onClick={cloud.logOut}>Sign out</button></p>
        : <button className="btn alt" style={{ marginBottom: 12 }} onClick={cloud.signIn}>Back up with Google</button>)}
      <div className="seg" role="group" aria-label="Hand">
        {['left', 'right'].map((h) => (
          <button key={h} aria-pressed={hand === h} onClick={() => { setHand(h); setAfterId(null); }}>{cap(h)} hand</button>
        ))}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        {!list.length && <div className="empty">No photos yet. Take your first one today, then add one each day.</div>}
        {list.length === 1 && (
          <>
            <div className="cmp"><img src={before.src} alt={alt(before)} /><span className="tag" style={{ left: 10 }}>{fmt(before.date)}</span></div>
            <p className="hint">Add a photo tomorrow to unlock the slider.</p>
          </>
        )}
        {list.length > 1 && (
          <>
            <div className="cmp">
              <img src={after.src} alt={alt(after)} />
              <img src={before.src} alt={alt(before)} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
              <span className="tag" style={{ left: 10 }}>{fmt(before.date)}</span>
              <span className="tag" style={{ right: 10 }}>{fmt(after.date)}</span>
              <div className="line" style={{ left: pos + '%' }} />
              <div className="knob" style={{ left: pos + '%' }}>↔</div>
              <input type="range" min="0" max="100" value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Compare first photo and selected photo" />
            </div>
            <div className="strip">
              {list.slice(1).map((p) => (
                <button key={p.id} aria-pressed={p.id === after.id} onClick={() => setAfterId(p.id)}>
                  <img src={p.src} alt="" />{fmt(p.date)}
                </button>
              ))}
            </div>
            <button className="link" onClick={() => { onDelete(after.id); setAfterId(null); }}>Delete the {fmt(after.date)} photo</button>
          </>
        )}
        <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
        <button className={'btn' + (list.length ? ' alt' : '')} style={{ marginTop: 12 }} onClick={() => file.current.click()}>
          {hasToday ? 'Retake today’s photo' : 'Take today’s photo'}
        </button>
        {msg && <p className="hint">{msg}</p>}
      </div>
    </>
  );
}
