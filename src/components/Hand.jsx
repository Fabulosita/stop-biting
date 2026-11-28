const FINGERS = [
  { id: 'thumb', n: 'Thumb', x: 40, y: 130, w: 34, h: 100, t: 'rotate(-38 70 215)' },
  { id: 'index', n: 'Index finger', x: 70, y: 50, w: 36, h: 130 },
  { id: 'middle', n: 'Middle finger', x: 110, y: 30, w: 38, h: 150 },
  { id: 'ring', n: 'Ring finger', x: 152, y: 48, w: 36, h: 132 },
  { id: 'pinky', n: 'Pinky finger', x: 192, y: 80, w: 32, h: 100 },
];
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default function Hand({ hand, selected, onToggle }) {
  const flip = hand === 'left' ? 'translate(230 0) scale(-1 1)' : undefined;
  return (
    <svg className="hand" viewBox="-10 0 250 260" role="group" aria-label={`${cap(hand)} hand`}>
      <g transform={flip}>
        <rect className="palm" x="66" y="140" width="162" height="112" rx="44" />
        {FINGERS.map((f) => (
          <g key={f.id} className="fg" tabIndex={0} role="button" aria-label={f.n}
             aria-pressed={selected.includes(f.id)} transform={f.t} onClick={() => onToggle(f.id)}
             onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(f.id); } }}>
            <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={f.w / 2} />
            <rect className="nail" x={f.x + 5} y={f.y + 6} width={f.w - 10} height="26" rx="10" />
          </g>
        ))}
      </g>
    </svg>
  );
}
