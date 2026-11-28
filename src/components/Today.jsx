import { useEffect, useRef, useState } from 'react';
import Hand, { cap } from './Hand.jsx';

const QUOTES = ['Every nail you leave alone is a small win.', 'Progress is quiet. Keep going.', 'You’re not starting over, you’re starting smarter.', 'Your hands are healing while you read this.', 'One day at a time is still a streak.', 'Be as patient with yourself as you’d be with a friend.', 'Urges pass. Ride this one out.', 'Look at those nails grow. That’s you.', 'Strong habits are built on gentle days.', 'You’ve done harder things than this.', 'Small, steady, yours.', 'Today’s you is kind to tomorrow’s hands.'];
const plural = (n) => (n === 1 ? 'day' : 'days');

export default function Today({ days, best, onBite }) {
  const [hand, setHand] = useState('right');
  const [sel, setSel] = useState({ left: [], right: [] });
  const [lost, setLost] = useState(null);
  const again = useRef(null);
  useEffect(() => { if (lost !== null) again.current?.focus(); }, [lost]);

  const cur = sel[hand];
  const toggle = (f) => setSel((s) => ({ ...s, [hand]: s[hand].includes(f) ? s[hand].filter((x) => x !== f) : [...s[hand], f] }));
  const bite = () => { setLost(days); onBite(sel); setSel({ left: [], right: [] }); };
  const quote = QUOTES[(days + new Date().getDate()) % QUOTES.length];

  return (
    <>
      <section className="hero">
        <div className="big">{days}</div>
        <div className="unit">{plural(days)} without biting</div>
        <p className="quote">“{quote}”</p>
        <div className="best">Best streak: {best} {plural(best)}</div>
      </section>
      <section className="card">
        <div className="seg" role="group" aria-label="Hand">
          {['left', 'right'].map((h) => (
            <button key={h} aria-pressed={hand === h} onClick={() => setHand(h)}>{cap(h)} hand</button>
          ))}
        </div>
        <Hand hand={hand} selected={cur} onToggle={toggle} />
        <p className="hint">{cur.length ? cur.map(cap).join(', ') + ' selected' : 'If you bit a nail, tap it'}</p>
        <button className="btn" disabled={!sel.left.length && !sel.right.length} onClick={bite}>
          I bit my nail{sel.left.length + sel.right.length > 1 ? 's' : ''}
        </button>
      </section>
      {lost !== null && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="box">
            <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="28" cy="28" r="26" fill="none" stroke="var(--mute)" strokeWidth="3" />
              <circle cx="20" cy="23" r="3" fill="var(--mute)" /><circle cx="36" cy="23" r="3" fill="var(--mute)" />
              <path d="M18 38q10-9 20 0" fill="none" stroke="var(--mute)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <h2>Back to day 0</h2>
            <p>That’s okay. You lasted {lost} {plural(lost)}, and you can try again right now. Every restart still counts.</p>
            <button className="btn" ref={again} onClick={() => setLost(null)}>Try again</button>
          </div>
        </div>
      )}
    </>
  );
}
