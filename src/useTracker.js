import { useEffect, useRef, useState } from 'react';
import * as fb from './firebase.js';

const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function useTracker() {
  const [start, setStart] = useState(() => load('nb_start', null) ?? Date.now());
  const [bites, setBites] = useState(() => load('nb_bites', []));
  const [photos, setPhotos] = useState(() => load('nb_photos', []));
  const [user, setUser] = useState(null);
  const [synced, setSynced] = useState(false);
  const [msg, setMsg] = useState('');
  const [, tick] = useState(0);
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const fail = (e) => setMsg('Cloud sync failed: ' + (e.code || e.message));

  useEffect(() => { save('nb_start', start); }, [start]);
  useEffect(() => { save('nb_bites', bites); }, [bites]);
  useEffect(() => {
    setMsg(save('nb_photos', photos) ? '' : 'Storage is full, so photos may not be kept on this device. Delete an older photo to make room.');
  }, [photos]);
  useEffect(() => { const i = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(i); }, []);

  // Sign in: merge cloud and local data, then keep them in step.
  useEffect(() => {
    if (!fb.enabled) return;
    return fb.onAuthStateChanged(fb.auth, async (u) => {
      setUser(u); setSynced(false);
      if (!u) return;
      try {
        const remote = (await fb.getDocs(fb.photosCol(u.uid))).docs.map((d) => d.data());
        const rids = new Set(remote.map((p) => p.id));
        const local = photosRef.current, have = new Set(local.map((p) => p.id));
        local.filter((p) => !rids.has(p.id)).forEach((p) => fb.setDoc(fb.photoDoc(u.uid, p.id), p).catch(fail));
        setPhotos([...local, ...remote.filter((p) => !have.has(p.id))]);
        const st = await fb.getDoc(fb.stateDoc(u.uid));
        if (st.exists()) {
          const d = st.data();
          setStart((s) => Math.min(s, d.start));
          setBites((b) => {
            const seen = new Set(b.map((x) => x.t));
            return [...b, ...(d.bites || []).filter((x) => !seen.has(x.t))].sort((x, y) => x.t - y.t);
          });
        }
        setSynced(true);
      } catch (e) { fail(e); }
    });
  }, []);

  useEffect(() => {
    if (user && synced) fb.setDoc(fb.stateDoc(user.uid), { start, bites }).catch(fail);
  }, [user, synced, start, bites]);

  const last = Math.max(start, ...bites.map((b) => b.t));
  const days = Math.floor((Date.now() - last) / 864e5);
  const times = [start, ...bites.map((b) => b.t), Date.now()].sort((a, b) => a - b);
  let best = 0;
  for (let i = 1; i < times.length; i++) best = Math.max(best, Math.floor((times[i] - times[i - 1]) / 864e5));

  const addBite = (sel) => {
    const t = Date.now();
    const entries = ['left', 'right'].filter((h) => sel[h].length).map((h) => ({ t, hand: h, fingers: sel[h] }));
    setBites((b) => [...b, ...entries]);
  };
  const addPhoto = (p) => {
    const old = photosRef.current.filter((x) => x.hand === p.hand && x.date === p.date);
    setPhotos([...photosRef.current.filter((x) => !old.includes(x)), p]);
    if (user) {
      old.forEach((o) => fb.deleteDoc(fb.photoDoc(user.uid, o.id)).catch(fail));
      fb.setDoc(fb.photoDoc(user.uid, p.id), p).catch(fail);
    }
  };
  const deletePhoto = (id) => {
    setPhotos((ps) => ps.filter((p) => p.id !== id));
    if (user) fb.deleteDoc(fb.photoDoc(user.uid, id)).catch(fail);
  };

  return { days, best, photos, addBite, addPhoto, deletePhoto, msg,
    cloud: { enabled: fb.enabled, user, signIn: () => fb.signIn().catch(fail), logOut: fb.logOut } };
}
