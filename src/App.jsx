import { useState } from 'react';
import Today from './components/Today.jsx';
import Progress from './components/Progress.jsx';
import { useTracker } from './useTracker.js';

export default function App() {
  const [tab, setTab] = useState('today');
  const t = useTracker();
  return (
    <>
      <main>
        {tab === 'today'
          ? <Today days={t.days} best={t.best} onBite={t.addBite} />
          : <Progress photos={t.photos} onAdd={t.addPhoto} onDelete={t.deletePhoto} cloud={t.cloud} msg={t.msg} />}
      </main>
      <nav className="tabs" aria-label="Sections">
        <button aria-current={tab === 'today' ? 'page' : undefined} onClick={() => setTab('today')}>Today</button>
        <button aria-current={tab === 'progress' ? 'page' : undefined} onClick={() => setTab('progress')}>Photo progress</button>
      </nav>
    </>
  );
}
